import '@/global.css';

import {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
  useFonts,
} from '@expo-google-fonts/be-vietnam-pro';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import { DatabaseProvider } from '@/src/database/provider';
import { useSettingsStore } from '@/src/stores/settings-store';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

export { ErrorBoundary } from 'expo-router';

void SplashScreen.preventAutoHideAsync();

const lightNavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#171717',
    background: '#ffffff',
    card: '#ffffff',
    text: '#0a0a0a',
    border: '#e5e5e5',
  },
};

const darkNavigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#fff5f5',
    background: '#0a0a0a',
    card: '#171717',
    text: '#fafafa',
    border: '#2e2e2e',
  },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    BeVietnamPro_400Regular,
    BeVietnamPro_500Medium,
    BeVietnamPro_600SemiBold,
    BeVietnamPro_700Bold,
  });
  const colorScheme = useColorScheme();
  const theme = useSettingsStore((state) => state.theme);
  const isDark =
    theme === 'dark' || (theme === 'system' && colorScheme === 'dark');
  const navigationBackground = isDark
    ? darkNavigationTheme.colors.background
    : lightNavigationTheme.colors.background;

  useEffect(() => {
    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontError, fontsLoaded]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView
      style={{ flex: 1, backgroundColor: navigationBackground }}
    >
      <KeyboardProvider>
        <GluestackUIProvider mode={theme}>
          <ThemeProvider
            value={isDark ? darkNavigationTheme : lightNavigationTheme}
          >
            <DatabaseProvider>
              <Stack
                screenOptions={{
                  animation: 'slide_from_right',
                  contentStyle: { backgroundColor: navigationBackground },
                  gestureEnabled: true,
                  headerShown: false,
                }}
              >
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="collection/[id]" />
                <Stack.Screen name="editor/rotate" />
                <Stack.Screen name="editor/filter" />
                <Stack.Screen name="export/batch" />
                <Stack.Screen name="photobooth/index" />
                <Stack.Screen name="face-effects/index" />
                <Stack.Screen
                  name="recipe/new"
                  options={{
                    presentation: 'modal',
                  }}
                />
                <Stack.Screen name="recipe/[id]" />
                <Stack.Screen
                  name="recipe/[id]/edit"
                  options={{
                    presentation: 'modal',
                  }}
                />
              </Stack>
            </DatabaseProvider>
            <StatusBar style={isDark ? 'light' : 'dark'} />
          </ThemeProvider>
        </GluestackUIProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
