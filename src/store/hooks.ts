'use client';

// Client-only: react-redux hooks do not exist in server components. The directive lets a
// server component import a feature barrel (e.g. `@/features/auth`) that re-exports hooks
// without evaluating react-redux on the server.
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './index';

/** Typed hooks — use these instead of plain `useDispatch` / `useSelector`. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
