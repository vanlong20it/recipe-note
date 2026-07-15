import { Box } from '@/components/ui/box';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import {
  getPictureControlLabel,
  getWhiteBalanceLabel,
} from '@/src/features/recipes/settings/nikon-profile';
import { memo } from 'react';

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

type RecipeCardProps = {
  readonly name: string;
  readonly id: string;
  readonly description: string;
  readonly cameraName: string;
  readonly pictureControl: string | null;
  readonly whiteBalance: string | null;
  readonly updatedAt: number;
  readonly onPress: (id: string) => void;
};

export const RecipeCard = memo(function RecipeCard({
  id,
  name,
  description,
  cameraName,
  pictureControl,
  whiteBalance,
  updatedAt,
  onPress,
}: RecipeCardProps) {
  return (
    <Pressable
      className="rounded-3xl"
      accessibilityLabel={`Open ${name}`}
      accessibilityRole="button"
      onPress={() => onPress(id)}
    >
      <Box className="rounded-3xl border border-border bg-card p-5 shadow-sm">
        <VStack space="lg">
        <HStack className="items-center justify-between" space="sm">
          <Box className="rounded-full bg-primary/10 px-3 py-1">
            <Text size="xs" bold className="text-primary">
              {getPictureControlLabel(pictureControl)}
            </Text>
          </Box>
          <Text size="xs" className="text-muted-foreground">
            {dateFormatter.format(updatedAt)}
          </Text>
        </HStack>
        <VStack space="sm">
          <Text size="xl" bold className="text-foreground">
            {name}
          </Text>
          {description ? (
            <Text size="sm" className="text-muted-foreground" numberOfLines={2}>
              {description}
            </Text>
          ) : null}
        </VStack>
        <Box className="h-px bg-border" />
        <HStack className="items-center justify-between" space="md">
          <Text size="xs" bold className="text-muted-foreground">
            {cameraName}
          </Text>
          <Text
            size="xs"
            className="flex-1 text-right text-muted-foreground"
            numberOfLines={1}
          >
            {getWhiteBalanceLabel(whiteBalance)}
          </Text>
        </HStack>
        </VStack>
      </Box>
    </Pressable>
  );
});
