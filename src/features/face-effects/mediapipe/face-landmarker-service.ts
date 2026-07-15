import { ImageProcessingError } from '@/src/features/export/types/image-export';
import type { FaceLandmarkerResult } from '@/src/features/face-effects/types/face-landmarks';
import { NativeModules, Platform } from 'react-native';

type MediaPipeFaceLandmarkerModule = {
  detectImage(uri: string): Promise<FaceLandmarkerResult>;
};

const nativeModule = NativeModules.MediaPipeFaceLandmarker as
  | MediaPipeFaceLandmarkerModule
  | undefined;

export async function detectFacesInImage(uri: string) {
  if (Platform.OS !== 'android' || !nativeModule) {
    throw new ImageProcessingError(
      'FACE_DETECTION_FAILED',
      'MediaPipe Face Landmarker is available in the Android development build.',
      true,
    );
  }

  try {
    return await nativeModule.detectImage(uri);
  } catch (cause) {
    throw new ImageProcessingError(
      'FACE_DETECTION_FAILED',
      'Faces could not be detected in this image.',
      true,
      cause,
    );
  }
}
