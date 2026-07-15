import { Box } from '@/components/ui/box';
import { Button, ButtonIcon } from '@/components/ui/button';
import { HStack } from '@/components/ui/hstack';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import type { FlipAxis, RotationDirection } from '@/src/features/editor/engine/image-transform';
import type { ExportQueueItem } from '@/src/features/export/types/export-queue';
import { Image } from 'expo-image';
import {
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  Trash2,
} from 'lucide-react-native';
import { memo, useCallback } from 'react';
import { StyleSheet } from 'react-native';

type ExportQueueItemCardProps = {
  item: ExportQueueItem;
  isQueueRunning: boolean;
  onRotate: (id: string, direction: RotationDirection) => void;
  onFlip: (id: string, axis: FlipAxis) => void;
  onRemove: (id: string) => void;
};

const statusLabels = {
  pending: 'Ready',
  preparing: 'Preparing…',
  rendering: 'Rendering…',
  encoding: 'Encoding…',
  saving: 'Saving…',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
} as const;

export const ExportQueueItemCard = memo(function ExportQueueItemCard({
  item,
  isQueueRunning,
  onRotate,
  onFlip,
  onRemove,
}: ExportQueueItemCardProps) {
  const canTransform = item.status === 'pending' && !isQueueRunning;
  const isProcessing =
    item.status === 'preparing' ||
    item.status === 'rendering' ||
    item.status === 'encoding' ||
    item.status === 'saving';
  const rotateLeft = useCallback(
    () => onRotate(item.id, 'left'),
    [item.id, onRotate],
  );
  const rotateRight = useCallback(
    () => onRotate(item.id, 'right'),
    [item.id, onRotate],
  );
  const flipHorizontal = useCallback(
    () => onFlip(item.id, 'horizontal'),
    [item.id, onFlip],
  );
  const flipVertical = useCallback(
    () => onFlip(item.id, 'vertical'),
    [item.id, onFlip],
  );
  const remove = useCallback(() => onRemove(item.id), [item.id, onRemove]);

  return (
    <VStack className="rounded-3xl border border-border bg-card p-3" space="sm">
      <HStack className="items-center" space="md">
        <Box className="size-20 overflow-hidden rounded-2xl bg-muted">
          <Image
            accessibilityLabel={item.filename}
            cachePolicy="memory-disk"
            contentFit="cover"
            recyclingKey={item.id}
            source={item.uri}
            style={styles.image}
          />
        </Box>
        <VStack className="flex-1" space="xs">
          <Text bold isTruncated className="text-foreground">
            {item.filename}
          </Text>
          <Text size="sm" className="text-muted-foreground">
            {item.width} × {item.height} · {item.transform.rotation}°
            {item.transform.flipHorizontal ? ' · H flip' : ''}
            {item.transform.flipVertical ? ' · V flip' : ''}
          </Text>
          <Text
            size="sm"
            className={
              item.status === 'failed'
                ? 'text-destructive'
                : item.status === 'completed'
                  ? 'text-primary'
                  : 'text-muted-foreground'
            }
          >
            {item.error?.message ?? statusLabels[item.status]}
          </Text>
        </VStack>
        <Button
          size="icon"
          variant="ghost"
          className="min-h-11 min-w-11 rounded-full"
          accessibilityLabel={`Remove ${item.filename}`}
          isDisabled={isProcessing || isQueueRunning}
          onPress={remove}
        >
          <ButtonIcon as={Trash2} />
        </Button>
      </HStack>

      {isProcessing ? (
        <Progress value={item.progress * 100}>
          <ProgressFilledTrack />
        </Progress>
      ) : null}

      <HStack className="justify-between">
        <TransformButton
          accessibilityLabel="Rotate left"
          icon={RotateCcw}
          isDisabled={!canTransform}
          onPress={rotateLeft}
        />
        <TransformButton
          accessibilityLabel="Rotate right"
          icon={RotateCw}
          isDisabled={!canTransform}
          onPress={rotateRight}
        />
        <TransformButton
          accessibilityLabel="Flip horizontal"
          icon={FlipHorizontal2}
          isDisabled={!canTransform}
          onPress={flipHorizontal}
        />
        <TransformButton
          accessibilityLabel="Flip vertical"
          icon={FlipVertical2}
          isDisabled={!canTransform}
          onPress={flipVertical}
        />
      </HStack>
    </VStack>
  );
});

type TransformButtonProps = {
  accessibilityLabel: string;
  icon: typeof RotateCcw;
  isDisabled: boolean;
  onPress: () => void;
};

function TransformButton({
  accessibilityLabel,
  icon,
  isDisabled,
  onPress,
}: TransformButtonProps) {
  return (
    <Button
      size="icon"
      variant="ghost"
      className="min-h-11 min-w-11 rounded-full"
      accessibilityLabel={accessibilityLabel}
      isDisabled={isDisabled}
      onPress={onPress}
    >
      <ButtonIcon as={icon} />
    </Button>
  );
}

const styles = StyleSheet.create({ image: StyleSheet.absoluteFillObject });
