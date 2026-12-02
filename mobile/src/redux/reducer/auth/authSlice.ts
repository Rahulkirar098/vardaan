import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthState, AuthStatus, User } from '../../types';

const initialState: AuthState = {
  status: 'loading',
  user: null,
  accessToken: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated(
      state,
      action: PayloadAction<{ user: User; accessToken: string | null }>,
    ) {
      state.status = 'authenticated';
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
    },
    setUnauthenticated(state) {
      state.status = 'unauthenticated';
      state.user = null;
      state.accessToken = null;
    },
    updateAuthenticationStatus(state, action: PayloadAction<AuthStatus>) {
      state.status = action.payload;
      if (action.payload === 'unauthenticated') {
        state.user = null;
        state.accessToken = null;
      }
    },
  },
});

export const {
  setAuthenticated,
  setUnauthenticated,
  updateAuthenticationStatus,
} = authSlice.actions;

export default authSlice.reducer;
