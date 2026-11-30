import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';

const rules = fs.readFileSync('firestore.rules', 'utf8');

const testEnv = await initializeTestEnvironment({
  projectId: 'resilientlearn-ai',
  firestore: {
    rules,
    host: '127.0.0.1',
    port: 8080,
  },
});

let passed = 0;
let failed = 0;

async function runCase(name, fn) {
  try {
    await fn();
    console.log(`PASS: ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`FAIL: ${name}`, err);
    failed += 1;
  }
}

try {
  await testEnv.clearFirestore();

  const alice = testEnv.authenticatedContext('alice-uid', {
    email: 'alice@example.com',
    firebase: { sign_in_provider: 'google.com' },
  });
  const bob = testEnv.authenticatedContext('bob-uid', {
    email: 'bob@example.com',
    firebase: { sign_in_provider: 'password' },
  });
  const anon = testEnv.authenticatedContext('anon-uid', {
    firebase: { sign_in_provider: 'anonymous' },
  });
  const unauth = testEnv.unauthenticatedContext();

  const nowMs = Date.now();
  const futureDate = new Date(nowMs + 7 * 24 * 60 * 60 * 1000);

  await runCase('1. Owner read and write permissions on user profile & subjects', async () => {
    const db = alice.firestore();
    await assertSucceeds(
      setDoc(doc(db, 'users/alice-uid'), {
        uid: 'alice-uid',
        userId: 'alice-uid',
        email: 'alice@example.com',
        photoURL: null,
        emailVerified: true,
        displayName: 'Alice Scholar',
        isGuest: false,
        createdAt: nowMs,
        updatedAt: nowMs,
      })
    );
    const snap = await assertSucceeds(getDoc(doc(db, 'users/alice-uid')));
    assert.equal(snap.exists(), true);

    await assertSucceeds(
      updateDoc(doc(db, 'users/alice-uid'), {
        displayName: 'Alice Updated',
        emailVerified: false,
        updatedAt: nowMs + 1,
      })
    );

    await assertSucceeds(
      setDoc(doc(db, 'users/alice-uid/subjects/dsa'), {
        id: 'dsa',
        userId: 'alice-uid',
        code: 'CS-201',
        title: 'Data Structures & Algorithms',
        masteryPercent: 72,
        createdAt: nowMs,
        updatedAt: nowMs,
      })
    );
  });

  await runCase('2. Cross-user read and write denial', async () => {
    const bobDb = bob.firestore();
    await assertFails(getDoc(doc(bobDb, 'users/alice-uid')));
    await assertFails(
      setDoc(doc(bobDb, 'users/alice-uid/subjects/dsa-hack'), {
        id: 'dsa-hack',
        userId: 'alice-uid',
        code: 'HACK',
        title: 'Unauthorized',
        createdAt: nowMs,
        updatedAt: nowMs,
      })
    );
  });

  await runCase('3. Unauthenticated denial', async () => {
    const unauthDb = unauth.firestore();
    await assertFails(getDoc(doc(unauthDb, 'users/alice-uid')));
    await assertFails(
      setDoc(doc(unauthDb, 'users/alice-uid/settings/prefs'), {
        userId: 'alice-uid',
        updatedAt: nowMs,
      })
    );
  });

  await runCase('4. Anonymous access policy denied', async () => {
    const anonDb = anon.firestore();
    await assertFails(
      setDoc(doc(anonDb, 'users/anon-uid'), {
        uid: 'anon-uid',
        displayName: 'Anon',
        isGuest: false,
        createdAt: nowMs,
      })
    );
  });

  await runCase('5. Invalid schema rejection (extra field / isGuest:true)', async () => {
    const aliceDb = alice.firestore();
    await assertFails(
      setDoc(doc(aliceDb, 'users/alice-uid/subjects/bad-extra'), {
        id: 'bad-extra',
        userId: 'alice-uid',
        code: 'CS-999',
        title: 'Bad Extra Field',
        extraMaliciousField: true,
        createdAt: nowMs,
        updatedAt: nowMs,
      })
    );
    await assertFails(
      setDoc(doc(aliceDb, 'users/alice-uid'), {
        uid: 'alice-uid',
        displayName: 'Alice Guest',
        isGuest: true,
        createdAt: nowMs,
      })
    );
  });

  await runCase('6. Unauthorized immutable field modification rejected on update', async () => {
    const aliceDb = alice.firestore();
    await assertFails(
      updateDoc(doc(aliceDb, 'users/alice-uid/subjects/dsa'), {
        createdAt: nowMs - 1000,
        updatedAt: nowMs + 100,
      })
    );
    await assertSucceeds(
      updateDoc(doc(aliceDb, 'users/alice-uid/subjects/dsa'), {
        masteryPercent: 85,
        updatedAt: nowMs + 100,
      })
    );
  });

  await runCase('7. Future review timestamps allowed for dueAt, rejected for reviewedAt', async () => {
    const aliceDb = alice.firestore();
    await assertSucceeds(
      setDoc(doc(aliceDb, 'users/alice-uid/reviews/rev-1'), {
        id: 'rev-1',
        cardId: 'card-1',
        userId: 'alice-uid',
        rating: 3,
        stabilityDays: 7.5,
        difficulty: 4.2,
        dueAt: Timestamp.fromDate(futureDate),
        reviewedAt: nowMs,
      })
    );
    await assertFails(
      setDoc(doc(aliceDb, 'users/alice-uid/reviews/rev-future-bad'), {
        id: 'rev-future-bad',
        cardId: 'card-1',
        userId: 'alice-uid',
        rating: 3,
        stabilityDays: 7.5,
        difficulty: 4.2,
        dueAt: Timestamp.fromDate(futureDate),
        reviewedAt: Timestamp.fromDate(futureDate),
      })
    );
  });

  await runCase('8. Query limits enforced (limit <= 100 allowed, unbounded or > 100 denied)', async () => {
    const aliceDb = alice.firestore();
    await assertSucceeds(getDocs(query(collection(aliceDb, 'users/alice-uid/subjects'), limit(50))));
    await assertFails(getDocs(collection(aliceDb, 'users/alice-uid/subjects')));
    await assertFails(getDocs(query(collection(aliceDb, 'users/alice-uid/subjects'), limit(101))));
  });

  await runCase('9. Default-deny paths blocked', async () => {
    const aliceDb = alice.firestore();
    await assertFails(getDoc(doc(aliceDb, 'admin/config')));
    await assertFails(setDoc(doc(aliceDb, 'public/test'), { hello: 'world' }));
  });

  await runCase('10. Account-scoped data synchronization (syncOps) isolated', async () => {
    const aliceDb = alice.firestore();
    const bobDb = bob.firestore();
    await assertSucceeds(
      setDoc(doc(aliceDb, 'users/alice-uid/syncOps/op-1'), {
        opId: 'op-1',
        userId: 'alice-uid',
        entityType: 'settings',
        entityId: 'prefs',
        action: 'upsert',
        payload: { cloudConsentGranted: false },
        idempotencyKey: 'idem-1',
        createdAt: nowMs,
        retryCount: 0,
        nextRetryAt: Timestamp.fromDate(futureDate),
        status: 'queued',
        version: 1,
      })
    );
    await assertFails(getDoc(doc(bobDb, 'users/alice-uid/syncOps/op-1')));
  });

  console.log(`\nFirestore Emulator Rules Summary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exitCode = 1;
} finally {
  await testEnv.cleanup();
}
