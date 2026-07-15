import { createColorFilterImageFilter } from '@/src/features/editor/shaders/color-filter';
import {
  createSkinMaskPaths,
  getSkinMaskFeather,
} from '@/src/features/face-effects/engine/skin-mask';
import { detectFacesInImage } from '@/src/features/face-effects/mediapipe/face-landmarker-service';
import { createBeautyImageFilter } from '@/src/features/face-effects/shaders/beauty-filter';
import type { FaceLandmarkerResult } from '@/src/features/face-effects/types/face-landmarks';
import { getSlotPhotoGeometry } from '@/src/features/photobooth/engine/photobooth-slot-transform';
import type {
  PhotoboothExportFile,
  PhotoboothExportFormat,
  PhotoboothExportRequest,
  PhotoboothSession,
  PhotoboothSlotEdit,
} from '@/src/features/photobooth/types/photobooth';
import {
  BlendMode,
  BlurStyle,
  ClipOp,
  FillType,
  ImageFormat,
  matchFont,
  PaintStyle,
  Skia,
} from '@shopify/react-native-skia';
import { Directory, File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

const maximumDimension = 12_000;

export async function exportPhotobooth(
  request: PhotoboothExportRequest,
): Promise<PhotoboothExportFile[]> {
  validateRequest(request);
  await prepareDestination(request);

  const includeStrip = request.content !== 'individuals';
  const includeIndividuals = request.content !== 'strip';
  const total = (includeStrip ? 1 : 0) +
    (includeIndividuals ? request.session.photos.length : 0);
  if (request.destination === 'share' && total !== 1) {
    throw new Error('Save multiple photobooth files to Gallery before sharing them.');
  }

  const files: PhotoboothExportFile[] = [];
  const faceLandmarks = new Map<string, Promise<FaceLandmarkerResult>>();
  if (includeStrip) {
    const rendered = await renderStrip(request, faceLandmarks);
    files.push(await saveRender(request, rendered, 'strip'));
    request.onProgress?.(files.length, total);
  }

  if (includeIndividuals) {
    for (let index = 0; index < request.session.photos.length; index += 1) {
      const rendered = await renderIndividual(request, index, faceLandmarks);
      files.push(await saveRender(request, rendered, `photo-${index + 1}`));
      request.onProgress?.(files.length, total);
      // The loop is deliberately sequential so only one full-resolution photo is decoded.
    }
  }

  return files;
}

function validateRequest(request: PhotoboothExportRequest) {
  if (request.session.photos.length !== request.session.layout.slots.length) {
    throw new Error('All photobooth slots must contain a photo.');
  }
  if (
    !Number.isInteger(request.width) ||
    !Number.isInteger(request.height) ||
    request.width <= 0 ||
    request.height <= 0 ||
    request.width > maximumDimension ||
    request.height > maximumDimension
  ) {
    throw new Error(`Export dimensions must be between 1 and ${maximumDimension}px.`);
  }
}

async function prepareDestination(request: PhotoboothExportRequest) {
  if (request.destination === 'gallery') {
    const permission = await MediaLibrary.requestPermissionsAsync(true, ['photo']);
    if (!permission.granted) throw new Error('Photo permission was denied.');
  } else if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is unavailable on this device.');
  }
}

async function renderStrip(
  request: PhotoboothExportRequest,
  faceLandmarks: Map<string, Promise<FaceLandmarkerResult>>,
) {
  const { session, width, height } = request;
  ensureWorkingStorage(width, height);
  const surface = Skia.Surface.MakeOffscreen(width, height);
  if (!surface) throw new Error('Could not create the photobooth export surface.');

  try {
    const canvas = surface.getCanvas();
    canvas.clear(
      Skia.Color(
        request.format === 'jpeg' && session.backgroundColor === '#00000000'
          ? '#FFFFFF'
          : session.backgroundColor,
      ),
    );
    const layoutRect = getContainedLayoutRect(
      width,
      height,
      session.layout.aspectRatio,
    );

    for (const [index, slot] of session.layout.slots.entries()) {
      const frame = Skia.XYWHRect(
        layoutRect.x + slot.frame.x * layoutRect.width,
        layoutRect.y + slot.frame.y * layoutRect.height,
        slot.frame.width * layoutRect.width,
        slot.frame.height * layoutRect.height,
      );
      await drawPhoto(
        canvas,
        session.photos[index].uri,
        frame,
        slot.borderRadius * layoutRect.width,
        session.slotEdits[index],
        session,
        width,
        height,
        true,
        faceLandmarks,
      );
    }

    drawDecorations(canvas, session, layoutRect);
    return encodeSurface(surface, request.format, width, height);
  } finally {
    surface.dispose();
  }
}

async function renderIndividual(
  request: PhotoboothExportRequest,
  index: number,
  faceLandmarks: Map<string, Promise<FaceLandmarkerResult>>,
) {
  const slot = request.session.layout.slots[index];
  const slotAspectRatio =
    (request.session.layout.aspectRatio * slot.frame.width) / slot.frame.height;
  const longEdge = Math.max(request.width, request.height);
  const dimensions = slotAspectRatio >= 1
    ? { width: longEdge, height: Math.round(longEdge / slotAspectRatio) }
    : { width: Math.round(longEdge * slotAspectRatio), height: longEdge };
  ensureWorkingStorage(dimensions.width, dimensions.height);
  const surface = Skia.Surface.MakeOffscreen(dimensions.width, dimensions.height);
  if (!surface) throw new Error(`Could not create the export surface for photo ${index + 1}.`);

  try {
    const canvas = surface.getCanvas();
    canvas.clear(
      Skia.Color(request.format === 'png' ? '#00000000' : '#FFFFFF'),
    );
    await drawPhoto(
      canvas,
      request.session.photos[index].uri,
      Skia.XYWHRect(0, 0, dimensions.width, dimensions.height),
      0,
      request.session.slotEdits[index],
      request.session,
      dimensions.width,
      dimensions.height,
      false,
      faceLandmarks,
    );
    return encodeSurface(
      surface,
      request.format,
      dimensions.width,
      dimensions.height,
    );
  } finally {
    surface.dispose();
  }
}

async function drawPhoto(
  canvas: ReturnType<NonNullable<ReturnType<typeof Skia.Surface.MakeOffscreen>>['getCanvas']>,
  uri: string,
  frame: { x: number; y: number; width: number; height: number },
  borderRadius: number,
  edit: PhotoboothSlotEdit,
  session: PhotoboothSession,
  canvasWidth: number,
  canvasHeight: number,
  drawBorder: boolean,
  faceLandmarks: Map<string, Promise<FaceLandmarkerResult>>,
) {
  if (!edit) throw new Error('A photobooth photo does not contain editor state.');
  const landmarks = session.beauty
    ? await getFaceLandmarks(uri, faceLandmarks)
    : undefined;
  const data = await Skia.Data.fromURI(uri);
  const image = Skia.Image.MakeImageFromEncoded(data);
  data.dispose();
  if (!image) throw new Error('A photobooth photo could not be decoded.');

  const geometry = getSlotPhotoGeometry({
    sourceWidth: image.width(),
    sourceHeight: image.height(),
    frameWidth: frame.width,
    frameHeight: frame.height,
    rotation: edit.transform.rotation,
    crop: edit.crop,
  });
  const destinationRect = Skia.XYWHRect(
    frame.x + (frame.width - geometry.width) / 2,
    frame.y + (frame.height - geometry.height) / 2,
    geometry.width,
    geometry.height,
  );
  const paint = Skia.Paint();
  const filterPaint = Skia.Paint();
  const filter = createColorFilterImageFilter(
    (edit.filter ?? session.filter).adjustments,
    canvasWidth,
    canvasHeight,
  );
  const beautyFilter = session.beauty
    ? createBeautyImageFilter(session.beauty.adjustments)
    : undefined;

  try {
    filterPaint.setImageFilter(filter);
    canvas.save();
    canvas.clipRRect(Skia.RRectXY(frame, borderRadius, borderRadius), ClipOp.Intersect, true);
    canvas.translate(geometry.translateX, geometry.translateY);
    const centerX = frame.x + frame.width / 2;
    const centerY = frame.y + frame.height / 2;
    canvas.translate(centerX, centerY);
    canvas.rotate(edit.transform.rotation, 0, 0);
    canvas.scale(
      edit.transform.flipHorizontal ? -1 : 1,
      edit.transform.flipVertical ? -1 : 1,
    );
    canvas.translate(-centerX, -centerY);
    canvas.saveLayer(filterPaint);
    canvas.drawImageRect(
      image,
      Skia.XYWHRect(0, 0, image.width(), image.height()),
      destinationRect,
      paint,
    );
    canvas.restore();
    canvas.restore();

    if (beautyFilter && landmarks) {
      const beautyPaint = Skia.Paint();
      const clearPaint = Skia.Paint();
      const paths = createSkinMaskPaths(landmarks, destinationRect);
      const maskFilter = Skia.MaskFilter.MakeBlur(
        BlurStyle.Normal,
        getSkinMaskFeather(destinationRect),
        true,
      );
      beautyPaint.setImageFilter(beautyFilter);
      clearPaint.setBlendMode(BlendMode.Clear);
      clearPaint.setMaskFilter(maskFilter);

      canvas.save();
      canvas.clipRRect(
        Skia.RRectXY(frame, borderRadius, borderRadius),
        ClipOp.Intersect,
        true,
      );
      try {
        for (const path of paths) {
          const inversePath = path.copy();
          inversePath.setFillType(FillType.InverseEvenOdd);
          canvas.saveLayer();
          canvas.save();
          canvas.translate(geometry.translateX, geometry.translateY);
          canvas.translate(centerX, centerY);
          canvas.rotate(edit.transform.rotation, 0, 0);
          canvas.scale(
            edit.transform.flipHorizontal ? -1 : 1,
            edit.transform.flipVertical ? -1 : 1,
          );
          canvas.translate(-centerX, -centerY);
          canvas.saveLayer(beautyPaint);
          canvas.drawImageRect(
            image,
            Skia.XYWHRect(0, 0, image.width(), image.height()),
            destinationRect,
            paint,
          );
          canvas.restore();
          canvas.drawPath(inversePath, clearPaint);
          canvas.restore();
          canvas.restore();
          inversePath.dispose();
        }
      } finally {
        canvas.restore();
        paths.forEach((path) => path.dispose());
        maskFilter.dispose();
        clearPaint.dispose();
        beautyPaint.dispose();
      }
    }
  } finally {
    beautyFilter?.dispose();
    filter.dispose();
    filterPaint.dispose();
    paint.dispose();
    image.dispose();
  }

  if (drawBorder) drawSlotBorder(canvas, frame, borderRadius);
}

function getFaceLandmarks(
  uri: string,
  cache: Map<string, Promise<FaceLandmarkerResult>>,
) {
  const cached = cache.get(uri);
  if (cached) return cached;
  const result = detectFacesInImage(uri);
  cache.set(uri, result);
  return result;
}

function drawSlotBorder(
  canvas: ReturnType<NonNullable<ReturnType<typeof Skia.Surface.MakeOffscreen>>['getCanvas']>,
  frame: { x: number; y: number; width: number; height: number },
  borderRadius: number,
) {
  const paint = Skia.Paint();
  try {
    paint.setStyle(PaintStyle.Stroke);
    paint.setStrokeWidth(2);
    paint.setColor(Skia.Color('rgba(255,255,255,0.7)'));
    canvas.drawRRect(Skia.RRectXY(frame, borderRadius, borderRadius), paint);
  } finally {
    paint.dispose();
  }
}

function getContainedLayoutRect(width: number, height: number, aspectRatio: number) {
  const canvasAspectRatio = width / height;
  const layoutWidth = canvasAspectRatio > aspectRatio ? height * aspectRatio : width;
  const layoutHeight = layoutWidth / aspectRatio;
  return {
    x: (width - layoutWidth) / 2,
    y: (height - layoutHeight) / 2,
    width: layoutWidth,
    height: layoutHeight,
  };
}

function encodeSurface(
  surface: NonNullable<ReturnType<typeof Skia.Surface.MakeOffscreen>>,
  format: PhotoboothExportFormat,
  width: number,
  height: number,
) {
  surface.flush();
  const snapshot = surface.makeImageSnapshot();
  try {
    return {
      bytes: snapshot.encodeToBytes(
        format === 'jpeg' ? ImageFormat.JPEG : ImageFormat.PNG,
        format === 'jpeg' ? 92 : 100,
      ),
      width,
      height,
    };
  } finally {
    snapshot.dispose();
  }
}

async function saveRender(
  request: PhotoboothExportRequest,
  render: { bytes: Uint8Array; width: number; height: number },
  name: string,
) {
  const exports = new Directory(
    Paths.document,
    'photobooth',
    'sessions',
    request.session.id,
    'exports',
  );
  exports.create({ idempotent: true, intermediates: true });
  const extension = request.format === 'jpeg' ? 'jpg' : 'png';
  const file = new File(exports, `${name}-${Date.now()}.${extension}`);
  file.create({ overwrite: false });
  file.write(render.bytes);

  if (request.destination === 'gallery') {
    await MediaLibrary.createAssetAsync(file.uri);
  } else {
    await Sharing.shareAsync(file.uri, {
      mimeType: request.format === 'jpeg' ? 'image/jpeg' : 'image/png',
      dialogTitle: 'Share photobooth export',
    });
  }

  return {
    uri: file.uri,
    width: render.width,
    height: render.height,
    fileSize: file.size,
  };
}

function ensureWorkingStorage(width: number, height: number) {
  if (Paths.availableDiskSpace < width * height * 4 + 16 * 1024 * 1024) {
    throw new Error('Not enough free storage to export this image.');
  }
}

function drawDecorations(
  canvas: ReturnType<NonNullable<ReturnType<typeof Skia.Surface.MakeOffscreen>>['getCanvas']>,
  session: PhotoboothSession,
  rect: { x: number; y: number; width: number; height: number },
) {
  const color = session.backgroundColor === '#111111' ? '#FFFFFF' : '#111111';
  const paint = Skia.Paint();
  const captionFont = matchFont({ fontFamily: 'System', fontSize: rect.width * 0.035, fontWeight: '600' });
  const detailFont = matchFont({ fontFamily: 'System', fontSize: rect.width * 0.024 });
  const stickerFont = matchFont({ fontFamily: 'System', fontSize: rect.width * 0.08, fontWeight: '700' });
  paint.setColor(Skia.Color(color));

  try {
    if (session.sticker !== 'none') {
      const sticker = session.sticker === 'heart' ? '♥' : '★';
      canvas.drawText(sticker, rect.x + rect.width * 0.88, rect.y + rect.height * 0.07, paint, stickerFont);
    }
    let baseline = rect.y + rect.height * 0.975;
    if (session.showDate) {
      drawCenteredText(canvas, session.dateText, baseline, paint, detailFont, rect);
      baseline -= rect.width * 0.038;
    }
    if (session.caption) {
      drawCenteredText(canvas, session.caption, baseline, paint, captionFont, rect);
    }
    canvas.drawText('PHOTO RECIPE', rect.x + rect.width * 0.025, rect.y + rect.height * 0.985, paint, detailFont);
  } finally {
    stickerFont.dispose();
    detailFont.dispose();
    captionFont.dispose();
    paint.dispose();
  }
}

function drawCenteredText(
  canvas: ReturnType<NonNullable<ReturnType<typeof Skia.Surface.MakeOffscreen>>['getCanvas']>,
  text: string,
  y: number,
  paint: ReturnType<typeof Skia.Paint>,
  font: ReturnType<typeof Skia.Font>,
  rect: { x: number; width: number },
) {
  const bounds = font.measureText(text);
  canvas.drawText(text, rect.x + (rect.width - bounds.width) / 2, y, paint, font);
}
