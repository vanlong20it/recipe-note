import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { flipImageTransform, rotateImageTransform } from '@/src/features/editor/engine/image-transform';
import { createDefaultPhotoboothSlotCrop } from '@/src/features/photobooth/engine/photobooth-slot-transform';
import { PhotoboothFilteredImage } from '@/src/features/photobooth/components/photobooth-filtered-image';
import type {
  PhotoboothFilter,
  PhotoboothPhoto,
  PhotoboothSlotEdit,
} from '@/src/features/photobooth/types/photobooth';
import * as Haptics from 'expo-haptics';
import {
  ArrowLeft,
  ArrowRight,
  FlipHorizontal2,
  FlipVertical2,
  ImagePlus,
  RotateCw,
} from 'lucide-react-native';
import { useCallback, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

type PhotoboothSlotEditorProps = {
  index: number;
  slotAspectRatio: number;
  photo: PhotoboothPhoto;
  edit: PhotoboothSlotEdit;
  globalFilter: PhotoboothFilter;
  filters: PhotoboothFilter[];
  canMoveLeft: boolean;
  canMoveRight: boolean;
  onChange: (edit: PhotoboothSlotEdit) => void;
  onMove: (direction: -1 | 1) => void;
  onReplace: () => void;
  onRetake: () => void;
  onDone: () => void;
};

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(maximum, Math.max(minimum, value));

export function PhotoboothSlotEditor(props: PhotoboothSlotEditorProps) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const previewWidth = Math.min(340, screenWidth - 40);
  const previewHeight = Math.min(430, screenHeight * 0.48, previewWidth / props.slotAspectRatio);
  const translateX = useSharedValue(props.edit.crop.translateX * previewWidth);
  const translateY = useSharedValue(props.edit.crop.translateY * previewHeight);
  const startX = useSharedValue(translateX.value);
  const startY = useSharedValue(translateY.value);
  const scale = useSharedValue(props.edit.crop.scale);
  const startScale = useSharedValue(scale.value);

  const commitCrop = useCallback(
    (nextScale: number, x: number, y: number) => {
      props.onChange({
        ...props.edit,
        crop: {
          scale: nextScale,
          translateX: x / previewWidth,
          translateY: y / previewHeight,
        },
      });
    },
    [previewHeight, previewWidth, props],
  );

  const gesture = useMemo(
    () =>
      Gesture.Simultaneous(
        Gesture.Pan()
          .onBegin(() => {
            startX.value = translateX.value;
            startY.value = translateY.value;
          })
          .onUpdate((event) => {
            translateX.value = clamp(startX.value + event.translationX, -previewWidth, previewWidth);
            translateY.value = clamp(startY.value + event.translationY, -previewHeight, previewHeight);
          })
          .onEnd(() => {
            runOnJS(commitCrop)(scale.value, translateX.value, translateY.value);
          }),
        Gesture.Pinch()
          .onBegin(() => {
            startScale.value = scale.value;
          })
          .onUpdate((event) => {
            scale.value = clamp(startScale.value * event.scale, 1, 4);
          })
          .onEnd(() => {
            runOnJS(commitCrop)(scale.value, translateX.value, translateY.value);
          }),
      ),
    [commitCrop, previewHeight, previewWidth, scale, startScale, startX, startY, translateX, translateY],
  );
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));
  const previewEdit = useMemo(
    () => ({ ...props.edit, crop: createDefaultPhotoboothSlotCrop() }),
    [props.edit],
  );
  const activeFilter = props.edit.filter ?? props.globalFilter;

  const updateTransform = useCallback(
    (edit: PhotoboothSlotEdit) => {
      props.onChange(edit);
      void Haptics.selectionAsync();
    },
    [props],
  );

  return (
    <ScrollView className="flex-1" contentContainerClassName="items-center px-5 pb-10">
      <VStack className="w-full items-center" space="lg">
        <VStack className="items-center" space="xs">
          <Heading size="xl">Edit photo {props.index + 1}</Heading>
          <Text size="sm" className="text-center text-muted-foreground">
            Pinch to zoom and drag to reposition inside the frame.
          </Text>
        </VStack>

        <GestureDetector gesture={gesture}>
          <View style={[styles.preview, { width: previewWidth, height: previewHeight }]}>
            <Animated.View style={[StyleSheet.absoluteFillObject, animatedStyle]}>
              <PhotoboothFilteredImage
                uri={props.photo.thumbnailUri}
                width={props.photo.width}
                height={props.photo.height}
                adjustments={activeFilter.adjustments}
                edit={previewEdit}
              />
            </Animated.View>
          </View>
        </GestureDetector>

        <HStack className="w-full justify-center" space="sm">
          <ToolButton
            label="Rotate"
            icon={RotateCw}
            onPress={() => updateTransform({
              ...props.edit,
              transform: rotateImageTransform(props.edit.transform, 'right'),
            })}
          />
          <ToolButton
            label="Flip H"
            icon={FlipHorizontal2}
            onPress={() => updateTransform({
              ...props.edit,
              transform: flipImageTransform(props.edit.transform, 'horizontal'),
            })}
          />
          <ToolButton
            label="Flip V"
            icon={FlipVertical2}
            onPress={() => updateTransform({
              ...props.edit,
              transform: flipImageTransform(props.edit.transform, 'vertical'),
            })}
          />
        </HStack>

        <VStack className="w-full" space="sm">
          <Heading size="md">Filter for this photo</Heading>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space="sm">
              <Button
                size="sm"
                variant={props.edit.filter ? 'outline' : 'default'}
                onPress={() => props.onChange({ ...props.edit, filter: undefined })}
              >
                <ButtonText>Use {props.globalFilter.name}</ButtonText>
              </Button>
              {props.filters.map((filter) => (
                <Button
                  key={filter.id}
                  size="sm"
                  variant={props.edit.filter?.id === filter.id ? 'default' : 'outline'}
                  onPress={() => props.onChange({ ...props.edit, filter })}
                >
                  <ButtonText>{filter.name}</ButtonText>
                </Button>
              ))}
            </HStack>
          </ScrollView>
        </VStack>

        <HStack className="w-full" space="sm">
          <Button className="flex-1" variant="outline" onPress={props.onReplace}>
            <ButtonIcon as={ImagePlus} />
            <ButtonText>Gallery</ButtonText>
          </Button>
          <Button className="flex-1" variant="outline" onPress={props.onRetake}>
            <ButtonText>Retake</ButtonText>
          </Button>
        </HStack>

        <HStack className="w-full" space="sm">
          <Button className="flex-1" variant="outline" isDisabled={!props.canMoveLeft} onPress={() => props.onMove(-1)}>
            <ButtonIcon as={ArrowLeft} />
            <ButtonText>Move left</ButtonText>
          </Button>
          <Button className="flex-1" variant="outline" isDisabled={!props.canMoveRight} onPress={() => props.onMove(1)}>
            <ButtonText>Move right</ButtonText>
            <ButtonIcon as={ArrowRight} />
          </Button>
        </HStack>

        <Button className="w-full" size="lg" onPress={props.onDone}>
          <ButtonText>Done</ButtonText>
        </Button>
      </VStack>
    </ScrollView>
  );
}

function ToolButton(props: {
  label: string;
  icon: typeof RotateCw;
  onPress: () => void;
}) {
  return (
    <Pressable
      className="min-h-16 min-w-20 items-center justify-center rounded-2xl border border-border bg-card px-3"
      accessibilityRole="button"
      accessibilityLabel={props.label}
      onPress={props.onPress}
    >
      <Icon as={props.icon} className="text-foreground" />
      <Text size="xs" className="mt-1 font-medium">{props.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  preview: {
    overflow: 'hidden',
    borderRadius: 20,
    backgroundColor: '#111111',
  },
});
