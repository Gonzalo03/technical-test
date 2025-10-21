const CreateEmployeeUseCase = require('../../../src/modules/employees/application/usecases/CreateEmployeeUseCase');
const GetEmployeeByIdUseCase = require('../../../src/modules/employees/application/usecases/GetEmployeeByIdUseCase');
const Employee = require('../../../src/modules/employees/domain/employee');

describe('Employee Use Cases', () => {
  let mockEmployeeRepository;
  let mockLog;

  beforeEach(() => {
    mockEmployeeRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
    };

    mockLog = {
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
    };
  });

  describe('CreateEmployeeUseCase', () => {
    it('should create an employee successfully', async () => {
      const createEmployeeUseCase = new CreateEmployeeUseCase({ 
        employeeRepository: mockEmployeeRepository,
        log: mockLog
      });
      
      const employeeData = {
        nombre: 'Juan Pérez',
        fechaIngreso: '2024-01-15',
        salario: 50000
      };

      const mockEmployee = new Employee(
        1,
        employeeData.nombre,
        new Date(employeeData.fechaIngreso),
        employeeData.salario
      );

      mockEmployeeRepository.create.mockResolvedValue(mockEmployee);

      const result = await createEmployeeUseCase.execute(employeeData);

      expect(mockEmployeeRepository.create).toHaveBeenCalledWith(
        expect.any(Employee)
      );
      expect(result).toEqual(mockEmployee);
      expect(mockLog.info).toHaveBeenCalled();
    });

    it('should throw error when missing required fields', async () => {
      const createEmployeeUseCase = new CreateEmployeeUseCase({ 
        employeeRepository: mockEmployeeRepository,
        log: mockLog
      });
      
      const invalidData = {
        nombre: 'Juan Pérez',
      };

      await expect(createEmployeeUseCase.execute(invalidData))
        .rejects
        .toThrow();
    });

    it('should throw error when salary is negative', async () => {
      const createEmployeeUseCase = new CreateEmployeeUseCase({ 
        employeeRepository: mockEmployeeRepository,
        log: mockLog
      });
      
      const invalidData = {
        nombre: 'Juan Pérez',
        fechaIngreso: '2024-01-15',
        salario: -1000
      };

      await expect(createEmployeeUseCase.execute(invalidData))
        .rejects
        .toThrow();
    });
  });

  describe('GetEmployeeByIdUseCase', () => {
    it('should get employee by id successfully', async () => {
      const getEmployeeByIdUseCase = new GetEmployeeByIdUseCase({ 
        employeeRepository: mockEmployeeRepository,
        log: mockLog
      });
      
      const mockEmployee = new Employee(
        1,
        'Juan Pérez',
        new Date('2024-01-15'),
        50000
      );

      mockEmployeeRepository.findById.mockResolvedValue(mockEmployee);

      const result = await getEmployeeByIdUseCase.execute(1);

      expect(mockEmployeeRepository.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockEmployee);
      expect(mockLog.info).toHaveBeenCalled();
    });

    it('should throw error when employee not found', async () => {
      const getEmployeeByIdUseCase = new GetEmployeeByIdUseCase({ 
        employeeRepository: mockEmployeeRepository,
        log: mockLog
      });
      
      mockEmployeeRepository.findById.mockResolvedValue(null);

      await expect(getEmployeeByIdUseCase.execute(999))
        .rejects
        .toThrow('Employee with id 999 not found');
    });
  });
});
