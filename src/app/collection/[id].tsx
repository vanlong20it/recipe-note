import { CollectionDetailScreen } from '@/src/features/collections/screens/collection-detail-screen';
import { useLocalSearchParams } from 'expo-router';

export default function CollectionDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CollectionDetailScreen collectionId={id} />;
}
