import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  OpenSans_400Regular,
  OpenSans_500Medium,
  OpenSans_600SemiBold,
  OpenSans_700Bold,
  OpenSans_800ExtraBold,
} from '@expo-google-fonts/open-sans';
import * as SplashScreen from 'expo-splash-screen';
import { AiConciergeModal } from '../src/components/assistant';
import { AuthBottomSheet } from '../src/components/booking/AuthBottomSheet';
import { BookingBottomSheet } from '../src/components/booking/BookingBottomSheet';
import { BookingSuccessModal } from '../src/components/booking/BookingSuccessModal';
import { ToastBanner } from '../src/components/ui';
import { COLORS } from '../src/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    OpenSans_400Regular,
    OpenSans_500Medium,
    OpenSans_600SemiBold,
    OpenSans_700Bold,
    OpenSans_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.background },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="showroom/[id]" />
          <Stack.Screen name="vehicle/[id]" />
          <Stack.Screen name="qr-scan" />
          <Stack.Screen name="+not-found" />
        </Stack>

        {/* Global Booking, Auth & AI Concierge Overlays */}
        <AuthBottomSheet />
        <BookingBottomSheet />
        <BookingSuccessModal />
        <AiConciergeModal />
        <ToastBanner />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
});
