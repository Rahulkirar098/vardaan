import { useLayoutEffect } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { store } from './redux';
import { setUnauthenticated } from './redux/reducer/auth';
import AppRoutes from './routes';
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
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </SnackbarProvider>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
