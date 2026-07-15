import { Box } from '@/components/ui/box';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ChevronRightIcon, Icon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { TabScreen } from '@/src/components/tab-screen';
import { useRouter, type Href } from 'expo-router';
import {
  CameraIcon,
  Images,
  RotateCw,
  ScanFace,
  SlidersHorizontal,
} from 'lucide-react-native';
import { useCallback } from 'react';

export function ToolsScreen() {
  const router = useRouter();
  const openTransformEditor = useCallback(
    () => router.push('/editor/rotate'),
    [router],
  );
  const openBatchExport = useCallback(
    () => router.push('/export/batch'),
    [router],
  );
  const openFilterEditor = useCallback(
    () => router.push('/editor/filter'),
    [router],
  );
  const openPhotobooth = useCallback(
    () => router.push('/photobooth' as Href),
    [router],
  );
  const openFaceLandmarker = useCallback(
    () => router.push('/face-effects' as Href),
    [router],
  );

  return (
    <TabScreen>
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-10 pt-4"
        showsVerticalScrollIndicator={false}
      >
        <VStack space="2xl">
          <VStack space="xs">
            <Heading size="4xl" className="text-foreground">
              Tools
            </Heading>
            <Text className="text-muted-foreground">
              Edit photos locally without changing the original.
            </Text>
          </VStack>

          <Pressable
            className="rounded-3xl border border-border bg-card p-5 data-[pressed=true]:bg-accent"
            accessibilityLabel="Open face beauty editor"
            accessibilityRole="button"
            onPress={openFaceLandmarker}
          >
            <HStack className="items-center" space="md">
              <Box className="h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <Icon as={ScanFace} size="xl" className="text-foreground" />
              </Box>
              <VStack className="flex-1" space="xs">
                <Heading size="lg" className="text-foreground">
                  Face beauty
                </Heading>
                <Text size="sm" className="text-muted-foreground">
                  Natural skin smoothing with protected facial details.
                </Text>
              </VStack>
              <Icon as={ChevronRightIcon} className="text-muted-foreground" />
            </HStack>
          </Pressable>

          <Pressable
            className="rounded-3xl border border-border bg-card p-5 data-[pressed=true]:bg-accent"
            accessibilityLabel="Open photobooth"
            accessibilityRole="button"
            onPress={openPhotobooth}
          >
            <HStack className="items-center" space="md">
              <Box className="h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <Icon as={CameraIcon} size="xl" className="text-foreground" />
              </Box>
              <VStack className="flex-1" space="xs">
                <Heading size="lg" className="text-foreground">
                  Photobooth
                </Heading>
                <Text size="sm" className="text-muted-foreground">
                  Capture timed photo strips with reusable filters.
                </Text>
              </VStack>
              <Icon as={ChevronRightIcon} className="text-muted-foreground" />
            </HStack>
          </Pressable>

          <Pressable
            className="rounded-3xl border border-border bg-card p-5 data-[pressed=true]:bg-accent"
            accessibilityLabel="Open photo filter editor"
            accessibilityRole="button"
            onPress={openFilterEditor}
          >
            <HStack className="items-center" space="md">
              <Box className="h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <Icon as={SlidersHorizontal} size="xl" className="text-foreground" />
              </Box>
              <VStack className="flex-1" space="xs">
                <Heading size="lg" className="text-foreground">
                  Photo filters
                </Heading>
                <Text size="sm" className="text-muted-foreground">
                  Fine-tune color and save reusable presets.
                </Text>
              </VStack>
              <Icon as={ChevronRightIcon} className="text-muted-foreground" />
            </HStack>
          </Pressable>

          <Pressable
            className="rounded-3xl border border-border bg-card p-5 data-[pressed=true]:bg-accent"
            accessibilityLabel="Open image transform editor"
            accessibilityRole="button"
            onPress={openTransformEditor}
          >
            <HStack className="items-center" space="md">
              <Box className="h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <Icon as={RotateCw} size="xl" className="text-foreground" />
              </Box>
              <VStack className="flex-1" space="xs">
                <Heading size="lg" className="text-foreground">
                  Transform image
                </Heading>
                <Text size="sm" className="text-muted-foreground">
                  Rotate or flip with undo, redo, and reset.
                </Text>
              </VStack>
              <Icon as={ChevronRightIcon} className="text-muted-foreground" />
            </HStack>
          </Pressable>

          <Pressable
            className="rounded-3xl border border-border bg-card p-5 data-[pressed=true]:bg-accent"
            accessibilityLabel="Open batch image export"
            accessibilityRole="button"
            onPress={openBatchExport}
          >
            <HStack className="items-center" space="md">
              <Box className="h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                <Icon as={Images} size="xl" className="text-foreground" />
              </Box>
              <VStack className="flex-1" space="xs">
                <Heading size="lg" className="text-foreground">
                  Batch export
                </Heading>
                <Text size="sm" className="text-muted-foreground">
                  Apply one social preset and export photos sequentially.
                </Text>
              </VStack>
              <Icon as={ChevronRightIcon} className="text-muted-foreground" />
            </HStack>
          </Pressable>
        </VStack>
      </ScrollView>
    </TabScreen>
  );
}
