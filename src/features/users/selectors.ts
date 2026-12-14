import type { RootState } from '@/store';

export const selectUsersState = (state: RootState) => state.users;
export const selectUsersQuery = (state: RootState) => state.users.query;
export const selectCreateUserState = (state: RootState) => state.users.create;
