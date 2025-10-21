const RegisterUseCase = require('../../../src/modules/auth/application/usecases/RegisterUseCase');
const LoginUseCase = require('../../../src/modules/auth/application/usecases/LoginUseCase');
const LogoutUseCase = require('../../../src/modules/auth/application/usecases/LogoutUseCase');
const User = require('../../../src/modules/auth/domain/user');

describe('Auth Use Cases', () => {
  let mockUserRepository;
  let mockSessionRepository;
  let mockJwtService;
  let mockLog;

  beforeEach(() => {
    mockUserRepository = {
      create: jest.fn(),
      findByUsername: jest.fn(),
      findByEmail: jest.fn(),
      existsByUsername: jest.fn(),
      existsByEmail: jest.fn(),
    };

    mockSessionRepository = {
      create: jest.fn(),
      findByToken: jest.fn(),
      deleteByToken: jest.fn(),
      invalidate: jest.fn(),
    };

    mockJwtService = {
      generateToken: jest.fn(),
      generateAccessToken: jest.fn(),
      generateRefreshToken: jest.fn(),
      getTokenExpiration: jest.fn(),
      verifyToken: jest.fn(),
    };

    mockLog = {
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
    };
  });

  describe('RegisterUseCase', () => {
    it('should register a new user successfully', async () => {
      const registerUseCase = new RegisterUseCase({ 
        userRepository: mockUserRepository,
        log: mockLog
      });
      
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        role: 'user'
      };

      const mockUser = new User({
        id: 1,
        username: userData.username,
        email: userData.email,
        password: 'hashedPassword',
        role: userData.role,
        is_active: true
      });

      mockUserRepository.findByUsername.mockResolvedValue(null);
      mockUserRepository.findByEmail.mockResolvedValue(null);
      mockUserRepository.existsByUsername.mockResolvedValue(false);
      mockUserRepository.existsByEmail.mockResolvedValue(false);
      mockUserRepository.create.mockResolvedValue(mockUser);

      const result = await registerUseCase.execute(userData);

      expect(mockUserRepository.existsByUsername).toHaveBeenCalledWith('testuser');
      expect(mockUserRepository.existsByEmail).toHaveBeenCalledWith('test@example.com');
      expect(mockUserRepository.create).toHaveBeenCalled();
      expect(result).toBeDefined();
      expect(mockLog.info).toHaveBeenCalled();
    });

    it('should throw error if username already exists', async () => {
      const registerUseCase = new RegisterUseCase({ 
        userRepository: mockUserRepository,
        log: mockLog
      });
      
      const userData = {
        username: 'existinguser',
        email: 'test@example.com',
        password: 'password123',
        role: 'user'
      };

      const existingUser = new User({id: 1, username: 'existinguser', email: 'existing@example.com', password: 'hash', role: 'user', is_active: true});
      mockUserRepository.existsByUsername.mockResolvedValue(true);

      await expect(registerUseCase.execute(userData))
        .rejects
        .toThrow('Username already exists');
    });

    it('should throw error if email already exists', async () => {
      const registerUseCase = new RegisterUseCase({ 
        userRepository: mockUserRepository,
        log: mockLog
      });
      
      const userData = {
        username: 'newuser',
        email: 'existing@example.com',
        password: 'password123',
        role: 'user'
      };

      mockUserRepository.findByUsername.mockResolvedValue(null);
      mockUserRepository.existsByUsername.mockResolvedValue(false);
      mockUserRepository.existsByEmail.mockResolvedValue(true);

      await expect(registerUseCase.execute(userData))
        .rejects
        .toThrow('Email already exists');
    });
  });

  describe('LoginUseCase', () => {
    it('should login user successfully', async () => {
      const loginUseCase = new LoginUseCase({ 
        userRepository: mockUserRepository,
        sessionRepository: mockSessionRepository,
        jwtService: mockJwtService,
        log: mockLog
      });
      
      const credentials = {
        username: 'testuser',
        password: 'password123'
      };

      const mockUser = new User({
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        password: '$2b$10$ryJhGRlQxo1rXWVJooJ1CO.sTuFR.nEnZQUUDkNBM7OBCUagM0eP2',
        role: 'user',
        is_active: true
      });
      
      mockUser.comparePassword = jest.fn().mockResolvedValue(true);

      const mockTokens = {
        accessToken: 'access.token.here',
        refreshToken: 'refresh.token.here'
      };

      mockUserRepository.findByUsername.mockResolvedValue(mockUser);
      mockJwtService.generateToken.mockReturnValue(mockTokens.accessToken);
      mockJwtService.generateRefreshToken.mockReturnValue(mockTokens.refreshToken);
      mockJwtService.getTokenExpiration.mockReturnValue(Date.now() + 3600000);
      mockSessionRepository.create.mockResolvedValue({});

      const result = await loginUseCase.execute(credentials);

      expect(mockUserRepository.findByUsername).toHaveBeenCalledWith('testuser');
      expect(result.token).toBe(mockTokens.accessToken);
      expect(result.refreshToken).toBe(mockTokens.refreshToken);
      expect(mockJwtService.generateToken).toHaveBeenCalled();
      expect(mockSessionRepository.create).toHaveBeenCalled();
    });

    it('should throw error for invalid credentials', async () => {
      const loginUseCase = new LoginUseCase({ 
        userRepository: mockUserRepository,
        sessionRepository: mockSessionRepository,
        jwtService: mockJwtService,
        log: mockLog
      });
      
      mockUserRepository.findByUsername.mockResolvedValue(null);

      await expect(loginUseCase.execute({ username: 'invalid', password: 'wrong' }))
        .rejects
        .toThrow('Invalid credentials');
    });

    it('should throw error for inactive user', async () => {
      const loginUseCase = new LoginUseCase({ 
        userRepository: mockUserRepository,
        sessionRepository: mockSessionRepository,
        jwtService: mockJwtService,
        log: mockLog
      });
      
      const inactiveUser = new User({
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        password: '$2b$10$hashedPassword',
        role: 'user',
        is_active: false
      });

      mockUserRepository.findByUsername.mockResolvedValue(inactiveUser);

      await expect(loginUseCase.execute({ username: 'testuser', password: 'password123' }))
        .rejects
        .toThrow('User account is inactive');
    });
  });

  describe('LogoutUseCase', () => {
    it('should logout user successfully', async () => {
      const logoutUseCase = new LogoutUseCase({ 
        sessionRepository: mockSessionRepository,
        log: mockLog
      });
      
      const token = 'valid.token.here';

      mockSessionRepository.invalidate.mockResolvedValue(true);

      await logoutUseCase.execute(token);

      expect(mockSessionRepository.invalidate).toHaveBeenCalledWith(token);
    });
  });
});
