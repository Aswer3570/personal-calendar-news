const rules = new Intl.PluralRules('ru')

export function plural(count: number, one: string, few: string, many: string): string {
  const category = rules.select(count)
  if (category === 'one') return one
  return category === 'few' ? few : many
}
