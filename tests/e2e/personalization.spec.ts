import { expect, test, type Page } from '@playwright/test'

const profile = (interests: string[]) => ({
  data: { name: null, birthDate: '1994-03-14', interests, useAge: false },
})
const region = (page: Page) => page.getByRole('region', { name: 'Новости' })
const titles = (page: Page) => region(page).getByRole('heading', { level: 3 })

test.beforeEach(async ({ page }) => {
  await page.route('https://example.com/**', (route) => route.abort())
  await page.goto('/login')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(titles(page).first()).toBeVisible()
  await page.request.delete('/api/account/data')
  await page.request.put('/api/profile', profile(['tech']))
  await page.reload()
})

test('смена интересов меняет порядок и причину', async ({ page }) => {
  await expect(region(page).getByText('Ваш интерес: технологии').first()).toBeVisible()
  await page.getByRole('button', { name: 'Изменить профиль' }).click()
  const topics = page.getByRole('group')
  await topics.getByText('Технологии', { exact: true }).click()
  await topics.getByText('Кино', { exact: true }).click()
  await page.getByRole('button', { name: 'Сохранить профиль' }).click()
  await expect(titles(page).first()).toHaveText('Образец: запись источника kinonews')
  await expect(region(page).getByRole('article').first()).toContainText('Ваш интерес: кино')
})

test('отметки переживают перезагрузку, отмена и сброс возвращают порядок', async ({ page }) => {
  await expect(titles(page).first()).toBeVisible()
  const before = await titles(page).allInnerTexts()
  const first = before[0] ?? ''
  const hide = () =>
    region(page).getByRole('article').first().getByRole('button', { name: 'Не интересно' }).click()

  await hide()
  await expect(titles(page).filter({ hasText: first })).toHaveCount(0)
  await region(page).getByRole('button', { name: 'Отменить' }).click()
  await expect(titles(page)).toHaveText(before)

  const saved = page.waitForResponse((response) => response.url().includes('/api/feedback/'))
  await hide()
  await saved
  await page.reload()
  await expect(titles(page).first()).toBeVisible()
  await expect(titles(page).filter({ hasText: first })).toHaveCount(0)

  await region(page).getByRole('button', { name: 'Как собрана подборка' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('не интересно: 1')
  await expect(dialog.getByText(first)).toBeVisible()
  await dialog.getByRole('button', { name: 'Сбросить адаптацию' }).click()
  await dialog.getByRole('button', { name: 'Удалить отметки' }).click()
  await expect(dialog).toContainText('Отметок пока нет')
  await expect(dialog).toContainText('технологии')
  await dialog.getByRole('button', { name: 'Закрыть' }).click()
  await expect(titles(page)).toHaveText(before)
})
