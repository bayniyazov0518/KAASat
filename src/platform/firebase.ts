// Takes the place of src/lib/firebase.ts in the MathKAA build, which has no accounts.
import type { User } from 'firebase/auth';

export function watchUser(onUser: (user: User | null) => void) {
  onUser(null);
  return () => {};
}

const unavailable = async (): Promise<never> => {
  throw new Error('Accounts are not part of the MathKAA build.');
};
export const signInWithGoogle = unavailable;
export const signOutUser = unavailable;
