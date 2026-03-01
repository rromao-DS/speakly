import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { BullModule } from "@nestjs/bull";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { LessonsModule } from "./modules/lessons/lessons.module";
import { ConversationsModule } from "./modules/conversations/conversations.module";
import { ProgressModule } from "./modules/progress/progress.module";
import { TelegramModule } from "./modules/telegram/telegram.module";
import { PrismaModule } from "./common/prisma/prisma.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env.local", ".env"],
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: { url: config.get("REDIS_URL", "redis://localhost:6379") },
      }),
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    LessonsModule,
    ConversationsModule,
    ProgressModule,
    TelegramModule,
  ],
})
export class AppModule {}
