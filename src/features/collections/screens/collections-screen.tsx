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
import { AddIcon, ChevronRightIcon, Icon } from '@/components/ui/icon';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { TabScreen } from '@/src/components/tab-screen';
import {
  createCollectionSchema,
  type CreateCollectionValues,
} from '@/src/features/collections/collection-schema';
import type { CollectionSummary } from '@/src/features/collections/collection-types';
import { useCollections } from '@/src/features/collections/hooks/use-collections';
import { zodResolver } from '@hookform/resolvers/zod';
import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import type { ViewStyle } from 'react-native';

const listStyle: ViewStyle = { flex: 1 };
const listContentStyle = { paddingHorizontal: 20, paddingBottom: 32 };
const collectionKey = (collection: CollectionSummary) => collection.id;

export function CollectionsScreen() {
  const router = useRouter();
  const { collections, isLoading, error, refresh, addCollection } =
    useCollections();
  const [isCreating, setIsCreating] = useState(false);
  const [submitError, setSubmitError] = useState<string>();
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCollectionValues>({
    resolver: zodResolver(createCollectionSchema),
    defaultValues: { name: '' },
  });

  const openForm = useCallback(() => setIsCreating(true), []);
  const closeForm = useCallback(() => {
    reset();
    setSubmitError(undefined);
    setIsCreating(false);
  }, [reset]);
  const submit = useCallback(
    async (values: CreateCollectionValues) => {
      setSubmitError(undefined);

      try {
        await addCollection(values);
        closeForm();
      } catch {
        setSubmitError('Could not create this collection.');
      }
    },
    [addCollection, closeForm]
  );
  const openCollection = useCallback(
    (collectionId: string) => router.push(`/collection/${collectionId}`),
    [router]
  );
  const renderCollection = useCallback(
    ({ item }: ListRenderItemInfo<CollectionSummary>) => (
      <CollectionCard collection={item} onPress={openCollection} />
    ),
    [openCollection]
  );

  return (
    <TabScreen>
      <VStack className="flex-1">
        <HStack className="items-end justify-between px-5 pb-5 pt-4" space="lg">
          <VStack className="flex-1" space="xs">
            <Heading size="4xl" className="text-foreground">
              Collections
            </Heading>
            <Text className="text-muted-foreground">
              Group recipes by mood, place, or project.
            </Text>
          </VStack>
          <Button
            size="icon"
            className="min-h-11 min-w-11 rounded-full"
            accessibilityLabel="Create collection"
            onPress={openForm}
          >
            <ButtonIcon as={AddIcon} />
          </Button>
        </HStack>

        {isCreating ? (
          <Box className="mx-5 mb-5 rounded-3xl border border-border bg-card p-5">
            <VStack space="md">
              <Heading size="lg" className="text-foreground">
                New collection
              </Heading>
              <FormControl isRequired isInvalid={Boolean(errors.name)}>
                <FormControlLabel>
                  <FormControlLabelText>Name</FormControlLabelText>
                </FormControlLabel>
                <Controller
                  control={control}
                  name="name"
                  render={({ field: { onBlur, onChange, value } }) => (
                    <Input isInvalid={Boolean(errors.name)}>
                      <InputField
                        accessibilityLabel="Collection name"
                        maxLength={80}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        placeholder="Street photography"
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
                  className="flex-1"
                  isDisabled={isSubmitting}
                  onPress={handleSubmit(submit)}
                >
                  <ButtonText>{isSubmitting ? 'Creating…' : 'Create'}</ButtonText>
                </Button>
                <Button
                  className="flex-1"
                  variant="outline"
                  isDisabled={isSubmitting}
                  onPress={closeForm}
                >
                  <ButtonText>Cancel</ButtonText>
                </Button>
              </HStack>
            </VStack>
          </Box>
        ) : null}

        {isLoading ? (
          <Box className="flex-1 items-center justify-center px-5">
            <Text className="text-muted-foreground">Loading collections…</Text>
          </Box>
        ) : error ? (
          <VStack className="flex-1 items-center justify-center px-5" space="md">
            <Text className="text-center text-muted-foreground">{error}</Text>
            <Button variant="outline" onPress={refresh}>
              <ButtonText>Try again</ButtonText>
            </Button>
          </VStack>
        ) : (
          <FlashList
            data={collections}
            renderItem={renderCollection}
            keyExtractor={collectionKey}
            ItemSeparatorComponent={CollectionSeparator}
            ListEmptyComponent={<EmptyCollections onCreate={openForm} />}
            contentContainerStyle={listContentStyle}
            style={listStyle}
            showsVerticalScrollIndicator={false}
          />
        )}
      </VStack>
    </TabScreen>
  );
}

type CollectionCardProps = {
  readonly collection: CollectionSummary;
  readonly onPress: (collectionId: string) => void;
};

function CollectionCard({ collection, onPress }: CollectionCardProps) {
  return (
    <Pressable
      className="rounded-3xl"
      accessibilityLabel={`Open ${collection.name}`}
      accessibilityRole="button"
      onPress={() => onPress(collection.id)}
    >
      <HStack className="min-h-24 items-center rounded-3xl border border-border bg-card p-5 shadow-sm" space="md">
        <VStack className="flex-1" space="sm">
          <Heading size="xl" className="text-foreground">
            {collection.name}
          </Heading>
          <Text size="sm" className="text-muted-foreground">
            {collection.recipeCount === 1
              ? '1 recipe'
              : `${collection.recipeCount} recipes`}
          </Text>
        </VStack>
        <Icon as={ChevronRightIcon} size="md" className="text-muted-foreground" />
      </HStack>
    </Pressable>
  );
}

function CollectionSeparator() {
  return <Box className="h-4" />;
}

function EmptyCollections({ onCreate }: { readonly onCreate: () => void }) {
  return (
    <VStack className="items-center rounded-3xl border border-dashed border-border bg-muted/40 px-6 py-12" space="md">
      <Heading size="xl" className="text-foreground">
        Organize your library
      </Heading>
      <Text className="text-center text-muted-foreground">
        Create a collection for a style, location, or upcoming shoot.
      </Text>
      <Button onPress={onCreate}>
        <ButtonIcon as={AddIcon} />
        <ButtonText>New collection</ButtonText>
      </Button>
    </VStack>
  );
}
