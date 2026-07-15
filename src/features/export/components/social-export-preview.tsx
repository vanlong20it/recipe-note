import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { getCanonicalImageTransform } from '@/src/features/editor/engine/image-transform';
import type { ImageTransform } from '@/src/features/editor/types/editor-document';
import type { SocialSafeArea } from '@/src/features/export/presets/social-export-presets';
import type { ImageExportResizeMode } from '@/src/features/export/types/image-export';
import { calculateImageFitRect } from '@/src/features/export/utils/social-export-utils';
import { Canvas, Group, Image, vec, useImage } from '@shopify/react-native-skia';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, type LayoutChangeEvent } from 'react-native';

type SocialExportPreviewProps = {
  sourceUri: string;
  sourceWidth: number;
  sourceHeight: number;
  outputWidth: number;
  outputHeight: number;
  transform: ImageTransform;
  resizeMode: ImageExportResizeMode;
  safeArea?: SocialSafeArea;
};

const maxPreviewHeight = 240;

export function SocialExportPreview({
  sourceUri,
  sourceWidth,
  sourceHeight,
  outputWidth,
  outputHeight,
  transform,
  resizeMode,
  safeArea,
}: SocialExportPreviewProps) {
  const [containerWidth, setContainerWidth] = useState(0);
  const image = useImage(sourceUri);
  const aspectRatio = outputWidth / outputHeight;
  const previewWidth = Math.min(containerWidth, maxPreviewHeight * aspectRatio);
  const previewHeight = previewWidth / aspectRatio;
  const scaleX = previewWidth / outputWidth;
  const scaleY = previewHeight / outputHeight;
  const decodedWidth = image?.width() ?? sourceWidth;
  const decodedHeight = image?.height() ?? sourceHeight;
  const outputRect = useMemo(
    () =>
      calculateImageFitRect({
        sourceWidth: decodedWidth,
        sourceHeight: decodedHeight,
        canvasWidth: outputWidth,
        canvasHeight: outputHeight,
        rotation: transform.rotation,
        mode: resizeMode,
      }),
    [
      decodedHeight,
      decodedWidth,
      outputHeight,
      outputWidth,
      resizeMode,
      transform.rotation,
    ],
  );
  const rect = useMemo(
    () => ({
      x: outputRect.x * scaleX,
      y: outputRect.y * scaleY,
      width: outputRect.width * scaleX,
      height: outputRect.height * scaleY,
    }),
    [outputRect, scaleX, scaleY],
  );
  const canonicalTransform = useMemo(
    () => getCanonicalImageTransform(transform),
    [transform],
  );
  const origin = useMemo(
    () => vec(previewWidth / 2, previewHeight / 2),
    [previewHeight, previewWidth],
  );
  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width);
  }, []);

  return (
    <Box className="w-full items-center" onLayout={handleLayout}>
      <Box
        className="overflow-hidden rounded-xl border border-border"
        style={{
          width: previewWidth,
          height: previewHeight,
          backgroundColor: '#ffffff',
        }}
      >
        <Canvas style={StyleSheet.absoluteFill}>
          <Group origin={origin} transform={canonicalTransform}>
            <Image image={image} fit="fill" rect={rect} />
          </Group>
        </Canvas>
        {safeArea ? (
          <>
            <Box
              className="absolute left-0 right-0 top-0 bg-foreground/30"
              style={{ height: safeArea.top * scaleY }}
            />
            <Box
              className="absolute bottom-0 left-0 right-0 bg-foreground/30"
              style={{ height: safeArea.bottom * scaleY }}
            />
            <Box
              className="absolute left-0 bg-foreground/30"
              style={{
                top: safeArea.top * scaleY,
                bottom: safeArea.bottom * scaleY,
                width: safeArea.left * scaleX,
              }}
            />
            <Box
              className="absolute right-0 bg-foreground/30"
              style={{
                top: safeArea.top * scaleY,
                bottom: safeArea.bottom * scaleY,
                width: safeArea.right * scaleX,
              }}
            />
            <Text
              size="2xs"
              bold
              className="absolute left-2 top-2 text-primary-foreground"
            >
              SAFE AREA GUIDE
            </Text>
          </>
        ) : null}
      </Box>
    </Box>
  );
}
