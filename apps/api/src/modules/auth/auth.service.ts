import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../../common/prisma/prisma.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException("Email already registered");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        passwordHash,
        nativeLanguage: dto.nativeLanguage,
        currentLevel: dto.currentLevel ?? "A1",
        learningGoals: dto.learningGoals ?? ["daily_conversation"],
        dailyGoalMinutes: dto.dailyGoalMinutes ?? 10,
        progress: { create: {} },
      },
      select: {
        id: true,
        email: true,
        name: true,
        currentLevel: true,
        nativeLanguage: true,
      },
    });

    const token = this.signToken(user.id, user.email ?? undefined);

    return { user, token };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user?.passwordHash) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const token = this.signToken(user.id, user.email ?? undefined);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        currentLevel: user.currentLevel,
      },
      token,
    };
  }

  async loginWithTelegram(telegramId: string, name: string) {
    let user = await this.prisma.user.findUnique({ where: { telegramId } });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          telegramId,
          name,
          nativeLanguage: "pt_BR",
          currentLevel: "A1",
          learningGoals: ["daily_conversation"],
          progress: { create: {} },
        },
      });
    }

    const token = this.signToken(user.id, undefined, telegramId);
    return { user, token };
  }

  private signToken(userId: string, email?: string, telegramId?: string) {
    return this.jwt.sign({ sub: userId, email, telegramId });
  }
}
