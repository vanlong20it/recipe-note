import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon, TrashIcon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import type { RecipeImage } from '@/src/features/recipes/recipe-types';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { ImagePlus } from 'lucide-react-native';
import { memo, useCallback } from 'react';
import { StyleSheet } from 'react-native';

type RecipeImagesEditorProps = {
  readonly images: readonly RecipeImage[];
  readonly isPicking: boolean;
  readonly error?: string;
  readonly onAdd: () => void;
  readonly onRemove: (imageId: string) => void;
};

export function RecipeImagesEditor({
  images,
  isPicking,
  error,
  onAdd,
  onRemove,
}: RecipeImagesEditorProps) {
  const renderImage = useCallback(
    ({ item }: { item: RecipeImage }) => (
      <EditableImage image={item} onRemove={onRemove} />
    ),
    [onRemove]
  );

  return (
    <VStack space="md">
      <HStack className="items-center justify-between" space="md">
        <VStack className="flex-1" space="xs">
          <Heading size="xl" className="text-foreground">
            Sample photos
          </Heading>
          <Text size="sm" className="text-muted-foreground">
            {images.length > 0
              ? `${images.length} ${images.length === 1 ? 'photo' : 'photos'} added`
              : 'Show how this recipe looks in real shots.'}
          </Text>
        </VStack>
        {images.length > 0 ? (
          <Button
            size="sm"
            variant="outline"
            isDisabled={isPicking}
            onPress={onAdd}
          >
            <ButtonIcon as={ImagePlus} />
            <ButtonText>{isPicking ? 'Adding…' : 'Add photos'}</ButtonText>
          </Button>
        ) : null}
      </HStack>

      {images.length > 0 ? (
        <Box className="h-36">
          <FlashList
            horizontal
            data={images}
            keyExtractor={imageKeyExtractor}
            renderItem={renderImage}
            showsHorizontalScrollIndicator={false}
          />
        </Box>
      ) : (
        <Pressable
          className="rounded-3xl border border-border bg-card p-5 data-[active=true]:bg-muted"
          accessibilityLabel="Add sample photos"
          accessibilityRole="button"
          disabled={isPicking}
          onPress={onAdd}
        >
          <HStack className="items-center" space="md">
            <Box className="size-14 items-center justify-center rounded-2xl bg-primary/10">
              <Icon as={ImagePlus} size="xl" className="text-primary" />
            </Box>
            <VStack className="flex-1" space="xs">
              <Text bold className="text-foreground">
                {isPicking ? 'Opening photo library…' : 'Choose photos'}
              </Text>
              <Text size="sm" className="text-muted-foreground">
                Add one or more photos from your library.
              </Text>
            </VStack>
            <Box className="size-11 items-center justify-center rounded-full bg-primary">
              <Icon as={ImagePlus} size="sm" className="text-primary-foreground" />
            </Box>
          </HStack>
        </Pressable>
      )}

      {error ? (
        <Text size="sm" className="text-destructive">
          {error}
        </Text>
      ) : null}
    </VStack>
  );
}

type EditableImageProps = {
  readonly image: RecipeImage;
  readonly onRemove: (imageId: string) => void;
};

const EditableImage = memo(function EditableImage({
  image,
  onRemove,
}: EditableImageProps) {
  return (
    <Box className="mr-3 h-36 w-44 overflow-hidden rounded-3xl bg-muted">
      <Image
        accessibilityLabel="Recipe sample photo"
        cachePolicy="memory-disk"
        contentFit="cover"
        recyclingKey={image.id}
        source={image.thumbnailUri}
        style={styles.image}
        transition={180}
      />
      <Button
        size="icon"
        variant="ghost"
        className="absolute right-2 top-2 size-10 rounded-full border border-border bg-background/90"
        accessibilityLabel="Remove sample photo"
        onPress={() => onRemove(image.id)}
      >
        <ButtonIcon as={TrashIcon} className="text-destructive" />
      </Button>
    </Box>
  );
});

const styles = StyleSheet.create({
  image: {
    height: '100%',
    width: '100%',
  },
});

function imageKeyExtractor(image: RecipeImage) {
  return image.id;
}
