import { Box } from '@/components/ui/box';
import { Heading } from '@/components/ui/heading';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { OptionChips } from '@/src/components/option-chips';
import { TabScreen } from '@/src/components/tab-screen';
import {
  type ThemePreference,
  useSettingsStore,
} from '@/src/stores/settings-store';

const themeOptions = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const;

export function SettingsScreen() {
  const theme = useSettingsStore((state) => state.theme);
  const setTheme = useSettingsStore((state) => state.setTheme);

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
              Settings
            </Heading>
            <Text className="text-muted-foreground">
              Personalize your offline workspace.
            </Text>
          </VStack>

          <VStack space="md">
            <VStack space="xs">
              <Heading size="xl" className="text-foreground">
                Appearance
              </Heading>
              <Text size="sm" className="text-muted-foreground">
                Theme preference is stored locally on this device.
              </Text>
            </VStack>
            <OptionChips
              accessibilityLabel="App theme"
              options={themeOptions}
              value={theme}
              onChange={(value) => setTheme(value as ThemePreference)}
            />
          </VStack>

          <VStack space="md">
            <Heading size="xl" className="text-foreground">
              Storage
            </Heading>
            <Box className="rounded-3xl border border-border bg-card p-5">
              <VStack space="sm">
                <Text bold className="text-foreground">
                  Offline database
                </Text>
                <Text size="sm" className="text-muted-foreground">
                  Recipes, collections, tags, and image metadata stay on this device.
                </Text>
              </VStack>
            </Box>
          </VStack>

          <VStack space="md">
            <Heading size="xl" className="text-foreground">
              About
            </Heading>
            <Box className="rounded-3xl border border-border bg-card p-5">
              <VStack space="sm">
                <Text bold className="text-foreground">
                  Photo Recipe
                </Text>
                <Text size="sm" className="text-muted-foreground">
                  Version 1.0.0 · Expo SDK 54
                </Text>
              </VStack>
            </Box>
          </VStack>
        </VStack>
      </ScrollView>
    </TabScreen>
  );
}
