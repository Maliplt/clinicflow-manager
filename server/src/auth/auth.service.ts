import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import {
  JwtPayload,
  TokenPair,
  AuthResponse,
} from './interfaces/auth.interface';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  /**
   * Kullanıcı girişi
   * Email ve şifre doğrular, token çifti döner
   */
  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const { email, password } = loginDto;

    // Kullanıcıyı bul
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Email veya şifre hatalı');
    }

    // Şifreyi doğrula
    const isPasswordValid = await this.usersService.validatePassword(
      password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Email veya şifre hatalı');
    }

    // Kullanıcı aktif mi?
    if (!user.isActive) {
      throw new UnauthorizedException('Hesabınız devre dışı bırakılmış');
    }

    // Token çifti oluştur
    const tokens = await this.generateTokens({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Refresh token'ı veritabanına kaydet
    await this.usersService.updateRefreshToken(
      user._id.toString(),
      tokens.refreshToken,
    );

    this.logger.log(`User logged in: ${user.email}`);

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatar: user.avatar,
      },
      tokens,
    };
  }

  /**
   * Yeni kullanıcı kaydı
   */
  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    // Yeni kullanıcı oluştur
    const user = await this.usersService.create({
      ...registerDto,
    });

    // Token çifti oluştur
    const tokens = await this.generateTokens({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Refresh token'ı kaydet
    await this.usersService.updateRefreshToken(
      user._id.toString(),
      tokens.refreshToken,
    );

    this.logger.log(`New user registered: ${user.email}`);

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        avatar: user.avatar,
      },
      tokens,
    };
  }

  /**
   * Token yenileme
   * Geçerli refresh token ile yeni access token alır
   */
  async refreshTokens(userId: string, refreshToken: string): Promise<TokenPair> {
    const user = await this.usersService.findById(userId);

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Kullanıcı bulunamadı');
    }

    // Refresh token doğrula
    const isValid = await this.usersService.validateRefreshToken(
      userId,
      refreshToken,
    );

    if (!isValid) {
      throw new UnauthorizedException('Geçersiz refresh token');
    }

    // Yeni token çifti oluştur
    const tokens = await this.generateTokens({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Yeni refresh token'ı kaydet
    await this.usersService.updateRefreshToken(
      user._id.toString(),
      tokens.refreshToken,
    );

    return tokens;
  }

  /**
   * Çıkış yapma
   * Refresh token'ı veritabanından siler
   */
  async logout(userId: string): Promise<void> {
    await this.usersService.updateRefreshToken(userId, null);
    this.logger.log(`User logged out: ${userId}`);
  }

  /**
   * Mevcut kullanıcı bilgilerini getirir
   */
  async getMe(userId: string) {
    const user = await this.usersService.findById(userId);

    return {
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      avatar: user.avatar,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  }

  /**
   * Başka bir kullanıcı olarak giriş yap (Impersonate)
   * Sadece admin yetkisi ile kullanılabilir
   */
  async impersonate(adminId: string, targetUserId: string): Promise<AuthResponse> {
    // Admin kullanıcısını kontrol et
    const admin = await this.usersService.findById(adminId);
    if (!admin || admin.role !== 'admin') {
      throw new UnauthorizedException('Bu işlem için yetkiniz yok');
    }

    // Hedef kullanıcıyı bul
    const targetUser = await this.usersService.findById(targetUserId);
    if (!targetUser) {
      throw new UnauthorizedException('Hedef kullanıcı bulunamadı');
    }

    // Token oluştur - impersonating flag ekle
    const tokens = await this.generateTokens({
      sub: targetUser._id.toString(),
      email: targetUser.email,
      role: targetUser.role,
      impersonatedBy: adminId, // Admin'in kim olduğunu takip et
    });

    this.logger.log(`Admin ${admin.email} is impersonating user ${targetUser.email}`);

    return {
      user: {
        id: targetUser._id.toString(),
        email: targetUser.email,
        fullName: targetUser.fullName,
        role: targetUser.role,
        avatar: targetUser.avatar,
      },
      tokens,
      impersonating: true,
      originalAdminId: adminId,
    };
  }

  /**
   * Access ve Refresh token çifti oluşturur
   */
  private async generateTokens(payload: JwtPayload): Promise<TokenPair> {
    const [accessToken, refreshToken] = await Promise.all([
      // Access token - kısa ömürlü
      this.jwtService.signAsync(payload as any, {
        secret: this.configService.get<string>('jwt.secret') || 'default-secret',
        expiresIn: (this.configService.get<string>('jwt.expiresIn') || '15m') as any,
      }),
      // Refresh token - uzun ömürlü
      this.jwtService.signAsync(payload as any, {
        secret: this.configService.get<string>('jwt.refreshSecret') || 'default-refresh-secret',
        expiresIn: (this.configService.get<string>('jwt.refreshExpiresIn') || '7d') as any,
      }),
    ]);

    return { accessToken, refreshToken };
  }
}
