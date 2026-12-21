const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const crypto = require("node:crypto");
const { normalizeName, makeName, RESERVED } = require("./domain");
const { makeGuardianName, validateGuardianName } = require("./guardian-name");

initializeApp();
const db = getFirestore();
setGlobalOptions({ region: "southamerica-east1", maxInstances: 10 });

function requireAuth(request) {
  if (!request.auth) throw new HttpsError("unauthenticated", "É necessário iniciar uma sessão.");
  return request.auth.uid;
}

// Fluxo legado mantido temporariamente para compatibilidade com contas já criadas.
exports.suggestGuardianNames = onCall(async (request) => {
  const uid = requireAuth(request);
  const names = new Set();
  let attempts = 0;

  while (names.size < 5 && attempts < 100) {
    attempts += 1;
    const candidate = makeName();
    const normalized = normalizeName(candidate);
    if (RESERVED.has(normalized)) continue;
    const taken = await db.collection("guardianNames").doc(normalized).get();
    if (!taken.exists) names.add(candidate);
  }

  if (names.size !== 5) {
    throw new HttpsError("resource-exhausted", "Não foi possível gerar cinco nomes disponíveis. Tente novamente.");
  }

  const suggestions = [...names];
  await db.collection("guardianNameSuggestions").doc(uid).set({
    names: suggestions.map(normalizeName),
    expiresAt: Date.now() + 10 * 60 * 1000
  });
  return { names: suggestions };
});

exports.suggestCompoundGuardianNames = onCall(async (request) => {
  const uid = requireAuth(request);
  const guardianSnap = await db.collection("guardians").doc(uid).get();
  if (guardianSnap.exists) {
    throw new HttpsError("already-exists", "Esta conta já possui um Guardião.");
  }

  const suggestions = new Map();
  let attempts = 0;
  while (suggestions.size < 5 && attempts < 200) {
    attempts += 1;
    const candidate = makeGuardianName();
    if (suggestions.has(candidate.normalizedFullName)) continue;
    const taken = await db.collection("guardianNames").doc(candidate.normalizedFullName).get();
    if (!taken.exists) suggestions.set(candidate.normalizedFullName, {
      firstName: candidate.firstName,
      lastName: candidate.lastName,
      displayName: candidate.displayName,
      normalizedFullName: candidate.normalizedFullName
    });
  }

  if (suggestions.size !== 5) {
    throw new HttpsError("resource-exhausted", "Não foi possível gerar cinco nomes compostos disponíveis. Tente novamente.");
  }

  const options = [...suggestions.values()];
  await db.collection("guardianNameSuggestions").doc(uid).set({
    type: "compound-v1",
    options,
    expiresAt: Date.now() + 10 * 60 * 1000
  });
  return { options: options.map(({ firstName, lastName, displayName }) => ({ firstName, lastName, displayName })) };
});

exports.getMyGuardian = onCall(async (request) => {
  const uid = requireAuth(request);
  const snap = await db.collection("guardians").doc(uid).get();
  return snap.exists ? { exists: true, guardian: snap.data() } : { exists: false };
});

// Fluxo legado mantido durante a migração; novos cadastros usam createCompoundGuardian.
exports.createGuardian = onCall(async (request) => {
  const uid = requireAuth(request);
  const displayName = String(request.data?.displayName || "").trim();
  const normalized = normalizeName(displayName);

  if (displayName.length < 4 || displayName.length > 24 || !/^[A-Za-z]+$/.test(displayName)) {
    throw new HttpsError("invalid-argument", "Escolha um nome válido entre as sugestões.");
  }
  if (RESERVED.has(normalized)) {
    throw new HttpsError("invalid-argument", "Esse nome é reservado.");
  }

  const guardianRef = db.collection("guardians").doc(uid);
  const nameRef = db.collection("guardianNames").doc(normalized);
  const publicId = "CRV-" + crypto.randomBytes(4).toString("hex").toUpperCase();

  return db.runTransaction(async (tx) => {
    const existing = await tx.get(guardianRef);
    if (existing.exists) return { guardian: existing.data(), alreadyCreated: true };

    const suggestionRef = db.collection("guardianNameSuggestions").doc(uid);
    const [nameSnap, suggestionSnap] = await Promise.all([tx.get(nameRef), tx.get(suggestionRef)]);
    if (nameSnap.exists) throw new HttpsError("already-exists", "Esse nome já está em uso.");
    const suggestion = suggestionSnap.exists ? suggestionSnap.data() : null;
    if (!suggestion || suggestion.expiresAt < Date.now() || !suggestion.names?.includes(normalized)) {
      throw new HttpsError("failed-precondition", "Gere uma nova lista e escolha um dos nomes apresentados.");
    }

    const guardian = {
      uid,
      publicId,
      displayName,
      displayNameNormalized: normalized,
      visibility: "private",
      status: "active",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    };

    tx.create(nameRef, { uid, createdAt: FieldValue.serverTimestamp() });
    tx.create(guardianRef, guardian);
    tx.delete(suggestionRef);
    tx.create(db.collection("publicProfiles").doc(publicId), {
      publicId,
      displayName,
      visibility: "private",
      createdAt: FieldValue.serverTimestamp()
    });
    return { guardian: { ...guardian, createdAt: null, updatedAt: null }, alreadyCreated: false };
  });
});

exports.createCompoundGuardian = onCall(async (request) => {
  const uid = requireAuth(request);
  const validated = validateGuardianName({
    firstName: request.data?.firstName,
    lastName: request.data?.lastName
  });
  if (!validated.valid) {
    throw new HttpsError("invalid-argument", "Escolha uma das combinações de nome apresentadas pelo Clube.");
  }

  const guardianRef = db.collection("guardians").doc(uid);
  const nameRef = db.collection("guardianNames").doc(validated.normalizedFullName);
  const suggestionRef = db.collection("guardianNameSuggestions").doc(uid);

  return db.runTransaction(async (tx) => {
    const existing = await tx.get(guardianRef);
    if (existing.exists) return { guardian: existing.data(), alreadyCreated: true };

    const [nameSnap, suggestionSnap] = await Promise.all([tx.get(nameRef), tx.get(suggestionRef)]);
    if (nameSnap.exists) throw new HttpsError("already-exists", "Esse nome completo já está reservado. Gere outras opções.");

    const suggestion = suggestionSnap.exists ? suggestionSnap.data() : null;
    const allowed = suggestion?.type === "compound-v1" &&
      suggestion.expiresAt >= Date.now() &&
      Array.isArray(suggestion.options) &&
      suggestion.options.some((option) =>
        option.normalizedFullName === validated.normalizedFullName &&
        option.firstName === validated.firstName &&
        option.lastName === validated.lastName
      );
    if (!allowed) {
      throw new HttpsError("failed-precondition", "Gere novas sugestões e escolha uma delas.");
    }

    const guardianId = "GDN-" + crypto.randomBytes(16).toString("hex").toUpperCase();
    const publicId = "CRV-" + crypto.randomBytes(8).toString("hex").toUpperCase();
    const guardianIdRef = db.collection("guardianIds").doc(guardianId);
    const guardian = {
      uid,
      guardianId,
      publicId,
      firstName: validated.firstName,
      lastName: validated.lastName,
      displayName: validated.displayName,
      displayNameNormalized: validated.normalizedFullName,
      visibility: "private",
      status: "active",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    };

    const guardianIdSnap = await tx.get(guardianIdRef);
    if (guardianIdSnap.exists) throw new HttpsError("aborted", "Não foi possível reservar o identificador. Tente novamente.");

    tx.create(guardianIdRef, {
      guardianId,
      status: "active",
      createdAt: FieldValue.serverTimestamp()
    });
    tx.create(nameRef, {
      guardianId,
      normalizedFullName: validated.normalizedFullName,
      status: "reserved",
      createdAt: FieldValue.serverTimestamp()
    });
    tx.create(guardianRef, guardian);
    tx.delete(suggestionRef);
    tx.create(db.collection("publicProfiles").doc(publicId), {
      publicId,
      guardianId,
      displayName: validated.displayName,
      visibility: "private",
      createdAt: FieldValue.serverTimestamp()
    });

    return {
      guardian: { ...guardian, createdAt: null, updatedAt: null },
      alreadyCreated: false
    };
  });
});
