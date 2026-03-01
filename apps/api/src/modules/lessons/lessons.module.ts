import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { LessonsController } from "./lessons.controller";
import { LessonsService } from "./lessons.service";
import { ClaudeClient } from "@speakly/ai-core";

@Module({
  controllers: [LessonsController],
  providers: [
    LessonsService,
    {
      provide: ClaudeClient,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new ClaudeClient(config.getOrThrow("ANTHROPIC_API_KEY")),
    },
  ],
  exports: [LessonsService],
})
export class LessonsModule {}
