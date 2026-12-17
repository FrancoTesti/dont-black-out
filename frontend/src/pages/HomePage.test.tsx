import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '@/context/LanguageContext';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders in Spanish by default and switches to English', async () => {
    render(
      <LanguageProvider>
        <HomePage />
      </LanguageProvider>,
    );

    expect(screen.getByText('Sobreviví la noche. No pierdas el control.')).toBeInTheDocument();
    expect(await screen.findByText(/Conectado/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));

    expect(screen.getByText('Survive the night. Keep your cool.')).toBeInTheDocument();
    expect(screen.getByText(/Online/)).toBeInTheDocument();
  });
});
