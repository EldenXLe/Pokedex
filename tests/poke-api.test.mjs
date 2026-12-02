// Executar com: node --test tests/poke-api.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Os scripts são globais de navegador; carregamos num contexto isolado para testar as funções puras.
const context = vm.createContext({});
for (const file of ['pokemon-model.js', 'poke-api.js']) {
    vm.runInContext(readFileSync(new URL(`../assets/js/${file}`, import.meta.url), 'utf8'), context);
}
const { calcWeaknesses, chainStages } = context;

const relations = (double = [], half = [], none = []) => ({
    damage_relations: {
        double_damage_from: double.map((name) => ({ name })),
        half_damage_from: half.map((name) => ({ name })),
        no_damage_from: none.map((name) => ({ name })),
    },
});

test('fraquezas combinam os dois tipos (Charizard: fogo/voador)', () => {
    const fire = relations(['ground', 'rock', 'water'], ['bug', 'steel', 'fire', 'grass', 'ice', 'fairy']);
    const flying = relations(['rock', 'electric', 'ice'], ['fighting', 'bug', 'grass'], ['ground']);

    assert.deepEqual(JSON.parse(JSON.stringify(calcWeaknesses([fire, flying]))), [
        { type: 'rock', multiplier: 4 },
        { type: 'water', multiplier: 2 },
        { type: 'electric', multiplier: 2 },
    ]);
});

test('cadeia de evolução mantém ramificações por estágio', () => {
    const node = (name, id, next = []) => ({
        species: { name, url: `https://pokeapi.co/api/v2/pokemon-species/${id}/` },
        evolves_to: next,
    });
    const wurmple = node('wurmple', 265, [
        node('silcoon', 266, [node('beautifly', 267)]),
        node('cascoon', 268, [node('dustox', 269)]),
    ]);

    const names = chainStages(wurmple).map((stage) => stage.map((p) => `${p.name}:${p.id}`));
    assert.deepEqual(JSON.parse(JSON.stringify(names)), [
        ['wurmple:265'],
        ['silcoon:266', 'cascoon:268'],
        ['beautifly:267', 'dustox:269'],
    ]);
});
