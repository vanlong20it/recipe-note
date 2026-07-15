import { useExportQueueStore } from '@/src/features/export/stores/export-queue-store';
import { beforeEach, expect, it } from '@jest/globals';

beforeEach(() => {
  useExportQueueStore.setState({
    items: [],
    activeItemId: undefined,
    isRunning: false,
    isCancelled: false,
  });
});

it('cancels pending queue items without changing their order', () => {
  const store = useExportQueueStore.getState();
  store.addImages([
    { uri: 'file://1.jpg', width: 10, height: 10, filename: '1.jpg' },
    { uri: 'file://2.jpg', width: 10, height: 10, filename: '2.jpg' },
  ]);
  const ids = useExportQueueStore.getState().items.map((item) => item.id);

  useExportQueueStore.getState().cancelQueue();

  expect(useExportQueueStore.getState().items.map((item) => item.id)).toEqual(ids);
  expect(useExportQueueStore.getState().items.map((item) => item.status)).toEqual([
    'cancelled',
    'cancelled',
  ]);
});
