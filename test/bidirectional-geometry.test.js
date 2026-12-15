import assert from 'node:assert/strict'
import test from 'node:test'
import { determinant, evolve, fibonacciTransform, MAX_INDEX, reconstruct } from '../src/first-machine/bidirectional-geometry.js'

test('matches an independent scalar recurrence across both signs', () => {
  const positive = [0n, 1n]
  for (let i = 2; i <= 257; i++) positive[i] = positive[i - 1] + positive[i - 2]
  const oracle = n => n >= 0 ? positive[n] : (n % 2 === 0 ? -positive[-n] : positive[-n])
  for (let n = -256; n <= 256; n++) {
    assert.deepEqual(evolve(n, [1n, 0n]), [oracle(n + 1), oracle(n)])
  }
  assert.notDeepEqual(evolve(0, [1n, 0n]), evolve(1, [1n, 0n]))
})

test('inverse, signed orientation and composition hold on exact states', () => {
  assert.deepEqual(fibonacciTransform(-1), [0n, 1n, 1n, -1n])
  assert.deepEqual(fibonacciTransform(0), [1n, 0n, 0n, 1n])
  assert.deepEqual(fibonacciTransform(1), [1n, 1n, 1n, 0n])
  const seeds = [[2n, -3n], [1n, 0n], [0n, 1n], [0n, 0n]]
  for (let n = -32; n <= 32; n++) {
    assert.equal(determinant(fibonacciTransform(n)), n % 2 === 0 ? 1n : -1n)
    for (const seed of seeds) {
      assert.deepEqual(evolve(-n, evolve(n, seed)), seed)
      for (const m of [-7, 0, 11]) {
        assert.deepEqual(evolve(m, evolve(n, seed)), evolve(m + n, seed))
      }
    }
  }
  const seed = [7n, -2n]
  assert.deepEqual(evolve(-MAX_INDEX, evolve(MAX_INDEX, seed)), seed)
})

test('a single lens collides; paired observations recover the exact state', () => {
  const observe = ([, y]) => y
  const a = [2n, 3n]
  const b = [9n, 3n]
  assert.equal(observe(a), observe(b))
  assert.notEqual(observe(evolve(1, a)), observe(evolve(1, b)))
  for (let u = -3n; u <= 3n; u++) {
    for (let v = -3n; v <= 3n; v++) {
      const state = [u, v]
      assert.deepEqual(reconstruct(observe(state), observe(evolve(1, state))), state)
    }
  }
})

test('rejects out-of-bounds, fractional and nonnumeric indices', () => {
  for (const bad of [-MAX_INDEX - 1, MAX_INDEX + 1, 1.01, NaN, Infinity, '1', 1n, false]) {
    assert.throws(() => fibonacciTransform(bad), RangeError)
  }
})
