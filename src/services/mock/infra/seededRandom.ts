/** Generador pseudoaleatorio con semilla (mulberry32): misma semilla, misma secuencia (Req 15.9). */
export interface SeededRandom {
  /** Número en [0, 1). */
  next(): number
  /** Entero en [min, max], ambos incluidos. */
  int(min: number, max: number): number
}

export function createSeededRandom(seed: number): SeededRandom {
  let state = seed >>> 0
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let r = Math.imul(state ^ (state >>> 15), 1 | state)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    int(min, max) {
      if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
        throw new RangeError(`int espera enteros con min <= max, recibió: ${String(min)}, ${String(max)}`)
      }
      return min + Math.floor(next() * (max - min + 1))
    },
  }
}
