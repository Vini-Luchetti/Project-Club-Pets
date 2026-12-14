const crypto = require("node:crypto");

const PREFIXES = ["Corvus", "Raven", "Nyx", "Astra", "Morrow", "Vesper", "Thorn", "Umbra", "Kael", "Zorya", "Ebon", "Lumen", "Draco", "Vel", "Misty", "Nox", "Orion", "Mira"];
const SUFFIXES = ["vale", "thorn", "wyn", "raven", "mora", "drake", "lune", "vex", "mir", "dusk", "bloom", "star", "whisper", "fang", "spell", "wisp", "noctis", "flame"];
const RESERVED = new Set(["admin", "administrator", "moderador", "moderator", "suporte", "support", "corvus", "princess", "clube", "corvo"]);

function normalizeName(value) {
  return String(value).normalize("NFKD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function makeName() {
  const prefix = PREFIXES[crypto.randomInt(PREFIXES.length)];
  const suffix = SUFFIXES[crypto.randomInt(SUFFIXES.length)];
  return prefix + suffix;
}

module.exports = { normalizeName, makeName, RESERVED };
