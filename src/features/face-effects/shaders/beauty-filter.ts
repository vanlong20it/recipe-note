import {
  clampBeautyAdjustments,
  type BeautyAdjustments,
} from '@/src/features/face-effects/types/beauty-filter';
import {
  Skia,
  type SkImageFilter,
  type SkRuntimeEffect,
} from '@shopify/react-native-skia';

const source = `
uniform shader image;
uniform float smooth;
uniform float brighten;
uniform float pink;
uniform float warmth;
uniform float glow;

float edgeWeight(float3 center, float3 sampleColor) {
  float difference = dot(abs(center - sampleColor), float3(0.3333));
  return exp(-difference * 22.0);
}

float4 weightedSample(float2 xy, float2 offset, float3 center) {
  float3 sampleColor = image.eval(xy + offset).rgb;
  float weight = edgeWeight(center, sampleColor);
  return float4(sampleColor * weight, weight);
}

half4 main(float2 xy) {
  half4 sourceColor = image.eval(xy);
  float3 center = sourceColor.rgb;
  float radius = 1.5 + smooth * 3.5;
  float4 samples = float4(center, 1.0);
  samples += weightedSample(xy, float2(radius, 0.0), center);
  samples += weightedSample(xy, float2(-radius, 0.0), center);
  samples += weightedSample(xy, float2(0.0, radius), center);
  samples += weightedSample(xy, float2(0.0, -radius), center);
  samples += weightedSample(xy, float2(radius, radius), center);
  samples += weightedSample(xy, float2(-radius, radius), center);
  samples += weightedSample(xy, float2(radius, -radius), center);
  samples += weightedSample(xy, float2(-radius, -radius), center);

  float3 softened = samples.rgb / samples.a;
  float3 color = mix(center, softened, smooth * 0.72);
  color += (1.0 - color) * brighten * 0.16;
  color += float3(0.10, -0.018, 0.055) * pink;
  color += float3(0.065, 0.008, -0.065) * warmth;

  float3 highlightRolloff = color / (1.0 + max(color - 0.76, 0.0) * 0.4);
  color = mix(color, highlightRolloff, 0.35);

  float bloomRadius = 5.0 + glow * 5.0;
  float3 bloom = (
    image.eval(xy + float2(bloomRadius, 0.0)).rgb +
    image.eval(xy - float2(bloomRadius, 0.0)).rgb +
    image.eval(xy + float2(0.0, bloomRadius)).rgb +
    image.eval(xy - float2(0.0, bloomRadius)).rgb
  ) * 0.25;
  float3 screenBlend = 1.0 - (1.0 - color) * (1.0 - bloom);
  color = mix(color, screenBlend, glow * 0.12);

  return half4(clamp(color, 0.0, 1.0), sourceColor.a);
}
`;

const compiledEffect = Skia.RuntimeEffect.Make(source);

if (!compiledEffect) {
  throw new Error('The beauty filter shader could not be compiled.');
}

export const beautyFilterRuntimeEffect: SkRuntimeEffect = compiledEffect;

export function toBeautyUniforms(adjustments: BeautyAdjustments) {
  const safe = clampBeautyAdjustments(adjustments);
  return {
    smooth: safe.smooth / 100,
    brighten: safe.brighten / 50,
    pink: safe.pink / 30,
    warmth: safe.warmth / 30,
    glow: safe.glow / 30,
  };
}

export function createBeautyImageFilter(
  adjustments: BeautyAdjustments,
): SkImageFilter {
  const builder = Skia.RuntimeShaderBuilder(beautyFilterRuntimeEffect);
  const uniforms = toBeautyUniforms(adjustments);
  builder.setUniform('smooth', [uniforms.smooth]);
  builder.setUniform('brighten', [uniforms.brighten]);
  builder.setUniform('pink', [uniforms.pink]);
  builder.setUniform('warmth', [uniforms.warmth]);
  builder.setUniform('glow', [uniforms.glow]);
  const filter = Skia.ImageFilter.MakeRuntimeShader(builder, null, null);
  builder.dispose();
  return filter;
}
