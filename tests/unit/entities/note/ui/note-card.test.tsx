import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { NoteCard } from '@/entities/note/ui/note-card';

const note = { id: '1', content: 'Buy milk' };

describe('NoteCard', () => {
  it('renders the note content as a labelled article', () => {
    render(<NoteCard note={note} />);

    expect(screen.getByRole('article', { name: 'Buy milk' })).toHaveTextContent('Buy milk');
  });

  it('renders actions', () => {
    render(<NoteCard note={note} actions={<button type="button">Remove</button>} />);

    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument();
  });
});
