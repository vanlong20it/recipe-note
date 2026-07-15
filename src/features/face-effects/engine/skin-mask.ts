import type {
  DetectedFace,
  FaceLandmark,
  FaceLandmarkerResult,
} from '@/src/features/face-effects/types/face-landmarks';
import {
  FillType,
  Skia,
  type SkPath,
  type SkRect,
} from '@shopify/react-native-skia';

const FACE_OVAL = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365,
  379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93,
  234, 127, 162, 21, 54, 103, 67, 109,
] as const;
const LEFT_EYE = [
  263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387,
  388, 466,
] as const;
const RIGHT_EYE = [
  33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160,
  161, 246,
] as const;
const LEFT_BROW = [276, 283, 282, 295, 285, 300, 293, 334, 296, 336] as const;
const RIGHT_BROW = [46, 53, 52, 65, 55, 70, 63, 105, 66, 107] as const;
const LIPS = [
  61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269,
  267, 0, 37, 39, 40, 185, 78, 95, 88, 178, 87, 14, 317, 402, 318,
  324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191,
] as const;

function toCanvasPoint(landmark: FaceLandmark, rect: SkRect) {
  'worklet';
  return {
    x: rect.x + landmark.x * rect.width,
    y: rect.y + landmark.y * rect.height,
  };
}

function getLandmarks(face: DetectedFace, indices: readonly number[]) {
  'worklet';
  return indices.flatMap((index) => {
    const landmark = face.landmarks[index];
    return landmark ? [landmark] : [];
  });
}

function addExclusionOvalFromLandmarks(
  path: SkPath,
  landmarks: FaceLandmark[],
  rect: SkRect,
  paddingX: number,
  paddingY: number,
) {
  'worklet';
  const points = landmarks.map((point) => toCanvasPoint(point, rect));
  if (points.length === 0) return;

  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const width = Math.max(1, maxX - minX);
  const height = Math.max(1, maxY - minY);

  path.addOval(
    Skia.XYWHRect(
      minX - width * paddingX,
      minY - height * paddingY,
      width * (1 + paddingX * 2),
      height * (1 + paddingY * 2),
    ),
  );
}

function addExclusionOval(
  path: SkPath,
  face: DetectedFace,
  indices: readonly number[],
  rect: SkRect,
  paddingX: number,
  paddingY: number,
) {
  'worklet';
  addExclusionOvalFromLandmarks(
    path,
    getLandmarks(face, indices),
    rect,
    paddingX,
    paddingY,
  );
}

export function createSkinMaskPath(face: DetectedFace, rect: SkRect) {
  'worklet';
  const path = Skia.Path.Make();
  const oval = getLandmarks(face, FACE_OVAL).map((point) =>
    toCanvasPoint(point, rect),
  );

  if (oval.length !== FACE_OVAL.length) return path;

  path.addPoly(oval, true);
  addExclusionOval(path, face, LEFT_EYE, rect, 0.12, 0.45);
  addExclusionOval(path, face, RIGHT_EYE, rect, 0.12, 0.45);
  addExclusionOval(path, face, LEFT_BROW, rect, 0.12, 0.5);
  addExclusionOval(path, face, RIGHT_BROW, rect, 0.12, 0.5);
  addExclusionOval(path, face, LIPS, rect, 0.08, 0.18);
  path.setFillType(FillType.EvenOdd);
  return path;
}

export function createSkinMaskPaths(
  result: FaceLandmarkerResult,
  rect: SkRect,
) {
  'worklet';
  return result.faces.map((face) => createSkinMaskPath(face, rect));
}

export function getSkinMaskFeather(rect: SkRect) {
  'worklet';
  return Math.max(2, Math.min(rect.width, rect.height) * 0.008);
}

function interpolateLandmark(
  previous: FaceLandmark | undefined,
  current: FaceLandmark,
  progress: number,
): FaceLandmark {
  'worklet';
  if (!previous) return current;
  return {
    x: previous.x + (current.x - previous.x) * progress,
    y: previous.y + (current.y - previous.y) * progress,
    z: previous.z + (current.z - previous.z) * progress,
  };
}

function getInterpolatedLandmarks(
  previous: DetectedFace | undefined,
  current: DetectedFace,
  indices: readonly number[],
  progress: number,
) {
  'worklet';
  return indices.flatMap((index) => {
    const landmark = current.landmarks[index];
    if (!landmark) return [];
    return [
      interpolateLandmark(previous?.landmarks[index], landmark, progress),
    ];
  });
}

function createInterpolatedSkinMaskPath(
  previous: DetectedFace | undefined,
  current: DetectedFace,
  progress: number,
  rect: SkRect,
) {
  'worklet';
  const path = Skia.Path.Make();
  const oval = getInterpolatedLandmarks(
    previous,
    current,
    FACE_OVAL,
    progress,
  ).map((point) => toCanvasPoint(point, rect));
  if (oval.length !== FACE_OVAL.length) return path;

  path.addPoly(oval, true);
  const exclusions = [
    [LEFT_EYE, 0.12, 0.45],
    [RIGHT_EYE, 0.12, 0.45],
    [LEFT_BROW, 0.12, 0.5],
    [RIGHT_BROW, 0.12, 0.5],
    [LIPS, 0.08, 0.18],
  ] as const;
  for (const [indices, paddingX, paddingY] of exclusions) {
    addExclusionOvalFromLandmarks(
      path,
      getInterpolatedLandmarks(previous, current, indices, progress),
      rect,
      paddingX,
      paddingY,
    );
  }
  path.setFillType(FillType.EvenOdd);
  return path;
}

export function createInterpolatedSkinMaskPaths(
  previous: FaceLandmarkerResult | undefined,
  current: FaceLandmarkerResult,
  progress: number,
  rect: SkRect,
) {
  'worklet';
  const safeProgress = Math.max(0, Math.min(1, progress));
  return current.faces.map((face, index) =>
    createInterpolatedSkinMaskPath(
      previous?.faces[index],
      face,
      safeProgress,
      rect,
    ),
  );
}
