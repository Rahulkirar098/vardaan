import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PersistGate } from 'redux-persist/integration/react';
import { AppToastProvider } from './src/components/common';
import RootNavigator from './src/navigation';
import { persistor, store } from './src/redux';

function App() {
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
