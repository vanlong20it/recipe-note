import { imageExportService } from '@/src/features/export/services/skia-image-export-service';
import type {
  ImageExportProgress,
  ImageExportRequest,
  ImageExportResult,
  ImageProcessingError,
} from '@/src/features/export/types/image-export';
import { useCallback, useRef, useState } from 'react';

type StartExportRequest = Omit<ImageExportRequest, 'signal' | 'onProgress'>;

export function useImageExport() {
  const controllerRef = useRef<AbortController | undefined>(undefined);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState<ImageExportProgress>();
  const [result, setResult] = useState<ImageExportResult>();
  const [error, setError] = useState<ImageProcessingError>();

  const startExport = useCallback(async (request: StartExportRequest) => {
    const controller = new AbortController();
    controllerRef.current = controller;
    setIsExporting(true);
    setProgress(undefined);
    setResult(undefined);
    setError(undefined);

    try {
      const nextResult = await imageExportService.exportImage({
        ...request,
        signal: controller.signal,
        onProgress: setProgress,
      });
      setResult(nextResult);
    } catch (caught) {
      setError(caught as ImageProcessingError);
    } finally {
      controllerRef.current = undefined;
      setIsExporting(false);
    }
  }, []);

  const cancelExport = useCallback(() => {
    controllerRef.current?.abort();
  }, []);

  const clearExportState = useCallback(() => {
    if (controllerRef.current) return;
    setProgress(undefined);
    setResult(undefined);
    setError(undefined);
  }, []);

  return {
    isExporting,
    progress,
    result,
    error,
    startExport,
    cancelExport,
    clearExportState,
  };
}
