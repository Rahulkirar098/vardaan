import React from 'react';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PersistGate } from 'redux-persist/integration/react';
import { AppToastProvider } from './src/components/common';
import RootNavigator from './src/navigation';
import { persistor, store } from './src/redux';
import { setUnauthenticated } from './src/redux/reducer/auth';
import { configureApiAuthHandlers } from './src/services/api';
import { clearAuthToken, getAuthToken } from './src/services/storage';

function App() {
  React.useEffect(() => {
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
    <Provider store={store}>
      <SafeAreaProvider>
        <PersistGate loading={null} persistor={persistor}>
          <AppToastProvider>
            <RootNavigator />
          </AppToastProvider>
        </PersistGate>
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
