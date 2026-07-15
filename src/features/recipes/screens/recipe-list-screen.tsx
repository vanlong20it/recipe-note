import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { AddIcon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { TabScreen } from '@/src/components/tab-screen';
import { RecipeCard } from '@/src/features/recipes/components/recipe-card';
import { useRecipes } from '@/src/features/recipes/hooks/use-recipes';
import type { RecipeSummary } from '@/src/features/recipes/recipe-types';
import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import type { ViewStyle } from 'react-native';

const listStyle: ViewStyle = { flex: 1 };
const listContentStyle = { paddingHorizontal: 20, paddingBottom: 32 };
const recipeKey = (recipe: RecipeSummary) => recipe.id;

export function RecipeListScreen() {
  const router = useRouter();
  const { recipes, isLoading, error, refresh } = useRecipes();

  const createRecipe = useCallback(() => router.push('/recipe/new'), [router]);
  const openRecipe = useCallback(
    (id: string) => router.push(`/recipe/${id}`),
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

  return (
    <TabScreen>
      <VStack className="flex-1">
        <HStack className="items-end justify-between px-5 pb-5 pt-4" space="lg">
          <VStack className="flex-1" space="xs">
            <Heading size="4xl" className="text-foreground">
              Recipes
            </Heading>
            <Text className="text-muted-foreground">
              {isLoading ? 'Loading library…' : `${recipes.length} saved locally`}
            </Text>
          </VStack>
          <Button
            size="icon"
            className="min-h-11 min-w-11 rounded-full"
            accessibilityLabel="Create recipe"
            onPress={createRecipe}
          >
            <ButtonIcon as={AddIcon} />
          </Button>
        </HStack>

        {isLoading ? (
          <Box className="flex-1 items-center justify-center px-5">
            <Text className="text-muted-foreground">Loading recipes…</Text>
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
            data={recipes}
            renderItem={renderRecipe}
            keyExtractor={recipeKey}
            ItemSeparatorComponent={RecipeSeparator}
            ListEmptyComponent={<EmptyRecipes onCreate={createRecipe} />}
            contentContainerStyle={listContentStyle}
            style={listStyle}
            showsVerticalScrollIndicator={false}
          />
        )}
      </VStack>
    </TabScreen>
  );
}

function RecipeSeparator() {
  return <Box className="h-4" />;
}

type EmptyRecipesProps = {
  readonly onCreate: () => void;
};

function EmptyRecipes({ onCreate }: EmptyRecipesProps) {
  return (
    <VStack className="items-center rounded-3xl border border-dashed border-border bg-muted/40 px-6 py-12" space="md">
      <Heading size="xl" className="text-foreground">
        Build your first recipe
      </Heading>
      <Text className="text-center text-muted-foreground">
        Save a Nikon look and keep it ready for your next shoot.
      </Text>
      <Button className="mt-2" onPress={onCreate}>
        <ButtonIcon as={AddIcon} />
        <ButtonText>New recipe</ButtonText>
      </Button>
    </VStack>
  );
}
