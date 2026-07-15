import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { toFilterUniforms } from '@/src/features/editor/engine/filter-adjustments';
import { getContainedImageRect } from '@/src/features/editor/engine/image-transform';
import { colorFilterRuntimeEffect } from '@/src/features/editor/shaders/color-filter';
import type { ImageAdjustments } from '@/src/features/editor/types/editor-document';
import {
  Canvas,
  Group,
  Image,
  Paint,
  RuntimeShader,
  useImage,
} from '@shopify/react-native-skia';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, type LayoutChangeEvent } from 'react-native';

type FilterImagePreviewProps = {
  sourceUri: string;
  sourceWidth: number;
  sourceHeight: number;
  adjustments: ImageAdjustments;
  showOriginal: boolean;
};

export function FilterImagePreview({
  sourceUri,
  sourceWidth,
  sourceHeight,
  adjustments,
  showOriginal,
}: FilterImagePreviewProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [loadError, setLoadError] = useState(false);
  const image = useImage(sourceUri, () => setLoadError(true));
  const rect = useMemo(
    () =>
      getContainedImageRect(
        sourceWidth,
        sourceHeight,
        size.width,
        size.height,
        0,
        0,
      ),
    [size, sourceHeight, sourceWidth],
  );
  const uniforms = useMemo(
    () => toFilterUniforms(adjustments, size.width, size.height),
    [adjustments, size],
  );
  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  }, []);

  return (
    <Box
      className="flex-1 overflow-hidden rounded-3xl border border-border bg-black"
      onLayout={handleLayout}
    >
      <Canvas style={styles.canvas}>
        <Group
          layer={
            showOriginal ? undefined : (
              <Paint>
                <RuntimeShader
                  source={colorFilterRuntimeEffect}
                  uniforms={uniforms}
                />
              </Paint>
            )
          }
        >
          <Image image={image} fit="fill" rect={rect} />
        </Group>
      </Canvas>
      {!image && !loadError ? (
        <Box className="absolute inset-0 items-center justify-center">
          <Text size="sm" className="text-white/70">Loading preview…</Text>
        </Box>
      ) : null}
      {loadError ? (
        <Box className="absolute inset-0 items-center justify-center px-6">
          <Text className="text-center text-white/70">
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
