import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ArrowLeftIcon, Icon } from '@/components/ui/icon';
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
import { createDefaultImageTransform } from '@/src/features/editor/types/editor-document';
import { pickEditorSourceImage } from '@/src/features/editor/services/editor-image-picker';
import { createEditorPreviewImage } from '@/src/features/editor/services/editor-preview-image';
import { BeautyImagePreview } from '@/src/features/face-effects/components/beauty-image-preview';
import { FaceLandmarkOverlay } from '@/src/features/face-effects/components/face-landmark-overlay';
import { detectFacesInImage } from '@/src/features/face-effects/mediapipe/face-landmarker-service';
import {
  BEAUTY_PRESETS,
  BEAUTY_TOOLS,
  createDefaultBeautyAdjustments,
  type BeautyAdjustments,
  type BeautyTool,
} from '@/src/features/face-effects/types/beauty-filter';
import type { FaceLandmarkerResult } from '@/src/features/face-effects/types/face-landmarks';
import { ImageExportSheet } from '@/src/features/export/components/image-export-sheet';
import { useRouter } from 'expo-router';
import { ScanFace, Sparkles } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

type PreviewImage = Awaited<ReturnType<typeof createEditorPreviewImage>>;

export function FaceLandmarkerScreen() {
  const router = useRouter();
  const [source, setSource] = useState<
    Awaited<ReturnType<typeof pickEditorSourceImage>>
  >();
  const [preview, setPreview] = useState<PreviewImage>();
  const [result, setResult] = useState<FaceLandmarkerResult>();
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string>();

  const selectImage = useCallback(async () => {
    setError(undefined);
    setIsDetecting(true);
    try {
      const selected = await pickEditorSourceImage();
      if (!selected) return;
      const [prepared, landmarks] = await Promise.all([
        createEditorPreviewImage(selected),
        detectFacesInImage(selected.uri),
      ]);
      setSource(selected);
      setPreview(prepared);
      setResult(landmarks);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Face detection failed.');
    } finally {
      setIsDetecting(false);
    }
  }, []);

  if (!source || !preview || !result) {
    return (
      <EmptyBeautyEditor
        error={error}
        isDetecting={isDetecting}
        onBack={() => router.back()}
        onChooseImage={() => void selectImage()}
      />
    );
  }

  return (
    <BeautyWorkspace
      source={source}
      preview={preview}
      result={result}
      onBack={() => router.back()}
      onChooseImage={() => void selectImage()}
    />
  );
}

function BeautyWorkspace(props: {
  source: NonNullable<Awaited<ReturnType<typeof pickEditorSourceImage>>>;
  preview: PreviewImage;
  result: FaceLandmarkerResult;
  onBack: () => void;
  onChooseImage: () => void;
}) {
  const [adjustments, setAdjustments] = useState<BeautyAdjustments>(
    BEAUTY_PRESETS[0].adjustments,
  );
  const [tool, setTool] = useState<BeautyTool>('smooth');
  const [activePresetId, setActivePresetId] = useState(BEAUTY_PRESETS[0].id);
  const [showOriginal, setShowOriginal] = useState(false);
  const [showLandmarks, setShowLandmarks] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [previewSize, setPreviewSize] = useState({ width: 0, height: 0 });
  const definition = BEAUTY_TOOLS.find((item) => item.key === tool)!;
  const hasFaces = props.result.faces.length > 0;

  const handlePreviewLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setPreviewSize({ width, height });
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <VStack className="flex-1">
        <HStack className="items-center px-4 py-3" space="sm">
          <Button
            size="icon"
            variant="ghost"
            className="min-h-11 min-w-11 rounded-full"
            accessibilityLabel="Go back"
            onPress={props.onBack}
          >
            <ButtonIcon as={ArrowLeftIcon} />
          </Button>
          <Heading size="lg" className="flex-1">Face beauty</Heading>
          <Button size="sm" variant="ghost" onPress={props.onChooseImage}>
            <ButtonText>Replace</ButtonText>
          </Button>
          <Button size="sm" isDisabled={!hasFaces} onPress={() => setIsExportOpen(true)}>
            <ButtonText>Export</ButtonText>
          </Button>
        </HStack>

        <VStack className="flex-1 px-5 pb-5" space="md">
          <Box className="flex-1">
            <BeautyImagePreview
              adjustments={adjustments}
              landmarks={props.result}
              showOriginal={showOriginal}
              sourceHeight={props.preview.height}
              sourceUri={props.preview.uri}
              sourceWidth={props.preview.width}
              onLayout={handlePreviewLayout}
            />
            {showLandmarks ? (
              <FaceLandmarkOverlay
                result={props.result}
                width={previewSize.width}
                height={previewSize.height}
                mirrorPreview={false}
                resizeMode="contain"
              />
            ) : null}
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

          <Text size="sm" className={hasFaces ? 'text-muted-foreground' : 'text-destructive'}>
            {hasFaces
              ? `${props.result.faces.length} ${props.result.faces.length === 1 ? 'face' : 'faces'} detected · eyes and lips protected`
              : 'No face detected. Choose a clearer portrait.'}
          </Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space="sm">
              {BEAUTY_PRESETS.map((preset) => (
                <Button
                  key={preset.id}
                  size="sm"
                  variant={activePresetId === preset.id ? 'default' : 'outline'}
                  isDisabled={!hasFaces}
                  onPress={() => {
                    setActivePresetId(preset.id);
                    setAdjustments(preset.adjustments);
                  }}
                >
                  <ButtonText>{preset.name}</ButtonText>
                </Button>
              ))}
            </HStack>
          </ScrollView>

          <VStack space="sm">
            <HStack className="justify-between">
              <Text className="font-medium text-foreground">{definition.label}</Text>
              <Text className="tabular-nums text-muted-foreground">
                {adjustments[tool]}
              </Text>
            </HStack>
            <Slider
              value={adjustments[tool]}
              minValue={definition.min}
              maxValue={definition.max}
              step={1}
              isDisabled={!hasFaces}
              onChange={(value) => {
                setActivePresetId('');
                setAdjustments((current) => ({ ...current, [tool]: value }));
              }}
            >
              <SliderTrack><SliderFilledTrack /></SliderTrack>
              <SliderThumb />
            </Slider>
          </VStack>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space="sm">
              {BEAUTY_TOOLS.map((item) => (
                <Button
                  key={item.key}
                  size="sm"
                  variant={tool === item.key ? 'default' : 'outline'}
                  onPress={() => setTool(item.key)}
                >
                  <ButtonText>{item.label}</ButtonText>
                </Button>
              ))}
            </HStack>
          </ScrollView>

          <HStack space="sm">
            <Button
              className="flex-1"
              variant={showLandmarks ? 'default' : 'outline'}
              accessibilityState={{ selected: showLandmarks }}
              onPress={() => setShowLandmarks((current) => !current)}
            >
              <ButtonIcon as={ScanFace} />
              <ButtonText>Landmarks</ButtonText>
            </Button>
            <Button
              className="flex-1"
              variant="outline"
              isDisabled={!hasFaces}
              onPress={() => {
                setActivePresetId('');
                setAdjustments(createDefaultBeautyAdjustments());
              }}
            >
              <ButtonText>Reset</ButtonText>
            </Button>
          </HStack>
        </VStack>
      </VStack>

      <ImageExportSheet
        beauty={{ adjustments, landmarks: props.result }}
        isOpen={isExportOpen}
        sourceHeight={props.source.height}
        sourceUri={props.source.uri}
        sourceWidth={props.source.width}
        transform={createDefaultImageTransform()}
        onClose={() => setIsExportOpen(false)}
      />
    </SafeAreaView>
  );
}

function EmptyBeautyEditor(props: {
  error?: string;
  isDetecting: boolean;
  onBack: () => void;
  onChooseImage: () => void;
}) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <HStack className="items-center px-4 py-3">
        <Button
          size="icon"
          variant="ghost"
          className="min-h-11 min-w-11 rounded-full"
          accessibilityLabel="Go back"
          onPress={props.onBack}
        >
          <ButtonIcon as={ArrowLeftIcon} />
        </Button>
        <Heading size="lg">Face beauty</Heading>
      </HStack>
      <Box className="flex-1 items-center justify-center px-6 pb-16">
        <VStack className="w-full max-w-sm items-center" space="lg">
          <Box className="h-24 w-24 items-center justify-center rounded-3xl bg-muted">
            <Icon as={Sparkles} size="xl" className="h-9 w-9 text-foreground" />
          </Box>
          <VStack className="items-center" space="xs">
            <Heading size="2xl">Choose a portrait</Heading>
            <Text className="text-center text-muted-foreground">
              Natural skin adjustments are detected and rendered offline.
            </Text>
          </VStack>
          {props.error ? (
            <Text className="text-center text-destructive">{props.error}</Text>
          ) : null}
          <Button
            size="lg"
            className="w-full"
            isDisabled={props.isDetecting}
            onPress={props.onChooseImage}
          >
            <ButtonText>{props.isDetecting ? 'Detecting faces…' : 'Choose photo'}</ButtonText>
          </Button>
        </VStack>
      </Box>
    </SafeAreaView>
  );
}
