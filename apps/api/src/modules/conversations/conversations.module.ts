import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ConversationsController } from "./conversations.controller";
import { ConversationsService } from "./conversations.service";
import { ClaudeClient } from "@speakly/ai-core";
import { WhisperClient } from "@speakly/ai-core";

@Module({
  controllers: [ConversationsController],
  providers: [
    ConversationsService,
    {
      provide: ClaudeClient,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new ClaudeClient(config.getOrThrow("ANTHROPIC_API_KEY")),
    },
    {
      provide: WhisperClient,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new WhisperClient(
          config.getOrThrow("OPENAI_API_KEY"),
          config.getOrThrow("ANTHROPIC_API_KEY")
        ),
    },
  ],
  exports: [ConversationsService, ClaudeClient],
})
export class ConversationsModule {}
