import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '@/context/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import * as authHandler from '@/handlers/auth.handler';
import * as homeHandler from '@/handlers/home.handler';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(homeHandler, 'handleCheckHealth').mockResolvedValue('online');
    vi.spyOn(authHandler, 'handleLoadSession').mockResolvedValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders in Spanish by default and switches to English', async () => {
    render(
      <LanguageProvider>
        <AuthProvider>
          <MemoryRouter>
            <HomePage />
          </MemoryRouter>
        </AuthProvider>
      </LanguageProvider>,
    );

    expect(screen.getByText('Sobreviví la noche. No pierdas el control.')).toBeInTheDocument();
    expect(await screen.findByText(/Online/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));

    expect(screen.getByText('Survive the night. Keep your cool.')).toBeInTheDocument();
  });
});
