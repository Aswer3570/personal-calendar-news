import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  // Картинок по адресам из образцов нет, в интернет тест не ходит.
  await page.route('https://example.com/**', (route) => route.abort())
  await page.goto('/login')
})

test('новости видны со ссылкой и источником, сбой одной ленты подписан', async ({ page }) => {
  await page.getByRole('button', { name: 'Войти' }).click()
  const news = page.getByRole('region', { name: 'Новости' })
  const link = news.getByRole('link', { name: 'Образец: космический телескоп прислал снимки' })
  await expect(link).toHaveAttribute('href', 'https://example.com/lenta/1?id=7')
  await expect(news.getByText('Lenta.ru').first()).toBeVisible()
  await expect(news.getByText('Не отвечают: StopGame')).toBeVisible()
})

test('без новостей остальные плитки работают', async ({ page }) => {
  await page.route('**/api/news', (route) =>
    route.fulfill({
      status: 502,
      json: { error: { code: 'unavailable', message: 'Ни один источник новостей не отвечает' } },
    }),
  )
  await page.getByRole('button', { name: 'Войти' }).click()
  const news = page.getByRole('region', { name: 'Новости' })
  await expect(news.getByRole('alert')).toContainText('Ни один источник новостей не отвечает')
  await page.getByRole('button', { name: 'Бросить кубик' }).click()
  await page.getByRole('button', { name: 'Готово' }).click()
  await expect(page.getByRole('region', { name: 'Кубик' }).getByRole('img').first()).toBeVisible()

  await page.unroute('**/api/news')
  await news.getByRole('button', { name: 'Повторить' }).click()
  await expect(news.getByRole('article').first()).toBeVisible()
})
