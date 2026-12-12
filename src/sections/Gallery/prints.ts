/** Partial Fisher–Yates shuffle. Leave the gallery and its lightbox order untouched. */
export function pickFour<T>(photos: readonly T[]): T[] {
  const pool = [...photos]
  const count = Math.min(pool.length, 4)
  for (let i = 0; i < count; i++) {
    const index = i + Math.floor(Math.random() * (pool.length - i))
    ;[pool[i], pool[index]] = [pool[index], pool[i]]
  }
  return pool.slice(0, count)
}
