import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
} from '@/components/ui/actionsheet';
import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ArrowLeftIcon, Icon } from '@/components/ui/icon';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { SafeAreaView } from '@/components/ui/safe-area-view';
import { ScrollView } from '@/components/ui/scroll-view';
import {
  Slider,
  SliderFilledTrack,
  SliderThumb,
  SliderTrack,
} from '@/components/ui/slider';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { FilterImagePreview } from '@/src/features/editor/components/filter-image-preview';
import {
  applyPresetIntensity,
  areImageAdjustmentsEqual,
  FILTER_TOOLS,
  resetFilterTool,
  type FilterTool,
} from '@/src/features/editor/engine/filter-adjustments';
import { useAdjustmentHistory } from '@/src/features/editor/hooks/use-adjustment-history';
import { useFilterPresets } from '@/src/features/editor/hooks/use-filter-presets';
import { pickEditorSourceImage } from '@/src/features/editor/services/editor-image-picker';
import { createEditorPreviewImage } from '@/src/features/editor/services/editor-preview-image';
import {
  createDefaultImageAdjustments,
  createEditorDocument,
  type EditorDocument,
  type FilterPreset,
} from '@/src/features/editor/types/editor-document';
import { ImageExportSheet } from '@/src/features/export/components/image-export-sheet';
import { useRouter } from 'expo-router';
import { Redo2, SlidersHorizontal, Undo2 } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';

export function FilterEditorScreen() {
  const router = useRouter();
  const [document, setDocument] = useState<EditorDocument>();
  const [preview, setPreview] = useState<
    Awaited<ReturnType<typeof createEditorPreviewImage>>
  >();
  const [isPicking, setIsPicking] = useState(false);
  const [error, setError] = useState<string>();
  const goBack = useCallback(() => router.back(), [router]);

  const chooseImage = useCallback(async () => {
    setError(undefined);
    setIsPicking(true);
    try {
      const source = await pickEditorSourceImage();
      if (!source) return;
      const previewSource = await createEditorPreviewImage(source);
      setDocument(createEditorDocument(source));
      setPreview(previewSource);
    } catch {
      setError('Could not prepare this image. Choose another photo.');
    } finally {
      setIsPicking(false);
    }
  }, []);

  if (!document || !preview) {
    return (
      <EmptyFilterEditor
        error={error}
        isPicking={isPicking}
        onBack={goBack}
        onChooseImage={chooseImage}
      />
    );
  }

  return (
    <FilterWorkspace
      key={document.sourceUri}
      document={document}
      preview={preview}
      onBack={goBack}
    />
  );
}

type FilterWorkspaceProps = {
  document: EditorDocument;
  preview: Awaited<ReturnType<typeof createEditorPreviewImage>>;
  onBack: () => void;
};

function FilterWorkspace({ document, preview, onBack }: FilterWorkspaceProps) {
  const [tool, setTool] = useState<FilterTool>('exposure');
  const [showOriginal, setShowOriginal] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isSaveOpen, setIsSaveOpen] = useState(false);
  const [presetName, setPresetName] = useState('');
  const [activePreset, setActivePreset] = useState<FilterPreset>();
  const [presetIntensity, setPresetIntensity] = useState(1);
  const sliderActive = useRef(false);
  const { presets, savePreset } = useFilterPresets();
  const {
    adjustments,
    canUndo,
    canRedo,
    beginChange,
    previewChange,
    commitChange,
    commit,
    undo,
    redo,
  } = useAdjustmentHistory(document.adjustments);
  const definition = FILTER_TOOLS.find((item) => item.key === tool)!;
  const defaults = createDefaultImageAdjustments();
  const hasChanges = !areImageAdjustmentsEqual(adjustments, defaults);

  const beginSlider = useCallback(() => {
    if (sliderActive.current) return;
    sliderActive.current = true;
    beginChange();
  }, [beginChange]);
  const endSlider = useCallback(() => {
    if (!sliderActive.current) return;
    sliderActive.current = false;
    commitChange();
  }, [commitChange]);
  const changeToolValue = useCallback(
    (value: number) => {
      beginSlider();
      setActivePreset(undefined);
      previewChange({ ...adjustments, [tool]: value });
    },
    [adjustments, beginSlider, previewChange, tool],
  );
  const selectPreset = useCallback(
    (preset: FilterPreset) => {
      setActivePreset(preset);
      setPresetIntensity(1);
      commit(preset.adjustments);
    },
    [commit],
  );
  const changePresetIntensity = useCallback(
    (value: number) => {
      if (!activePreset) return;
      beginSlider();
      setPresetIntensity(value / 100);
      previewChange(applyPresetIntensity(activePreset.adjustments, value / 100));
    },
    [activePreset, beginSlider, previewChange],
  );
  const save = useCallback(async () => {
    if (!presetName.trim()) return;
    await savePreset(presetName, adjustments);
    setPresetName('');
    setIsSaveOpen(false);
  }, [adjustments, presetName, savePreset]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <VStack className="flex-1">
        <EditorHeader
          canRedo={canRedo}
          canUndo={canUndo}
          onBack={onBack}
          onExport={() => setIsExportOpen(true)}
          onRedo={redo}
          onUndo={undo}
        />

        <VStack className="flex-1 px-5 pb-5" space="md">
          <Box className="flex-1">
            <FilterImagePreview
              adjustments={adjustments}
              showOriginal={showOriginal}
              sourceHeight={preview.height}
              sourceUri={preview.uri}
              sourceWidth={preview.width}
            />
            <Pressable
              className="absolute bottom-3 right-3 min-h-11 justify-center rounded-full bg-black/60 px-4"
              accessibilityLabel="Hold to compare with original"
              accessibilityRole="button"
              onPressIn={() => setShowOriginal(true)}
              onPressOut={() => setShowOriginal(false)}
            >
              <Text size="sm" className="font-medium text-white">
                {showOriginal ? 'Original' : 'Hold to compare'}
              </Text>
            </Pressable>
          </Box>

          {presets.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <HStack space="sm">
                {presets.map((preset) => (
                  <Button
                    key={preset.id}
                    size="sm"
                    variant={activePreset?.id === preset.id ? 'default' : 'outline'}
                    onPress={() => selectPreset(preset)}
                  >
                    <ButtonText>{preset.name}</ButtonText>
                  </Button>
                ))}
              </HStack>
            </ScrollView>
          ) : null}

          {activePreset ? (
            <AdjustmentSlider
              label="Preset intensity"
              max={100}
              min={0}
              step={1}
              value={Math.round(presetIntensity * 100)}
              onChange={changePresetIntensity}
              onChangeEnd={endSlider}
            />
          ) : (
            <AdjustmentSlider
              label={definition.label}
              max={definition.max}
              min={definition.min}
              step={definition.step}
              value={adjustments[tool]}
              onChange={changeToolValue}
              onChangeEnd={endSlider}
            />
          )}

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space="sm">
              {FILTER_TOOLS.map((item) => (
                <Button
                  key={item.key}
                  size="sm"
                  variant={tool === item.key && !activePreset ? 'default' : 'outline'}
                  onPress={() => {
                    setActivePreset(undefined);
                    setTool(item.key);
                  }}
                >
                  <ButtonText>{item.label}</ButtonText>
                </Button>
              ))}
            </HStack>
          </ScrollView>

          <HStack space="sm">
            <Button
              className="flex-1"
              variant="outline"
              isDisabled={adjustments[tool] === 0}
              onPress={() => commit(resetFilterTool(adjustments, tool))}
            >
              <ButtonText>Reset {definition.label}</ButtonText>
            </Button>
            <Button
              className="flex-1"
              variant="outline"
              isDisabled={!hasChanges}
              onPress={() => {
                setActivePreset(undefined);
                commit(defaults);
              }}
            >
              <ButtonText>Reset all</ButtonText>
            </Button>
            <Button
              className="flex-1"
              isDisabled={!hasChanges}
              onPress={() => setIsSaveOpen(true)}
            >
              <ButtonText>Save preset</ButtonText>
            </Button>
          </HStack>
        </VStack>
      </VStack>

      <ImageExportSheet
        adjustments={adjustments}
        isOpen={isExportOpen}
        sourceHeight={document.sourceHeight}
        sourceUri={document.sourceUri}
        sourceWidth={document.sourceWidth}
        transform={document.transform}
        onClose={() => setIsExportOpen(false)}
      />

      <Actionsheet isOpen={isSaveOpen} onClose={() => setIsSaveOpen(false)}>
        <ActionsheetBackdrop />
        <ActionsheetContent>
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator />
          </ActionsheetDragIndicatorWrapper>
          <VStack className="w-full px-4 pb-8 pt-3" space="lg">
            <Heading size="xl">Save filter preset</Heading>
            <Input>
              <InputField
                autoFocus={false}
                placeholder="Preset name"
                value={presetName}
                onChangeText={setPresetName}
              />
            </Input>
            <Button size="lg" isDisabled={!presetName.trim()} onPress={save}>
              <ButtonText>Save</ButtonText>
            </Button>
          </VStack>
        </ActionsheetContent>
      </Actionsheet>
    </SafeAreaView>
  );
}

type AdjustmentSliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  onChangeEnd: () => void;
};

function AdjustmentSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  onChangeEnd,
}: AdjustmentSliderProps) {
  return (
    <VStack space="sm">
      <HStack className="justify-between">
        <Text className="font-medium text-foreground">{label}</Text>
        <Text className="tabular-nums text-muted-foreground">
          {Number.isInteger(value) ? value : value.toFixed(1)}
        </Text>
      </HStack>
      <Slider
        value={value}
        minValue={min}
        maxValue={max}
        step={step}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      >
        <SliderTrack><SliderFilledTrack /></SliderTrack>
        <SliderThumb />
      </Slider>
    </VStack>
  );
}

type EditorHeaderProps = {
  canUndo: boolean;
  canRedo: boolean;
  onBack: () => void;
  onExport: () => void;
  onUndo: () => void;
  onRedo: () => void;
};

function EditorHeader(props: EditorHeaderProps) {
  return (
    <HStack className="items-center px-4 py-3" space="xs">
      <Button size="icon" variant="ghost" className="min-h-11 min-w-11 rounded-full" accessibilityLabel="Go back" onPress={props.onBack}>
        <ButtonIcon as={ArrowLeftIcon} />
      </Button>
      <Heading size="lg" className="flex-1">Filters</Heading>
      <Button size="icon" variant="ghost" className="min-h-11 min-w-11 rounded-full" accessibilityLabel="Undo adjustment" isDisabled={!props.canUndo} onPress={props.onUndo}>
        <ButtonIcon as={Undo2} />
      </Button>
      <Button size="icon" variant="ghost" className="min-h-11 min-w-11 rounded-full" accessibilityLabel="Redo adjustment" isDisabled={!props.canRedo} onPress={props.onRedo}>
        <ButtonIcon as={Redo2} />
      </Button>
      <Button size="sm" onPress={props.onExport}><ButtonText>Export</ButtonText></Button>
    </HStack>
  );
}

function EmptyFilterEditor(props: {
  error?: string;
  isPicking: boolean;
  onBack: () => void;
  onChooseImage: () => void;
}) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <HStack className="items-center px-4 py-3">
        <Button size="icon" variant="ghost" className="min-h-11 min-w-11 rounded-full" accessibilityLabel="Go back" onPress={props.onBack}>
          <ButtonIcon as={ArrowLeftIcon} />
        </Button>
        <Heading size="lg">Filters</Heading>
      </HStack>
      <Box className="flex-1 items-center justify-center px-6 pb-16">
        <VStack className="w-full max-w-sm items-center" space="lg">
          <Box className="h-24 w-24 items-center justify-center rounded-3xl bg-muted">
            <Icon as={SlidersHorizontal} size="xl" className="h-9 w-9 text-foreground" />
          </Box>
          <VStack className="items-center" space="xs">
            <Heading size="2xl">Choose a photo</Heading>
            <Text className="text-center text-muted-foreground">
              Adjustments stay non-destructive until export.
            </Text>
          </VStack>
          {props.error ? <Text className="text-center text-destructive">{props.error}</Text> : null}
          <Button size="lg" isDisabled={props.isPicking} onPress={props.onChooseImage}>
            <ButtonText>{props.isPicking ? 'Preparing preview…' : 'Choose photo'}</ButtonText>
          </Button>
        </VStack>
      </Box>
    </SafeAreaView>
  );
}
