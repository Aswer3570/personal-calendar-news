const LOW = 25
const MIDDLE = 50
const HIGH = 75
const CENTER = [[MIDDLE, MIDDLE]] as const
const FALLING = [
  [LOW, LOW],
  [HIGH, HIGH],
] as const
const RISING = [
  [LOW, HIGH],
  [HIGH, LOW],
] as const
const SIDES = [
  [LOW, MIDDLE],
  [HIGH, MIDDLE],
] as const

const PIPS: Record<number, readonly (readonly [number, number])[]> = {
  1: CENTER,
  2: FALLING,
  3: [...FALLING, ...CENTER],
  4: [...FALLING, ...RISING],
  5: [...FALLING, ...RISING, ...CENTER],
  6: [...FALLING, ...RISING, ...SIDES],
}

/** Точки в поле 100×100. */
export function Pips({ value }: { value: number }) {
  return PIPS[value]?.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="9.5" />)
}
