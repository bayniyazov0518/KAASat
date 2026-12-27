import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  ErrorLogEntry,
  GlossaryTerm,
  LangCode,
  MistakeReason,
  MockAttempt,
  PracticeTest,
  SatDomain,
  SatQuestion,
  UserProfile,
} from '../types/sat';

const BOOTSTRAPPED_ADMIN_EMAIL = 'bayniyazov0518@gmail.com';

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export async function ensureUserProfile(user: User, preferredLang: LangCode): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      return data;
    }
    const profilePayload = {
      uid: user.uid,
      displayName: (user.displayName || user.email?.split('@')[0] || 'Student').slice(0, 120),
      email: (user.email || 'student@kaasat.local').slice(0, 254),
      preferredLang,
      targetScore: 720,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, profilePayload);
    return {
      uid: profilePayload.uid,
      displayName: profilePayload.displayName,
      email: profilePayload.email,
      preferredLang: profilePayload.preferredLang,
      targetScore: profilePayload.targetScore,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPreferences(
  uid: string,
  updates: { preferredLang?: LangCode; targetScore?: number; displayName?: string }
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.preferredLang) payload.preferredLang = updates.preferredLang;
    if (typeof updates.targetScore === 'number') {
      payload.targetScore = Math.max(200, Math.min(800, Math.round(updates.targetScore)));
    }
    if (updates.displayName) payload.displayName = updates.displayName.trim().slice(0, 120);
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchCloudPracticeTests(): Promise<PracticeTest[]> {
  const path = 'practiceTests';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as PracticeTest), source: 'cloud' as const }));
  } catch (error) {
    console.warn('[KAASat] Could not load cloud practiceTests:', error);
    return [];
  }
}

export async function fetchCloudQuestions(): Promise<SatQuestion[]> {
  const path = 'questions';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(250));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SatQuestion);
  } catch (error) {
    console.warn('[KAASat] Could not load cloud questions:', error);
    return [];
  }
}

export async function fetchCloudGlossary(): Promise<GlossaryTerm[]> {
  const path = 'glossaryTerms';
  try {
    const q = query(collection(db, path), where('published', '==', true), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as GlossaryTerm);
  } catch (error) {
    console.warn('[KAASat] Could not load cloud glossaryTerms:', error);
    return [];
  }
}

export async function fetchUserMockAttempts(uid: string): Promise<MockAttempt[]> {
  const path = `users/${uid}/mockAttempts`;
  try {
    const q = query(
      collection(db, 'users', uid, 'mockAttempts'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.createdAt as Timestamp | undefined;
      return {
        id: d.id,
        userId: data.userId,
        testId: data.testId,
        testTitle: data.testTitle,
        module1Score: data.module1Score,
        module1Total: data.module1Total,
        module2Track: data.module2Track,
        module2Score: data.module2Score,
        module2Total: data.module2Total,
        scaledScore: data.scaledScore,
        domainBreakdown: data.domainBreakdown,
        answers: data.answers || {},
        status: 'completed',
        createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveMockAttemptCloud(
  user: User,
  attempt: Omit<MockAttempt, 'id' | 'userId' | 'createdAtMs'>
): Promise<MockAttempt> {
  const attemptId = sanitizeId(`mock_${attempt.testId}_${Date.now()}`);
  const path = `users/${user.uid}/mockAttempts/${attemptId}`;
  try {
    await ensureUserProfile(user, 'kaa');
    const ref = doc(db, 'users', user.uid, 'mockAttempts', attemptId);
    await setDoc(ref, {
      userId: user.uid,
      testId: sanitizeId(attempt.testId),
      testTitle: attempt.testTitle.slice(0, 160),
      module1Score: attempt.module1Score,
      module1Total: attempt.module1Total,
      module2Track: attempt.module2Track,
      module2Score: attempt.module2Score,
      module2Total: attempt.module2Total,
      scaledScore: attempt.scaledScore,
      domainBreakdown: attempt.domainBreakdown,
      answers: attempt.answers,
      status: 'completed',
      createdAt: serverTimestamp(),
    });
    return {
      ...attempt,
      id: attemptId,
      userId: user.uid,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserErrorLogs(uid: string): Promise<ErrorLogEntry[]> {
  const path = `users/${uid}/errorLogs`;
  try {
    const q = query(
      collection(db, 'users', uid, 'errorLogs'),
      where('userId', '==', uid),
      limit(120)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const ts = data.updatedAt as Timestamp | undefined;
        return {
          id: d.id,
          userId: data.userId,
          questionId: data.questionId,
          domain: data.domain as SatDomain,
          userAnswer: data.userAnswer || '',
          mistakeReason: data.mistakeReason as MistakeReason,
          note: data.note || '',
          mastered: Boolean(data.mastered),
          attemptsCount: Number(data.attemptsCount || 1),
          updatedAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
        };
      })
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertErrorLogCloud(
  user: User,
  entry: {
    questionId: string;
    domain: SatDomain;
    userAnswer: string;
    mistakeReason?: MistakeReason;
    note?: string;
    mastered?: boolean;
  }
): Promise<ErrorLogEntry> {
  const logId = sanitizeId(`err_${entry.questionId}`);
  const path = `users/${user.uid}/errorLogs/${logId}`;
  try {
    await ensureUserProfile(user, 'kaa');
    const ref = doc(db, 'users', user.uid, 'errorLogs', logId);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const prev = existingSnap.data();
      const nextCount = Number(prev.attemptsCount || 1) + 1;
      await updateDoc(ref, {
        userAnswer: (entry.userAnswer || '').slice(0, 120),
        mistakeReason: entry.mistakeReason || prev.mistakeReason || 'concept',
        note: (entry.note !== undefined ? entry.note : prev.note || '').slice(0, 1000),
        mastered: entry.mastered !== undefined ? entry.mastered : false,
        attemptsCount: nextCount,
        updatedAt: serverTimestamp(),
      });
      return {
        id: logId,
        userId: user.uid,
        questionId: sanitizeId(entry.questionId),
        domain: entry.domain,
        userAnswer: (entry.userAnswer || '').slice(0, 120),
        mistakeReason: (entry.mistakeReason || prev.mistakeReason || 'concept') as MistakeReason,
        note: (entry.note !== undefined ? entry.note : prev.note || '').slice(0, 1000),
        mastered: entry.mastered !== undefined ? entry.mastered : false,
        attemptsCount: nextCount,
        updatedAtMs: Date.now(),
      };
    }

    const payload = {
      userId: user.uid,
      questionId: sanitizeId(entry.questionId),
      domain: entry.domain,
      userAnswer: (entry.userAnswer || '').slice(0, 120),
      mistakeReason: entry.mistakeReason || 'concept',
      note: (entry.note || '').slice(0, 1000),
      mastered: entry.mastered ?? false,
      attemptsCount: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return {
      id: logId,
      userId: user.uid,
      questionId: payload.questionId,
      domain: payload.domain,
      userAnswer: payload.userAnswer,
      mistakeReason: payload.mistakeReason as MistakeReason,
      note: payload.note,
      mastered: payload.mastered,
      attemptsCount: 1,
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateErrorLogEntryCloud(
  uid: string,
  logId: string,
  updates: { mistakeReason?: MistakeReason; note?: string; mastered?: boolean }
): Promise<void> {
  const path = `users/${uid}/errorLogs/${logId}`;
  try {
    const ref = doc(db, 'users', uid, 'errorLogs', logId);
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.mistakeReason) payload.mistakeReason = updates.mistakeReason;
    if (updates.note !== undefined) payload.note = updates.note.slice(0, 1000);
    if (updates.mastered !== undefined) payload.mastered = updates.mastered;
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteErrorLogEntryCloud(uid: string, logId: string): Promise<void> {
  const path = `users/${uid}/errorLogs/${logId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'errorLogs', logId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Admin-Only Publishing & Management Helpers ---

async function assertAdmin(user: User): Promise<void> {
  const allowed = await checkIsAdmin(user);
  if (!allowed) {
    throw new Error('Admin privileges required to modify SAT tests, questions, or glossary banks.');
  }
}

export async function publishPracticeTestCloud(user: User, test: Omit<PracticeTest, 'createdBy'>): Promise<void> {
  await assertAdmin(user);
  const id = sanitizeId(test.id);
  const path = `practiceTests/${id}`;
  try {
    await setDoc(doc(db, 'practiceTests', id), {
      id,
      title: test.title.slice(0, 160),
      order: test.order,
      descriptionKaa: test.descriptionKaa.slice(0, 600),
      descriptionUz: test.descriptionUz.slice(0, 600),
      descriptionRu: test.descriptionRu.slice(0, 600),
      durationMinutesPerModule: test.durationMinutesPerModule,
      published: test.published,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deletePracticeTestCloud(user: User, testId: string): Promise<void> {
  await assertAdmin(user);
  const id = sanitizeId(testId);
  const path = `practiceTests/${id}`;
  try {
    await deleteDoc(doc(db, 'practiceTests', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function publishQuestionCloud(user: User, q: Omit<SatQuestion, 'createdBy' | 'svgDiagram'>): Promise<void> {
  await assertAdmin(user);
  const id = sanitizeId(q.id);
  const path = `questions/${id}`;
  try {
    await setDoc(doc(db, 'questions', id), {
      id,
      testId: sanitizeId(q.testId),
      module: q.module,
      questionNumber: q.questionNumber,
      domain: q.domain,
      subtopic: q.subtopic.slice(0, 120),
      difficulty: q.difficulty,
      type: q.type,
      promptEn: q.promptEn.slice(0, 4000),
      choices: q.choices.slice(0, 6).map((c) => c.slice(0, 500)),
      correctAnswers: q.correctAnswers.slice(0, 10).map((a) => a.slice(0, 120)),
      explanationKaa: q.explanationKaa.slice(0, 3000),
      explanationUz: q.explanationUz.slice(0, 3000),
      explanationRu: q.explanationRu.slice(0, 3000),
      desmosTipKaa: q.desmosTipKaa.slice(0, 1200),
      desmosTipUz: q.desmosTipUz.slice(0, 1200),
      desmosTipRu: q.desmosTipRu.slice(0, 1200),
      desmosPresetLatex: q.desmosPresetLatex.slice(0, 12).map((l) => l.slice(0, 300)),
      published: q.published,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteQuestionCloud(user: User, questionId: string): Promise<void> {
  await assertAdmin(user);
  const id = sanitizeId(questionId);
  const path = `questions/${id}`;
  try {
    await deleteDoc(doc(db, 'questions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function publishGlossaryTermCloud(user: User, term: Omit<GlossaryTerm, 'createdBy'>): Promise<void> {
  await assertAdmin(user);
  const id = sanitizeId(term.id);
  const path = `glossaryTerms/${id}`;
  try {
    await setDoc(doc(db, 'glossaryTerms', id), {
      id,
      termEn: term.termEn.slice(0, 120),
      domain: term.domain,
      translationKaa: term.translationKaa.slice(0, 200),
      translationUz: term.translationUz.slice(0, 200),
      translationRu: term.translationRu.slice(0, 200),
      definitionKaa: term.definitionKaa.slice(0, 1000),
      definitionUz: term.definitionUz.slice(0, 1000),
      definitionRu: term.definitionRu.slice(0, 1000),
      formulaLatex: term.formulaLatex.slice(0, 400),
      exampleEn: term.exampleEn.slice(0, 600),
      published: term.published,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteGlossaryTermCloud(user: User, termId: string): Promise<void> {
  await assertAdmin(user);
  const id = sanitizeId(termId);
  const path = `glossaryTerms/${id}`;
  try {
    await deleteDoc(doc(db, 'glossaryTerms', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
