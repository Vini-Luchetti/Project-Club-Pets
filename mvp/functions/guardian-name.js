const crypto = require("node:crypto");

// Catálogos separados da lógica: podem ser substituídos sem alterar o validador.
// A lista inicial é técnica e provisória; deve passar por revisão editorial antes
// de ser exposta a jogadores.
const FIRST_NAMES = Object.freeze([
  "Alden", "Astra", "Caelum", "Corvus", "Darian", "Eira",
  "Elara", "Evren", "Ilyan", "Kael", "Liora", "Maren",
  "Neris", "Nyra", "Orien", "Rowan", "Soren", "Thalia",
  "Vesper", "Wren", "Yara", "Zarek", "Zora", "Aurel"
]);

const LAST_NAMES = Object.freeze([
  "Ashford", "Blackthorn", "Cloudmere", "Duskvale", "Emberfall", "Frostmere",
  "Glenmore", "Holloway", "Ironwood", "Mooncrest", "Nightwell", "Oakenshield",
  "Ravenwood", "Silverkeep", "Starling", "Stormvale", "Thornfield", "Valehart",
  "Westbrook", "Wintermere", "Brightwell", "Duskmantle", "Mistwood", "Wilder"
]);

// Política inicial conservadora. Não representa detecção perfeita de marcas/IP.
const RESERVED_PARTS = new Set([
  "admin", "administrator", "moderator", "moderador", "support", "suporte",
  "donald", "mickey", "minnie", "batman", "superman", "spiderman",
  "pikachu", "sonic", "spongebob", "harrypotter", "voldemort",
  "joker", "coringa", "princess", "clube", "corvo"
]);

const RESERVED_FULL_NAMES = new Set([
  "patodonald", "donaldduck", "mickeymouse", "minniemouse",
  "harrypotter", "brucewayne", "peterparker", "clarkkent",
  "spongebobsquarepants"
]);

function normalizeNamePart(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

function normalizeFullName(firstName, lastName) {
  return normalizeNamePart(firstName) + normalizeNamePart(lastName);
}

function validateGuardianName(candidate) {
  if (!candidate || typeof candidate !== "object" ||
      typeof candidate.firstName !== "string" ||
      typeof candidate.lastName !== "string") {
    return { valid: false, reason: "invalid-shape" };
  }

  const { firstName, lastName } = candidate;
  const normalizedFirst = normalizeNamePart(firstName);
  const normalizedLast = normalizeNamePart(lastName);
  const normalizedFullName = normalizedFirst + normalizedLast;

  // Aplicar a política antes da checagem de catálogo evita que uma futura
  // inclusão acidental de um termo reservado o torne válido.
  if (RESERVED_FULL_NAMES.has(normalizedFullName)) {
    return { valid: false, reason: "reserved-full-name" };
  }
  if (RESERVED_PARTS.has(normalizedFirst) || RESERVED_PARTS.has(normalizedLast)) {
    return { valid: false, reason: "reserved-part" };
  }

  const firstAllowed = FIRST_NAMES.some((entry) => normalizeNamePart(entry) === normalizedFirst);
  const lastAllowed = LAST_NAMES.some((entry) => normalizeNamePart(entry) === normalizedLast);
  if (!firstAllowed || !lastAllowed) {
    return { valid: false, reason: "not-in-approved-catalog" };
  }

  return {
    valid: true,
    firstName,
    lastName,
    displayName: firstName + " " + lastName,
    normalizedFullName
  };
}

function makeGuardianName() {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const firstName = FIRST_NAMES[crypto.randomInt(FIRST_NAMES.length)];
    const lastName = LAST_NAMES[crypto.randomInt(LAST_NAMES.length)];
    const result = validateGuardianName({ firstName, lastName });
    if (result.valid) return result;
  }
  throw new Error("Não foi possível gerar um nome composto válido.");
}

module.exports = {
  FIRST_NAMES,
  LAST_NAMES,
  RESERVED_PARTS,
  RESERVED_FULL_NAMES,
  normalizeNamePart,
  normalizeFullName,
  validateGuardianName,
  makeGuardianName
};
