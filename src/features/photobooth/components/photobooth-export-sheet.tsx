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
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { OptionChips } from '@/src/components/option-chips';
import {
  getPhotoboothExportDimensions,
  PHOTOBOOTH_EXPORT_PRESETS,
} from '@/src/features/photobooth/presets/photobooth-export-presets';
import type {
  PhotoboothExportContent,
  PhotoboothExportDestination,
  PhotoboothExportFormat,
  PhotoboothExportPresetId,
} from '@/src/features/photobooth/types/photobooth';
import { useMemo, useState, type ReactNode } from 'react';

type ExportOptions = {
  content: PhotoboothExportContent;
  format: PhotoboothExportFormat;
  destination: PhotoboothExportDestination;
  width: number;
  height: number;
};

type PhotoboothExportSheetProps = {
  isOpen: boolean;
  isExporting: boolean;
  layoutAspectRatio: number;
  onClose: () => void;
  onExport: (options: ExportOptions) => void;
};

const contentOptions = [
  { value: 'strip', label: 'Full strip' },
  { value: 'individuals', label: 'Photos only' },
  { value: 'strip-and-individuals', label: 'Strip + photos' },
] as const;
const formatOptions = [
  { value: 'jpeg', label: 'JPEG' },
  { value: 'png', label: 'PNG' },
] as const;
const destinationOptions = [
  { value: 'gallery', label: 'Gallery' },
  { value: 'share', label: 'Share' },
] as const;

function parseDimension(value: string) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 && parsed <= 12_000
    ? parsed
    : undefined;
}

export function PhotoboothExportSheet(props: PhotoboothExportSheetProps) {
  const [content, setContent] = useState<PhotoboothExportContent>('strip');
  const [presetId, setPresetId] = useState<PhotoboothExportPresetId>('original-layout');
  const [format, setFormat] = useState<PhotoboothExportFormat>('jpeg');
  const [destination, setDestination] = useState<PhotoboothExportDestination>('gallery');
  const [longEdge, setLongEdge] = useState('2160');
  const [printWidth, setPrintWidth] = useState('1200');
  const [printHeight, setPrintHeight] = useState('1800');
  const parsedLongEdge = parseDimension(longEdge);
  const parsedPrintWidth = parseDimension(printWidth);
  const parsedPrintHeight = parseDimension(printHeight);
  const isValid = Boolean(parsedLongEdge && parsedPrintWidth && parsedPrintHeight);
  const dimensions = useMemo(
    () => getPhotoboothExportDimensions({
      presetId,
      layoutAspectRatio: props.layoutAspectRatio,
      longEdge: parsedLongEdge ?? 2160,
      printWidth: parsedPrintWidth ?? 1200,
      printHeight: parsedPrintHeight ?? 1800,
    }),
    [parsedLongEdge, parsedPrintHeight, parsedPrintWidth, presetId, props.layoutAspectRatio],
  );

  return (
    <Actionsheet isOpen={props.isOpen} onClose={props.onClose}>
      <ActionsheetBackdrop />
      <ActionsheetContent className="max-h-[92%]">
        <ActionsheetDragIndicatorWrapper>
          <ActionsheetDragIndicator />
        </ActionsheetDragIndicatorWrapper>
        <HStack className="w-full items-center justify-between px-3 pb-3 pt-2">
          <VStack space="xs">
            <Heading size="xl">Export photobooth</Heading>
            <Text size="sm" className="text-muted-foreground">
              Render again at full output resolution.
            </Text>
          </VStack>
          <Button variant="ghost" isDisabled={props.isExporting} onPress={props.onClose}>
            <ButtonText>Close</ButtonText>
          </Button>
        </HStack>

        <ActionsheetScrollView className="w-full">
          <VStack className="px-3 pb-8" space="lg">
            <ExportField label="Output">
              <OptionChips
                accessibilityLabel="Photobooth export output"
                options={contentOptions}
                value={content}
                onChange={(value) => {
                  const next = value as PhotoboothExportContent;
                  setContent(next);
                  if (next !== 'strip') setDestination('gallery');
                }}
              />
            </ExportField>

            <ExportField label="Size preset">
              <OptionChips
                accessibilityLabel="Photobooth export size"
                options={PHOTOBOOTH_EXPORT_PRESETS.map((preset) => ({
                  value: preset.id,
                  label: preset.label,
                }))}
                value={presetId}
                onChange={(value) => setPresetId(value as PhotoboothExportPresetId)}
              />
            </ExportField>

            {presetId === 'original-layout' ? (
              <DimensionInput label="Long edge" value={longEdge} onChangeText={setLongEdge} />
            ) : null}
            {presetId === 'print' ? (
              <HStack space="sm">
                <DimensionInput className="flex-1" label="Width" value={printWidth} onChangeText={setPrintWidth} />
                <DimensionInput className="flex-1" label="Height" value={printHeight} onChangeText={setPrintHeight} />
              </HStack>
            ) : null}

            <ExportField label="Format">
              <OptionChips
                accessibilityLabel="Photobooth export format"
                options={formatOptions}
                value={format}
                onChange={(value) => setFormat(value as PhotoboothExportFormat)}
              />
            </ExportField>

            <ExportField label="Destination">
              <OptionChips
                accessibilityLabel="Photobooth export destination"
                options={destinationOptions}
                value={destination}
                onChange={(value) => {
                  const next = value as PhotoboothExportDestination;
                  if (next === 'share' && content !== 'strip') return;
                  setDestination(next);
                }}
              />
              {content !== 'strip' ? (
                <Text size="sm" className="text-muted-foreground">
                  Multiple files are saved to Gallery; the native share sheet accepts one file here.
                </Text>
              ) : null}
            </ExportField>

            <VStack className="rounded-2xl border border-border bg-card p-4" space="xs">
              <Text className="font-semibold">{dimensions.width} × {dimensions.height}</Text>
              <Text size="sm" className="text-muted-foreground">
                {format.toUpperCase()} · sRGB · {content === 'strip'
                  ? '1 strip'
                  : content === 'individuals'
                    ? 'All photos'
                    : '1 strip + all photos'}
              </Text>
              <Text size="sm" className="text-muted-foreground">
                The strip keeps its layout ratio and is fitted without stretching.
              </Text>
              {format === 'png' ? (
                <Text size="sm" className="text-muted-foreground">
                  PNG preserves a transparent frame when selected in the editor.
                </Text>
              ) : null}
            </VStack>

            {!isValid ? (
              <Text className="text-destructive">Dimensions must be between 1 and 12,000 px.</Text>
            ) : null}
            <Button
              size="lg"
              isDisabled={!isValid || props.isExporting}
              onPress={() => props.onExport({ content, format, destination, ...dimensions })}
            >
              <ButtonText>{props.isExporting ? 'Exporting…' : 'Export'}</ButtonText>
            </Button>
          </VStack>
        </ActionsheetScrollView>
      </ActionsheetContent>
    </Actionsheet>
  );
}

function ExportField(props: { label: string; children: ReactNode }) {
  return (
    <VStack space="sm">
      <Heading size="md">{props.label}</Heading>
      {props.children}
    </VStack>
  );
}

function DimensionInput(props: {
  className?: string;
  label: string;
  value: string;
  onChangeText: (value: string) => void;
}) {
  return (
    <VStack className={props.className} space="xs">
      <Text size="sm" className="text-muted-foreground">{props.label}</Text>
      <Input className="min-h-12">
        <InputField
          value={props.value}
          keyboardType="number-pad"
          returnKeyType="done"
          onChangeText={props.onChangeText}
        />
      </Input>
    </VStack>
  );
}
