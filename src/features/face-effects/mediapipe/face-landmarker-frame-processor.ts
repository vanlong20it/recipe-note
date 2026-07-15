import type { FaceLandmarkerResult } from '@/src/features/face-effects/types/face-landmarks';
import type { Frame } from 'react-native-vision-camera';
import { VisionCameraProxy } from 'react-native-vision-camera';

const plugin = (() => {
  try {
    return VisionCameraProxy.initFrameProcessorPlugin('detectFaceLandmarks', {});
  } catch {
    return undefined;
  }
})();

export function detectFaceLandmarks(frame: Frame): FaceLandmarkerResult {
  'worklet';
  if (!plugin) throw new Error('MediaPipe face frame processor is unavailable.');
  return plugin.call(frame) as unknown as FaceLandmarkerResult;
}
