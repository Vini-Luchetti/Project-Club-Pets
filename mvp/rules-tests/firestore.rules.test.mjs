import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds
} from "@firebase/rules-unit-testing";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where
} from "firebase/firestore";

const projectId = "clube-do-corvo";
const rulesPath = fileURLToPath(new URL("../firestore.rules", import.meta.url));
let testEnv;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: readFileSync(rulesPath, "utf8")
    }
  });

  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "guardians", "guardian-a"), {
      uid: "guardian-a",
      displayName: "Corvusdusk",
      visibility: "private",
      status: "active"
    });
    await setDoc(doc(db, "guardians", "guardian-b"), {
      uid: "guardian-b",
      displayName: "Ravenmist",
      visibility: "private",
      status: "active"
    });
    await setDoc(doc(db, "wallets", "guardian-a"), {
      balance: 100
    });
    await setDoc(doc(db, "guardianIds", "GDN-TEST-IMMUTABLE"), {
      guardianId: "GDN-TEST-IMMUTABLE",
      status: "active"
    });
    await setDoc(doc(db, "publicProfiles", "CRV-PRIVATE"), {
      publicId: "CRV-PRIVATE",
      displayName: "Corvusdusk",
      visibility: "private"
    });
    await setDoc(doc(db, "publicProfiles", "CRV-PUBLIC"), {
      publicId: "CRV-PUBLIC",
      displayName: "Ravenmist",
      visibility: "public"
    });
    await setDoc(doc(db, "creatureCatalog", "starter-raven"), {
      name: "Raven",
      active: true
    });
  });
});

after(async () => {
  await testEnv?.cleanup();
});

test("um guardião pode consultar somente o próprio documento", async () => {
  const ownDb = testEnv.authenticatedContext("guardian-a").firestore();
  const otherDb = testEnv.authenticatedContext("guardian-b").firestore();

  await assertSucceeds(getDoc(doc(ownDb, "guardians", "guardian-a")));
  await assertFails(getDoc(doc(otherDb, "guardians", "guardian-a")));
});

test("o cliente não pode criar nem alterar documentos de guardião", async () => {
  const db = testEnv.authenticatedContext("guardian-a").firestore();

  await assertFails(setDoc(doc(db, "guardians", "guardian-a"), {
    uid: "guardian-a",
    displayName: "NomeForjado"
  }));
  await assertFails(updateDoc(doc(db, "guardians", "guardian-a"), {
    displayName: "NomeForjado"
  }));
});

test("o cliente não pode alterar a própria carteira", async () => {
  const db = testEnv.authenticatedContext("guardian-a").firestore();

  await assertFails(updateDoc(doc(db, "wallets", "guardian-a"), {
    balance: 999999
  }));
});

test("perfis privados ficam ocultos e perfis públicos podem ser consultados", async () => {
  const db = testEnv.unauthenticatedContext().firestore();

  await assertFails(getDoc(doc(db, "publicProfiles", "CRV-PRIVATE")));
  await assertSucceeds(getDoc(doc(db, "publicProfiles", "CRV-PUBLIC")));
});

test("o catálogo pode ser lido, mas não alterado pelo cliente", async () => {
  const db = testEnv.unauthenticatedContext().firestore();

  await assertSucceeds(getDoc(doc(db, "creatureCatalog", "starter-raven")));
  await assertFails(setDoc(doc(db, "creatureCatalog", "forged-creature"), {
    name: "Creature forged by client"
  }));
});

test("a listagem pública exige filtro de visibilidade pública", async () => {
  const db = testEnv.unauthenticatedContext().firestore();
  const publicQuery = query(
    collection(db, "publicProfiles"),
    where("visibility", "==", "public")
  );

  const snapshot = await assertSucceeds(getDocs(publicQuery));
  assert.equal(snapshot.size, 1);
});


test("o registro interno de Guardian ID não pode ser consultado nem alterado pelo cliente", async () => {
  const db = testEnv.authenticatedContext("guardian-a").firestore();

  await assertFails(getDoc(doc(db, "guardianIds", "GDN-TEST-IMMUTABLE")));
  await assertFails(setDoc(doc(db, "guardianIds", "GDN-FORGED"), {
    guardianId: "GDN-FORGED",
    status: "active"
  }));
});
