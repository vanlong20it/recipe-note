import { createInterpolatedSkinMaskPaths } from '@/src/features/face-effects/engine/skin-mask';
import { detectFaceLandmarks } from '@/src/features/face-effects/mediapipe/face-landmarker-frame-processor';
import { getLandmarkInterpolationProgress } from '@/src/features/face-effects/mediapipe/realtime-landmark-interpolation';
import { createBeautyImageFilter } from '@/src/features/face-effects/shaders/beauty-filter';
import type { BeautyAdjustments } from '@/src/features/face-effects/types/beauty-filter';
import type { FaceLandmarkerResult } from '@/src/features/face-effects/types/face-landmarks';
import {
  BlendMode,
  BlurStyle,
  FillType,
  Skia,
} from '@shopify/react-native-skia';
import { useEffect, useMemo } from 'react';
import { useSharedValue } from 'react-native-worklets-core';
import {
  runAsync,
  runAtTargetFps,
  useSkiaFrameProcessor,
} from 'react-native-vision-camera';

export function useRealtimeBeautyFrameProcessor(
  enabled: boolean,
  adjustments: BeautyAdjustments,
) {
  const previous = useSharedValue<FaceLandmarkerResult | undefined>(undefined);
  const current = useSharedValue<FaceLandmarkerResult | undefined>(undefined);
  const transitionStartedAtMs = useSharedValue(0);
  const resources = useMemo(() => {
    const beautyFilter = createBeautyImageFilter(adjustments);
    const beautyPaint = Skia.Paint();
    beautyPaint.setImageFilter(beautyFilter);
    const clearPaint = Skia.Paint();
    clearPaint.setBlendMode(BlendMode.Clear);
    const maskFilter = Skia.MaskFilter.MakeBlur(BlurStyle.Normal, 5, true);
    clearPaint.setMaskFilter(maskFilter);
    return { beautyFilter, beautyPaint, clearPaint, maskFilter };
  }, [adjustments]);

  useEffect(() => {
    if (!enabled) {
      previous.value = undefined;
      current.value = undefined;
    }
  }, [current, enabled, previous]);

  useEffect(() => () => {
    resources.maskFilter.dispose();
    resources.clearPaint.dispose();
    resources.beautyPaint.dispose();
    resources.beautyFilter.dispose();
  }, [resources]);

  return useSkiaFrameProcessor(
    (frame) => {
      'worklet';
      frame.render();

      if (enabled) {
        const result = current.value;
        if (result && result.faces.length > 0) {
          const progress = getLandmarkInterpolationProgress(
            transitionStartedAtMs.value,
            performance.now(),
          );
          const rect = Skia.XYWHRect(
            0,
            0,
            result.frameWidth,
            result.frameHeight,
          );
          const paths = createInterpolatedSkinMaskPaths(
            previous.value,
            result,
            progress,
            rect,
          );

          for (const path of paths) {
            const inversePath = path.copy();
            inversePath.setFillType(FillType.InverseEvenOdd);
            frame.saveLayer();
            frame.render(resources.beautyPaint);
            frame.drawPath(inversePath, resources.clearPaint);
            frame.restore();
            inversePath.dispose();
            path.dispose();
          }
        }

        runAtTargetFps(8, () => {
          'worklet';
          runAsync(frame, () => {
            'worklet';
            const next = detectFaceLandmarks(frame);
            previous.value = current.value;
            current.value = next;
            transitionStartedAtMs.value = performance.now();
          });
        });
      }
    },
    [
      current,
      enabled,
      previous,
      resources,
      transitionStartedAtMs,
    ],
  );
}
