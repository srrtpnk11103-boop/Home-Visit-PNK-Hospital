import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  writeBatch,
  getDocs
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Patient, VisitRecord, User } from '../types';
import { initialStaffUsers } from '../data/mockUsers';
import { initialMockPatients } from '../data/mockPatients';

const PATIENTS_COLLECTION = 'patients';
const USERS_COLLECTION = 'users';

// Utility to remove undefined fields from objects recursively because Firestore does not accept undefined
function sanitizeForFirestore(obj: any): any {
  if (obj === undefined) {
    return null;
  }
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map(sanitizeForFirestore);
  }
  const sanitized: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      sanitized[key] = sanitizeForFirestore(value);
    }
  }
  return sanitized;
}

let hasAutoSeeded = false;

/**
 * Real-time subscription to patients collection
 * Automatically broadcasts updates to all active sessions/devices/links
 */
export function subscribeToPatients(
  onData: (patients: Patient[]) => void,
  onError?: (error: Error) => void
): () => void {
  try {
    const patientsRef = collection(db, PATIENTS_COLLECTION);
    const q = query(patientsRef);

    const unsubscribe = onSnapshot(
      q,
      async (snapshot) => {
        if (snapshot.empty && !hasAutoSeeded) {
          hasAutoSeeded = true;
          // Check if system initialized
          console.log('Patients collection in Firestore is empty. Initializing default patient database...');
          try {
            const batch = writeBatch(db);
            for (const p of initialMockPatients) {
              const pRef = doc(db, PATIENTS_COLLECTION, p.id);
              batch.set(pRef, sanitizeForFirestore(p));
            }
            await batch.commit();
            console.log('Successfully seeded initial patients to Firestore Cloud DB');
          } catch (seedErr) {
            console.error('Error auto-seeding initial patients:', seedErr);
          }
          onData(initialMockPatients);
          return;
        }

        const patientsList: Patient[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          patientsList.push({
            id: docSnap.id,
            ...data,
          } as Patient);
        });

        // Sort by priority (red -> yellow -> green) or recently updated
        patientsList.sort((a, b) => {
          const triageOrder: Record<string, number> = { red: 0, yellow: 1, green: 2 };
          const orderDiff = (triageOrder[a.triage] ?? 3) - (triageOrder[b.triage] ?? 3);
          if (orderDiff !== 0) return orderDiff;
          return (a.name || '').localeCompare(b.name || '');
        });

        onData(patientsList);
      },
      (error) => {
        console.error('Firestore onSnapshot error for patients:', error);
        if (onError) onError(error);
      }
    );

    return unsubscribe;
  } catch (err: any) {
    console.error('Failed to initiate subscribeToPatients:', err);
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Save or create a patient in Firestore
 */
export async function savePatientToFirestore(patient: Patient): Promise<void> {
  const patientDocRef = doc(db, PATIENTS_COLLECTION, patient.id);
  const cleanData = sanitizeForFirestore(patient);
  await setDoc(patientDocRef, cleanData, { merge: true });
}

/**
 * Update an existing patient
 */
export async function updatePatientInFirestore(patient: Patient): Promise<void> {
  const patientDocRef = doc(db, PATIENTS_COLLECTION, patient.id);
  const cleanData = sanitizeForFirestore(patient);
  await setDoc(patientDocRef, cleanData, { merge: true });
}

/**
 * Delete a patient from Firestore
 */
export async function deletePatientFromFirestore(patientId: string): Promise<void> {
  const patientDocRef = doc(db, PATIENTS_COLLECTION, patientId);
  await deleteDoc(patientDocRef);
}

/**
 * Add a visit record to a patient
 */
export async function saveVisitToFirestore(
  patientId: string,
  newVisit: VisitRecord,
  currentPatient: Patient,
  updatedFields?: Partial<Patient>
): Promise<void> {
  const updatedHistory = [newVisit, ...(currentPatient.history || [])];
  const updatedPatient: Patient = {
    ...currentPatient,
    ...updatedFields,
    history: updatedHistory,
  };
  await updatePatientInFirestore(updatedPatient);
}

/**
 * Batch seed sample patients to Firestore
 */
export async function seedSamplePatientsToFirestore(patients: Patient[]): Promise<void> {
  const batch = writeBatch(db);
  for (const patient of patients) {
    const docRef = doc(db, PATIENTS_COLLECTION, patient.id);
    batch.set(docRef, sanitizeForFirestore(patient));
  }
  await batch.commit();
}

/**
 * Clear all patients in Firestore
 */
export async function clearAllPatientsFromFirestore(): Promise<void> {
  const patientsRef = collection(db, PATIENTS_COLLECTION);
  const snapshot = await getDocs(patientsRef);
  
  if (snapshot.empty) return;

  const batch = writeBatch(db);
  snapshot.docs.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });
  await batch.commit();
}

/**
 * Real-time subscription to staff users collection
 */
export function subscribeToStaffUsers(
  onData: (users: User[]) => void,
  onError?: (error: Error) => void
): () => void {
  try {
    const usersRef = collection(db, USERS_COLLECTION);
    const unsubscribe = onSnapshot(
      usersRef,
      async (snapshot) => {
        if (snapshot.empty) {
          // If users collection in Firestore is empty, initialize with default staff users
          try {
            const batch = writeBatch(db);
            for (const user of initialStaffUsers) {
              const uDoc = doc(db, USERS_COLLECTION, user.id);
              batch.set(uDoc, sanitizeForFirestore(user));
            }
            await batch.commit();
          } catch (e) {
            console.error('Error seeding initial users to Firestore:', e);
          }
          onData(initialStaffUsers);
          return;
        }

        const usersList: User[] = [];
        snapshot.forEach((docSnap) => {
          usersList.push({
            id: docSnap.id,
            ...docSnap.data(),
          } as User);
        });
        onData(usersList);
      },
      (error) => {
        console.error('Firestore users onSnapshot error:', error);
        if (onError) onError(error);
      }
    );

    return unsubscribe;
  } catch (err: any) {
    console.error('Failed to initiate subscribeToStaffUsers:', err);
    if (onError) onError(err);
    return () => {};
  }
}

/**
 * Save user to Firestore
 */
export async function saveUserToFirestore(user: User): Promise<void> {
  const userDocRef = doc(db, USERS_COLLECTION, user.id);
  await setDoc(userDocRef, sanitizeForFirestore(user), { merge: true });
}

/**
 * Delete user from Firestore
 */
export async function deleteUserFromFirestore(userId: string): Promise<void> {
  const userDocRef = doc(db, USERS_COLLECTION, userId);
  await deleteDoc(userDocRef);
}
