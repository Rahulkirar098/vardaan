import type { RootState } from '../redux';

/** Main routes are registered only after authentication is established. */
export const selectCanAccessMainRoutes = (state: RootState): boolean =>
  state.auth.status === 'authenticated';
