import {
  flipImageTransform,
  rotateImageTransform,
  type FlipAxis,
  type RotationDirection,
} from '@/src/features/editor/engine/image-transform';
import type {
  BatchSourceImage,
  ExportQueueErrorPolicy,
  ExportQueueItem,
  PreparedImageExportRequest,
} from '@/src/features/export/types/export-queue';
import type {
  ImageExportProgress,
  ImageExportResult,
  ImageProcessingError,
} from '@/src/features/export/types/image-export';
import {
  createExportQueueItem,
  updateExportQueueItem,
} from '@/src/features/export/utils/export-queue-utils';
import { create } from 'zustand';

type ExportQueueState = {
  items: ExportQueueItem[];
  activeItemId?: string;
  isRunning: boolean;
  isCancelled: boolean;
  errorPolicy: ExportQueueErrorPolicy;
  addImages: (images: BatchSourceImage[]) => void;
  removeItem: (id: string) => void;
  rotateItem: (id: string, direction: RotationDirection) => void;
  flipItem: (id: string, axis: FlipAxis) => void;
  prepareQueue: (requests: ReadonlyMap<string, PreparedImageExportRequest>) => void;
  beginQueue: () => void;
  beginItem: (id: string) => void;
  updateItemProgress: (id: string, progress: ImageExportProgress) => void;
  completeItem: (id: string, output: ImageExportResult) => void;
  failItem: (id: string, error: ImageProcessingError) => void;
  cancelQueue: () => void;
  finishQueue: () => void;
  retryFailed: () => void;
  clearCompleted: () => void;
  clearAll: () => void;
  setErrorPolicy: (policy: ExportQueueErrorPolicy) => void;
};

const progressStatus = {
  preparing: 'preparing',
  rendering: 'rendering',
  encoding: 'encoding',
  saving: 'saving',
  completed: 'saving',
} as const;

export const useExportQueueStore = create<ExportQueueState>((set, get) => ({
  items: [],
  isRunning: false,
  isCancelled: false,
  errorPolicy: 'skip',

  addImages: (images) =>
    set((state) => {
      const existingUris = new Set(state.items.map((item) => item.uri));
      const additions = images
        .filter((image) => !existingUris.has(image.uri))
        .map((image, index) =>
          createExportQueueItem(image, state.items.length + index),
        );
      return { items: [...state.items, ...additions] };
    }),

  removeItem: (id) => {
    if (get().activeItemId === id) return;
    set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
  },

  rotateItem: (id, direction) =>
    set((state) => ({
      items: state.items.map((item) => {
        if (item.id !== id || item.status !== 'pending') return item;
        const transform = rotateImageTransform(item.transform, direction);
        return {
          ...item,
          transform,
          request: item.request ? { ...item.request, transform } : undefined,
        };
      }),
    })),

  flipItem: (id, axis) =>
    set((state) => ({
      items: state.items.map((item) => {
        if (item.id !== id || item.status !== 'pending') return item;
        const transform = flipImageTransform(item.transform, axis);
        return {
          ...item,
          transform,
          request: item.request ? { ...item.request, transform } : undefined,
        };
      }),
    })),

  prepareQueue: (requests) =>
    set((state) => ({
      activeItemId: undefined,
      isCancelled: false,
      items: state.items.map((item) => ({
        ...item,
        request: requests.get(item.id),
        status: 'pending',
        progress: 0,
        output: undefined,
        error: undefined,
      })),
    })),

  beginQueue: () => set({ isCancelled: false, isRunning: true }),
  beginItem: (id) =>
    set((state) => ({
      activeItemId: id,
      items: updateExportQueueItem(state.items, id, {
        status: 'preparing',
        progress: 0,
        error: undefined,
      }),
    })),
  updateItemProgress: (id, progress) =>
    set((state) => ({
      items: updateExportQueueItem(state.items, id, {
        status: progressStatus[progress.stage],
        progress: progress.progress,
      }),
    })),
  completeItem: (id, output) =>
    set((state) => ({
      activeItemId: state.activeItemId === id ? undefined : state.activeItemId,
      items: updateExportQueueItem(state.items, id, {
        status: 'completed',
        progress: 1,
        output,
      }),
    })),
  failItem: (id, error) =>
    set((state) => ({
      activeItemId: state.activeItemId === id ? undefined : state.activeItemId,
      items: updateExportQueueItem(state.items, id, {
        status: error.code === 'CANCELLED' ? 'cancelled' : 'failed',
        error,
      }),
    })),
  cancelQueue: () =>
    set((state) => ({
      isCancelled: true,
      items: state.items.map((item) =>
        item.status === 'pending'
          ? { ...item, status: 'cancelled', progress: 0 }
          : item,
      ),
    })),
  finishQueue: () => set({ activeItemId: undefined, isRunning: false }),
  retryFailed: () =>
    set((state) => ({
      isCancelled: false,
      items: state.items.map((item) =>
        item.status === 'failed'
          ? { ...item, status: 'pending', progress: 0, error: undefined }
          : item,
      ),
    })),
  clearCompleted: () =>
    set((state) => ({
      items: state.items.filter((item) => item.status !== 'completed'),
    })),
  clearAll: () => {
    if (get().isRunning) return;
    set({
      items: [],
      activeItemId: undefined,
      isRunning: false,
      isCancelled: false,
    });
  },
  setErrorPolicy: (errorPolicy) => set({ errorPolicy }),
}));
