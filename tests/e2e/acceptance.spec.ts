import { expect, test } from '@playwright/test'

// Повторяет сценарий приёмки из README.md шаг за шагом.
test('сценарий приёмки', async ({ page }) => {
  await page.route('https://example.com/**', (route) => route.abort())
  const region = (name: string) => page.getByRole('region', { name })
  const news = region('Новости')
  const firstNews = news.getByRole('article').first()
  const habit = region('Привычки').getByRole('checkbox', { name: 'Зарядка' })
  const card = region('Карта Таро').getByRole('heading', { level: 3 })
  const today = page.locator('[aria-current="date"]')

  await test.step('1. Вход, очистка и новый профиль', async () => {
    await page.goto('/login')
    await page.getByRole('button', { name: 'Войти' }).click()
    await page.getByRole('button', { name: 'Очистить аккаунт' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Очистить аккаунт' }).click()
    await page.getByLabel('Дата рождения').fill('2999-01-01')
    await page.getByRole('button', { name: 'Сохранить профиль' }).click()
    await expect(page.getByText('Эта дата ещё не наступила')).toBeVisible()
    await page.getByLabel('Дата рождения').fill('1990-08-01')
    await page.getByRole('group').getByText('Игры', { exact: true }).click()
    await page.getByRole('button', { name: 'Сохранить профиль' }).click()
    await expect(page.getByText(/\d+ (год|года|лет), Лев/)).toBeVisible()
  })

  await test.step('2. Привычка и отметка переживают перезагрузку', async () => {
    await page.getByRole('button', { name: 'Добавить привычку' }).click()
    await page.getByLabel('Название').fill('Зарядка')
    await page.getByRole('button', { name: 'Добавить', exact: true }).click()
    const saved = page.waitForResponse((response) => response.url().includes('/marks/'))
    await habit.click()
    await saved
    await page.reload()
    await expect(habit).toBeChecked()
  })

  await test.step('3. У другого дня свои отметки', async () => {
    await today.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(habit).not.toBeChecked()
    await page.getByRole('button', { name: 'Сегодня' }).click()
    await expect(habit).toBeChecked()
  })

  await test.step('4. Смена интересов меняет новости и причину', async () => {
    await expect(firstNews).toContainText('Ваш интерес: игры')
    await page.getByRole('button', { name: 'Изменить профиль' }).click()
    const topics = page.getByRole('dialog').getByRole('group')
    await topics.getByText('Игры', { exact: true }).click()
    await topics.getByText('Технологии', { exact: true }).click()
    await page.getByRole('button', { name: 'Сохранить профиль' }).click()
    await expect(firstNews).toContainText('Ваш интерес: технологии')
  })

  await test.step('5. Отметка опускает похожее, сброс возвращает', async () => {
    await firstNews.getByRole('button', { name: 'Не интересно' }).click()
    const similar = news.getByRole('article').filter({ hasText: 'Ваш интерес: технологии' }).first()
    await similar.getByRole('button', { name: 'Почему здесь' }).click()
    await expect(similar).toContainText('Ваши отметки по теме «технологии»−5')

    await page.getByRole('button', { name: 'Как собрана подборка' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: 'Сбросить адаптацию' }).click()
    await dialog.getByRole('button', { name: 'Удалить отметки' }).click()
    await expect(dialog).toContainText('Отметок пока нет')
    await dialog.getByRole('button', { name: 'Закрыть' }).click()
    await expect(page.getByRole('list', { name: 'Интересы' })).toHaveText('Технологии')
  })

  await test.step('6. Гороскоп, карта и кубик выбранного дня', async () => {
    await today.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(region('Установка и гороскоп').getByText('Лев')).toBeVisible()
    await page.getByRole('button', { name: 'Вытянуть карту' }).click()
    await page.getByRole('button', { name: 'Готово' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    const name = await card.innerText()
    await page.getByRole('button', { name: 'Бросить кубик' }).click()
    await page.getByRole('button', { name: 'Готово' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(region('Кубик').getByRole('img')).toBeVisible()
    await page.reload()
    await expect(page.getByRole('button', { name: 'Вытянуть карту' })).toBeVisible()
    await today.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(card).toHaveText(name)
  })

  await test.step('7. Без новостей остальное работает', async () => {
    await page.route('**/api/news', (route) =>
      route.fulfill({
        status: 502,
        json: { error: { code: 'unavailable', message: 'Ни один источник не отвечает' } },
      }),
    )
    await page.reload()
    await expect(news.getByRole('alert')).toContainText('Ни один источник не отвечает')
    await expect(habit).toBeChecked()
  })
})
