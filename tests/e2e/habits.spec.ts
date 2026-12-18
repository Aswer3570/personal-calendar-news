import { expect, test, type Page } from '@playwright/test'

const habits = (page: Page) => page.getByRole('region', { name: 'Привычки' })
const mark = (page: Page) => habits(page).getByRole('checkbox', { name: 'Вода утром' })

async function toggleAndWait(page: Page) {
  const saved = page.waitForResponse((response) => response.url().includes('/marks/'))
  await mark(page).click()
  expect((await saved).status()).toBe(204)
}

test('привычка и отметки дня сохраняются, у каждого дня они свои', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Войти' }).click()

  await page.getByRole('button', { name: 'Добавить привычку' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Добавить' }).click()
  await expect(dialog.getByText('Введите название привычки')).toBeVisible()
  await dialog.getByLabel('Название').fill('Вода утром')
  await dialog.getByRole('button', { name: 'Добавить' }).click()
  await expect(dialog).toBeHidden()
  await toggleAndWait(page)

  await page.reload()
  await expect(mark(page)).toBeChecked()

  const calendar = page.getByRole('region', { name: 'Календарь' })
  await calendar.locator('[aria-current="date"]').focus()
  await page.keyboard.press('ArrowLeft')
  await expect(mark(page)).not.toBeChecked()
  await calendar.getByRole('button', { name: 'Сегодня' }).click()
  await expect(mark(page)).toBeChecked()

  await calendar.locator('[aria-current="date"]').focus()
  await page.keyboard.press('ArrowRight')
  await expect(mark(page)).toBeDisabled()
  await calendar.getByRole('button', { name: 'Сегодня' }).click()

  await page.getByRole('button', { name: 'Изменить привычку «Вода утром»' }).click()
  await dialog.getByRole('button', { name: 'Убрать в архив' }).click()
  await expect(mark(page)).toBeHidden()
  await page.getByRole('button', { name: /Архив/ }).click()
  const archived = dialog.getByRole('listitem').filter({ hasText: 'Вода утром' })
  await archived.getByRole('button', { name: 'Удалить навсегда' }).click()
  await archived.getByRole('button', { name: 'Удалить с историей' }).click()
  await expect(dialog.getByText('В архиве пусто.')).toBeVisible()
})
