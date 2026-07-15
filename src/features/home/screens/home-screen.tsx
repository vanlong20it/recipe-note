import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { AddIcon } from '@/components/ui/icon';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { TabScreen } from '@/src/components/tab-screen';
import { RecipeCard } from '@/src/features/recipes/components/recipe-card';
import { useRecipes } from '@/src/features/recipes/hooks/use-recipes';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';

export function HomeScreen() {
  const router = useRouter();
  const { recipes, isLoading, error } = useRecipes();
  const recentRecipes = recipes.slice(0, 3);

  const createRecipe = useCallback(() => router.push('/recipe/new'), [router]);
  const openRecipes = useCallback(() => router.push('/recipes'), [router]);
  const openCollections = useCallback(
    () => router.push('/collections'),
    [router]
  );
  const openSearch = useCallback(() => router.push('/search'), [router]);
  const openRecipe = useCallback(
    (id: string) => router.push(`/recipe/${id}`),
    [router]
  );

  return (
    <TabScreen>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-10 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <VStack space="2xl">
          <VStack space="lg">
            <VStack space="xs">
              <Heading size="4xl" className="text-foreground">
                Photo Recipe
              </Heading>
              <Text className="text-muted-foreground">
                Your camera looks, ready when inspiration arrives.
              </Text>
            </VStack>
            <Button size="lg" onPress={createRecipe}>
              <ButtonIcon as={AddIcon} />
              <ButtonText>New recipe</ButtonText>
            </Button>
          </VStack>

          <Box className="rounded-3xl bg-primary p-6">
            <VStack space="sm">
              <Text size="sm" bold className="text-primary-foreground/80">
                YOUR LIBRARY
              </Text>
              <Heading size="3xl" className="text-primary-foreground">
                {isLoading ? '—' : recipes.length}
              </Heading>
              <Text className="text-primary-foreground/80">
                {recipes.length === 1 ? 'recipe saved' : 'recipes saved'} locally
              </Text>
            </VStack>
          </Box>

          <VStack space="md">
            <Heading size="xl" className="text-foreground">
              Quick access
            </Heading>
            <VStack space="sm">
              <Button size="lg" variant="outline" onPress={openRecipes}>
                <ButtonText>Browse recipes</ButtonText>
              </Button>
              <Button size="lg" variant="outline" onPress={openCollections}>
                <ButtonText>Open collections</ButtonText>
              </Button>
              <Button size="lg" variant="outline" onPress={openSearch}>
                <ButtonText>Search library</ButtonText>
              </Button>
            </VStack>
          </VStack>

          <VStack space="md">
            <Heading size="xl" className="text-foreground">
              Recent recipes
            </Heading>
            {error ? (
              <Text className="text-muted-foreground">{error}</Text>
            ) : recentRecipes.length ? (
              recentRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  id={recipe.id}
                  name={recipe.name}
                  description={recipe.description}
                  whiteBalance={recipe.whiteBalance}
                  wbAmberBlue={recipe.wbAmberBlue}
                  wbGreenMagenta={recipe.wbGreenMagenta}
                  exposureCompensationFrom={recipe.exposureCompensationFrom}
                  exposureCompensationTo={recipe.exposureCompensationTo}
                  previewImageUri={recipe.previewImageUri}
                  onPress={openRecipe}
                />
              ))
            ) : (
              <Box className="rounded-3xl border border-dashed border-border bg-muted/40 p-6">
                <Text className="text-center text-muted-foreground">
                  Your newest recipes will appear here.
                </Text>
              </Box>
            )}
          </VStack>
        </VStack>
      </ScrollView>
    </TabScreen>
  );
}
