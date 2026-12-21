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

test("aceita nomes sugeridos e nomes próprios digitados pelo jogador", () => {
  for (const candidate of [
    { firstName: "Corvus", lastName: "Ashford" },
    { firstName: "Davon", lastName: "Zion" },
    { firstName: "Croud", lastName: "Novellis" }
  ]) {
    assert.equal(validateGuardianName(candidate).valid, true);
  }
});

test("normaliza espaços externos e preserva a forma de exibição", () => {
  const result = validateGuardianName({ firstName: " Davon ", lastName: " Zion " });
  assert.equal(result.displayName, "Davon Zion");
  assert.equal(result.normalizedFullName, "davonzion");
});

test("rejeita nomes vazios, longos ou com caracteres não permitidos", () => {
  assert.equal(validateGuardianName({ firstName: "A", lastName: "Zion" }).reason, "invalid-format");
  assert.equal(validateGuardianName({ firstName: "Davon123", lastName: "Zion" }).reason, "invalid-format");
  assert.equal(validateGuardianName({ firstName: "Davon", lastName: "Nome Sobrenome" }).reason, "invalid-format");
  assert.equal(validateGuardianName({ firstName: "D".repeat(25), lastName: "Zion" }).reason, "invalid-format");
});

test("bloqueia termos administrativos e personagens protegidos", () => {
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
    assert.match(result.displayName, /^[\p{L}]+ [\p{L}]+$/u);
  }
});
