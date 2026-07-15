import {
  calculateQueueSummary,
  createBatchFilename,
  createExportQueueItem,
  updateExportQueueItem,
} from '@/src/features/export/utils/export-queue-utils';
import { expect, it } from '@jest/globals';

it('updates one queue item without changing order', () => {
  const first = createExportQueueItem(
    { uri: 'file://1.jpg', width: 10, height: 10, filename: '1.jpg' },
    0,
  );
  const second = createExportQueueItem(
    { uri: 'file://2.jpg', width: 10, height: 10, filename: '2.jpg' },
    1,
  );
  const items = updateExportQueueItem([first, second], second.id, {
    status: 'completed',
  });

  expect(items.map((item) => item.id)).toEqual([first.id, second.id]);
  expect(items[0]).toBe(first);
  expect(items[1].status).toBe('completed');
});

it('generates supported batch names and summarizes results', () => {
  expect(createBatchFilename('IMG_0001.JPG', 1, 'suffix', '_instagram')).toBe(
    'IMG_0001_instagram',
  );
  expect(createBatchFilename('IMG.JPG', 1, 'prefix-sequence', 'trip')).toBe(
    'trip-0002',
  );

  const item = createExportQueueItem(
    { uri: 'file://1.jpg', width: 10, height: 10, filename: '1.jpg' },
    0,
  );
  const summary = calculateQueueSummary([
    {
      ...item,
      status: 'completed',
      output: { uri: 'file://out.jpg', width: 10, height: 10, format: 'jpeg', fileSize: 42 },
    },
  ]);

  expect(summary).toEqual({
    completed: 1,
    failed: 0,
    cancelled: 0,
    total: 1,
    totalOutputBytes: 42,
  });
});
