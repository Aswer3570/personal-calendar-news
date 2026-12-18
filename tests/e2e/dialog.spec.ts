import { expect, test, type Page } from '@playwright/test'

const profile = (page: Page) => page.getByRole('dialog', { name: 'Профиль' })
const question = (page: Page) => page.getByRole('dialog', { name: 'Закрыть без сохранения?' })
const opener = (page: Page) => page.getByRole('button', { name: 'Изменить профиль' })
const clickOutside = (page: Page) => page.mouse.click(5, 5)

test.beforeEach(async ({ page }) => {
  await page.route('https://example.com/**', (route) => route.abort())
  await page.goto('/login')
  await page.getByRole('button', { name: 'Войти' }).click()
  await expect(page.getByRole('region', { name: 'Кубик' })).toBeVisible()
  await page.request.put('/api/profile', {
    data: { name: 'Женя', birthDate: '1994-03-14', interests: ['tech'], useAge: true },
  })
  await page.reload()
  await opener(page).click()
  await expect(profile(page)).toBeVisible()
})

test('без изменений окно закрывается нажатием на фон', async ({ page }) => {
  await profile(page).getByRole('heading').click()
  await expect(profile(page)).toBeVisible()
  await clickOutside(page)
  await expect(profile(page)).toBeHidden()
  await expect(opener(page)).toBeFocused()
})

test('выделение текста, отпущенное на фоне, окно не закрывает', async ({ page }) => {
  await profile(page).getByRole('heading').hover()
  await page.mouse.down()
  await page.mouse.move(5, 5)
  await page.mouse.up()
  await expect(profile(page)).toBeVisible()
  await expect(question(page)).toBeHidden()
})

test('несохранённые изменения не теряются без вопроса', async ({ page }) => {
  const name = page.getByLabel('Имя, если хотите')
  const ways = [
    () => clickOutside(page),
    () => page.keyboard.press('Escape'),
    () => profile(page).getByRole('button', { name: 'Отмена' }).click(),
  ]
  await name.fill('Саша')
  for (const close of ways) {
    await close()
    await expect(question(page)).toBeVisible()
    await question(page).getByRole('button', { name: 'Продолжить' }).click()
    await expect(question(page)).toBeHidden()
    await expect(name).toHaveValue('Саша')
  }

  await name.focus()
  for (let press = 0; press < 4; press += 1) await page.keyboard.press('Escape')
  await expect(profile(page)).toBeVisible()
  await expect(name).toHaveValue('Саша')

  await clickOutside(page)
  await question(page).getByRole('button', { name: 'Закрыть без сохранения' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(opener(page)).toBeFocused()
  await expect(page.getByRole('heading', { name: 'Женя' })).toBeVisible()
})

test('возврат к исходным данным и сохранение вопроса не вызывают', async ({ page }) => {
  const topics = profile(page).getByRole('group')
  await topics.getByText('Кино', { exact: true }).click()
  await topics.getByText('Кино', { exact: true }).click()
  await clickOutside(page)
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await opener(page).click()
  await topics.getByText('Кино', { exact: true }).click()
  await page.getByRole('button', { name: 'Сохранить профиль' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('list', { name: 'Интересы' })).toContainText('Кино')
})

test('новая привычка тоже спрашивает перед закрытием', async ({ page }) => {
  await clickOutside(page)
  await page.getByRole('button', { name: 'Добавить привычку' }).click()
  await page.getByLabel('Название').fill('Бег')
  await clickOutside(page)
  await expect(question(page)).toBeVisible()
})
