import { RecipeEditorScreen } from '@/src/features/recipes/screens/create-recipe-screen';
import { useLocalSearchParams } from 'expo-router';

export default function EditRecipeRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RecipeEditorScreen recipeId={id} />;
}
