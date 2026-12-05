import React from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { store } from './src/store';
import { RootNavigator } from './src/navigation/RootNavigator';
import { SnackbarProvider } from './src/components/Snackbar';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';

const AppContent: React.FC = () => {
  const { isDark, isThemeLoaded, colors } = useTheme();

  if (!isThemeLoaded) {
    return <View style={[styles.bootContainer, { backgroundColor: colors.background }]} />;
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <SnackbarProvider>
        <RootNavigator />
      </SnackbarProvider>
    </>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </SafeAreaProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  bootContainer: {
    flex: 1,
  },
});
