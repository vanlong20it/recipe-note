import type {
  CropTransform,
  ImageAdjustments,
  ImageTransform,
} from '@/src/features/editor/types/editor-document';
import type { BeautyRenderState } from '@/src/features/face-effects/types/beauty-filter';

export type ImageExportFormat = 'jpeg' | 'png' | 'webp';
export type ImageExportDestination = 'gallery' | 'share' | 'app-storage';
export type MetadataPolicy = 'keep' | 'remove-gps' | 'remove-all';
export type ImageExportResizeMode = 'contain' | 'cover';

export type ImageExportStage =
  | 'preparing'
  | 'rendering'
  | 'encoding'
  | 'saving'
  | 'completed';

export type ImageExportProgress = {
  stage: ImageExportStage;
  progress: number;
};

export type ImageExportRequest = {
  sourceUri: string;
  transform: ImageTransform;
  crop?: CropTransform;
  adjustments?: ImageAdjustments;
  beauty?: BeautyRenderState;
  format: ImageExportFormat;
  quality: number;
  targetWidth?: number;
  targetHeight?: number;
  resizeMode?: ImageExportResizeMode;
  backgroundColor?: string;
  maxFileSize?: number;
  minimumQuality?: number;
  destination: ImageExportDestination;
  metadataPolicy: MetadataPolicy;
  filename?: string;
  allowUpscaling?: boolean;
  signal?: AbortSignal;
  onProgress?: (progress: ImageExportProgress) => void;
};

export type ImageExportResult = {
  uri: string;
  width: number;
  height: number;
  format: ImageExportFormat;
  fileSize: number;
};

export type ImageProcessingErrorCode =
  | 'SOURCE_NOT_FOUND'
  | 'DECODE_FAILED'
  | 'RENDER_FAILED'
  | 'ENCODE_FAILED'
  | 'SAVE_FAILED'
  | 'SHARE_FAILED'
  | 'PERMISSION_DENIED'
  | 'INSUFFICIENT_STORAGE'
  | 'UNSUPPORTED_FORMAT'
  | 'CAMERA_UNAVAILABLE'
  | 'FACE_DETECTION_FAILED'
  | 'CANCELLED';

export class ImageProcessingError extends Error {
  readonly code: ImageProcessingErrorCode;
  readonly recoverable: boolean;
  override readonly cause?: unknown;

  constructor(
    code: ImageProcessingErrorCode,
    message: string,
    recoverable: boolean,
    cause?: unknown,
  ) {
    super(message);
    this.name = 'ImageProcessingError';
    this.code = code;
    this.recoverable = recoverable;
    this.cause = cause;
  }
}

export interface ImageExportService {
  exportImage(request: ImageExportRequest): Promise<ImageExportResult>;
}
