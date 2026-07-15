import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ArrowLeftIcon, Icon } from '@/components/ui/icon';
import { SafeAreaView } from '@/components/ui/safe-area-view';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { EditorToolButton } from '@/src/features/editor/components/editor-tool-button';
import { ImageTransformPreview } from '@/src/features/editor/components/image-transform-preview';
import {
  areImageTransformsEqual,
  getOrientedImageDimensions,
} from '@/src/features/editor/engine/image-transform';
import { useImageTransformHistory } from '@/src/features/editor/hooks/use-image-transform-history';
import { pickEditorSourceImage } from '@/src/features/editor/services/editor-image-picker';
import {
  createEditorDocument,
  type EditorDocument,
} from '@/src/features/editor/types/editor-document';
import { ImageExportSheet } from '@/src/features/export/components/image-export-sheet';
import { useRouter } from 'expo-router';
import {
  FlipHorizontal2,
  FlipVertical2,
  Redo2,
  RefreshCcw,
  RotateCcw,
  RotateCw,
  Undo2,
} from 'lucide-react-native';
import { useCallback, useState } from 'react';

export function RotateEditorScreen() {
  const router = useRouter();
  const [document, setDocument] = useState<EditorDocument>();
  const [isPicking, setIsPicking] = useState(false);
  const [pickError, setPickError] = useState<string>();
  const goBack = useCallback(() => router.back(), [router]);

  const chooseImage = useCallback(async () => {
    setPickError(undefined);
    setIsPicking(true);

    try {
      const source = await pickEditorSourceImage();
      if (source) setDocument(createEditorDocument(source));
    } catch {
      setPickError('Could not open this image. Choose another photo.');
    } finally {
      setIsPicking(false);
    }
  }, []);

  if (!document) {
    return (
      <EmptyRotateEditor
        error={pickError}
        isPicking={isPicking}
        onBack={goBack}
        onChooseImage={chooseImage}
      />
    );
  }

  return (
    <RotateWorkspace key={document.sourceUri} document={document} onBack={goBack} />
  );
}

type RotateWorkspaceProps = {
  document: EditorDocument;
  onBack: () => void;
};

function RotateWorkspace({ document, onBack }: RotateWorkspaceProps) {
  const [isExportOpen, setIsExportOpen] = useState(false);
  const {
    transform,
    canUndo,
    canRedo,
    rotateLeft,
    rotateRight,
    flipHorizontal,
    flipVertical,
    undo,
    redo,
    reset,
  } = useImageTransformHistory(document.transform);
  const output = getOrientedImageDimensions(
    document.sourceWidth,
    document.sourceHeight,
    transform.rotation,
  );
  const isResetDisabled = areImageTransformsEqual(
    transform,
    document.transform,
  );
  const openExport = useCallback(() => setIsExportOpen(true), []);
  const closeExport = useCallback(() => setIsExportOpen(false), []);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <VStack className="flex-1">
        <EditorHeader
          canRedo={canRedo}
          canUndo={canUndo}
          onBack={onBack}
          onExport={openExport}
          onRedo={redo}
          onUndo={undo}
        />

        <VStack className="flex-1 px-5 pb-5" space="md">
          <ImageTransformPreview
            sourceHeight={document.sourceHeight}
            sourceUri={document.sourceUri}
            sourceWidth={document.sourceWidth}
            transform={transform}
          />

          <Text size="sm" className="text-center text-muted-foreground">
            {output.width} × {output.height} · {transform.rotation}°
            {transform.flipHorizontal ? ' · Horizontal flip' : ''}
            {transform.flipVertical ? ' · Vertical flip' : ''}
          </Text>

          <VStack space="sm">
            <HStack space="sm">
              <EditorToolButton
                icon={RotateCcw}
                label="Rotate left"
                onPress={rotateLeft}
              />
              <EditorToolButton
                icon={RotateCw}
                label="Rotate right"
                onPress={rotateRight}
              />
            </HStack>
            <HStack space="sm">
              <EditorToolButton
                icon={FlipHorizontal2}
                label="Horizontal"
                onPress={flipHorizontal}
                variant={transform.flipHorizontal ? 'secondary' : 'outline'}
              />
              <EditorToolButton
                icon={FlipVertical2}
                label="Vertical"
                onPress={flipVertical}
                variant={transform.flipVertical ? 'secondary' : 'outline'}
              />
              <EditorToolButton
                icon={RefreshCcw}
                isDisabled={isResetDisabled}
                label="Reset"
                onPress={reset}
              />
            </HStack>
          </VStack>
        </VStack>
      </VStack>
      <ImageExportSheet
        isOpen={isExportOpen}
        sourceHeight={document.sourceHeight}
        sourceUri={document.sourceUri}
        sourceWidth={document.sourceWidth}
        transform={transform}
        onClose={closeExport}
      />
    </SafeAreaView>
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

function EditorHeader({
  canUndo,
  canRedo,
  onBack,
  onExport,
  onUndo,
  onRedo,
}: EditorHeaderProps) {
  return (
    <HStack className="items-center px-4 py-3" space="xs">
      <Button
        size="icon"
        variant="ghost"
        className="min-h-11 min-w-11 rounded-full"
        accessibilityLabel="Go back"
        onPress={onBack}
      >
        <ButtonIcon as={ArrowLeftIcon} />
      </Button>
      <Heading size="lg" className="flex-1 text-foreground">
        Transform
      </Heading>
      <Button
        size="icon"
        variant="ghost"
        className="min-h-11 min-w-11 rounded-full"
        accessibilityLabel="Undo transform"
        isDisabled={!canUndo}
        onPress={onUndo}
      >
        <ButtonIcon as={Undo2} />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        className="min-h-11 min-w-11 rounded-full"
        accessibilityLabel="Redo transform"
        isDisabled={!canRedo}
        onPress={onRedo}
      >
        <ButtonIcon as={Redo2} />
      </Button>
      <Button size="sm" accessibilityLabel="Export photo" onPress={onExport}>
        <ButtonText>Export</ButtonText>
      </Button>
    </HStack>
  );
}

type EmptyRotateEditorProps = {
  error?: string;
  isPicking: boolean;
  onBack: () => void;
  onChooseImage: () => void;
};

function EmptyRotateEditor({
  error,
  isPicking,
  onBack,
  onChooseImage,
}: EmptyRotateEditorProps) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <VStack className="flex-1">
        <HStack className="items-center px-4 py-3" space="sm">
          <Button
            size="icon"
            variant="ghost"
            className="min-h-11 min-w-11 rounded-full"
            accessibilityLabel="Go back"
            onPress={onBack}
          >
            <ButtonIcon as={ArrowLeftIcon} />
          </Button>
          <Heading size="lg" className="text-foreground">
            Transform
          </Heading>
        </HStack>
        <Box className="flex-1 items-center justify-center px-6 pb-16">
          <VStack className="w-full max-w-sm items-center" space="lg">
            <Box className="h-24 w-24 items-center justify-center rounded-3xl bg-muted">
              <Icon as={RotateCw} size="xl" className="h-9 w-9 text-foreground" />
            </Box>
            <VStack className="items-center" space="xs">
              <Heading size="2xl" className="text-center text-foreground">
                Choose a photo
              </Heading>
              <Text className="text-center text-muted-foreground">
                Rotation and flips stay non-destructive until you export.
              </Text>
            </VStack>
            {error ? (
              <Text size="sm" className="text-center text-destructive">
                {error}
              </Text>
            ) : null}
            <Button size="lg" isDisabled={isPicking} onPress={onChooseImage}>
              <ButtonText>{isPicking ? 'Opening photos…' : 'Choose photo'}</ButtonText>
            </Button>
          </VStack>
        </Box>
      </VStack>
    </SafeAreaView>
  );
}
