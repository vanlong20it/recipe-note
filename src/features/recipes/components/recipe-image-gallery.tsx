import { Box } from '@/components/ui/box';
import {
  ImageViewer,
  ImageViewerCloseButton,
  ImageViewerContent,
  ImageViewerCounter,
  ImageViewerTrigger,
} from '@/components/ui/image-viewer';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import type { RecipeImage } from '@/src/features/recipes/recipe-types';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';

type RecipeImageGalleryProps = {
  readonly images: readonly RecipeImage[];
  readonly recipeName: string;
};

export function RecipeImageGallery({
  images,
  recipeName,
}: RecipeImageGalleryProps) {
  const [selectedId, setSelectedId] = useState(images[0]?.id);
  const selectedImage =
    images.find((image) => image.id === selectedId) ?? images[0];
  const viewerImages = useMemo(
    () =>
      images.map((image, index) => ({
        url: image.uri,
        alt: `${recipeName} sample photo ${index + 1}`,
      })),
    [images, recipeName]
  );

  useEffect(() => {
    if (!images.some((image) => image.id === selectedId)) {
      setSelectedId(images[0]?.id);
    }
  }, [images, selectedId]);

  const renderThumbnail = useCallback(
    ({ item, index }: { item: RecipeImage; index: number }) => {
      const isSelected = item.id === selectedImage?.id;

      return (
        <Pressable
          className={`mr-3 size-20 overflow-hidden rounded-xl border-2 ${
            isSelected ? 'border-primary' : 'border-transparent'
          }`}
          accessibilityLabel={`Show sample photo ${index + 1}`}
          accessibilityRole="button"
          accessibilityState={{ selected: isSelected }}
          onPress={() => setSelectedId(item.id)}
        >
          <Image
            cachePolicy="memory-disk"
            contentFit="cover"
            recyclingKey={item.id}
            source={item.thumbnailUri}
            style={styles.thumbnail}
          />
        </Pressable>
      );
    },
    [selectedImage?.id]
  );

  if (!selectedImage) return null;

  const selectedIndex = images.findIndex(
    (image) => image.id === selectedImage.id
  );

  return (
    <VStack space="md">
      <ImageViewer
        key={selectedImage.id}
        images={viewerImages}
        initialIndex={Math.max(selectedIndex, 0)}
      >
        <ImageViewerTrigger
          accessibilityLabel={`Preview ${recipeName} sample photo`}
          accessibilityRole="button"
        >
          <Box className="overflow-hidden rounded-3xl bg-muted">
            <Image
              accessibilityLabel={`${recipeName} sample photo`}
              cachePolicy="memory-disk"
              contentFit="cover"
              source={selectedImage.uri}
              style={styles.hero}
              transition={180}
            />
          </Box>
        </ImageViewerTrigger>
        <ImageViewerContent>
          <ImageViewerCloseButton />
          {images.length > 1 ? <ImageViewerCounter /> : null}
        </ImageViewerContent>
      </ImageViewer>
      {images.length > 1 ? (
        <Box className="h-20">
          <FlashList
            horizontal
            data={images}
            keyExtractor={imageKeyExtractor}
            renderItem={renderThumbnail}
            showsHorizontalScrollIndicator={false}
          />
        </Box>
      ) : null}
      <Text size="xs" className="text-muted-foreground">
        {images.length === 1
          ? '1 sample photo'
          : `${images.length} sample photos`}
      </Text>
    </VStack>
  );
}

const styles = StyleSheet.create({
  hero: {
    aspectRatio: 4 / 3,
    width: '100%',
  },
  thumbnail: {
    height: '100%',
    width: '100%',
  },
});

function imageKeyExtractor(image: RecipeImage) {
  return image.id;
}
