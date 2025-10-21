import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../context/AuthContext';
import api from '../../services/api';

// Mock de API
vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

// Componente de prueba para acceder al contexto
const TestComponent = () => {
  const { user, token, loading, isAdmin } = useAuth();
  return (
    <div>
      <div data-testid="loading">{loading ? 'loading' : 'loaded'}</div>
      <div data-testid="user">{user ? JSON.stringify(user) : 'no user'}</div>
      <div data-testid="token">{token || 'no token'}</div>
      <div data-testid="isAdmin">{isAdmin() ? 'admin' : 'not admin'}</div>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('should throw error when useAuth is used outside AuthProvider', () => {
    // Suprimir error de console en el test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    expect(() => {
      render(<TestComponent />);
    }).toThrow('useAuth must be used within an AuthProvider');
    
    consoleSpy.mockRestore();
  });

  it('should initialize with no user when no token in localStorage', async () => {
    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading').textContent).toBe('loaded');
    });

    expect(screen.getByTestId('user').textContent).toBe('no user');
    expect(screen.getByTestId('token').textContent).toBe('no token');
    expect(screen.getByTestId('isAdmin').textContent).toBe('not admin');
  });

  it('should fetch user when token exists in localStorage', async () => {
    const mockUser = { id: 1, username: 'testuser', role: 'user' };
    localStorage.setItem('token', 'test-token');
    
    api.get.mockResolvedValueOnce({
      data: { data: mockUser },
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading').textContent).toBe('loaded');
    });

    expect(screen.getByTestId('user').textContent).toContain('testuser');
    expect(screen.getByTestId('token').textContent).toBe('test-token');
    expect(api.get).toHaveBeenCalledWith('/auth/me');
  });

  it('should identify admin users correctly', async () => {
    const mockAdmin = { id: 1, username: 'admin', role: 'admin' };
    localStorage.setItem('token', 'admin-token');
    
    api.get.mockResolvedValueOnce({
      data: { data: mockAdmin },
    });

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('isAdmin').textContent).toBe('admin');
    });
  });

  it('should logout and clear token when fetch user fails', async () => {
    localStorage.setItem('token', 'invalid-token');
    
    api.get.mockRejectedValueOnce(new Error('Unauthorized'));

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading').textContent).toBe('loaded');
    });

    expect(screen.getByTestId('user').textContent).toBe('no user');
    expect(screen.getByTestId('token').textContent).toBe('no token');
    expect(localStorage.getItem('token')).toBeNull();
  });
});
