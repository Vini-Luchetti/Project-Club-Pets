const test = require("node:test");
const assert = require("node:assert/strict");
const {
  FIRST_NAMES,
  LAST_NAMES,
  normalizeNamePart,
  normalizeFullName,
  validateGuardianName,
  makeGuardianName
} = require("./guardian-name");

test("normaliza partes removendo acentos, caixa e separadores", () => {
  assert.equal(normalizeNamePart("Ástra"), "astra");
  assert.equal(normalizeFullName("Corvus", "Black-thorn"), "corvusblackthorn");
});

test("catálogos mantêm nome e sobrenome separados", () => {
  assert.ok(FIRST_NAMES.length >= 20);
  assert.ok(LAST_NAMES.length >= 20);
  assert.notEqual(FIRST_NAMES, LAST_NAMES);
});

test("valida uma combinação formada por entradas aprovadas", () => {
  const result = validateGuardianName({ firstName: "Corvus", lastName: "Ashford" });
  assert.equal(result.valid, true);
  assert.equal(result.displayName, "Corvus Ashford");
  assert.equal(result.normalizedFullName, "corvusashford");
});

test("rejeita partes que não pertencem aos catálogos", () => {
  assert.equal(validateGuardianName({ firstName: "NomeLivre", lastName: "Ashford" }).valid, false);
  assert.equal(validateGuardianName({ firstName: "Corvus", lastName: "SobrenomeLivre" }).valid, false);
});

test("bloqueia termos reservados mesmo que sejam enviados fora do catálogo", () => {
  assert.equal(validateGuardianName({ firstName: "Donald", lastName: "Ashford" }).reason, "reserved-part");
  assert.equal(validateGuardianName({ firstName: "Corvus", lastName: "Mickey" }).reason, "reserved-part");
  assert.equal(validateGuardianName({ firstName: "Pato", lastName: "Donald" }).reason, "reserved-full-name");
});

test("gera sugestões estruturadas com duas partes", () => {
  for (let i = 0; i < 200; i += 1) {
    const result = makeGuardianName();
    assert.equal(result.valid, true);
    assert.ok(FIRST_NAMES.includes(result.firstName));
    assert.ok(LAST_NAMES.includes(result.lastName));
    assert.match(result.displayName, /^[A-Za-z]+ [A-Za-z]+$/);
  }
});
