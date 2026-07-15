import {
  getCanonicalImageTransform,
} from '@/src/features/editor/engine/image-transform';
import { createColorFilterImageFilter } from '@/src/features/editor/shaders/color-filter';
import {
  createSkinMaskPaths,
  getSkinMaskFeather,
} from '@/src/features/face-effects/engine/skin-mask';
import { createBeautyImageFilter } from '@/src/features/face-effects/shaders/beauty-filter';
import {
  ImageProcessingError,
  type ImageExportProgress,
  type ImageExportRequest,
  type ImageExportResult,
  type ImageExportService,
  type ImageProcessingErrorCode,
} from '@/src/features/export/types/image-export';
import {
  calculateExportDimensions,
  getExportMimeType,
  sanitizeExportFilename,
} from '@/src/features/export/utils/image-export-utils';
import {
  calculateImageFitRect,
  getAdaptiveQualitySteps,
} from '@/src/features/export/utils/social-export-utils';
import {
  BlendMode,
  BlurStyle,
  FillType,
  ImageFormat,
  Skia,
} from '@shopify/react-native-skia';
import { Directory, File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

const minimumFreeSpaceBytes = 16 * 1024 * 1024;

const formatMap = {
  jpeg: ImageFormat.JPEG,
  png: ImageFormat.PNG,
  webp: ImageFormat.WEBP,
} as const;

function reportProgress(
  request: ImageExportRequest,
  progress: ImageExportProgress,
) {
  request.onProgress?.(progress);
}

function throwIfCancelled(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new ImageProcessingError(
      'CANCELLED',
      'Export was cancelled.',
      true,
    );
  }
}

function validateRequest(request: ImageExportRequest) {
  if (request.quality < 0 || request.quality > 1) {
    throw new ImageProcessingError(
      'ENCODE_FAILED',
      'Quality must be between 0 and 1.',
      true,
    );
  }
  if (
    (request.targetWidth !== undefined &&
      (!Number.isFinite(request.targetWidth) || request.targetWidth <= 0)) ||
    (request.targetHeight !== undefined &&
      (!Number.isFinite(request.targetHeight) || request.targetHeight <= 0))
  ) {
    throw new ImageProcessingError(
      'RENDER_FAILED',
      'Export dimensions must be positive.',
      true,
    );
  }
  if (
    request.maxFileSize !== undefined &&
    (!Number.isFinite(request.maxFileSize) || request.maxFileSize <= 0)
  ) {
    throw new ImageProcessingError(
      'ENCODE_FAILED',
      'Maximum file size must be positive.',
      true,
    );
  }
  if (
    request.minimumQuality !== undefined &&
    (request.minimumQuality < 0 || request.minimumQuality > request.quality)
  ) {
    throw new ImageProcessingError(
      'ENCODE_FAILED',
      'Minimum quality must be between 0 and the requested quality.',
      true,
    );
  }
  if (request.crop) {
    throw new ImageProcessingError(
      'RENDER_FAILED',
      'Crop export will be available in its editor milestone.',
      true,
    );
  }
  if (request.metadataPolicy !== 'remove-all') {
    throw new ImageProcessingError(
      'UNSUPPORTED_FORMAT',
      'Keeping selected metadata is not supported by the current export engine.',
      true,
    );
  }
  if (request.sourceUri.startsWith('file://')) {
    const source = new File(request.sourceUri);
    if (!source.exists) {
      throw new ImageProcessingError(
        'SOURCE_NOT_FOUND',
        'The source image is no longer available.',
        true,
      );
    }
  }
}

function ensureEnoughStorage(width: number, height: number) {
  const estimatedWorkingBytes = width * height * 4 + minimumFreeSpaceBytes;
  if (Paths.availableDiskSpace < estimatedWorkingBytes) {
    throw new ImageProcessingError(
      'INSUFFICIENT_STORAGE',
      'Not enough free storage to export this image.',
      true,
    );
  }
}

function ensureDirectory(parent: Directory, name: string) {
  const directory = new Directory(parent, name);
  if (!directory.exists) directory.create({ idempotent: true });
  return directory;
}

function createUniqueFile(
  directory: Directory,
  requestedName: string,
  mimeType: string,
) {
  const extensionIndex = requestedName.lastIndexOf('.');
  const base = requestedName.slice(0, extensionIndex);
  const extension = requestedName.slice(extensionIndex);
  let index = 0;

  while (true) {
    const suffix = index === 0 ? '' : `-${index}`;
    const file = new File(directory, `${base}${suffix}${extension}`);
    if (!file.exists) {
      file.create({ overwrite: false });
      return file;
    }
    index += 1;
  }
}

async function prepareDestination(request: ImageExportRequest) {
  if (request.destination === 'gallery') {
    const permission = await MediaLibrary.requestPermissionsAsync(true, [
      'photo',
    ]);
    if (!permission.granted) {
      throw new ImageProcessingError(
        'PERMISSION_DENIED',
        'Photo permission is required to save this export to your gallery.',
        true,
      );
    }
  }

  if (
    request.destination === 'share' &&
    !(await Sharing.isAvailableAsync())
  ) {
    throw new ImageProcessingError(
      'SHARE_FAILED',
      'Sharing is not available on this device.',
      true,
    );
  }
}

async function deliverExport(
  request: ImageExportRequest,
  temporaryFile: File,
  permanentFile: File,
) {
  if (request.destination === 'gallery') {
    const asset = await MediaLibrary.createAssetAsync(temporaryFile.uri);
    return asset.uri;
  }

  if (request.destination === 'share') {
    await Sharing.shareAsync(temporaryFile.uri, {
      mimeType: getExportMimeType(request.format),
      dialogTitle: 'Share exported photo',
    });
  }

  temporaryFile.move(permanentFile);
  return permanentFile.uri;
}

function toProcessingError(
  error: unknown,
  code: ImageProcessingErrorCode,
  message: string,
) {
  return error instanceof ImageProcessingError
    ? error
    : new ImageProcessingError(code, message, true, error);
}

class SkiaImageExportService implements ImageExportService {
  async exportImage(request: ImageExportRequest): Promise<ImageExportResult> {
    let temporaryFile: File | undefined;

    try {
      validateRequest(request);
      throwIfCancelled(request.signal);
      reportProgress(request, { stage: 'preparing', progress: 0.08 });
      await prepareDestination(request);

      const encodedSource = await Skia.Data.fromURI(request.sourceUri).catch(
        (error: unknown) => {
          throw new ImageProcessingError(
            'DECODE_FAILED',
            'The source image could not be read.',
            true,
            error,
          );
        },
      );
      const sourceImage = Skia.Image.MakeImageFromEncoded(encodedSource);
      encodedSource.dispose();
      if (!sourceImage) {
        throw new ImageProcessingError(
          'DECODE_FAILED',
          'The source image format could not be decoded.',
          true,
        );
      }

      const dimensions =
        request.resizeMode !== undefined &&
        request.targetWidth !== undefined &&
        request.targetHeight !== undefined
        ? {
            width: Math.round(request.targetWidth),
            height: Math.round(request.targetHeight),
          }
        : calculateExportDimensions({
            sourceWidth: sourceImage.width(),
            sourceHeight: sourceImage.height(),
            rotation: request.transform.rotation,
            targetWidth: request.targetWidth,
            targetHeight: request.targetHeight,
            allowUpscaling: request.allowUpscaling,
          });
      let encoded: Uint8Array | undefined;

      try {
        ensureEnoughStorage(dimensions.width, dimensions.height);
        throwIfCancelled(request.signal);
        reportProgress(request, { stage: 'rendering', progress: 0.32 });

        const surface = Skia.Surface.MakeOffscreen(
          dimensions.width,
          dimensions.height,
        );
        if (!surface) {
          throw new ImageProcessingError(
            'RENDER_FAILED',
            'The device could not create an export surface for this image.',
            true,
          );
        }

        const paint = Skia.Paint();
        const filterPaint = request.adjustments ? Skia.Paint() : undefined;
        const filter = request.adjustments
          ? createColorFilterImageFilter(
              request.adjustments,
              dimensions.width,
              dimensions.height,
            )
          : undefined;
        const beautyFilter = request.beauty
          ? createBeautyImageFilter(request.beauty.adjustments)
          : undefined;
        try {
          const canvas = surface.getCanvas();
          canvas.clear(
            Skia.Color(
              request.backgroundColor ??
                (request.format === 'jpeg' ? '#ffffff' : '#00000000'),
            ),
          );
          const sourceRect = Skia.XYWHRect(
            0,
            0,
            sourceImage.width(),
            sourceImage.height(),
          );
          const fitted = calculateImageFitRect({
            sourceWidth: sourceImage.width(),
            sourceHeight: sourceImage.height(),
            canvasWidth: dimensions.width,
            canvasHeight: dimensions.height,
            rotation: request.transform.rotation,
            mode: request.resizeMode ?? 'contain',
            allowUpscaling: request.allowUpscaling,
          });
          const destinationRect = Skia.XYWHRect(
            fitted.x,
            fitted.y,
            fitted.width,
            fitted.height,
          );
          const [rotation, scaleX, scaleY] = getCanonicalImageTransform(
            request.transform,
          );
          const centerX = dimensions.width / 2;
          const centerY = dimensions.height / 2;

          if (filterPaint && filter) {
            filterPaint.setImageFilter(filter);
            canvas.saveLayer(filterPaint);
          }
          canvas.save();
          canvas.translate(centerX, centerY);
          canvas.rotate((rotation.rotate * 180) / Math.PI, 0, 0);
          canvas.scale(scaleX.scaleX, scaleY.scaleY);
          canvas.translate(-centerX, -centerY);
          canvas.drawImageRect(sourceImage, sourceRect, destinationRect, paint);
          canvas.restore();
          if (filterPaint) canvas.restore();

          if (beautyFilter && request.beauty) {
            const beautyPaint = Skia.Paint();
            const clearPaint = Skia.Paint();
            const paths = createSkinMaskPaths(
              request.beauty.landmarks,
              destinationRect,
            );
            const maskFilter = Skia.MaskFilter.MakeBlur(
              BlurStyle.Normal,
              getSkinMaskFeather(destinationRect),
              true,
            );
            beautyPaint.setImageFilter(beautyFilter);
            clearPaint.setBlendMode(BlendMode.Clear);
            clearPaint.setMaskFilter(maskFilter);

            try {
              for (const path of paths) {
                const inversePath = path.copy();
                inversePath.setFillType(FillType.InverseEvenOdd);
                canvas.saveLayer();
                canvas.save();
                canvas.translate(centerX, centerY);
                canvas.rotate((rotation.rotate * 180) / Math.PI, 0, 0);
                canvas.scale(scaleX.scaleX, scaleY.scaleY);
                canvas.translate(-centerX, -centerY);
                canvas.saveLayer(beautyPaint);
                canvas.drawImageRect(
                  sourceImage,
                  sourceRect,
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
              paths.forEach((path) => path.dispose());
              maskFilter.dispose();
              clearPaint.dispose();
              beautyPaint.dispose();
            }
          }
          surface.flush();

          throwIfCancelled(request.signal);
          reportProgress(request, { stage: 'encoding', progress: 0.66 });
          const snapshot = surface.makeImageSnapshot();
          try {
            const qualities = request.maxFileSize
              ? getAdaptiveQualitySteps(
                  request.quality,
                  request.minimumQuality,
                )
              : [request.quality];
            for (const quality of qualities) {
              encoded = snapshot.encodeToBytes(
                formatMap[request.format],
                Math.round(quality * 100),
              );
              if (!request.maxFileSize || encoded.length <= request.maxFileSize) {
                break;
              }
            }
          } finally {
            snapshot.dispose();
          }
        } finally {
          filter?.dispose();
          beautyFilter?.dispose();
          filterPaint?.dispose();
          paint.dispose();
          surface.dispose();
        }
      } finally {
        sourceImage.dispose();
      }

      if (!encoded || encoded.length === 0) {
        throw new ImageProcessingError(
          'ENCODE_FAILED',
          `This device could not encode a ${request.format.toUpperCase()} image.`,
          true,
        );
      }

      throwIfCancelled(request.signal);
      reportProgress(request, { stage: 'saving', progress: 0.84 });
      const mimeType = getExportMimeType(request.format);
      const filename = sanitizeExportFilename(request.filename, request.format);
      const temporaryDirectory = ensureDirectory(Paths.cache, 'photo-recipe-exports');
      const permanentDirectory = ensureDirectory(Paths.document, 'exports');
      temporaryFile = createUniqueFile(temporaryDirectory, filename, mimeType);
      temporaryFile.write(encoded);
      const fileSize = temporaryFile.size;
      const permanentFile = createUniqueFile(
        permanentDirectory,
        filename,
        mimeType,
      );
      permanentFile.delete();

      throwIfCancelled(request.signal);
      const outputUri = await deliverExport(
        request,
        temporaryFile,
        permanentFile,
      ).catch((error: unknown) => {
        const code =
          request.destination === 'share' ? 'SHARE_FAILED' : 'SAVE_FAILED';
        throw toProcessingError(
          error,
          code,
          request.destination === 'share'
            ? 'The share sheet could not be opened.'
            : 'The exported image could not be saved.',
        );
      });

      if (request.destination === 'gallery' && temporaryFile.exists) {
        temporaryFile.delete();
      }
      temporaryFile = undefined;
      reportProgress(request, { stage: 'completed', progress: 1 });

      return {
        uri: outputUri,
        width: dimensions.width,
        height: dimensions.height,
        format: request.format,
        fileSize,
      };
    } catch (error) {
      throw toProcessingError(
        error,
        'RENDER_FAILED',
        'The image could not be exported.',
      );
    } finally {
      if (temporaryFile?.exists) temporaryFile.delete();
    }
  }
}

export const imageExportService: ImageExportService =
  new SkiaImageExportService();
