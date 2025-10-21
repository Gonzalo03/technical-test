import { describe, it, expect, vi, beforeEach } from 'vitest';
import { employeeService, requestService, authService } from '../../services/index';
import api from '../../services/api';

// Mock de API
vi.mock('../../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('employeeService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should get employee by id', async () => {
    const mockEmployee = {
      data: {
        id: 1,
        nombre: 'Juan Pérez',
        fecha_ingreso: '2024-01-15',
        salario: 50000,
      },
    };

    api.get.mockResolvedValueOnce({ data: mockEmployee });

    const result = await employeeService.getById(1);

    expect(api.get).toHaveBeenCalledWith('/employees/1');
    expect(result).toEqual(mockEmployee);
  });

  it('should create employee', async () => {
    const newEmployee = {
      nombre: 'María García',
      fecha_ingreso: '2024-02-20',
      salario: 55000,
    };

    const mockResponse = {
      data: {
        id: 2,
        ...newEmployee,
      },
    };

    api.post.mockResolvedValueOnce({ data: mockResponse });

    const result = await employeeService.create(newEmployee);

    expect(api.post).toHaveBeenCalledWith('/employees', newEmployee);
    expect(result).toEqual(mockResponse);
  });
});

describe('requestService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should get request by id', async () => {
    const mockRequest = {
      data: {
        id: 1,
        codigo: 'REQ-001',
        descripcion: 'Nueva solicitud',
        resumen: 'Resumen de solicitud',
        id_empleado: 1,
      },
    };

    api.get.mockResolvedValueOnce({ data: mockRequest });

    const result = await requestService.getById(1);

    expect(api.get).toHaveBeenCalledWith('/requests/1');
    expect(result).toEqual(mockRequest);
  });

  it('should create request', async () => {
    const newRequest = {
      codigo: 'REQ-002',
      descripcion: 'Nueva solicitud de prueba',
      resumen: 'Resumen de prueba',
      id_empleado: 1,
    };

    const mockResponse = {
      data: {
        id: 2,
        ...newRequest,
      },
    };

    api.post.mockResolvedValueOnce({ data: mockResponse });

    const result = await requestService.create(newRequest);

    expect(api.post).toHaveBeenCalledWith('/requests', newRequest);
    expect(result).toEqual(mockResponse);
  });

  it('should delete request', async () => {
    const mockResponse = {
      data: {
        message: 'Solicitud eliminada correctamente',
      },
    };

    api.delete.mockResolvedValueOnce({ data: mockResponse });

    const result = await requestService.delete(1);

    expect(api.delete).toHaveBeenCalledWith('/requests/1');
    expect(result).toEqual(mockResponse);
  });
});

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should login user', async () => {
    const credentials = { username: 'testuser', password: 'password123' };
    const mockResponse = {
      data: {
        token: 'test-token-123',
        user: { id: 1, username: 'testuser', role: 'user' },
      },
    };

    api.post.mockResolvedValueOnce({ data: mockResponse });

    const result = await authService.login(credentials);

    expect(api.post).toHaveBeenCalledWith('/auth/login', credentials);
    expect(result).toEqual(mockResponse);
  });

  it('should register user', async () => {
    const userData = {
      username: 'newuser',
      email: 'newuser@test.com',
      password: 'password123',
    };

    const mockResponse = {
      data: {
        message: 'Usuario registrado correctamente',
      },
    };

    api.post.mockResolvedValueOnce({ data: mockResponse });

    const result = await authService.register(userData);

    expect(api.post).toHaveBeenCalledWith('/auth/register', userData);
    expect(result).toEqual(mockResponse);
  });

  it('should logout user', async () => {
    const mockResponse = {
      data: {
        message: 'Sesión cerrada correctamente',
      },
    };

    api.post.mockResolvedValueOnce({ data: mockResponse });

    const result = await authService.logout();

    expect(api.post).toHaveBeenCalledWith('/auth/logout');
    expect(result).toEqual(mockResponse);
  });

  it('should get user profile', async () => {
    const mockUser = {
      data: {
        id: 1,
        username: 'testuser',
        email: 'test@test.com',
        role: 'user',
      },
    };

    api.get.mockResolvedValueOnce({ data: mockUser });

    const result = await authService.getProfile();

    expect(api.get).toHaveBeenCalledWith('/auth/me');
    expect(result).toEqual(mockUser);
  });
});
