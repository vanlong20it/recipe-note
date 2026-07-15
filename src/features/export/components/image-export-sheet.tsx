import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  ActionsheetScrollView,
} from '@/components/ui/actionsheet';
import { Button, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Input, InputField } from '@/components/ui/input';
import { Progress, ProgressFilledTrack } from '@/components/ui/progress';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { OptionChips } from '@/src/components/option-chips';
import type {
  ImageAdjustments,
  ImageTransform,
} from '@/src/features/editor/types/editor-document';
import type { BeautyRenderState } from '@/src/features/face-effects/types/beauty-filter';
import { SocialExportPreview } from '@/src/features/export/components/social-export-preview';
import { useImageExport } from '@/src/features/export/hooks/use-image-export';
import {
  getSocialPresets,
  type SocialCropMode,
  type SocialExportPreset,
  type SocialPlatform,
} from '@/src/features/export/presets/social-export-presets';
import type {
  ImageExportDestination,
  ImageExportFormat,
  MetadataPolicy,
} from '@/src/features/export/types/image-export';
import { calculateExportDimensions } from '@/src/features/export/utils/image-export-utils';
import { estimateExportFileSize } from '@/src/features/export/utils/social-export-utils';
import { useCallback, useMemo, useState, type ReactNode } from 'react';

type ImageExportSheetProps = {
  isOpen: boolean;
  sourceUri: string;
  sourceWidth: number;
  sourceHeight: number;
  transform: ImageTransform;
  adjustments?: ImageAdjustments;
  beauty?: BeautyRenderState;
  onClose: () => void;
};

type ExportPlatform = SocialPlatform | 'custom';
type QualityMode = 'recommended' | 'high' | 'custom';

const platformOptions = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'custom', label: 'Custom' },
] as const;
const cropOptions = [
  { value: 'crop-to-fill', label: 'Crop to fill' },
  { value: 'fit-with-border', label: 'Fit with border' },
  { value: 'keep-original', label: 'Keep original' },
] as const;
const qualityOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'high', label: 'High' },
  { value: 'custom', label: 'Custom' },
] as const;
const formatOptions = [
  { value: 'jpeg', label: 'JPEG' },
  { value: 'png', label: 'PNG' },
  { value: 'webp', label: 'WebP' },
] as const;
const metadataOptions = [
  { value: 'keep', label: 'Keep metadata' },
  { value: 'remove-gps', label: 'Remove location' },
  { value: 'remove-all', label: 'Remove all' },
] as const;
const destinationOptions = [
  { value: 'gallery', label: 'Gallery' },
  { value: 'share', label: 'Share' },
  { value: 'app-storage', label: 'In app' },
] as const;
const stageLabels = {
  preparing: 'Preparing…',
  rendering: 'Rendering full resolution…',
  encoding: 'Encoding…',
  saving: 'Saving…',
  completed: 'Export complete',
} as const;

function parsePositiveInteger(value: string) {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function formatFileSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function ImageExportSheet({
  isOpen,
  sourceUri,
  sourceWidth,
  sourceHeight,
  transform,
  adjustments,
  beauty,
  onClose,
}: ImageExportSheetProps) {
  const [platform, setPlatform] = useState<ExportPlatform>('instagram');
  const [presetId, setPresetId] = useState('instagram-portrait');
  const [cropMode, setCropMode] =
    useState<SocialCropMode>('crop-to-fill');
  const [qualityMode, setQualityMode] =
    useState<QualityMode>('recommended');
  const [customQuality, setCustomQuality] = useState('92');
  const [format, setFormat] = useState<ImageExportFormat>('jpeg');
  const [metadataPolicy, setMetadataPolicy] =
    useState<MetadataPolicy>('remove-gps');
  const [destination, setDestination] =
    useState<ImageExportDestination>('gallery');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const {
    isExporting,
    progress,
    result,
    error,
    startExport,
    cancelExport,
    clearExportState,
  } = useImageExport();

  const socialPlatform = platform === 'custom' ? undefined : platform;
  const presets = useMemo(
    () => (socialPlatform ? getSocialPresets(socialPlatform) : []),
    [socialPlatform],
  );
  const preset: SocialExportPreset | undefined = presets.find(
    (item) => item.id === presetId,
  );
  const targetWidth = parsePositiveInteger(width);
  const targetHeight = parsePositiveInteger(height);
  const parsedCustomQuality = parsePositiveInteger(customQuality);
  const hasInvalidDimensions = targetWidth === null || targetHeight === null;
  const hasInvalidQuality =
    qualityMode === 'custom' &&
    (parsedCustomQuality === null ||
      parsedCustomQuality === undefined ||
      parsedCustomQuality > 100);
  const quality =
    qualityMode === 'custom'
      ? (parsedCustomQuality ?? 92) / 100
      : qualityMode === 'high'
        ? 0.96
        : (preset?.quality ?? 0.92);
  const outputFormat = preset?.format ?? format;
  const usesFixedPreset = Boolean(preset && cropMode !== 'keep-original');
  const outputDimensions = useMemo(() => {
    if (preset && usesFixedPreset) {
      return { width: preset.width, height: preset.height };
    }

    return calculateExportDimensions({
      sourceWidth,
      sourceHeight,
      rotation: transform.rotation,
      targetWidth: preset?.width ?? targetWidth ?? undefined,
      targetHeight: preset?.height ?? targetHeight ?? undefined,
    });
  }, [
    preset,
    sourceHeight,
    sourceWidth,
    targetHeight,
    targetWidth,
    transform.rotation,
    usesFixedPreset,
  ]);
  const estimatedSize = estimateExportFileSize(
    outputDimensions.width,
    outputDimensions.height,
    outputFormat,
    quality,
  );
  const cannotExport =
    hasInvalidDimensions || hasInvalidQuality || metadataPolicy === 'keep';

  const choosePlatform = useCallback((value: string) => {
    const nextPlatform = value as ExportPlatform;
    setPlatform(nextPlatform);
    if (nextPlatform === 'instagram') setPresetId('instagram-portrait');
    if (nextPlatform === 'facebook') setPresetId('facebook-feed-portrait');
  }, []);

  const close = useCallback(() => {
    if (isExporting) {
      cancelExport();
      return;
    }
    clearExportState();
    onClose();
  }, [cancelExport, clearExportState, isExporting, onClose]);

  const exportImage = useCallback(() => {
    if (cannotExport) return;
    void startExport({
      sourceUri,
      transform,
      adjustments,
      beauty,
      format: outputFormat,
      quality,
      targetWidth: preset?.width ?? targetWidth ?? undefined,
      targetHeight: preset?.height ?? targetHeight ?? undefined,
      resizeMode: usesFixedPreset
        ? cropMode === 'crop-to-fill'
          ? 'cover'
          : 'contain'
        : undefined,
      backgroundColor: '#ffffff',
      maxFileSize: preset?.maxFileSize,
      minimumQuality: preset?.maxFileSize ? Math.min(0.84, quality) : undefined,
      destination,
      metadataPolicy: 'remove-all',
    });
  }, [
    cannotExport,
    adjustments,
    beauty,
    cropMode,
    destination,
    outputFormat,
    preset,
    quality,
    sourceUri,
    startExport,
    targetHeight,
    targetWidth,
    transform,
    usesFixedPreset,
  ]);

  return (
    <Actionsheet isOpen={isOpen} onClose={close}>
      <ActionsheetBackdrop />
      <ActionsheetContent className="max-h-[92%]">
        <ActionsheetDragIndicatorWrapper>
          <ActionsheetDragIndicator />
        </ActionsheetDragIndicatorWrapper>
        <HStack className="w-full items-center justify-between px-3 pb-3 pt-2">
          <VStack space="xs">
            <Heading size="xl" className="text-foreground">
              Export photo
            </Heading>
            <Text size="sm" className="text-muted-foreground">
              Social-ready JPEG or custom output.
            </Text>
          </VStack>
          <Button variant="ghost" isDisabled={isExporting} onPress={close}>
            <ButtonText>Close</ButtonText>
          </Button>
        </HStack>

        <ActionsheetScrollView className="w-full">
          <VStack className="px-3 pb-8" space="lg">
            <ExportField label="Platform">
              <OptionChips
                accessibilityLabel="Export platform"
                options={platformOptions}
                value={platform}
                onChange={choosePlatform}
              />
            </ExportField>

            {preset ? (
              <>
                <ExportField label="Placement">
                  <OptionChips
                    accessibilityLabel="Social placement"
                    options={presets.map((item) => ({
                      value: item.id,
                      label: item.label,
                    }))}
                    value={presetId}
                    onChange={setPresetId}
                  />
                </ExportField>
                <ExportField label="Crop mode">
                  <OptionChips
                    accessibilityLabel="Social crop mode"
                    options={cropOptions}
                    value={cropMode}
                    onChange={(value) => setCropMode(value as SocialCropMode)}
                  />
                </ExportField>
                <SocialExportPreview
                  sourceUri={sourceUri}
                  sourceWidth={sourceWidth}
                  sourceHeight={sourceHeight}
                  outputWidth={outputDimensions.width}
                  outputHeight={outputDimensions.height}
                  transform={transform}
                  resizeMode={cropMode === 'crop-to-fill' ? 'cover' : 'contain'}
                  safeArea={usesFixedPreset ? preset.safeArea : undefined}
                />
                {preset.safeArea && usesFixedPreset ? (
                  <Text size="sm" className="text-center text-muted-foreground">
                    Safe-area overlay is a composition guide, not a platform guarantee.
                  </Text>
                ) : null}
              </>
            ) : (
              <>
                <ExportField label="Format">
                  <OptionChips
                    accessibilityLabel="Export format"
                    options={formatOptions}
                    value={format}
                    onChange={(value) => setFormat(value as ImageExportFormat)}
                  />
                </ExportField>
                <ExportField label="Maximum dimensions">
                  <HStack space="sm">
                    <Input className="h-11 flex-1">
                      <InputField
                        accessibilityLabel="Maximum export width"
                        keyboardType="number-pad"
                        placeholder="Original width"
                        value={width}
                        onChangeText={setWidth}
                      />
                    </Input>
                    <Input className="h-11 flex-1">
                      <InputField
                        accessibilityLabel="Maximum export height"
                        keyboardType="number-pad"
                        placeholder="Original height"
                        value={height}
                        onChangeText={setHeight}
                      />
                    </Input>
                  </HStack>
                  {hasInvalidDimensions ? (
                    <Text size="sm" className="text-destructive">
                      Enter positive whole numbers.
                    </Text>
                  ) : null}
                </ExportField>
              </>
            )}

            <ExportField label="Quality">
              <OptionChips
                accessibilityLabel="Export quality"
                options={qualityOptions}
                value={qualityMode}
                onChange={(value) => setQualityMode(value as QualityMode)}
              />
              {qualityMode === 'custom' ? (
                <Input className="h-11">
                  <InputField
                    accessibilityLabel="Custom export quality percentage"
                    keyboardType="number-pad"
                    placeholder="1–100"
                    value={customQuality}
                    onChangeText={setCustomQuality}
                  />
                </Input>
              ) : null}
              {hasInvalidQuality ? (
                <Text size="sm" className="text-destructive">
                  Quality must be a whole number from 1 to 100.
                </Text>
              ) : null}
            </ExportField>

            <ExportField label="Metadata">
              <OptionChips
                accessibilityLabel="Metadata policy"
                options={metadataOptions}
                value={metadataPolicy}
                onChange={(value) => setMetadataPolicy(value as MetadataPolicy)}
              />
              <Text size="sm" className="text-muted-foreground">
                {metadataPolicy === 'keep'
                  ? 'Metadata preservation is not supported by the current Skia exporter.'
                  : metadataPolicy === 'remove-gps'
                    ? 'For privacy, the current exporter removes all metadata, including GPS.'
                    : 'EXIF and GPS data will be removed.'}
              </Text>
            </ExportField>

            <ExportField label="Destination">
              <OptionChips
                accessibilityLabel="Export destination"
                options={destinationOptions}
                value={destination}
                onChange={(value) =>
                  setDestination(value as ImageExportDestination)
                }
              />
            </ExportField>

            <VStack className="rounded-xl bg-muted p-3" space="xs">
              <Text bold className="text-foreground">
                {outputDimensions.width} × {outputDimensions.height}
              </Text>
              <Text size="sm" className="text-muted-foreground">
                {outputFormat.toUpperCase()} · sRGB · Estimated{' '}
                {formatFileSize(estimatedSize)}
              </Text>
              {preset ? (
                <Text size="sm" className="text-muted-foreground">
                  Instagram and Facebook may still recompress uploaded images.
                </Text>
              ) : null}
            </VStack>

            {progress ? (
              <VStack space="sm">
                <HStack className="justify-between">
                  <Text size="sm" className="text-foreground">
                    {stageLabels[progress.stage]}
                  </Text>
                  <Text size="sm" className="text-muted-foreground">
                    {Math.round(progress.progress * 100)}%
                  </Text>
                </HStack>
                <Progress value={progress.progress * 100}>
                  <ProgressFilledTrack />
                </Progress>
              </VStack>
            ) : null}

            {error ? (
              <Text className="rounded-xl bg-destructive/10 p-3 text-destructive">
                {error.message}
              </Text>
            ) : null}
            {result ? (
              <Text className="rounded-xl bg-primary/10 p-3 text-foreground">
                Exported {result.width} × {result.height} ·{' '}
                {formatFileSize(result.fileSize)}
              </Text>
            ) : null}

            {isExporting ? (
              <Button size="lg" variant="outline" onPress={cancelExport}>
                <ButtonText>Cancel export</ButtonText>
              </Button>
            ) : (
              <Button size="lg" isDisabled={cannotExport} onPress={exportImage}>
                <ButtonText>{result ? 'Export again' : 'Export'}</ButtonText>
              </Button>
            )}
          </VStack>
        </ActionsheetScrollView>
      </ActionsheetContent>
    </Actionsheet>
  );
}

function ExportField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <VStack space="sm">
      <Text bold className="text-foreground">
        {label}
      </Text>
      {children}
    </VStack>
  );
}
