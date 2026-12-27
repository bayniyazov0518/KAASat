// Takes the place of src/lib/firestoreRepo.ts in the MathKAA build. Every function that needs
// a user is unreachable there, because watchUser never reports one.
import type * as Cloud from '../lib/firestoreRepo';

const unavailable = async (): Promise<never> => {
  throw new Error('Cloud storage is not part of the MathKAA build.');
};

export const checkIsAdmin: typeof Cloud.checkIsAdmin = async () => false;
export const fetchCloudGlossary: typeof Cloud.fetchCloudGlossary = async () => [];
export const fetchCloudPracticeTests: typeof Cloud.fetchCloudPracticeTests = async () => [];
export const fetchCloudQuestions: typeof Cloud.fetchCloudQuestions = async () => [];
export const deleteErrorLogEntryCloud: typeof Cloud.deleteErrorLogEntryCloud = unavailable;
export const ensureUserProfile: typeof Cloud.ensureUserProfile = unavailable;
export const fetchUserErrorLogs: typeof Cloud.fetchUserErrorLogs = unavailable;
export const fetchUserMockAttempts: typeof Cloud.fetchUserMockAttempts = unavailable;
export const saveMockAttemptCloud: typeof Cloud.saveMockAttemptCloud = unavailable;
export const updateErrorLogEntryCloud: typeof Cloud.updateErrorLogEntryCloud = unavailable;
export const updateUserPreferences: typeof Cloud.updateUserPreferences = unavailable;
export const upsertErrorLogCloud: typeof Cloud.upsertErrorLogCloud = unavailable;
