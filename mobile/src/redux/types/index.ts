export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated';

export type User = {
  id: string;
  name?: string;
  email?: string;
};

export type AuthState = {
  status: AuthStatus;
  user: User | null;
  accessToken: string | null;
};
