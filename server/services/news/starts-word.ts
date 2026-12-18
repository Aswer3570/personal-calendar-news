/** Находит слова по началу, то есть во всех падежах. */
export function startsWord(stems: string): RegExp {
  // \b не понимает кириллицу, поэтому граница слова задана явно.
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${stems})`, 'iu')
}
