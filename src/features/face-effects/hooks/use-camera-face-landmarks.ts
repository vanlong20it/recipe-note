import { detectFaceLandmarks } from '@/src/features/face-effects/mediapipe/face-landmarker-frame-processor';
import type { FaceLandmarkerResult } from '@/src/features/face-effects/types/face-landmarks';
import { useState } from 'react';
import { useRunOnJS } from 'react-native-worklets-core';
import {
  runAsync,
  runAtTargetFps,
  useFrameProcessor,
} from 'react-native-vision-camera';

export function useCameraFaceLandmarks(enabled: boolean) {
  const [result, setResult] = useState<FaceLandmarkerResult>();
  const updateResult = useRunOnJS(setResult, []);
  const frameProcessor = useFrameProcessor(
    (frame) => {
      'worklet';
      if (!enabled) return;
      runAtTargetFps(5, () => {
        'worklet';
        runAsync(frame, () => {
          'worklet';
          updateResult(detectFaceLandmarks(frame));
        });
      });
    },
    [enabled, updateResult],
  );

  return { result, frameProcessor };
}
