import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthState, User } from '../../types';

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
    updateAuthUser(state, action: PayloadAction<Partial<User>>) {
      if (state.user) {
        state.user = {
          ...state.user,
          ...action.payload,
        };
      }
    },
    setUnauthenticated(state) {
      state.status = 'unauthenticated';
      state.user = null;
      state.accessToken = null;
    },
  },
});

export const { setAuthenticated, updateAuthUser, setUnauthenticated } =
  authSlice.actions;

export default authSlice.reducer;
