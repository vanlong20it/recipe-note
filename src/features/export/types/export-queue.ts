import type { ImageTransform } from '@/src/features/editor/types/editor-document';
import type {
  ImageExportRequest,
  ImageExportResult,
  ImageProcessingError,
} from '@/src/features/export/types/image-export';

export type ExportQueueItemStatus =
  | 'pending'
  | 'preparing'
  | 'rendering'
  | 'encoding'
  | 'saving'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type BatchSourceImage = {
  uri: string;
  width: number;
  height: number;
  filename: string;
};

export type PreparedImageExportRequest = Omit<
  ImageExportRequest,
  'signal' | 'onProgress'
>;

export type ExportQueueItem = BatchSourceImage & {
  id: string;
  transform: ImageTransform;
  request?: PreparedImageExportRequest;
  status: ExportQueueItemStatus;
  progress: number;
  output?: ImageExportResult;
  error?: ImageProcessingError;
};

export type ExportQueueErrorPolicy = 'skip' | 'stop';

export type ExportQueueSummary = {
  completed: number;
  failed: number;
  cancelled: number;
  total: number;
  totalOutputBytes: number;
};
