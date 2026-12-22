import { createSlice } from '@reduxjs/toolkit';
import {
  getAuthSessionUser,
  getAuthToken,
} from '../../../services/storage';

const initialToken = getAuthToken();
const initialUser = initialToken ? getAuthSessionUser() : null;

const initialState = {
  status: initialToken ? 'authenticated' : 'unauthenticated',
  user: initialUser,
  accessToken: initialToken,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthenticated(state, action) {
      state.status = 'authenticated';
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken ?? state.accessToken;
    },
    updateAuthUser(state, action) {
      if (state.user) {
        state.user = {
          ...state.user,
          ...action.payload,
        };
      } else {
        state.user = { ...action.payload };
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
