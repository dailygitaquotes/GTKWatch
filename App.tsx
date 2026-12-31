import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import { RootTabs } from './src/navigation/RootTabs';
import { colors } from './src/theme';

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.mist, text: colors.slate, primary: colors.slate },
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer theme={navTheme}>
          <RootTabs />
        </NavigationContainer>
      </AppProvider>
      <StatusBar style="dark" />
    </SafeAreaProvider>
  );
}
