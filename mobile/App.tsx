import React from 'react';
import { StatusBar, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PersistGate } from 'redux-persist/integration/react';
import { AppToastProvider } from './src/components/common';
import RootNavigator from './src/navigation';
import { persistor, store } from './src/redux';
import { setUnauthenticated } from './src/redux/reducer/auth';
import { configureApiAuthHandlers } from './src/services/api';
import { clearAuthToken, getAuthToken } from './src/services/storage';

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

function App() {
  React.useLayoutEffect(() => {
    configureApiAuthHandlers({
      getAccessToken: async () =>
        store.getState().auth.accessToken ?? (await getAuthToken()),
      onUnauthorized: async () => {
        await clearAuthToken().catch(() => false);
        store.dispatch(setUnauthenticated());
      },
    });
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <Provider store={store}>
        <SafeAreaProvider>
          <StatusBar barStyle="dark-content" />
          <PersistGate loading={null} persistor={persistor}>
            <AppToastProvider>
              <RootNavigator />
            </AppToastProvider>
          </PersistGate>
        </SafeAreaProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}

export default App;
