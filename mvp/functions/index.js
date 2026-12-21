const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");
const crypto = require("node:crypto");
const { normalizeName, makeName, RESERVED } = require("./domain");

initializeApp();
const db = getFirestore();
setGlobalOptions({ region: "southamerica-east1", maxInstances: 10 });

function requireAuth(request) {
  if (!request.auth) throw new HttpsError("unauthenticated", "É necessário iniciar uma sessão.");
  return request.auth.uid;
}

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

exports.getMyGuardian = onCall(async (request) => {
  const uid = requireAuth(request);
  const snap = await db.collection("guardians").doc(uid).get();
  return snap.exists ? { exists: true, guardian: snap.data() } : { exists: false };
});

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
    if (!suggestion || suggestion.expiresAt < Date.now() || !suggestion.names.includes(normalized)) {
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
