import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from '@/components/ui/form-control';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ArrowLeftIcon, EditIcon, TrashIcon } from '@/components/ui/icon';
import { Input, InputField } from '@/components/ui/input';
import { SafeAreaView } from '@/components/ui/safe-area-view';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import {
  createCollectionSchema,
  type CreateCollectionValues,
} from '@/src/features/collections/collection-schema';
import { useCollection } from '@/src/features/collections/hooks/use-collection';
import { RecipeCard } from '@/src/features/recipes/components/recipe-card';
import type { RecipeSummary } from '@/src/features/recipes/recipe-types';
import { zodResolver } from '@hookform/resolvers/zod';
import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, type ViewStyle } from 'react-native';

type CollectionDetailScreenProps = {
  readonly collectionId: string;
};

const listStyle: ViewStyle = { flex: 1 };
const listContentStyle = { paddingHorizontal: 20, paddingBottom: 32 };
const recipeKey = (recipe: RecipeSummary) => recipe.id;

export function CollectionDetailScreen({
  collectionId,
}: CollectionDetailScreenProps) {
  const router = useRouter();
  const { collection, isLoading, error, refresh, save, remove } =
    useCollection(collectionId);
  const [isEditing, setIsEditing] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string>();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCollectionValues>({
    resolver: zodResolver(createCollectionSchema),
    defaultValues: { name: '' },
  });

  useEffect(() => {
    if (collection) reset({ name: collection.name });
  }, [collection, reset]);

  const goBack = useCallback(() => router.back(), [router]);
  const openEdit = useCallback(() => {
    if (collection) reset({ name: collection.name });
    setSubmitError(undefined);
    setIsEditing(true);
  }, [collection, reset]);
  const closeEdit = useCallback(() => {
    setSubmitError(undefined);
    setIsEditing(false);
  }, []);
  const submit = useCallback(
    async (values: CreateCollectionValues) => {
      setSubmitError(undefined);

      try {
        await save(values);
        setIsEditing(false);
      } catch {
        setSubmitError('Could not update this collection.');
      }
    },
    [save]
  );
  const deleteCollection = useCallback(async () => {
    setIsDeleting(true);
    setDeleteError(undefined);

    try {
      await remove();
      router.back();
    } catch {
      setDeleteError('Could not delete this collection.');
      setIsDeleting(false);
    }
  }, [remove, router]);
  const confirmDelete = useCallback(() => {
    Alert.alert(
      'Delete collection?',
      `“${collection?.name ?? 'This collection'}” will be deleted. Its recipes will remain in your library.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => void deleteCollection(),
        },
      ]
    );
  }, [collection?.name, deleteCollection]);
  const openRecipe = useCallback(
    (recipeId: string) => router.push(`/recipe/${recipeId}`),
    [router]
  );
  const renderRecipe = useCallback(
    ({ item }: ListRenderItemInfo<RecipeSummary>) => (
      <RecipeCard
        id={item.id}
        name={item.name}
        description={item.description}
        whiteBalance={item.whiteBalance}
        wbAmberBlue={item.wbAmberBlue}
        wbGreenMagenta={item.wbGreenMagenta}
        exposureCompensationFrom={item.exposureCompensationFrom}
        exposureCompensationTo={item.exposureCompensationTo}
        previewImageUri={item.previewImageUri}
        onPress={openRecipe}
      />
    ),
    [openRecipe]
  );

  if (isLoading) return <MessageState message="Loading collection…" />;
  if (error) {
    return (
      <MessageState message={error} actionLabel="Try again" onAction={refresh} />
    );
  }
  if (!collection) {
    return (
      <MessageState
        message="Collection not found."
        actionLabel="Go back"
        onAction={goBack}
      />
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <VStack className="flex-1">
        <HStack className="items-center justify-between px-5 py-3">
          <Button
            size="icon"
            variant="ghost"
            className="size-11 rounded-full"
            accessibilityLabel="Go back"
            onPress={goBack}
          >
            <ButtonIcon as={ArrowLeftIcon} height={20} width={20} />
          </Button>
          {!isEditing ? (
            <Button variant="outline" onPress={openEdit}>
              <ButtonIcon as={EditIcon} />
              <ButtonText>Edit</ButtonText>
            </Button>
          ) : null}
        </HStack>

        <FlashList
          data={collection.recipes}
          renderItem={renderRecipe}
          keyExtractor={recipeKey}
          ItemSeparatorComponent={RecipeSeparator}
          ListHeaderComponent={
            <VStack className="pb-6" space="lg">
              <VStack space="xs">
                <Text size="sm" bold className="text-primary">
                  Collection
                </Text>
                <Heading size="4xl" className="text-foreground">
                  {collection.name}
                </Heading>
                <Text className="text-muted-foreground">
                  {collection.recipeCount === 1
                    ? '1 recipe'
                    : `${collection.recipeCount} recipes`}
                </Text>
              </VStack>

              {isEditing ? (
                <Box className="rounded-3xl border border-border bg-card p-5">
                  <VStack space="md">
                    <FormControl isRequired isInvalid={Boolean(errors.name)}>
                      <FormControlLabel>
                        <FormControlLabelText>Name</FormControlLabelText>
                      </FormControlLabel>
                      <Controller
                        control={control}
                        name="name"
                        render={({ field: { onBlur, onChange, value } }) => (
                          <Input className="h-11" isInvalid={Boolean(errors.name)}>
                            <InputField
                              accessibilityLabel="Collection name"
                              maxLength={80}
                              onBlur={onBlur}
                              onChangeText={onChange}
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
                    {submitError ? (
                      <Text size="sm" className="text-destructive">
                        {submitError}
                      </Text>
                    ) : null}
                    <HStack space="sm">
                      <Button
                        className="h-11 flex-1"
                        isDisabled={isSubmitting}
                        onPress={handleSubmit(submit)}
                      >
                        <ButtonText>
                          {isSubmitting ? 'Saving…' : 'Save'}
                        </ButtonText>
                      </Button>
                      <Button
                        className="h-11 flex-1"
                        variant="outline"
                        isDisabled={isSubmitting}
                        onPress={closeEdit}
                      >
                        <ButtonText>Cancel</ButtonText>
                      </Button>
                    </HStack>
                  </VStack>
                </Box>
              ) : null}

              <Heading size="xl" className="text-foreground">
                Recipes
              </Heading>
            </VStack>
          }
          ListEmptyComponent={
            <Box className="rounded-3xl border border-dashed border-border bg-muted/40 px-6 py-10">
              <Text className="text-center text-muted-foreground">
                Add this collection when creating or editing a recipe.
              </Text>
            </Box>
          }
          ListFooterComponent={
            <VStack className="pt-8" space="sm">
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
                  {isDeleting ? 'Deleting…' : 'Delete collection'}
                </ButtonText>
              </Button>
            </VStack>
          }
          contentContainerStyle={listContentStyle}
          style={listStyle}
          showsVerticalScrollIndicator={false}
        />
      </VStack>
    </SafeAreaView>
  );
}

function RecipeSeparator() {
  return <Box className="h-4" />;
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
