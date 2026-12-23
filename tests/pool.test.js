import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPool } from '../js/modules/pool-physics.js';

const TABLES = [{ width: 200, height: 100, radius: 4.4 }, { width: 100, height: 108, radius: 5 }];
const settle = (pool) => {
  const potted = [];
  for (let i = 0; i < 1200 && pool.moving(); i += 1) potted.push(...pool.advance(1 / 60));
  assert.equal(pool.moving(), false, 'as bolas param');
  return potted;
};

test('nenhuma bola escapa da mesa, em qualquer direção e força', () => {
  TABLES.forEach((table) => {
    for (let angle = 0; angle < Math.PI * 2; angle += 0.21) {
      const pool = createPool(table);
      pool.shoot(angle, 1);
      settle(pool);
      pool.balls.filter((ball) => !ball.potted).forEach(({ x, y }) => {
        assert.ok(x >= 0 && x <= table.width && y >= 0 && y <= table.height, `ângulo ${angle}: ${x}, ${y}`);
      });
    }
  });
});

test('bola na direção da caçapa cai, e a branca volta para a mesa', () => {
  const pool = createPool(TABLES[0]);
  const [cue] = pool.balls;
  pool.shoot(Math.atan2(100 - cue.y, 0 - cue.x), 0.7);
  assert.deepEqual(settle(pool), [0]);
  pool.advance(1 / 60);
  assert.equal(cue.potted, false);
  assert.equal(pool.left, 4);
});

test('só conta tacada com a mesa parada', () => {
  const pool = createPool(TABLES[0]);
  assert.equal(pool.shoot(0, 1), true);
  assert.equal(pool.shoot(0, 1), false);
  assert.equal(pool.strokes, 1);
});

test('dá para limpar a mesa, e recomeçar devolve as quatro bolas', () => {
  TABLES.forEach((table) => {
    const pool = createPool(table);
    for (let i = 0; i < 400 && pool.left; i += 1) { pool.shoot(i * 2.399, 1); settle(pool); }
    assert.equal(pool.left, 0);
    pool.rack();
    assert.deepEqual([pool.left, pool.strokes], [4, 0]);
  });
});
