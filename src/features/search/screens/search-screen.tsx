import { Box } from '@/components/ui/box';
import { Heading } from '@/components/ui/heading';
import { CloseIcon, SearchIcon } from '@/components/ui/icon';
import {
  Input,
  InputField,
  InputIcon,
  InputSlot,
} from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { TabScreen } from '@/src/components/tab-screen';
import { RecipeCard } from '@/src/features/recipes/components/recipe-card';
import { useRecipes } from '@/src/features/recipes/hooks/use-recipes';
import type { RecipeSummary } from '@/src/features/recipes/recipe-types';
import { searchRecipes } from '@/src/features/search/recipe-search';
import { FlashList, type ListRenderItemInfo } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import type { ViewStyle } from 'react-native';

const listStyle: ViewStyle = { flex: 1 };
const listContentStyle = { paddingHorizontal: 20, paddingBottom: 32 };
const recipeKey = (recipe: RecipeSummary) => recipe.id;

export function SearchScreen() {
  const router = useRouter();
  const { recipes, isLoading, error } = useRecipes();
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchRecipes(recipes, query), [query, recipes]);
  const clearSearch = useCallback(() => setQuery(''), []);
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
        <VStack className="px-5 pb-5 pt-4" space="lg">
          <VStack space="xs">
            <Heading size="4xl" className="text-foreground">
              Search
            </Heading>
            <Text className="text-muted-foreground">
              Find any recipe or camera setting instantly.
            </Text>
          </VStack>
          <Input className="min-h-12 rounded-2xl bg-card shadow-sm">
            <InputSlot accessible={false} pointerEvents="none">
              <InputIcon as={SearchIcon} />
            </InputSlot>
            <InputField
              accessibilityLabel="Search recipes"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="Name, Picture Control, white balance"
              returnKeyType="search"
              value={query}
              onChangeText={setQuery}
            />
            {query ? (
              <InputSlot
                className="min-h-11 min-w-11"
                accessibilityLabel="Clear search"
                accessibilityRole="button"
                onPress={clearSearch}
              >
                <InputIcon as={CloseIcon} />
              </InputSlot>
            ) : null}
          </Input>
          {query ? (
            <Text size="sm" className="text-muted-foreground">
              {results.length === 1 ? '1 result' : `${results.length} results`}
            </Text>
          ) : null}
        </VStack>

        {isLoading ? (
          <Box className="flex-1 items-center justify-center px-5">
            <Text className="text-muted-foreground">Loading library…</Text>
          </Box>
        ) : error ? (
          <Box className="flex-1 items-center justify-center px-5">
            <Text className="text-center text-muted-foreground">{error}</Text>
          </Box>
        ) : (
          <FlashList
            data={results}
            renderItem={renderRecipe}
            keyExtractor={recipeKey}
            ItemSeparatorComponent={SearchSeparator}
            ListEmptyComponent={<EmptySearch hasQuery={Boolean(query.trim())} />}
            contentContainerStyle={listContentStyle}
            style={listStyle}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          />
        )}
      </VStack>
    </TabScreen>
  );
}

function SearchSeparator() {
  return <Box className="h-4" />;
}

function EmptySearch({ hasQuery }: { readonly hasQuery: boolean }) {
  return (
    <VStack className="items-center rounded-3xl bg-muted/40 px-6 py-12" space="sm">
      <Heading size="xl" className="text-foreground">
        {hasQuery ? 'No matching recipes' : 'Search your library'}
      </Heading>
      <Text className="text-center text-muted-foreground">
        {hasQuery
          ? 'Try a recipe name, camera setting, or white balance.'
          : 'Results appear as you type and stay completely offline.'}
      </Text>
    </VStack>
  );
}
