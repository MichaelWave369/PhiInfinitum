// Exact integer reference for bidirectional relational geometry. No physical model.
const Q = [1n, 1n, 1n, 0n]
const Q_INVERSE = [0n, 1n, 1n, -1n]
export const MAX_INDEX = 4096

function multiply([a, b, c, d], [e, f, g, h]) {
  return [a * e + b * g, a * f + b * h, c * e + d * g, c * f + d * h]
}

export function fibonacciTransform(index) {
  if (!Number.isSafeInteger(index) || Math.abs(index) > MAX_INDEX) {
    throw new RangeError('index must be an integer between -4096 and 4096')
  }
  let exponent = Math.abs(index)
  let factor = index < 0 ? Q_INVERSE : Q
  let result = [1n, 0n, 0n, 1n]
  while (exponent > 0) {
    if (exponent % 2) result = multiply(result, factor)
    exponent = Math.floor(exponent / 2)
    if (exponent) factor = multiply(factor, factor)
  }
  return result
}

export function determinant([a, b, c, d]) {
  return a * d - b * c
}

export function evolve(index, [u, v]) {
  const [a, b, c, d] = fibonacciTransform(index)
  return [a * u + b * v, c * u + d * v]
}

// For pi(u,v) = v, consecutive observations are (v,u), in that order.
export function reconstruct(current, next) {
  return [next, current]
}
