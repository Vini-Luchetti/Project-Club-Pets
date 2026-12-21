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

// Bloqueios conservadores para nomes de personagens/identidades reconhecíveis.
// A lista é dado de política, não uma garantia de detecção de toda marca ou IP.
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

function isAllowedPart(value, catalog) {
  const normalized = normalizeNamePart(value);
  return typeof value === "string" &&
    catalog.some((entry) => normalizeNamePart(entry) === normalized) &&
    !RESERVED_PARTS.has(normalized);
}

function validateGuardianName(candidate) {
  if (!candidate || typeof candidate !== "object") {
    return { valid: false, reason: "invalid-shape" };
  }

  const { firstName, lastName } = candidate;
  if (!isAllowedPart(firstName, FIRST_NAMES) || !isAllowedPart(lastName, LAST_NAMES)) {
    return { valid: false, reason: "not-in-approved-catalog" };
  }

  const normalizedFullName = normalizeFullName(firstName, lastName);
  if (RESERVED_FULL_NAMES.has(normalizedFullName)) {
    return { valid: false, reason: "reserved-full-name" };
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
  // Tentativas limitadas: falha de forma explícita se o catálogo ficar saturado.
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
