import { expect, test } from '@playwright/test'

test('карта и кубик открываются в окне, карта остаётся за своим днём', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Войти' }).click()
  // Аккаунт общий для всех сценариев, поэтому начинаем с чистых данных.
  await expect(page.getByRole('region', { name: 'Кубик' })).toBeVisible()
  await page.request.delete('/api/account/data')
  await page.request.put('/api/profile', {
    data: { name: null, birthDate: '1994-03-14', interests: [], useAge: true },
  })
  await page.reload()

  const horoscope = page.getByRole('region', { name: 'Установка и гороскоп' })
  await expect(horoscope.getByRole('heading', { name: 'Рыбы' })).toBeVisible()
  const todayText = await horoscope.innerText()

  const tarot = page.getByRole('region', { name: 'Карта Таро' })
  await expect(tarot.getByText('Для развлечения')).toBeVisible()
  await expect(tarot.getByRole('heading', { level: 3 })).toBeHidden()
  await tarot.getByRole('button', { name: 'Вытянуть карту' }).click()
  const cardDialog = page.getByRole('dialog', { name: /Карта на/ })
  const opened = await cardDialog.getByRole('heading', { level: 3 }).innerText()
  await cardDialog.getByRole('button', { name: 'Готово' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  const card = await tarot.getByRole('heading', { level: 3 }).innerText()
  expect(card).toBe(opened)
  await expect(tarot.getByRole('button')).toHaveCount(0)

  const dice = page.getByRole('region', { name: 'Кубик' })
  await expect(dice.getByRole('img')).toHaveCount(0)
  await dice.getByRole('button', { name: 'Бросить кубик' }).click()
  const diceDialog = page.getByRole('dialog', { name: 'Бросок кубика' })
  await expect(diceDialog.getByText(/Выпало [1-6]/)).toBeVisible()
  await diceDialog.getByRole('button', { name: 'Бросить ещё раз' }).click()
  await expect(dice.getByRole('listitem')).toHaveCount(2)
  const rolled = await diceDialog.getByText(/Выпало [1-6]/).innerText()
  await diceDialog.getByRole('button', { name: 'Готово' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(dice.getByRole('img').first()).toHaveAccessibleName(rolled.slice(-1))
  await expect(dice.getByRole('listitem')).toHaveCount(2)

  await page.reload()
  await expect(tarot.getByRole('heading', { level: 3 })).toHaveText(card)
  await expect(dice.getByRole('listitem')).toHaveCount(2)

  await page.locator('[aria-current="date"]').focus()
  await page.keyboard.press('ArrowRight')
  await expect(tarot.getByRole('button', { name: 'Вытянуть карту' })).toBeVisible()
  await expect(dice.getByText(/ещё не было/)).toBeVisible()
  expect(await horoscope.innerText()).not.toBe(todayText)
  await page.getByRole('button', { name: 'Сегодня' }).click()
  await expect(tarot.getByRole('heading', { level: 3 })).toHaveText(card)
})

test('двойной щелчок не закрывает окно, сбой можно повторить', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page.getByRole('region', { name: 'Кубик' })).toBeVisible()
  await page.request.delete('/api/account/data')
  await page.reload()

  await page.route('**/api/tarot', (route) => route.abort())
  await page.getByRole('button', { name: 'Вытянуть карту' }).dblclick()
  const dialog = page.getByRole('dialog', { name: /Карта на/ })
  await expect(dialog.getByRole('alert')).toContainText('Нет связи')
  await page.unroute('**/api/tarot')
  await dialog.getByRole('button', { name: 'Повторить' }).click()
  await expect(dialog.getByRole('heading', { level: 3 })).toBeVisible()
})

test('перевёрнутая карта объяснена, у прямой пояснения нет', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Войти' }).click()
  const tarot = page.getByRole('region', { name: 'Карта Таро' })
  await expect(page.getByRole('region', { name: 'Кубик' })).toBeVisible()

  for (const reversed of [true, false]) {
    await page.request.delete('/api/account/data')
    await page.reload()
    await page.route('**/api/tarot', async (route) => {
      const response = await route.fetch()
      await route.fulfill({ response, json: { ...(await response.json()), reversed } })
    })
    await page.getByRole('button', { name: 'Вытянуть карту' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('heading', { level: 3 })).toBeVisible()
    await expect(dialog.getByText('это не ошибка')).toBeVisible({ visible: reversed })
    await dialog.getByRole('button', { name: 'Готово' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(tarot.getByText('это не ошибка')).toBeVisible({ visible: reversed })
    await page.unroute('**/api/tarot')
  }
})
