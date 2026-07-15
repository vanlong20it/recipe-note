import { Box } from '@/components/ui/box';
import type { PropsWithChildren } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function TabScreen({ children }: PropsWithChildren) {
  const { top } = useSafeAreaInsets();

  return (
    <Box className="flex-1 bg-background" style={{ paddingTop: top }}>
      {children}
    </Box>
  );
}
