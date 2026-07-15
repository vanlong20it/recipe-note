import { createCameraCoordinateMapper } from '@/src/features/face-effects/mediapipe/camera-coordinate-mapper';
import type { FaceLandmarkerResult } from '@/src/features/face-effects/types/face-landmarks';
import { Canvas, Points, Rect } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

type FaceLandmarkOverlayProps = {
  result?: FaceLandmarkerResult;
  width: number;
  height: number;
  mirrorPreview: boolean;
  resizeMode: 'cover' | 'contain';
};

export function FaceLandmarkOverlay(props: FaceLandmarkOverlayProps) {
  const faces = useMemo(() => {
    if (!props.result || props.width <= 0 || props.height <= 0) return [];
    const mapper = createCameraCoordinateMapper({
      frameWidth: props.result.frameWidth,
      frameHeight: props.result.frameHeight,
      previewWidth: props.width,
      previewHeight: props.height,
      exportWidth: props.result.frameWidth,
      exportHeight: props.result.frameHeight,
      rotation: 0,
      mirrorPreview: props.mirrorPreview,
      mirrorExport: false,
      resizeMode: props.resizeMode,
    });

    return props.result.faces.map((face) => {
      const points = face.landmarks.map((landmark) =>
        mapper.framePointToPreview({
          x: landmark.x * props.result!.frameWidth,
          y: landmark.y * props.result!.frameHeight,
        }),
      );
      const first = mapper.framePointToPreview({
        x: face.boundingBox.x * props.result!.frameWidth,
        y: face.boundingBox.y * props.result!.frameHeight,
      });
      const last = mapper.framePointToPreview({
        x: (face.boundingBox.x + face.boundingBox.width) * props.result!.frameWidth,
        y: (face.boundingBox.y + face.boundingBox.height) * props.result!.frameHeight,
      });
      return {
        points,
        box: {
          x: Math.min(first.x, last.x),
          y: Math.min(first.y, last.y),
          width: Math.abs(last.x - first.x),
          height: Math.abs(last.y - first.y),
        },
      };
    });
  }, [props.height, props.mirrorPreview, props.resizeMode, props.result, props.width]);

  return (
    <Canvas pointerEvents="none" style={styles.overlay}>
      {faces.map((face, index) => (
        <Points
          key={`landmarks-${index}`}
          points={face.points}
          mode="points"
          color="#7CFFB2"
          strokeWidth={2}
        />
      ))}
      {faces.map((face, index) => (
        <Rect
          key={`box-${index}`}
          {...face.box}
          color="#FFFFFF"
          style="stroke"
          strokeWidth={1.5}
        />
      ))}
    </Canvas>
  );
}

const styles = StyleSheet.create({ overlay: StyleSheet.absoluteFillObject });
