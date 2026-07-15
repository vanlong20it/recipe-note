import type {
  ImageAdjustments,
  ImageTransform,
} from '@/src/features/editor/types/editor-document';
import type { BeautyPreset } from '@/src/features/face-effects/types/beauty-filter';

export type NormalizedRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PhotoboothLayout = {
  id: string;
  name: string;
  aspectRatio: number;
  slots: Array<{
    id: string;
    frame: NormalizedRect;
    borderRadius: number;
  }>;
};

export type CaptureState =
  | { status: 'idle' }
  | { status: 'preparing' }
  | { status: 'countdown'; remaining: number; slotIndex: number }
  | { status: 'capturing'; slotIndex: number }
  | { status: 'interval'; remaining: number; slotIndex: number }
  | { status: 'reviewing' }
  | { status: 'completed' }
  | { status: 'failed'; message: string };

export type PhotoboothPhoto = {
  id: string;
  uri: string;
  thumbnailUri: string;
  width: number;
  height: number;
  isMirrored: boolean;
};

export type PhotoboothFilter = {
  id: string;
  name: string;
  adjustments: ImageAdjustments;
};

export type PhotoboothSlotCrop = {
  scale: number;
  translateX: number;
  translateY: number;
};

export type PhotoboothSlotEdit = {
  transform: ImageTransform;
  crop: PhotoboothSlotCrop;
  filter?: PhotoboothFilter;
};

export type PhotoboothSticker = 'none' | 'heart' | 'star';
export type PhotoboothExportContent =
  | 'strip'
  | 'individuals'
  | 'strip-and-individuals';
export type PhotoboothExportFormat = 'jpeg' | 'png';
export type PhotoboothExportDestination = 'gallery' | 'share';
export type PhotoboothExportPresetId =
  | 'instagram-story'
  | 'instagram-feed'
  | 'square'
  | 'print'
  | 'original-layout';

export type PhotoboothSession = {
  id: string;
  layout: PhotoboothLayout;
  photos: PhotoboothPhoto[];
  slotEdits: PhotoboothSlotEdit[];
  filter: PhotoboothFilter;
  backgroundColor: string;
  caption: string;
  showDate: boolean;
  dateText: string;
  sticker: PhotoboothSticker;
  beauty?: BeautyPreset;
};

export type PhotoboothExportRequest = {
  session: PhotoboothSession;
  content: PhotoboothExportContent;
  format: PhotoboothExportFormat;
  destination: PhotoboothExportDestination;
  width: number;
  height: number;
  onProgress?: (completed: number, total: number) => void;
};

export type PhotoboothExportFile = {
  uri: string;
  width: number;
  height: number;
  fileSize: number;
};
