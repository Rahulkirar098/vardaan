import { Route, Routes } from 'react-router-dom';
import NotFoundPage from '../pages/shared/NotFoundPage';
import MainDrawer from './drawer';
import { ProtectedRoute, PublicOnlyRoute } from './guards';
import {
  authNavigation,
  drawerNavigation,
  publicNavigation,
} from './navigationConfig';

function RootStack() {
  return (
    <Routes>
      {publicNavigation.map(({ path, component: Component }) => (
        <Route key={path} path={path} element={<Component />} />
      ))}

      {authNavigation.map(({ path, component: Component }) => (
        <Route
          key={path}
          path={path}
          element={
            <PublicOnlyRoute>
              <Component />
            </PublicOnlyRoute>
          }
        />
      ))}

      <Route element={<MainDrawer />}>
        {drawerNavigation.map(({ path, component: Component, guard }) => (
          <Route
            key={path}
            path={path}
            element={
              <ProtectedRoute {...guard}>
                <Component />
              </ProtectedRoute>
            }
          />
        ))}
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default RootStack;
