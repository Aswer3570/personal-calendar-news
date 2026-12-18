import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('https://example.com/**', (route) => route.abort())
  await page.goto('/login')
  await page.getByRole('button', { name: 'Войти' }).press('Enter')
  await expect(page.getByRole('article').first()).toBeVisible()
  await page.request.delete('/api/account/data')
  await page.request.put('/api/profile', {
    data: { name: null, birthDate: '1994-03-14', interests: ['tech'], useAge: true },
  })
  await page.reload()
  await expect(page.getByRole('article').first()).toBeVisible()
})

test('закрытое окно возвращает фокус на свою кнопку', async ({ page }) => {
  for (const name of ['Изменить профиль', 'Добавить привычку', 'Как собрана подборка']) {
    const opener = page.getByRole('button', { name })
    await opener.press('Enter')
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(opener).toBeFocused()
  }
})

test('фокус не теряется, когда нажатая кнопка исчезает', async ({ page }) => {
  const today = page.locator('[aria-current="date"]')
  await today.focus()
  await page.keyboard.press('ArrowLeft')
  await page.getByRole('button', { name: 'Сегодня' }).press('Enter')
  await expect(today).toBeFocused()

  const tarot = page.getByRole('region', { name: 'Карта Таро' })
  await tarot.getByRole('button', { name: 'Вытянуть карту' }).press('Enter')
  await expect(page.getByRole('dialog').getByRole('heading', { level: 3 })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(tarot.locator(':focus').getByRole('heading', { level: 3 })).toBeVisible()

  await page.getByRole('button', { name: 'Бросить кубик' }).press('Enter')
  await expect(page.getByRole('button', { name: 'Бросить ещё раз' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Бросить кубик' })).toBeFocused()
})

test('новость можно скрыть и вернуть с клавиатуры', async ({ page }) => {
  const news = page.getByRole('region', { name: 'Новости' })
  const title = await news.getByRole('heading', { level: 3 }).first().innerText()
  const next = await news.getByRole('heading', { level: 3 }).nth(1).innerText()
  const hide = () =>
    news.getByRole('article', { name: title }).getByRole('button', { name: 'Не интересно' })
  const undo = news.getByRole('button', { name: 'Отменить' })

  await hide().press('Enter')
  await expect(undo).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(news.getByRole('link', { name: title })).toBeFocused()

  await hide().press('Enter')
  await expect(undo).toBeFocused()
  await news.getByRole('button', { name: 'Закрыть сообщение' }).press('Enter')
  await expect(news.getByRole('link', { name: next })).toBeFocused()
})
