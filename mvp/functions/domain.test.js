const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeName, makeName, RESERVED } = require("./domain");

test("normaliza acentos, espaços e caixa", () => {
  assert.equal(normalizeName("Árvore Azul"), "arvoreazul");
});

test("gera nomes alfabéticos dentro do limite aceito", () => {
  for (let i = 0; i < 200; i += 1) {
    const name = makeName();
    assert.match(name, /^[A-Za-z]{4,24}$/);
    assert.equal(name, name.trim());
  }
});

test("nomes administrativos e de marca estão reservados", () => {
  for (const name of ["admin", "administrator", "moderador", "support", "corvus", "princess", "clube", "corvo"]) {
    assert.equal(RESERVED.has(normalizeName(name)), true);
  }
});
