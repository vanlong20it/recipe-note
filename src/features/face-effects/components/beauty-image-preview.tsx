import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { getContainedImageRect } from '@/src/features/editor/engine/image-transform';
import {
  createSkinMaskPaths,
  getSkinMaskFeather,
} from '@/src/features/face-effects/engine/skin-mask';
import {
  createBeautyImageFilter,
} from '@/src/features/face-effects/shaders/beauty-filter';
import type { BeautyAdjustments } from '@/src/features/face-effects/types/beauty-filter';
import type { FaceLandmarkerResult } from '@/src/features/face-effects/types/face-landmarks';
import {
  BlurMask,
  Canvas,
  Group,
  Image,
  ImageFilter,
  Mask,
  Paint,
  Path,
  useImage,
} from '@shopify/react-native-skia';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, type LayoutChangeEvent } from 'react-native';

type BeautyImagePreviewProps = {
  sourceUri: string;
  sourceWidth: number;
  sourceHeight: number;
  landmarks: FaceLandmarkerResult;
  adjustments: BeautyAdjustments;
  showOriginal: boolean;
  onLayout?: (event: LayoutChangeEvent) => void;
};

export function BeautyImagePreview(props: BeautyImagePreviewProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [loadError, setLoadError] = useState(false);
  const image = useImage(props.sourceUri, () => setLoadError(true));
  const rect = useMemo(
    () =>
      getContainedImageRect(
        props.sourceWidth,
        props.sourceHeight,
        size.width,
        size.height,
        0,
      ),
    [props.sourceHeight, props.sourceWidth, size],
  );
  const paths = useMemo(
    () => createSkinMaskPaths(props.landmarks, rect),
    [props.landmarks, rect],
  );
  const beautyFilter = useMemo(
    () => createBeautyImageFilter(props.adjustments),
    [props.adjustments],
  );
  const feather = getSkinMaskFeather(rect);
  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      setSize({ width, height });
      props.onLayout?.(event);
    },
    [props.onLayout],
  );

  useEffect(
    () => () => {
      paths.forEach((path) => path.dispose());
    },
    [paths],
  );
  useEffect(
    () => () => beautyFilter.dispose(),
    [beautyFilter],
  );

  return (
    <Box
      className="flex-1 overflow-hidden rounded-3xl border border-border bg-black"
      onLayout={handleLayout}
    >
      <Canvas style={styles.canvas}>
        <Image image={image} fit="fill" rect={rect} />
        {!props.showOriginal
          ? paths.map((path, index) => (
              <Mask
                key={index}
                mask={
                  <Path path={path} color="white">
                    <BlurMask blur={feather} />
                  </Path>
                }
              >
                <Group
                  layer={
                    <Paint>
                      <ImageFilter filter={beautyFilter} />
                    </Paint>
                  }
                >
                  <Image image={image} fit="fill" rect={rect} />
                </Group>
              </Mask>
            ))
          : null}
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
