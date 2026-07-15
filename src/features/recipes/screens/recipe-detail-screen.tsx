import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ArrowLeftIcon, EditIcon, TrashIcon } from '@/components/ui/icon';
import { SafeAreaView } from '@/components/ui/safe-area-view';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { useRecipe } from '@/src/features/recipes/hooks/use-recipe';
import { RecipeAttachmentsList } from '@/src/features/recipes/components/recipe-attachments-list';
import { RecipeImageGallery } from '@/src/features/recipes/components/recipe-image-gallery';
import {
  getPictureControlLabel,
  getWhiteBalanceLabel,
  activeDLightingOptions,
  highIsoNoiseReductionOptions,
  supportsExpeed7RecipeSettings,
} from '@/src/features/recipes/settings/nikon-profile';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

type RecipeDetailScreenProps = {
  readonly recipeId: string;
};

export function RecipeDetailScreen({ recipeId }: RecipeDetailScreenProps) {
  const router = useRouter();
  const { recipe, isLoading, error, refresh, remove } = useRecipe(recipeId);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string>();
  const goBack = useCallback(() => router.back(), [router]);
  const editRecipe = useCallback(
    () => router.push(`/recipe/${recipeId}/edit`),
    [recipeId, router]
  );
  const deleteRecipe = useCallback(async () => {
    setIsDeleting(true);
    setDeleteError(undefined);

    try {
      await remove();
      router.back();
    } catch {
      setDeleteError('Could not delete this recipe.');
      setIsDeleting(false);
    }
  }, [remove, router]);
  const confirmDelete = useCallback(() => {
    Alert.alert(
      'Delete recipe?',
      `“${recipe?.name ?? 'This recipe'}” and its local files will be permanently deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => void deleteRecipe(),
        },
      ]
    );
  }, [deleteRecipe, recipe?.name]);

  if (isLoading) {
    return <MessageState message="Loading recipe…" />;
  }

  if (error) {
    return <MessageState message={error} actionLabel="Try again" onAction={refresh} />;
  }

  if (!recipe) {
    return <MessageState message="Recipe not found." actionLabel="Go back" onAction={goBack} />;
  }

  const { settings } = recipe;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <VStack className="flex-1">
        <HStack className="items-center justify-between px-5 py-3">
          <Button
            size="icon"
            variant="ghost"
            className="rounded-full"
            accessibilityLabel="Go back"
            onPress={goBack}
          >
            <ButtonIcon as={ArrowLeftIcon} height={20} width={20} />
          </Button>
          <Button variant="outline" onPress={editRecipe}>
            <ButtonIcon as={EditIcon} />
            <ButtonText>Edit</ButtonText>
          </Button>
        </HStack>

        <ScrollView
          className="flex-1"
          contentContainerClassName="px-5 pb-10"
          showsVerticalScrollIndicator={false}
        >
          <VStack space="2xl">
            <VStack space="sm">
              <Text size="sm" bold className="text-primary">
                {recipe.cameraName}
              </Text>
              <Heading size="4xl" className="text-foreground">
                {recipe.name}
              </Heading>
              {recipe.description ? (
                <Text className="text-muted-foreground">
                  {recipe.description}
                </Text>
              ) : null}
            </VStack>

            {recipe.images.length > 0 ? (
              <RecipeImageGallery
                images={recipe.images}
                recipeName={recipe.name}
              />
            ) : null}

            {recipe.attachments.length > 0 ? (
              <RecipeAttachmentsList attachments={recipe.attachments} />
            ) : null}

            <Section title="Color profile">
              <SettingRow
                label="Picture Control"
                value={getPictureControlLabel(settings.pictureControl)}
              />
              {settings.pictureControl !== 'custom' ? (
                <>
                  <SettingRow
                    label="Quick sharp"
                    value={signed(settings.quickSharp)}
                  />
                  <SettingRow
                    label="Sharpening"
                    value={signed(settings.sharpening)}
                  />
                  <SettingRow
                    label="Mid-range sharpening"
                    value={signed(settings.midRangeSharpening)}
                  />
                  <SettingRow label="Clarity" value={signed(settings.clarity)} />
                  <SettingRow label="Contrast" value={signed(settings.contrast)} />
                  <SettingRow
                    label="Brightness"
                    value={signed(settings.brightness)}
                  />
                  <SettingRow
                    label="Saturation"
                    value={signed(settings.saturation)}
                  />
                  <SettingRow label="Hue" value={signed(settings.hue)} />
                </>
              ) : null}
            </Section>

            <Section title="White balance">
              <SettingRow
                label="Mode"
                value={getWhiteBalanceLabel(settings.whiteBalance)}
              />
              {settings.colorTemperature ? (
                <SettingRow
                  label="Temperature"
                  value={`${settings.colorTemperature} K`}
                />
              ) : null}
              {settings.presetSlot ? (
                <SettingRow label="Preset" value={`d-${settings.presetSlot}`} />
              ) : null}
              <SettingRow
                label="Amber / Blue"
                value={axis(settings.wbAmberBlue, 'A', 'B')}
              />
              <SettingRow
                label="Green / Magenta"
                value={axis(settings.wbGreenMagenta, 'G', 'M')}
              />
            </Section>

            <Section title="Exposure compensation">
              <SettingRow
                label="Recommended range"
                value={`${signed(settings.exposureCompensationFrom)} to ${signed(settings.exposureCompensationTo)} EV`}
              />
            </Section>

            {supportsExpeed7RecipeSettings(recipe.cameraModelId) ? (
              <Section title="EXPEED 7 shooting settings">
                <SettingRow
                  label="Active D-Lighting"
                  value={optionLabel(activeDLightingOptions, settings.activeDLighting)}
                />
                <SettingRow
                  label="High ISO NR"
                  value={optionLabel(
                    highIsoNoiseReductionOptions,
                    settings.highIsoNoiseReduction
                  )}
                />
                <SettingRow
                  label="Grain"
                  value={settings.grainStrength === null
                    ? 'Not set'
                    : `${settings.grainStrength} ${settings.grainSize ?? ''}`.trim()}
                />
                <SettingRow
                  label="ISO"
                  value={settings.autoIsoMaximum === null
                    ? 'Not set'
                    : `Auto, up to ISO ${settings.autoIsoMaximum}`}
                />
              </Section>
            ) : null}

            <VStack space="sm">
              {deleteError ? (
                <Text size="sm" className="text-center text-destructive">
                  {deleteError}
                </Text>
              ) : null}
              <Button
                className="h-11"
                variant="destructive"
                isDisabled={isDeleting}
                onPress={confirmDelete}
              >
                <ButtonIcon as={TrashIcon} />
                <ButtonText>
                  {isDeleting ? 'Deleting…' : 'Delete recipe'}
                </ButtonText>
              </Button>
            </VStack>
          </VStack>
        </ScrollView>
      </VStack>
    </SafeAreaView>
  );
}

type SectionProps = {
  readonly title: string;
  readonly children: React.ReactNode;
};

function Section({ title, children }: SectionProps) {
  return (
    <VStack space="md">
      <Heading size="xl" className="text-foreground">
        {title}
      </Heading>
      <VStack className="overflow-hidden rounded-3xl border border-border bg-card px-5">
        {children}
      </VStack>
    </VStack>
  );
}

type SettingRowProps = {
  readonly label: string;
  readonly value: string;
};

function optionLabel(
  options: readonly { readonly value: string; readonly label: string }[],
  value: string | null
) {
  if (!value) return 'Not set';
  return options.find((option) => option.value === value)?.label ?? value;
}

function SettingRow({ label, value }: SettingRowProps) {
  return (
    <HStack className="min-h-12 items-center justify-between border-b border-border py-3" space="lg">
      <Text size="sm" className="text-muted-foreground">
        {label}
      </Text>
      <Text size="sm" bold className="flex-1 text-right text-foreground">
        {value}
      </Text>
    </HStack>
  );
}

type MessageStateProps = {
  readonly message: string;
  readonly actionLabel?: string;
  readonly onAction?: () => void;
};

function MessageState({ message, actionLabel, onAction }: MessageStateProps) {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <VStack className="flex-1 items-center justify-center px-6" space="md">
        <Text className="text-center text-muted-foreground">{message}</Text>
        {actionLabel && onAction ? (
          <Button variant="outline" onPress={onAction}>
            <ButtonText>{actionLabel}</ButtonText>
          </Button>
        ) : null}
      </VStack>
    </SafeAreaView>
  );
}

function signed(value: number) {
  return value > 0 ? `+${value}` : String(value);
}

function axis(value: number, positive: string, negative: string) {
  if (value === 0) return '0';
  return value > 0 ? `${positive}${value}` : `${negative}${Math.abs(value)}`;
}
