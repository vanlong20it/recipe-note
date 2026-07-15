import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import {
  getCanonicalImageTransform,
  getContainedImageRect,
} from '@/src/features/editor/engine/image-transform';
import type { ImageTransform } from '@/src/features/editor/types/editor-document';
import {
  Canvas,
  Group,
  Image,
  vec,
  useImage,
} from '@shopify/react-native-skia';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, type LayoutChangeEvent } from 'react-native';

type ImageTransformPreviewProps = {
  sourceUri: string;
  sourceWidth: number;
  sourceHeight: number;
  transform: ImageTransform;
};

const previewInset = 16;

export function ImageTransformPreview({
  sourceUri,
  sourceWidth,
  sourceHeight,
  transform,
}: ImageTransformPreviewProps) {
  const [previewSize, setPreviewSize] = useState({ width: 0, height: 0 });
  const [loadError, setLoadError] = useState(false);
  const handleImageError = useCallback(() => setLoadError(true), []);
  const image = useImage(sourceUri, handleImageError);
  const decodedWidth = image?.width() ?? sourceWidth;
  const decodedHeight = image?.height() ?? sourceHeight;
  const imageRect = useMemo(
    () =>
      getContainedImageRect(
        decodedWidth,
        decodedHeight,
        previewSize.width,
        previewSize.height,
        transform.rotation,
        previewInset,
      ),
    [decodedHeight, decodedWidth, previewSize, transform.rotation],
  );
  const canonicalTransform = useMemo(
    () => getCanonicalImageTransform(transform),
    [transform],
  );
  const origin = useMemo(
    () => vec(previewSize.width / 2, previewSize.height / 2),
    [previewSize],
  );

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setPreviewSize({ width, height });
  }, []);

  return (
    <Box
      className="flex-1 overflow-hidden rounded-3xl border border-border bg-muted"
      onLayout={handleLayout}
    >
      <Canvas style={styles.canvas}>
        <Group origin={origin} transform={canonicalTransform}>
          <Image image={image} fit="fill" rect={imageRect} />
        </Group>
      </Canvas>
      {!image && !loadError ? (
        <Box className="absolute inset-0 items-center justify-center">
          <Text size="sm" className="text-muted-foreground">
            Loading preview…
          </Text>
        </Box>
      ) : null}
      {loadError ? (
        <Box className="absolute inset-0 items-center justify-center px-6">
          <Text className="text-center text-muted-foreground">
            This image could not be decoded.
          </Text>
        </Box>
      ) : null}
    </Box>
  );
}

const styles = StyleSheet.create({
  canvas: StyleSheet.absoluteFillObject,
});
