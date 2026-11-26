import { describe, expect, it } from 'vitest';

import { appConfigSchema } from '@/shared/config/schema';

import { renderConfigPage } from '../../scripts/config-page';

describe('renderConfigPage', () => {
  it('documents every setting with its values and default', () => {
    const page = renderConfigPage();

    for (const key of Object.keys(appConfigSchema.shape)) {
      expect(page).toContain(`| \`APP_${key}\` |`);
    }
    expect(page).toContain('| `APP_ENABLE_MOCKS` | `true`, `false` | `false` |');
    expect(page).toContain('| `APP_API_BASE_URL` | string | _empty_ |');
  });
});
