import { createMemoryHistory } from '@tanstack/react-router';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { App } from '@/app/app';
import { createQueryClient } from '@/app/composition/dependencies';
import type { AppDependencies } from '@/app/composition/dependencies';
import { APP_NAME } from '@/shared/config';
import { createNoopLogger } from '@/shared/lib/logger';
import type { Logger } from '@/shared/lib/logger';
import { createTestQueryClient } from '@tests/support';
import { createFakeNoteRepository } from '@tests/support/note';

function renderApp(path: string, overrides: Partial<AppDependencies> = {}): AppDependencies {
  const dependencies: AppDependencies = {
    logger: createNoopLogger(),
    queryClient: createTestQueryClient(),
    noteRepository: createFakeNoteRepository([{ id: '1', content: 'Buy milk' }]),
    ...overrides,
  };
  render(
    <App dependencies={dependencies} history={createMemoryHistory({ initialEntries: [path] })} />,
  );
  return dependencies;
}

describe('App', () => {
  it('renders the home page and navigates to notes', async () => {
    renderApp('/');

    expect(await screen.findByRole('heading', { name: APP_NAME })).toBeVisible();
    expect(document.title).toBe(APP_NAME);
    await userEvent.click(screen.getByRole('link', { name: 'Open notes' }));

    expect(await screen.findByRole('heading', { name: 'Notes' })).toBeVisible();
    expect(await screen.findByRole('article', { name: 'Buy milk' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Notes' })).toHaveAttribute('data-status', 'active');
    await waitFor(() => {
      expect(document.title).toBe(`Notes · ${APP_NAME}`);
    });
  });

  it('creates a note on the notes page', async () => {
    renderApp('/notes');

    await userEvent.type(await screen.findByRole('textbox', { name: 'New note' }), 'Call mom');
    await userEvent.click(screen.getByRole('button', { name: 'Add note' }));

    expect(await screen.findByRole('article', { name: 'Call mom' })).toBeVisible();
  });

  it('prefetches notes in the route loader without a second request', async () => {
    const repository = createFakeNoteRepository([{ id: '1', content: 'Buy milk' }]);
    const list = vi.spyOn(repository, 'list');
    // The production client: the prefetched data stays fresh when the widget mounts.
    renderApp('/notes', {
      noteRepository: repository,
      queryClient: createQueryClient(createNoopLogger()),
    });

    expect(await screen.findByRole('article', { name: 'Buy milk' })).toBeVisible();
    expect(list).toHaveBeenCalledOnce();
  });

  it('leaves failed prefetches to the notes list', async () => {
    const repository = createFakeNoteRepository();
    vi.spyOn(repository, 'list').mockRejectedValue(new Error('offline'));
    renderApp('/notes', { noteRepository: repository });

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load notes');
    expect(screen.getByRole('heading', { name: 'Notes' })).toBeVisible();
  });

  it('renders the not-found page for unknown URLs', async () => {
    renderApp('/missing');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeVisible();
    await waitFor(() => {
      expect(document.title).toBe(`Page not found · ${APP_NAME}`);
    });
  });

  it('logs route errors and offers a retry', async () => {
    const logger: Logger = { ...createNoopLogger(), error: vi.fn() };
    const repository = createFakeNoteRepository();
    // A repository that breaks its contract makes the notes list throw during render.
    const list = vi.spyOn(repository, 'list').mockResolvedValue({} as never);
    // React reports the render error to the console before the error component takes over.
    vi.mocked(console.error).mockImplementation(() => undefined);
    vi.mocked(console.warn).mockImplementation(() => undefined);
    renderApp('/notes', { logger, noteRepository: repository });

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    expect(logger.error).toHaveBeenCalledWith(
      'Route failed',
      expect.objectContaining({ error: expect.any(TypeError) }),
    );
    const callsBeforeRetry = list.mock.calls.length;
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    // The retry reloads the route; the broken repository fails again.
    await waitFor(() => {
      expect(list.mock.calls.length).toBeGreaterThan(callsBeforeRetry);
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
  });
});
