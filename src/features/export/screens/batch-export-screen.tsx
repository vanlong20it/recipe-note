import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ArrowLeftIcon } from '@/components/ui/icon';
import { SafeAreaView } from '@/components/ui/safe-area-view';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import type { FlipAxis, RotationDirection } from '@/src/features/editor/engine/image-transform';
import {
  BatchExportSettings,
  type BatchCropMode,
} from '@/src/features/export/components/batch-export-settings';
import { ExportQueueItemCard } from '@/src/features/export/components/export-queue-item-card';
import {
  socialExportPresets,
  type SocialExportPreset,
} from '@/src/features/export/presets/social-export-presets';
import { pickBatchSourceImages } from '@/src/features/export/services/batch-image-picker';
import {
  cancelExportQueue,
  retryFailedExports,
  runExportQueue,
} from '@/src/features/export/services/export-queue-runner';
import { useExportQueueStore } from '@/src/features/export/stores/export-queue-store';
import type {
  ExportQueueItem,
  PreparedImageExportRequest,
} from '@/src/features/export/types/export-queue';
import type { ImageExportDestination } from '@/src/features/export/types/image-export';
import {
  calculateQueueSummary,
  createBatchFilename,
  type BatchNamingMode,
} from '@/src/features/export/utils/export-queue-utils';
import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { ImagePlus } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import type { ViewStyle } from 'react-native';

const listStyle: ViewStyle = { flex: 1 };
const listContentStyle = { paddingHorizontal: 20, paddingBottom: 32 };
const itemKey = (item: ExportQueueItem) => item.id;

export function BatchExportScreen() {
  const router = useRouter();
  const items = useExportQueueStore((state) => state.items);
  const isRunning = useExportQueueStore((state) => state.isRunning);
  const errorPolicy = useExportQueueStore((state) => state.errorPolicy);
  const addImages = useExportQueueStore((state) => state.addImages);
  const removeItem = useExportQueueStore((state) => state.removeItem);
  const rotateItem = useExportQueueStore((state) => state.rotateItem);
  const flipItem = useExportQueueStore((state) => state.flipItem);
  const prepareQueue = useExportQueueStore((state) => state.prepareQueue);
  const clearCompleted = useExportQueueStore((state) => state.clearCompleted);
  const clearAll = useExportQueueStore((state) => state.clearAll);
  const setErrorPolicy = useExportQueueStore((state) => state.setErrorPolicy);
  const [presetId, setPresetId] = useState('instagram-portrait');
  const [cropMode, setCropMode] =
    useState<BatchCropMode>('crop-to-fill');
  const [destination, setDestination] =
    useState<ImageExportDestination>('gallery');
  const [namingMode, setNamingMode] =
    useState<BatchNamingMode>('suffix');
  const [customName, setCustomName] = useState('_instagram');
  const [isPicking, setIsPicking] = useState(false);
  const [pickError, setPickError] = useState<string>();
  const preset: SocialExportPreset =
    socialExportPresets.find((item) => item.id === presetId) ??
    socialExportPresets[0];
  const summary = useMemo(() => calculateQueueSummary(items), [items]);
  const pendingItems = items.filter((item) => item.status === 'pending');
  const hasPreparedPending =
    pendingItems.length > 0 && pendingItems.every((item) => item.request);

  const goBack = useCallback(() => router.back(), [router]);
  const chooseImages = useCallback(async () => {
    setIsPicking(true);
    setPickError(undefined);
    try {
      addImages(await pickBatchSourceImages());
    } catch {
      setPickError('Could not open the selected photos.');
    } finally {
      setIsPicking(false);
    }
  }, [addImages]);
  const rotate = useCallback(
    (id: string, direction: RotationDirection) => rotateItem(id, direction),
    [rotateItem],
  );
  const flip = useCallback(
    (id: string, axis: FlipAxis) => flipItem(id, axis),
    [flipItem],
  );

  const startOrContinue = useCallback(() => {
    if (items.length === 0) return;
    if (hasPreparedPending) {
      void runExportQueue();
      return;
    }

    const requests = new Map<string, PreparedImageExportRequest>();
    items.forEach((item, index) => {
      requests.set(item.id, {
        sourceUri: item.uri,
        transform: item.transform,
        format: preset.format,
        quality: preset.quality,
        targetWidth: preset.width,
        targetHeight: preset.height,
        resizeMode:
          cropMode === 'keep-original'
            ? undefined
            : cropMode === 'crop-to-fill'
              ? 'cover'
              : 'contain',
        backgroundColor: '#ffffff',
        maxFileSize: preset.maxFileSize,
        minimumQuality: preset.maxFileSize ? 0.84 : undefined,
        destination,
        metadataPolicy: 'remove-all',
        filename: createBatchFilename(
          item.filename,
          index,
          namingMode,
          customName,
        ),
      });
    });
    prepareQueue(requests);
    void runExportQueue();
  }, [
    cropMode,
    customName,
    destination,
    hasPreparedPending,
    items,
    namingMode,
    prepareQueue,
    preset,
  ]);

  const retryFailed = useCallback(() => {
    void retryFailedExports();
  }, []);
  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ExportQueueItem>) => (
      <ExportQueueItemCard
        item={item}
        isQueueRunning={isRunning}
        onFlip={flip}
        onRemove={removeItem}
        onRotate={rotate}
      />
    ),
    [flip, isRunning, removeItem, rotate],
  );
  const header = (
    <VStack className="pb-5 pt-3" space="lg">
      <BatchExportSettings
        cropMode={cropMode}
        customName={customName}
        destination={destination}
        errorPolicy={errorPolicy}
        isDisabled={isRunning || hasPreparedPending}
        namingMode={namingMode}
        presetId={presetId}
        onCropModeChange={setCropMode}
        onCustomNameChange={setCustomName}
        onDestinationChange={setDestination}
        onErrorPolicyChange={setErrorPolicy}
        onNamingModeChange={setNamingMode}
        onPresetChange={setPresetId}
      />

      {items.length > 0 ? (
        <VStack className="rounded-2xl bg-muted p-4" space="sm">
          <Text bold className="text-foreground">
            {summary.completed} completed · {summary.failed} failed ·{' '}
            {summary.cancelled} cancelled
          </Text>
          <Text size="sm" className="text-muted-foreground">
            {summary.total} photos · {formatFileSize(summary.totalOutputBytes)} output
          </Text>
          <HStack space="sm">
            {summary.failed > 0 && !isRunning ? (
              <Button size="sm" variant="outline" onPress={retryFailed}>
                <ButtonText>Retry failed</ButtonText>
              </Button>
            ) : null}
            {summary.completed > 0 && !isRunning ? (
              <Button size="sm" variant="ghost" onPress={clearCompleted}>
                <ButtonText>Clear completed</ButtonText>
              </Button>
            ) : null}
          </HStack>
        </VStack>
      ) : null}

      {pickError ? (
        <Text size="sm" className="text-destructive">
          {pickError}
        </Text>
      ) : null}

      {items.length > 0 ? (
        <Button
          size="lg"
          variant={isRunning ? 'destructive' : 'default'}
          onPress={isRunning ? cancelExportQueue : startOrContinue}
        >
          <ButtonText>
            {isRunning
              ? 'Cancel queue'
              : hasPreparedPending
                ? 'Continue remaining'
                : summary.completed > 0
                  ? 'Export again'
                  : `Export ${items.length} photos`}
          </ButtonText>
        </Button>
      ) : null}

      <HStack className="items-center justify-between">
        <Heading size="xl" className="text-foreground">
          Photos ({items.length})
        </Heading>
        {items.length > 0 && !isRunning ? (
          <Button size="sm" variant="ghost" onPress={clearAll}>
            <ButtonText>Clear all</ButtonText>
          </Button>
        ) : null}
      </HStack>
    </VStack>
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <VStack className="flex-1">
        <HStack className="items-center px-4 py-3" space="sm">
          <Button
            size="icon"
            variant="ghost"
            className="min-h-11 min-w-11 rounded-full"
            accessibilityLabel="Go back"
            onPress={goBack}
          >
            <ButtonIcon as={ArrowLeftIcon} />
          </Button>
          <Heading size="lg" className="flex-1 text-foreground">
            Batch export
          </Heading>
          <Button
            size="sm"
            variant="outline"
            isDisabled={isPicking || isRunning}
            onPress={chooseImages}
          >
            <ButtonIcon as={ImagePlus} />
            <ButtonText>{isPicking ? 'Opening…' : 'Add photos'}</ButtonText>
          </Button>
        </HStack>

        <FlashList
          data={items}
          renderItem={renderItem}
          keyExtractor={itemKey}
          ItemSeparatorComponent={QueueSeparator}
          ListHeaderComponent={header}
          ListEmptyComponent={<EmptyQueue onChoose={chooseImages} />}
          contentContainerStyle={listContentStyle}
          style={listStyle}
          showsVerticalScrollIndicator={false}
        />
      </VStack>
    </SafeAreaView>
  );
}

function EmptyQueue({ onChoose }: { onChoose: () => void }) {
  return (
    <VStack className="items-center rounded-3xl bg-muted px-6 py-10" space="md">
      <Heading size="xl" className="text-foreground">
        Choose photos to export
      </Heading>
      <Text className="text-center text-muted-foreground">
        Photos stay in selection order and export one at a time.
      </Text>
      <Button size="lg" onPress={onChoose}>
        <ButtonIcon as={ImagePlus} />
        <ButtonText>Choose photos</ButtonText>
      </Button>
    </VStack>
  );
}

function QueueSeparator() {
  return <Box className="h-3" />;
}

function formatFileSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.round(bytes / 1024)} KB`;
}
