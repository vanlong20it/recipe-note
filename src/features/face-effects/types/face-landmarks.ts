export type Point = { x: number; y: number };

export type FaceLandmark = Point & { z: number };

export type FaceBoundingBox = Point & {
  width: number;
  height: number;
};

export type DetectedFace = {
  landmarks: FaceLandmark[];
  boundingBox: FaceBoundingBox;
};

export type FaceLandmarkerResult = {
  faces: DetectedFace[];
  frameWidth: number;
  frameHeight: number;
  rotationDegrees: 0 | 90 | 180 | 270;
  mirrored: boolean;
  timestampMs: number;
};

export interface CameraCoordinateMapper {
  framePointToPreview(point: Point): Point;
  previewPointToExport(point: Point): Point;
}
