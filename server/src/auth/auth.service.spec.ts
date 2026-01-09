import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: Partial<UsersService>;
  let jwtService: Partial<JwtService>;

  const mockUser = {
    _id: 'user-id-123',
    email: 'test@test.com',
    password: '$2a$10$hashedpassword',
    fullName: 'Test User',
    role: 'admin',
    isActive: true,
    save: jest.fn(),
  };

  beforeEach(async () => {
    usersService = {
      findByEmail: jest.fn(),
      create: jest.fn(),
      findById: jest.fn(),
    };

    jwtService = {
      sign: jest.fn().mockReturnValue('mock-token'),
      signAsync: jest.fn().mockResolvedValue('mock-token'),
      verify: jest.fn(),
      verifyAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config: Record<string, string> = {
                'jwt.secret': 'test-secret',
                'jwt.expiresIn': '15m',
                'jwt.refreshSecret': 'refresh-secret',
                'jwt.refreshExpiresIn': '7d',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should throw UnauthorizedException if user not found', async () => {
      (usersService.findByEmail as jest.Mock).mockResolvedValue(null);
      
      await expect(
        service.login({ email: 'notfound@test.com', password: 'password' })
      ).rejects.toThrow('Email veya şifre hatalı');
    });
  });

  describe('logout', () => {
    it('should call updateRefreshToken with null', async () => {
      usersService.updateRefreshToken = jest.fn().mockResolvedValue(undefined);
      
      await service.logout('user-id-123');
      
      expect(usersService.updateRefreshToken).toHaveBeenCalledWith('user-id-123', null);
    });
  });

  describe('getMe', () => {
    it('should return user profile', async () => {
      (usersService.findById as jest.Mock).mockResolvedValue({
        _id: 'user-id-123',
        email: 'test@test.com',
        fullName: 'Test User',
        role: 'admin',
        avatar: null,
        isActive: true,
        createdAt: new Date(),
      });
      
      const result = await service.getMe('user-id-123');
      
      expect(result).toHaveProperty('id', 'user-id-123');
      expect(result).toHaveProperty('email', 'test@test.com');
      expect(result).toHaveProperty('fullName', 'Test User');
    });
  });
});
