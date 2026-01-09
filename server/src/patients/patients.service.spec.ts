import { Test, TestingModule } from '@nestjs/testing';
import { PatientsService } from './patients.service';
import { getModelToken } from '@nestjs/mongoose';
import { Patient } from './schemas/patient.schema';

describe('PatientsService', () => {
  let service: PatientsService;

  const mockPatient = {
    _id: 'patient-id-123',
    firstName: 'John',
    lastName: 'Doe',
    identityNumber: '12345678901',
    phone: '05551234567',
    email: 'john@test.com',
    gender: 'male',
    dateOfBirth: new Date('1990-01-01'),
    isActive: true,
  };

  const mockPatientModel = {
    find: jest.fn(),
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    create: jest.fn(),
    countDocuments: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientsService,
        {
          provide: getModelToken(Patient.name),
          useValue: mockPatientModel,
        },
      ],
    }).compile();

    service = module.get<PatientsService>(PatientsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findById', () => {
    it('should find patient by id', async () => {
      mockPatientModel.findById.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockPatient),
      });

      const result = await service.findById('patient-id-123');

      expect(mockPatientModel.findById).toHaveBeenCalledWith('patient-id-123');
      expect(result).toEqual(mockPatient);
    });
  });

  describe('findByIdentityNumber', () => {
    it('should find patient by identity number', async () => {
      mockPatientModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(mockPatient),
      });

      const result = await service.findByIdentityNumber('12345678901');

      expect(mockPatientModel.findOne).toHaveBeenCalledWith({ identityNumber: '12345678901' });
      expect(result).toEqual(mockPatient);
    });

    it('should return null if patient not found', async () => {
      mockPatientModel.findOne.mockReturnValue({
        exec: jest.fn().mockResolvedValue(null),
      });

      const result = await service.findByIdentityNumber('00000000000');

      expect(result).toBeNull();
    });
  });
});
