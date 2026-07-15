import { RecipeDetailScreen } from '@/src/features/recipes/screens/recipe-detail-screen';
import { useLocalSearchParams } from 'expo-router';

export default function RecipeDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RecipeDetailScreen recipeId={id} />;
}
