import { Box } from '@/components/ui/box';
import {
  Button,
  ButtonIcon,
  ButtonSpinner,
  ButtonText,
} from '@/components/ui/button';
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from '@/components/ui/form-control';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ChevronDownIcon, CloseIcon } from '@/components/ui/icon';
import { Input, InputField } from '@/components/ui/input';
import { SafeAreaView } from '@/components/ui/safe-area-view';
import { ScrollView } from '@/components/ui/scroll-view';
import {
  Select,
  SelectBackdrop,
  SelectContent,
  SelectDragIndicator,
  SelectDragIndicatorWrapper,
  SelectIcon,
  SelectInput,
  SelectItem,
  SelectPortal,
  SelectTrigger,
} from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Textarea, TextareaInput } from '@/components/ui/textarea';
import { VStack } from '@/components/ui/vstack';
import { useCameraModels } from '@/src/features/cameras/hooks/use-camera-models';
import { useCollections } from '@/src/features/collections/hooks/use-collections';
import { NikonSettingsFields } from '@/src/features/recipes/components/nikon-settings-fields';
import { RecipeAttachmentsEditor } from '@/src/features/recipes/components/recipe-attachments-editor';
import { RecipeCollectionsField } from '@/src/features/recipes/components/recipe-collections-field';
import { RecipeImagesEditor } from '@/src/features/recipes/components/recipe-images-editor';
import { useRecipeAttachmentsForm } from '@/src/features/recipes/hooks/use-recipe-attachments-form';
import { useRecipe } from '@/src/features/recipes/hooks/use-recipe';
import { useRecipeImagesForm } from '@/src/features/recipes/hooks/use-recipe-images-form';
import { useSaveRecipe } from '@/src/features/recipes/hooks/use-save-recipe';
import {
  createRecipeSchema,
  type CreateRecipeValues,
} from '@/src/features/recipes/recipe-schema';
import { defaultNikonSettings } from '@/src/features/recipes/settings/nikon-profile';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import type { ViewStyle } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';

type RecipeEditorScreenProps = {
  readonly recipeId?: string;
};

const newRecipeSettings = {
  ...defaultNikonSettings,
  pictureControl: 'custom' as const,
};

const editorContainerStyle: ViewStyle = { flex: 1 };

export function RecipeEditorScreen({ recipeId }: RecipeEditorScreenProps) {
  const router = useRouter();
  const saveRecipe = useSaveRecipe(recipeId);
  const {
    cameraModels,
    isLoading: areCameraModelsLoading,
    error: cameraModelsError,
  } = useCameraModels();
  const {
    collections,
    isLoading: areCollectionsLoading,
    error: collectionsError,
  } = useCollections();
  const { recipe, isLoading, error: loadError } = useRecipe(recipeId);
  const {
    images,
    isReady: areImagesReady,
    isPicking,
    error: imageError,
    addImages,
    removeImage,
    discardImages,
    commitImages,
  } = useRecipeImagesForm(recipeId, recipe?.images);
  const {
    attachments,
    isReady: areAttachmentsReady,
    isPicking: isPickingAttachment,
    error: attachmentError,
    addAttachments,
    removeAttachment,
    discardAttachments,
    commitAttachments,
  } = useRecipeAttachmentsForm(recipeId, recipe?.attachments);
  const [submitError, setSubmitError] = useState<string>();
  const initializedRecipeIdRef = useRef<string | undefined>(undefined);
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateRecipeValues>({
    resolver: zodResolver(createRecipeSchema),
    defaultValues: {
      cameraModelId: '',
      name: '',
      description: '',
      collectionIds: [],
      settings: newRecipeSettings,
    },
  });

  useEffect(() => {
    if (!recipe || initializedRecipeIdRef.current === recipe.id) return;

    initializedRecipeIdRef.current = recipe.id;
    reset({
      cameraModelId: recipe.cameraModelId,
      name: recipe.name,
      description: recipe.description,
      collectionIds: recipe.collectionIds,
      settings: recipe.settings,
    });
  }, [recipe, reset]);

  const close = useCallback(() => {
    discardImages();
    discardAttachments();
    router.back();
  }, [discardAttachments, discardImages, router]);
  const onSubmit = useCallback(
    async (values: CreateRecipeValues) => {
      setSubmitError(undefined);

      try {
        await saveRecipe(values, images, attachments);
        commitImages();
        commitAttachments();
        router.back();
      } catch {
        setSubmitError('Could not save this recipe. Try again.');
      }
    },
    [attachments, commitAttachments, commitImages, images, router, saveRecipe]
  );

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background">
        <Text className="text-muted-foreground">Loading recipe…</Text>
      </SafeAreaView>
    );
  }

  if (loadError) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-background px-6">
        <Text className="text-center text-muted-foreground">{loadError}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior="position"
        contentContainerStyle={editorContainerStyle}
        style={editorContainerStyle}
      >
        <VStack className="flex-1" space="lg">
          <Box className="border-b border-border px-6 py-4">
            <HStack className="items-start justify-between" space="md">
              <VStack space="md">
                <Heading size="2xl" className="text-foreground">
                  {recipeId ? 'Edit recipe' : 'New recipe'}
                </Heading>
                <Text size="sm" className="text-muted-foreground">
                  Nikon cameras
                </Text>
              </VStack>
              <Button
                size="icon"
                variant="ghost"
                className="rounded-full"
                accessibilityLabel="Cancel and close"
                isDisabled={isSubmitting}
                onPress={close}
              >
                <ButtonIcon as={CloseIcon} height={24} width={24} />
              </Button>
            </HStack>
          </Box>

          <ScrollView
            className="flex-1"
            contentContainerClassName="px-6 pb-8"
            keyboardShouldPersistTaps="handled"
          >
            <VStack space="xl">
              <FormControl
                isRequired
                isInvalid={Boolean(errors.cameraModelId || cameraModelsError)}
              >
                <FormControlLabel>
                  <FormControlLabelText>Camera model</FormControlLabelText>
                </FormControlLabel>
                <Controller
                  control={control}
                  name="cameraModelId"
                  render={({ field: { onChange, value } }) => (
                    <Select
                      isDisabled={
                        areCameraModelsLoading || Boolean(cameraModelsError)
                      }
                      selectedValue={value}
                      initialLabel={
                        cameraModels.find((model) => model.id === value)?.label
                      }
                      onValueChange={onChange}
                    >
                      <SelectTrigger
                        size="lg"
                        className="pl-3"
                        accessibilityLabel="Camera model"
                      >
                        <SelectInput
                          className="flex-1 px-0 text-sm"
                          placeholder={
                            areCameraModelsLoading
                              ? 'Loading camera models…'
                              : 'Choose camera model'
                          }
                        />
                        <SelectIcon className="mr-3" as={ChevronDownIcon} />
                      </SelectTrigger>
                      <SelectPortal>
                        <SelectBackdrop />
                        <SelectContent>
                          <SelectDragIndicatorWrapper>
                            <SelectDragIndicator />
                          </SelectDragIndicatorWrapper>
                          {cameraModels.map((model) => (
                            <SelectItem
                              key={model.id}
                              label={model.label}
                              value={model.id}
                            />
                          ))}
                        </SelectContent>
                      </SelectPortal>
                    </Select>
                  )}
                />
                {errors.cameraModelId || cameraModelsError ? (
                  <FormControlError>
                    <FormControlErrorText>
                      {errors.cameraModelId?.message ?? cameraModelsError}
                    </FormControlErrorText>
                  </FormControlError>
                ) : null}
              </FormControl>

              <RecipeImagesEditor
                images={images}
                isPicking={isPicking}
                error={imageError}
                onAdd={addImages}
                onRemove={removeImage}
              />

              <RecipeAttachmentsEditor
                attachments={attachments}
                isPicking={isPickingAttachment}
                error={attachmentError}
                onAdd={addAttachments}
                onRemove={removeAttachment}
              />

              <FormControl isRequired isInvalid={Boolean(errors.name)}>
                <FormControlLabel>
                  <FormControlLabelText>Recipe name</FormControlLabelText>
                </FormControlLabel>
                <Controller
                  control={control}
                  name="name"
                  render={({ field: { onBlur, onChange, value } }) => (
                    <Input
                      className="h-11"
                      isInvalid={Boolean(errors.name)}
                    >
                      <InputField
                        accessibilityLabel="Recipe name"
                        maxLength={80}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        placeholder="Soft portrait"
                        value={value}
                      />
                    </Input>
                  )}
                />
                {errors.name ? (
                  <FormControlError>
                    <FormControlErrorText>
                      {errors.name.message}
                    </FormControlErrorText>
                  </FormControlError>
                ) : null}
              </FormControl>

              <FormControl isInvalid={Boolean(errors.description)}>
                <FormControlLabel>
                  <FormControlLabelText>Notes</FormControlLabelText>
                </FormControlLabel>
                <Controller
                  control={control}
                  name="description"
                  render={({ field: { onBlur, onChange, value } }) => (
                    <Textarea isInvalid={Boolean(errors.description)}>
                      <TextareaInput
                        accessibilityLabel="Recipe notes"
                        maxLength={500}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        placeholder="When and how to use this recipe"
                        value={value}
                      />
                    </Textarea>
                  )}
                />
                {errors.description ? (
                  <FormControlError>
                    <FormControlErrorText>
                      {errors.description.message}
                    </FormControlErrorText>
                  </FormControlError>
                ) : null}
              </FormControl>

              <Controller
                control={control}
                name="collectionIds"
                render={({ field: { onChange, value } }) => (
                  <RecipeCollectionsField
                    collections={collections}
                    selectedIds={value}
                    isLoading={areCollectionsLoading}
                    error={collectionsError}
                    onChange={onChange}
                  />
                )}
              />

              <NikonSettingsFields
                control={control}
                errors={errors}
                setValue={setValue}
              />

              {submitError ? (
                <Text size="sm" className="text-destructive">
                  {submitError}
                </Text>
              ) : null}
            </VStack>
          </ScrollView>

          <Box className="border-t border-border px-6 py-4">
            <Button
              size="lg"
              className="h-11"
              isDisabled={
                isSubmitting || !areImagesReady || !areAttachmentsReady
              }
              onPress={handleSubmit(onSubmit)}
            >
              {isSubmitting ? <ButtonSpinner /> : null}
              <ButtonText>
                {isSubmitting
                  ? 'Saving…'
                  : recipeId
                    ? 'Save changes'
                    : 'Save recipe'}
              </ButtonText>
            </Button>
          </Box>
        </VStack>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export const CreateRecipeScreen = RecipeEditorScreen;
