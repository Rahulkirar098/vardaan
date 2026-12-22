import { combineReducers } from '@reduxjs/toolkit';
import { authReducer, commonReducer } from './reducer';

export const rootReducer = combineReducers({
  auth: authReducer,
  common: commonReducer,
});
