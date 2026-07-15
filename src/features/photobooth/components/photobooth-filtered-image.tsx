import { toFilterUniforms } from '@/src/features/editor/engine/filter-adjustments';
import { colorFilterRuntimeEffect } from '@/src/features/editor/shaders/color-filter';
import type { ImageAdjustments } from '@/src/features/editor/types/editor-document';
import { createDefaultPhotoboothSlotEdit, getSlotPhotoGeometry } from '@/src/features/photobooth/engine/photobooth-slot-transform';
import type { PhotoboothSlotEdit } from '@/src/features/photobooth/types/photobooth';
import {
  Canvas,
  Group,
  Image,
  Paint,
  RuntimeShader,
  useImage,
} from '@shopify/react-native-skia';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';

export function PhotoboothFilteredImage(props: {
  uri: string;
  width: number;
  height: number;
  adjustments: ImageAdjustments;
  edit?: PhotoboothSlotEdit;
}) {
  const image = useImage(props.uri);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const rect = useMemo(() => {
    const edit = props.edit ?? createDefaultPhotoboothSlotEdit();
    const geometry = getSlotPhotoGeometry({
      sourceWidth: props.width,
      sourceHeight: props.height,
      frameWidth: size.width,
      frameHeight: size.height,
      rotation: edit.transform.rotation,
      crop: edit.crop,
    });
    return {
      x: (size.width - geometry.width) / 2,
      y: (size.height - geometry.height) / 2,
      width: geometry.width,
      height: geometry.height,
      translateX: geometry.translateX,
      translateY: geometry.translateY,
      edit,
    };
  }, [props.edit, props.height, props.width, size]);
  const uniforms = useMemo(
    () => toFilterUniforms(props.adjustments, size.width, size.height),
    [props.adjustments, size],
  );
  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  }, []);

  return (
    <View style={styles.canvas} onLayout={onLayout}>
      <Canvas style={styles.canvas}>
        <Group clip={{ x: 0, y: 0, width: size.width, height: size.height }}>
          <Group transform={[{ translateX: rect.translateX }, { translateY: rect.translateY }]}>
            <Group
              origin={{ x: size.width / 2, y: size.height / 2 }}
              transform={[
                { rotate: (rect.edit.transform.rotation * Math.PI) / 180 },
                { scaleX: rect.edit.transform.flipHorizontal ? -1 : 1 },
                { scaleY: rect.edit.transform.flipVertical ? -1 : 1 },
              ]}
              layer={
                <Paint>
                  <RuntimeShader source={colorFilterRuntimeEffect} uniforms={uniforms} />
                </Paint>
              }
            >
              <Image
                image={image}
                rect={{ x: rect.x, y: rect.y, width: rect.width, height: rect.height }}
                fit="fill"
              />
            </Group>
          </Group>
        </Group>
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: StyleSheet.absoluteFillObject,
});
