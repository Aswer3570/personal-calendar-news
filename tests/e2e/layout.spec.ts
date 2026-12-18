import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('https://example.com/**', (route) => route.abort())
  await page.goto('/login')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page.getByRole('article').first()).toBeVisible()
  await page.request.put('/api/profile', {
    data: { name: 'Женя', birthDate: '1994-03-14', interests: ['tech'], useAge: true },
  })
  await page.reload()
})

// Аккаунт общий: скрытая здесь новость пропала бы и в других сценариях.
test.afterEach(async ({ page }) => {
  await page.request.delete('/api/feedback')
})

test('действия с аккаунтом стоят в самом низу под календарём', async ({ page }) => {
  const logout = page.getByRole('button', { name: 'Выйти' })
  const gap = await logout.evaluate((button) => {
    const block = button.closest('main > div')
    if (!block) throw new Error('Нет блока профиля')
    return block.getBoundingClientRect().bottom - button.getBoundingClientRect().bottom
  })
  expect(gap).toBeLessThanOrEqual(24)
  const calendar = await page.getByRole('region', { name: 'Календарь' }).boundingBox()
  const button = await logout.boundingBox()
  expect(button?.y).toBeGreaterThanOrEqual((calendar?.y ?? 0) + (calendar?.height ?? 0))
})

test('заголовок новости предупреждает о новом окне', async ({ page }) => {
  const link = page.getByRole('article').first().getByRole('link')
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toHaveAccessibleDescription('Откроется в новом окне')
  await expect(link.locator('svg')).toBeVisible()
})

test('пока окно плавно закрывается, страница уже доступна', async ({ page }) => {
  const opener = page.getByRole('button', { name: 'Изменить профиль' })
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await opener.click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await opener.click()
    await expect(page.getByRole('dialog', { name: 'Профиль' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(opener).toBeFocused()
  }
})

test('перестановка новостей не сдвигает страницу', async ({ page }) => {
  const explain = page.getByRole('button', { name: 'Почему здесь' }).nth(1)
  await explain.click()
  await page
    .getByRole('article')
    .nth(1)
    .evaluate((card) => card.scrollIntoView())
  const hide = page.getByRole('article').nth(1).getByRole('button', { name: 'Не интересно' })
  await hide.scrollIntoViewIfNeeded()
  const before = await page.evaluate(() => window.scrollY)
  await hide.click()
  await expect(page.getByRole('button', { name: 'Отменить' })).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBe(before)
})
