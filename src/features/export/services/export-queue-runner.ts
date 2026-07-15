import { imageExportService } from '@/src/features/export/services/skia-image-export-service';
import { useExportQueueStore } from '@/src/features/export/stores/export-queue-store';
import { ImageProcessingError } from '@/src/features/export/types/image-export';

let activeController: AbortController | undefined;
let isRunning = false;

export async function runExportQueue() {
  if (isRunning) return;
  isRunning = true;
  useExportQueueStore.getState().beginQueue();

  try {
    while (!useExportQueueStore.getState().isCancelled) {
      const item = useExportQueueStore
        .getState()
        .items.find((candidate) => candidate.status === 'pending');
      if (!item) break;

      const request = item.request;
      if (!request) {
        useExportQueueStore.getState().failItem(
          item.id,
          new ImageProcessingError(
            'RENDER_FAILED',
            'This queue item has not been prepared for export.',
            true,
          ),
        );
        if (useExportQueueStore.getState().errorPolicy === 'stop') break;
        continue;
      }

      activeController = new AbortController();
      useExportQueueStore.getState().beginItem(item.id);

      try {
        const output = await imageExportService.exportImage({
          ...request,
          signal: activeController.signal,
          onProgress: (progress) =>
            useExportQueueStore
              .getState()
              .updateItemProgress(item.id, progress),
        });
        useExportQueueStore.getState().completeItem(item.id, output);
      } catch (caught) {
        const error =
          caught instanceof ImageProcessingError
            ? caught
            : new ImageProcessingError(
                'RENDER_FAILED',
                'This image could not be exported.',
                true,
                caught,
              );
        useExportQueueStore.getState().failItem(item.id, error);
        if (useExportQueueStore.getState().errorPolicy === 'stop') break;
      } finally {
        activeController = undefined;
      }
    }
  } finally {
    isRunning = false;
    useExportQueueStore.getState().finishQueue();
  }
}

export function cancelExportQueue() {
  useExportQueueStore.getState().cancelQueue();
  activeController?.abort();
}

export function retryFailedExports() {
  useExportQueueStore.getState().retryFailed();
  return runExportQueue();
}
