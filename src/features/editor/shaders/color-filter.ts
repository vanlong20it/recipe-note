import type { ImageAdjustments } from '@/src/features/editor/types/editor-document';
import { toFilterUniforms } from '@/src/features/editor/engine/filter-adjustments';
import {
  Skia,
  type SkImageFilter,
  type SkRuntimeEffect,
} from '@shopify/react-native-skia';

const source = `
uniform shader image;
uniform float2 resolution;
uniform float exposure;
uniform float brightness;
uniform float contrast;
uniform float temperature;
uniform float tint;
uniform float saturation;
uniform float fade;
uniform float vignette;
uniform float grain;

float random(float2 p) {
  return fract(sin(dot(p, float2(12.9898, 78.233))) * 43758.5453);
}

half4 main(float2 xy) {
  half4 sourceColor = image.eval(xy);
  float3 color = sourceColor.rgb;

  color *= exposure;
  color += brightness * 0.25;
  color = (color - 0.5) * (1.0 + contrast) + 0.5;
  color += float3(temperature * 0.08, tint * 0.04, -temperature * 0.08);

  float luminance = dot(color, float3(0.2126, 0.7152, 0.0722));
  color = mix(float3(luminance), color, 1.0 + saturation);
  color = mix(color, float3(luminance) * 0.75 + 0.18, fade * 0.55);

  float2 uv = xy / max(resolution, float2(1.0));
  float distanceFromCenter = length((uv - 0.5) * float2(1.0, resolution.y / max(resolution.x, 1.0)));
  float vignetteMask = smoothstep(0.18, 0.72, distanceFromCenter);
  color *= 1.0 - vignetteMask * vignette * 0.65;
  color += (random(xy) - 0.5) * grain * 0.12;

  return half4(clamp(color, 0.0, 1.0), sourceColor.a);
}
`;

const compiledEffect = Skia.RuntimeEffect.Make(source);

if (!compiledEffect) {
  throw new Error('The color filter shader could not be compiled.');
}

export const colorFilterRuntimeEffect: SkRuntimeEffect = compiledEffect;

export function createColorFilterImageFilter(
  adjustments: ImageAdjustments,
  width: number,
  height: number,
): SkImageFilter {
  const builder = Skia.RuntimeShaderBuilder(colorFilterRuntimeEffect);
  const uniforms = toFilterUniforms(adjustments, width, height);

  builder.setUniform('resolution', uniforms.resolution);
  builder.setUniform('exposure', [uniforms.exposure]);
  builder.setUniform('brightness', [uniforms.brightness]);
  builder.setUniform('contrast', [uniforms.contrast]);
  builder.setUniform('temperature', [uniforms.temperature]);
  builder.setUniform('tint', [uniforms.tint]);
  builder.setUniform('saturation', [uniforms.saturation]);
  builder.setUniform('fade', [uniforms.fade]);
  builder.setUniform('vignette', [uniforms.vignette]);
  builder.setUniform('grain', [uniforms.grain]);

  const filter = Skia.ImageFilter.MakeRuntimeShader(builder, null, null);
  builder.dispose();
  return filter;
}
