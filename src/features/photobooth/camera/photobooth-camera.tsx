import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ArrowLeftIcon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { captureStateReducer } from '@/src/features/photobooth/camera/capture-state';
import { persistCapturedPhoto } from '@/src/features/photobooth/services/photobooth-files';
import { useRealtimeBeautyFrameProcessor } from '@/src/features/face-effects/hooks/use-realtime-beauty-frame-processor';
import {
  BEAUTY_PRESETS,
  createDefaultBeautyAdjustments,
  type BeautyPreset,
} from '@/src/features/face-effects/types/beauty-filter';
import type {
  CaptureState,
  PhotoboothLayout,
  PhotoboothPhoto,
} from '@/src/features/photobooth/types/photobooth';
import { useIsFocused } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import * as Linking from 'expo-linking';
import {
  Camera,
  useCameraDevice,
  useCameraFormat,
  useCameraPermission,
} from 'react-native-vision-camera';
import { CameraIcon, RefreshCw, Sparkles, SwitchCamera } from 'lucide-react-native';
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { AppState, ScrollView, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

type PhotoboothCameraProps = {
  sessionId: string;
  layout: PhotoboothLayout;
  countdown: number;
  interval: number;
  retakeIndex?: number;
  initialBeauty?: BeautyPreset;
  onBack: () => void;
  onComplete: (photos: PhotoboothPhoto[], beauty?: BeautyPreset) => void;
};

const sleep = (milliseconds: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, milliseconds));
const noBeauty = createDefaultBeautyAdjustments();

export function PhotoboothCamera(props: PhotoboothCameraProps) {
  const camera = useRef<Camera>(null);
  const [position, setPosition] = useState<'front' | 'back'>('front');
  const [flash, setFlash] = useState<'off' | 'auto'>('off');
  const [appState, setAppState] = useState(AppState.currentState);
  const [beauty, setBeauty] = useState<BeautyPreset | undefined>(
    props.initialBeauty,
  );
  const [state, dispatch] = useReducer(captureStateReducer, { status: 'idle' });
  const cancelled = useRef(false);
  const photos = useRef<PhotoboothPhoto[]>([]);
  const flashOpacity = useSharedValue(0);
  const isFocused = useIsFocused();
  const device = useCameraDevice(position);
  const format = useCameraFormat(device, [
    { videoResolution: { width: 1280, height: 720 } },
    { photoResolution: 'max' },
    { fps: 30 },
  ]);
  const { hasPermission, requestPermission } = useCameraPermission();
  const isBusy = state.status !== 'idle' && state.status !== 'failed';
  const isActive = isFocused && appState === 'active' && hasPermission;
  const frameProcessor = useRealtimeBeautyFrameProcessor(
    Boolean(beauty) && isActive,
    beauty?.adjustments ?? noBeauty,
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', setAppState);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (isActive || !isBusy) return;
    cancelled.current = true;
    dispatch({ type: 'reset' });
  }, [isActive, isBusy]);

  useEffect(() => () => {
    cancelled.current = true;
  }, []);

  const animatedFlash = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
  }));

  const requestAccess = useCallback(async () => {
    await requestPermission();
  }, [requestPermission]);

  const runTimer = useCallback(async (
    type: 'countdown' | 'interval',
    seconds: number,
    slotIndex: number,
  ) => {
    for (let remaining = seconds; remaining > 0; remaining -= 1) {
      if (cancelled.current) throw new Error('Capture cancelled');
      dispatch({ type, remaining, slotIndex });
      await sleep(1000);
    }
  }, []);

  const capture = useCallback(async () => {
    if (!camera.current || !device || !isActive || isBusy) return;
    cancelled.current = false;
    photos.current = [];

    try {
      dispatch({ type: 'prepare' });
      const indices = props.retakeIndex === undefined
        ? props.layout.slots.map((_, index) => index)
        : [props.retakeIndex];

      for (const [sequenceIndex, slotIndex] of indices.entries()) {
        if (sequenceIndex > 0) {
          await runTimer('interval', props.interval, slotIndex);
        }
        await runTimer('countdown', props.countdown, slotIndex);
        if (!isActive || cancelled.current) throw new Error('Capture cancelled');

        dispatch({ type: 'capture', slotIndex });
        flashOpacity.value = withSequence(
          withTiming(0.9, { duration: 80 }),
          withTiming(0, { duration: 180 }),
        );
        const result = await camera.current.takePhoto({
          flash: device.hasFlash ? flash : 'off',
          enableShutterSound: true,
        });
        photos.current.push(await persistCapturedPhoto(props.sessionId, result));
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }

      dispatch({ type: 'review' });
      props.onComplete(photos.current, beauty);
    } catch {
      if (cancelled.current) return;
      dispatch({
        type: 'fail',
        message: 'Could not capture this photo. Try again.',
      });
    }
  }, [
    device,
    beauty,
    flash,
    flashOpacity,
    isActive,
    isBusy,
    props,
    runTimer,
  ]);

  if (!hasPermission) {
    return (
      <CameraMessage
        title="Camera access"
        message="Photo Recipe needs camera access for photobooth sessions."
        action="Allow camera"
        onAction={requestAccess}
        onBack={props.onBack}
        secondaryAction={() => void Linking.openSettings()}
      />
    );
  }

  if (!device) {
    return (
      <CameraMessage
        title="Camera unavailable"
        message={`No ${position} camera is available on this device.`}
        action="Try other camera"
        onAction={() => setPosition(position === 'front' ? 'back' : 'front')}
        onBack={props.onBack}
      />
    );
  }

  return (
    <Box
      className="flex-1 bg-black"
    >
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        format={format}
        fps={30}
        isActive={isActive}
        photo
        pixelFormat="yuv"
        frameProcessor={frameProcessor}
        enableZoomGesture
        photoQualityBalance="balanced"
        onError={() =>
          dispatch({
            type: 'fail',
            message: 'The camera was interrupted. Try again.',
          })
        }
      />

      <HStack className="absolute left-4 right-4 top-4 items-center justify-between">
        <Button size="icon" variant="secondary" className="min-h-12 min-w-12 rounded-full" accessibilityLabel="Close camera" onPress={props.onBack}>
          <ButtonIcon as={ArrowLeftIcon} />
        </Button>
        <Text className="rounded-full bg-black/55 px-4 py-2 text-white">
          {props.retakeIndex === undefined
            ? `${photos.current.length + 1} / ${props.layout.slots.length}`
            : `Retake ${props.retakeIndex + 1}`}
        </Text>
        <Button size="icon" variant="secondary" className="min-h-12 min-w-12 rounded-full" accessibilityLabel="Switch camera" isDisabled={isBusy} onPress={() => setPosition(position === 'front' ? 'back' : 'front')}>
          <ButtonIcon as={SwitchCamera} />
        </Button>
      </HStack>

      <CaptureStatus state={state} />

      {beauty ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.beautyPresets}
          style={styles.beautyPresetTray}
        >
          {BEAUTY_PRESETS.map((preset) => (
            <Button
              key={preset.id}
              size="sm"
              variant={beauty.id === preset.id ? 'default' : 'secondary'}
              className="rounded-full"
              onPress={() => setBeauty(preset)}
            >
              <ButtonText>{preset.name}</ButtonText>
            </Button>
          ))}
        </ScrollView>
      ) : null}

      <HStack className="absolute bottom-8 left-0 right-0 items-center justify-center" space="2xl">
        <Button
          size="icon"
          variant="secondary"
          className="min-h-12 min-w-12 rounded-full"
          accessibilityLabel="Toggle flash"
          isDisabled={!device.hasFlash || isBusy}
          onPress={() => setFlash(flash === 'off' ? 'auto' : 'off')}
        >
          <ButtonText>{flash === 'auto' ? 'A' : '—'}</ButtonText>
        </Button>
        <Button
          size="icon"
          className="min-h-20 min-w-20 rounded-full border-4 border-white bg-white/30"
          accessibilityLabel="Start photobooth capture"
          isDisabled={isBusy}
          onPress={capture}
        >
          <ButtonIcon as={state.status === 'failed' ? RefreshCw : CameraIcon} className="h-8 w-8 text-white" />
        </Button>
        <Button
          size="icon"
          variant={beauty ? 'default' : 'secondary'}
          className="min-h-12 min-w-12 rounded-full"
          accessibilityLabel="Toggle realtime beauty filter"
          accessibilityState={{ selected: Boolean(beauty) }}
          onPress={() => setBeauty((current) => current ? undefined : BEAUTY_PRESETS[0])}
        >
          <ButtonIcon as={Sparkles} />
        </Button>
      </HStack>

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.flash, animatedFlash]} />
    </Box>
  );
}

function CaptureStatus({ state }: { state: CaptureState }) {
  if (state.status === 'countdown' || state.status === 'interval') {
    return (
      <Box className="absolute inset-0 items-center justify-center">
        <Heading size="5xl" className="text-white">{state.remaining}</Heading>
        <Text className="text-white/80">
          {state.status === 'interval' ? 'Next photo' : 'Get ready'}
        </Text>
      </Box>
    );
  }
  if (state.status === 'capturing') {
    return <Text className="absolute left-0 right-0 top-24 text-center text-white">Capturing…</Text>;
  }
  if (state.status === 'failed') {
    return <Text className="absolute left-6 right-6 top-24 text-center text-destructive">{state.message}</Text>;
  }
  return null;
}

function CameraMessage(props: {
  title: string;
  message: string;
  action: string;
  onAction: () => void;
  onBack: () => void;
  secondaryAction?: () => void;
}) {
  return (
    <Box className="flex-1 items-center justify-center bg-background px-6">
      <VStack className="w-full max-w-sm items-center" space="lg">
        <Heading size="2xl">{props.title}</Heading>
        <Text className="text-center text-muted-foreground">{props.message}</Text>
        <Button size="lg" onPress={props.onAction}><ButtonText>{props.action}</ButtonText></Button>
        {props.secondaryAction ? (
          <Button variant="ghost" onPress={props.secondaryAction}><ButtonText>Open settings</ButtonText></Button>
        ) : null}
        <Button variant="ghost" onPress={props.onBack}><ButtonText>Back</ButtonText></Button>
      </VStack>
    </Box>
  );
}

const styles = StyleSheet.create({
  flash: { backgroundColor: '#ffffff' },
  beautyPresetTray: {
    bottom: 112,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  beautyPresets: {
    gap: 8,
    paddingHorizontal: 16,
  },
});
