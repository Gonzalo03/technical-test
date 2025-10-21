import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Login from '../../pages/Login';
import { AuthProvider } from '../../context/AuthContext';
import api from '../../services/api';

// Mock de API
vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

// Mock de useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderLogin = () => {
  return render(
    <BrowserRouter>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('Login Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    mockNavigate.mockClear();
  });

  it('should render login form', () => {
    renderLogin();

    expect(screen.getByText('📊 Sistema de Gestión')).toBeDefined();
    expect(screen.getByText('Inicia sesión para continuar')).toBeDefined();
    expect(screen.getByText('Usuario')).toBeDefined();
    expect(screen.getByText('Contraseña')).toBeDefined();
    expect(screen.getByRole('button', { name: /Iniciar Sesión/i })).toBeDefined();
  });

  it('should update input values on change', () => {
    const { container } = renderLogin();

    const inputs = screen.getAllByRole('textbox');
    const usernameInput = inputs[0];
    const allInputs = container.querySelectorAll('input');
    const passwordInput = allInputs[1]; // El segundo input es el de contraseña

    fireEvent.change(usernameInput, { target: { value: 'testuser' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });

    expect(usernameInput.value).toBe('testuser');
    expect(passwordInput.value).toBe('password123');
  });

  it('should login successfully and navigate to dashboard', async () => {
    const mockResponse = {
      data: {
        data: {
          token: 'test-token',
          user: { id: 1, username: 'testuser', role: 'user' },
        },
      },
    };

    api.post.mockResolvedValueOnce(mockResponse);

    const { container } = renderLogin();

    const inputs = screen.getAllByRole('textbox');
    const usernameInput = inputs[0];
    const allInputs = container.querySelectorAll('input');
    const passwordInput = allInputs[1];
    const submitButton = screen.getByRole('button', { name: /Iniciar Sesión/i });

    fireEvent.change(usernameInput, { target: { value: 'testuser' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/auth/login', {
        username: 'testuser',
        password: 'password123',
      });
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('should display error message on login failure', async () => {
    api.post.mockRejectedValueOnce({
      response: {
        data: {
          error: 'Credenciales inválidas',
        },
      },
    });

    const { container } = renderLogin();

    const inputs = screen.getAllByRole('textbox');
    const usernameInput = inputs[0];
    const allInputs = container.querySelectorAll('input');
    const passwordInput = allInputs[1];
    const submitButton = screen.getByRole('button', { name: /Iniciar Sesión/i });

    fireEvent.change(usernameInput, { target: { value: 'wronguser' } });
    fireEvent.change(passwordInput, { target: { value: 'wrongpass' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Credenciales inválidas')).toBeDefined();
    });

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('should show loading state during login', async () => {
    api.post.mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 100))
    );

    const { container } = renderLogin();

    const inputs = screen.getAllByRole('textbox');
    const usernameInput = inputs[0];
    const allInputs = container.querySelectorAll('input');
    const passwordInput = allInputs[1];
    const submitButton = screen.getByRole('button', { name: /Iniciar Sesión/i });

    fireEvent.change(usernameInput, { target: { value: 'testuser' } });
    fireEvent.change(passwordInput, { target: { value: 'password123' } });
    fireEvent.click(submitButton);

    // Verificar estado de carga
    expect(screen.getByText('Iniciando sesión...')).toBeDefined();
    expect(submitButton.disabled).toBe(true);
  });

  it('should display demo credentials', () => {
    renderLogin();

    expect(screen.getByText(/Demo:/)).toBeDefined();
    expect(screen.getByText(/admin\/admin123 o user\/user123/)).toBeDefined();
  });

  it('should have link to register page', () => {
    renderLogin();

    const registerLink = screen.getByText('Regístrate aquí');
    expect(registerLink).toBeDefined();
    expect(registerLink.closest('a')).toHaveProperty('href');
  });
});
