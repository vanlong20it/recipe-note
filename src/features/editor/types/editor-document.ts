export type ImageRotation = 0 | 90 | 180 | 270;

export type ImageTransform = {
  rotation: ImageRotation;
  flipHorizontal: boolean;
  flipVertical: boolean;
};

export type CameraMirrorState = {
  mirrorPreview: boolean;
  mirrorCapturedPhoto: boolean;
};

export type CropTransform = {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
  translateX: number;
  translateY: number;
};

export type ImageAdjustments = {
  exposure: number;
  brightness: number;
  contrast: number;
  highlights: number;
  shadows: number;
  temperature: number;
  tint: number;
  saturation: number;
  vibrance: number;
  fade: number;
  grain: number;
  vignette: number;
  bloom: number;
  sharpness: number;
};

export type FilterPreset = {
  id: string;
  name: string;
  thumbnailUri?: string;
  adjustments: ImageAdjustments;
  shaderId?: string;
  shaderUniforms?: Record<string, number>;
};

export type EditorDocument = {
  id: string;
  sourceUri: string;
  sourceWidth: number;
  sourceHeight: number;
  transform: ImageTransform;
  crop?: CropTransform;
  adjustments: ImageAdjustments;
  presetId?: string;
  createdAt: string;
  updatedAt: string;
};

export type EditorSourceImage = {
  uri: string;
  width: number;
  height: number;
};

export function createDefaultImageTransform(): ImageTransform {
  return {
    rotation: 0,
    flipHorizontal: false,
    flipVertical: false,
  };
}

export function createDefaultImageAdjustments(): ImageAdjustments {
  return {
    exposure: 0,
    brightness: 0,
    contrast: 0,
    highlights: 0,
    shadows: 0,
    temperature: 0,
    tint: 0,
    saturation: 0,
    vibrance: 0,
    fade: 0,
    grain: 0,
    vignette: 0,
    bloom: 0,
    sharpness: 0,
  };
}

export function createEditorDocument(
  source: EditorSourceImage,
): EditorDocument {
  const now = new Date().toISOString();

  return {
    id: `editor-${Date.now().toString(36)}`,
    sourceUri: source.uri,
    sourceWidth: source.width,
    sourceHeight: source.height,
    transform: createDefaultImageTransform(),
    adjustments: createDefaultImageAdjustments(),
    createdAt: now,
    updatedAt: now,
  };
}
