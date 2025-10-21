const CreateRequestUseCase = require('../../../src/modules/requests/application/usecases/CreateRequestUseCase');
const GetRequestByIdUseCase = require('../../../src/modules/requests/application/usecases/GetRequestByIdUseCase');
const DeleteRequestUseCase = require('../../../src/modules/requests/application/usecases/DeleteRequestUseCase');
const Request = require('../../../src/modules/requests/domain/request');

describe('Request Use Cases', () => {
  let mockRequestRepository;
  let mockEmployeeRepository;
  let mockLog;

  beforeEach(() => {
    mockRequestRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
      delete: jest.fn(),
    };

    mockEmployeeRepository = {
      findById: jest.fn(),
    };

    mockLog = {
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
    };
  });

  describe('CreateRequestUseCase', () => {
    it('should create a request successfully', async () => {
      const createRequestUseCase = new CreateRequestUseCase({ 
        requestRepository: mockRequestRepository,
        employeeRepository: mockEmployeeRepository,
        log: mockLog
      });
      
      const requestData = {
        codigo: 'REQ-001',
        descripcion: 'Nueva solicitud de vacaciones',
        resumen: 'Vacaciones de verano',
        id_empleado: 1
      };

      const mockRequest = new Request(
        1,
        requestData.codigo,
        requestData.descripcion,
        requestData.resumen,
        requestData.id_empleado
      );

      mockEmployeeRepository.findById.mockResolvedValue({ id: 1, nombre: 'Juan' });
      mockRequestRepository.create.mockResolvedValue(mockRequest);

      const result = await createRequestUseCase.execute(requestData);

      expect(mockRequestRepository.create).toHaveBeenCalledWith(
        expect.any(Request)
      );
      expect(result).toEqual(mockRequest);
      expect(mockLog.info).toHaveBeenCalled();
    });

    it('should throw error when missing required fields', async () => {
      const createRequestUseCase = new CreateRequestUseCase({ 
        requestRepository: mockRequestRepository,
        employeeRepository: mockEmployeeRepository,
        log: mockLog
      });
      
      const invalidData = {
        codigo: 'REQ-001',
      };

      await expect(createRequestUseCase.execute(invalidData))
        .rejects
        .toThrow();
    });
  });

  describe('GetRequestByIdUseCase', () => {
    it('should get request by id successfully', async () => {
      const getRequestByIdUseCase = new GetRequestByIdUseCase({ 
        requestRepository: mockRequestRepository,
        log: mockLog
      });
      
      const mockRequest = new Request(
        1,
        'REQ-001',
        'Nueva solicitud',
        'Resumen',
        1
      );

      mockRequestRepository.findById.mockResolvedValue(mockRequest);

      const result = await getRequestByIdUseCase.execute(1);

      expect(mockRequestRepository.findById).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockRequest);
      expect(mockLog.info).toHaveBeenCalled();
    });

    it('should throw error when request not found', async () => {
      const getRequestByIdUseCase = new GetRequestByIdUseCase({ 
        requestRepository: mockRequestRepository,
        log: mockLog
      });
      
      mockRequestRepository.findById.mockResolvedValue(null);

      await expect(getRequestByIdUseCase.execute(999))
        .rejects
        .toThrow('Request with id 999 not found');
    });
  });

  describe('DeleteRequestUseCase', () => {
    it('should delete request successfully', async () => {
      const deleteRequestUseCase = new DeleteRequestUseCase({ 
        requestRepository: mockRequestRepository,
        log: mockLog
      });
      
      const mockRequest = new Request(
        1,
        'REQ-001',
        'Nueva solicitud',
        'Resumen',
        1
      );

      mockRequestRepository.findById.mockResolvedValue(mockRequest);
      mockRequestRepository.delete.mockResolvedValue(mockRequest);

      const result = await deleteRequestUseCase.execute(1);

      expect(mockRequestRepository.findById).toHaveBeenCalledWith(1);
      expect(mockRequestRepository.delete).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockRequest);
    });

    it('should throw error when deleting non-existent request', async () => {
      const deleteRequestUseCase = new DeleteRequestUseCase({ 
        requestRepository: mockRequestRepository,
        log: mockLog
      });
      
      mockRequestRepository.findById.mockResolvedValue(null);

      await expect(deleteRequestUseCase.execute(999))
        .rejects
        .toThrow('Request with id 999 not found');
    });
  });
});
