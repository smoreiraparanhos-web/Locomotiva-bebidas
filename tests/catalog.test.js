import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATEGORIES } from '../data/categories.js';
import { PRODUCTS } from '../data/products.js';
import { filterProducts, normalize } from '../js/modules/catalog-filter.js';

const categoryIds = new Set(CATEGORIES.map(({ id }) => id));

test('ids são únicos e servem para nome de arquivo e endereço', () => {
  assert.equal(new Set(PRODUCTS.map(({ id }) => id)).size, PRODUCTS.length);
  PRODUCTS.forEach(({ id }) => assert.match(id, /^[a-z0-9-]+$/));
});

test('todo produto tem nome, texto alternativo e categoria existente', () => {
  PRODUCTS.forEach(({ id, name, alt, category }) => {
    assert.ok(name && alt, id);
    assert.ok(categoryIds.has(category), `${id}: categoria ${category}`);
  });
});

test('preço é null ou número positivo, nunca texto', () => {
  PRODUCTS.forEach(({ id, price }) => assert.ok(price === null || (typeof price === 'number' && price > 0), id));
});

test('a carga dos vagões só usa produtos do catálogo e da própria categoria', () => {
  CATEGORIES.forEach(({ id, cargo }) => cargo.forEach((productId) => {
    assert.equal(PRODUCTS.find((product) => product.id === productId)?.category, id, productId);
  }));
});

test('busca ignora acento, apóstrofo e maiúscula', () => {
  assert.equal(normalize('Cîroc'), 'ciroc');
  assert.deepEqual(filterProducts(PRODUCTS, { query: 'BALLANTINES' }).map(({ id }) => id), ['ballantines-12']);
  assert.equal(filterProducts(PRODUCTS, { query: 'ciroc' }).length, 2);
});

test('busca combina palavras e filtro de categoria', () => {
  assert.deepEqual(filterProducts(PRODUCTS, { query: 'polar 473' }).map(({ id }) => id), ['polar-latao']);
  assert.ok(filterProducts(PRODUCTS, { category: 'gins' }).every(({ category }) => category === 'gins'));
  assert.equal(filterProducts(PRODUCTS, { query: 'produto que não existe' }).length, 0);
});
