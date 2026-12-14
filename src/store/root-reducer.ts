import { combineReducers } from '@reduxjs/toolkit';
import { featureReducers } from '@/features/registry';

export const rootReducer = combineReducers(featureReducers);

export type RootState = ReturnType<typeof rootReducer>;
