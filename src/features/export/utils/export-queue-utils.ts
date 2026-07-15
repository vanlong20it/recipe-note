import { createDefaultImageTransform } from '@/src/features/editor/types/editor-document';
import type {
  BatchSourceImage,
  ExportQueueItem,
  ExportQueueSummary,
} from '@/src/features/export/types/export-queue';

export type BatchNamingMode =
  | 'original'
  | 'suffix'
  | 'prefix-sequence'
  | 'date-sequence';

export function createExportQueueItem(
  source: BatchSourceImage,
  index: number,
): ExportQueueItem {
  return {
    ...source,
    id: `batch-${Date.now().toString(36)}-${index}`,
    transform: createDefaultImageTransform(),
    status: 'pending',
    progress: 0,
  };
}

export function updateExportQueueItem(
  items: readonly ExportQueueItem[],
  id: string,
  patch: Partial<ExportQueueItem>,
) {
  return items.map((item) => (item.id === id ? { ...item, ...patch } : item));
}

export function createBatchFilename(
  filename: string,
  index: number,
  mode: BatchNamingMode,
  customValue: string,
) {
  const base = filename.replace(/\.[a-z0-9]+$/i, '') || 'photo';
  const sequence = String(index + 1).padStart(4, '0');
  const value = customValue.trim();

  if (mode === 'suffix') return `${base}${value || '_export'}`;
  if (mode === 'prefix-sequence') return `${value || 'photo'}-${sequence}`;
  if (mode === 'date-sequence') {
    return `${new Date().toISOString().slice(0, 10)}-${sequence}`;
  }
  return base;
}

export function calculateQueueSummary(
  items: readonly ExportQueueItem[],
): ExportQueueSummary {
  return items.reduce<ExportQueueSummary>(
    (summary, item) => ({
      completed: summary.completed + (item.status === 'completed' ? 1 : 0),
      failed: summary.failed + (item.status === 'failed' ? 1 : 0),
      cancelled: summary.cancelled + (item.status === 'cancelled' ? 1 : 0),
      total: summary.total + 1,
      totalOutputBytes: summary.totalOutputBytes + (item.output?.fileSize ?? 0),
    }),
    { completed: 0, failed: 0, cancelled: 0, total: 0, totalOutputBytes: 0 },
  );
}
