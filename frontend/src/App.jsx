import { useLayoutEffect } from 'react';
import { Provider } from 'react-redux';
import { CssBaseline, ThemeProvider } from '@mui/material';
import RootNavigator from './navigation';
import { store } from './redux';
import { setUnauthenticated } from './redux/reducer/auth';
import { configureApiAuthHandlers } from './services/api';
import { clearAuthSession, getAuthToken } from './services/storage';
import theme from './theme/themeProvider';
import { SnackbarProvider } from './theme/SnackbarProvider';

function App() {
  useLayoutEffect(() => {
    configureApiAuthHandlers({
      getAccessToken: () => store.getState().auth.accessToken || getAuthToken(),
      onUnauthorized: () => {
        clearAuthSession();
        store.dispatch(setUnauthenticated());
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
      },
    });
  }, []);

  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <SnackbarProvider>
          <RootNavigator />
        </SnackbarProvider>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
