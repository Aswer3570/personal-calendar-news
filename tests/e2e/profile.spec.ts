import { expect, test } from '@playwright/test'

test('вход, очистка и новый профиль сохраняются после перезагрузки', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/login$/)
  await page.getByRole('button', { name: 'Войти' }).click()

  await page.getByRole('button', { name: 'Очистить аккаунт' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Очистить аккаунт' }).click()
  await expect(page.getByRole('heading', { name: 'Расскажите о себе' })).toBeVisible()

  await page.getByLabel('Имя, если хотите').fill('Женя')
  await page.getByLabel('Дата рождения').fill('2999-01-01')
  await page.getByRole('button', { name: 'Сохранить профиль' }).click()
  await expect(page.getByText('Эта дата ещё не наступила')).toBeVisible()

  await page.getByLabel('Дата рождения').fill('2000-12-22')
  await page.getByRole('group').getByText('Спорт', { exact: true }).click()
  await page.getByRole('button', { name: 'Сохранить профиль' }).click()
  await expect(page.getByRole('heading', { name: 'Женя' })).toBeVisible()
  await expect(page.getByText(/лет, Козерог/)).toBeVisible()

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Женя' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Интересы' })).toHaveText('Спорт')

  await page.getByRole('button', { name: 'Выйти' }).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.goto('/')
  await expect(page).toHaveURL(/\/login$/)
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page.getByRole('heading', { name: 'Женя' })).toBeVisible()
})

test('сервер сразу открывает нужную страницу', async ({ page, context }) => {
  const getTarget = async (path: string) =>
    (await context.request.get(path, { maxRedirects: 0 })).headers().location

  expect(await getTarget('/')).toBe('/login')
  await context.addCookies([{ name: 'session', value: 'old', domain: 'localhost', path: '/' }])
  expect(await getTarget('/')).toBe('/login')
  expect(await getTarget('/login')).toBeUndefined()

  await page.goto('/login')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page.getByRole('region', { name: 'Новости' })).toBeVisible()
  expect(await getTarget('/login')).toBe('/')
  expect(await getTarget('/')).toBeUndefined()
})

test('страница не шире экрана', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page.getByRole('heading', { name: 'Новости' })).toBeVisible()
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBe(0)
})
