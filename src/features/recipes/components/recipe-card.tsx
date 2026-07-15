import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { getWhiteBalanceLabel } from '@/src/features/recipes/settings/nikon-profile';
import { Image } from 'expo-image';
import { memo } from 'react';
import { StyleSheet } from 'react-native';

type RecipeCardProps = {
  readonly name: string;
  readonly id: string;
  readonly description: string;
  readonly whiteBalance: string | null;
  readonly wbAmberBlue: number;
  readonly wbGreenMagenta: number;
  readonly exposureCompensationFrom: number;
  readonly exposureCompensationTo: number;
  readonly previewImageUri: string | null;
  readonly onPress: (id: string) => void;
};

export const RecipeCard = memo(function RecipeCard({
  id,
  name,
  description,
  whiteBalance,
  wbAmberBlue,
  wbGreenMagenta,
  exposureCompensationFrom,
  exposureCompensationTo,
  previewImageUri,
  onPress,
}: RecipeCardProps) {
  return (
    <Pressable
      className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
      accessibilityLabel={`Open ${name}`}
      accessibilityRole="button"
      onPress={() => onPress(id)}
    >
      <HStack>
        <Box className="w-32 items-center justify-center overflow-hidden bg-muted">
          {previewImageUri ? (
            <Image
              accessibilityLabel={`${name} sample photo`}
              cachePolicy="memory-disk"
              contentFit="cover"
              recyclingKey={id}
              source={previewImageUri}
              style={styles.preview}
              transition={180}
            />
          ) : (
            <VStack className="items-center" space="xs">
              <Text size="4xl" bold className="text-muted-foreground/50">
                {name.charAt(0).toUpperCase()}
              </Text>
              <Text size="2xs" className="text-muted-foreground">
                No sample
              </Text>
            </VStack>
          )}
        </Box>

        <VStack className="flex-1 justify-between p-4">
          <VStack space="sm">
            <Text size="lg" bold className="text-foreground" numberOfLines={2}>
              {name}
            </Text>
            <Text size="sm" className="text-muted-foreground" numberOfLines={2}>
              {description || 'No note'}
            </Text>
          </VStack>

          <VStack space="xs">
            <HStack className="items-center justify-between" space="sm">
              <Text size="2xs" className="flex-1 text-right text-foreground" numberOfLines={2}>
                {getWhiteBalanceLabel(whiteBalance)} ·{' '}
                {formatWbAxis(wbAmberBlue, 'A', 'B')} ·{' '}
                {formatWbAxis(wbGreenMagenta, 'G', 'M')}
              </Text>
            </HStack>
            <HStack className="items-center justify-between" space="sm">
              <Text size="2xs" className="flex-1 text-right text-foreground" numberOfLines={1}>
                {formatExposureRange(
                  exposureCompensationFrom,
                  exposureCompensationTo
                )}
              </Text>
            </HStack>
          </VStack>
        </VStack>
      </HStack>
    </Pressable>
  );
});

function formatExposureRange(from: number, to: number) {
  if (from === to) return `${formatSigned(from)} EV`;
  return `${formatSigned(from)} → ${formatSigned(to)} EV`;
}

function formatSigned(value: number) {
  return value > 0 ? `+${value}` : String(value);
}

function formatWbAxis(value: number, positive: string, negative: string) {
  if (value === 0) return `${positive}0`;
  return value > 0 ? `${positive}${value}` : `${negative}${Math.abs(value)}`;
}

const styles = StyleSheet.create({
  preview: {
    ...StyleSheet.absoluteFillObject,
  },
});
