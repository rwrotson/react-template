import { expect, test } from './fixtures';

test('creates and deletes a note', async ({ page }) => {
  await page.goto('/notes');
  const notes = page.getByRole('list', { name: 'Notes' });
  await expect(notes.getByRole('article')).toHaveCount(2);

  await page.getByRole('textbox', { name: 'New note' }).fill('Water the plants');
  await page.getByRole('button', { name: 'Add note' }).click();

  const note = notes.getByRole('article', { name: 'Water the plants' });
  await expect(note).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'New note' })).toHaveValue('');

  await expect(note.getByRole('button', { name: 'Delete note' })).toHaveAccessibleDescription(
    'Water the plants',
  );
  await note.getByRole('button', { name: 'Delete note' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete' }).click();

  await expect(note).toBeHidden();
  await expect(notes.getByRole('article')).toHaveCount(2);
});

test('validates an empty note', async ({ page }) => {
  await page.goto('/notes');

  await page.getByRole('button', { name: 'Add note' }).click();

  await expect(page.getByText('Write something first')).toBeVisible();
});
