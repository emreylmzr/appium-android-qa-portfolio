import { env, requireTestPassword } from '../config/env.js';

export interface Credentials {
  username: string;
  password: string;
}

export const LOGIN_ERRORS = {
  usernameRequired: 'Username is required',
  passwordRequired: 'Password is required',
  lockedOut: 'Sorry, this user has been locked out.',
  invalidCredentials: 'Username and password do not match any user in this service.',
} as const;

export function getStandardCredentials(): Credentials {
  return {
    username: env.standardUser,
    password: requireTestPassword(),
  };
}

export function getLockedOutCredentials(): Credentials {
  return {
    username: env.lockedUser,
    password: requireTestPassword(),
  };
}

export function getInvalidCredentials(): Credentials {
  return {
    username: 'invalid_qa_user',
    password: 'wrong_password',
  };
}
