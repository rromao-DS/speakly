import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
  DefaultValuePipe,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ConversationsService } from "./conversations.service";
import { CurrentUser, JwtPayload } from "../../common/decorators/current-user.decorator";
import { IsOptional, IsString } from "class-validator";

class StartConversationDto {
  @IsOptional()
  @IsString()
  topic?: string;
}

class SendMessageDto {
  @IsString()
  text!: string;
}

class TranslateDto {
  @IsString()
  text!: string;

  @IsString()
  direction!: "en-to-native" | "native-to-en";
}

@Controller("conversations")
export class ConversationsController {
  constructor(private conversationsService: ConversationsService) {}

  @Post()
  start(
    @CurrentUser() user: JwtPayload,
    @Body() dto: StartConversationDto
  ) {
    return this.conversationsService.startConversation(user.sub, dto.topic);
  }

  @Post(":id/messages")
  sendMessage(
    @CurrentUser() user: JwtPayload,
    @Param("id") conversationId: string,
    @Body() dto: SendMessageDto
  ) {
    return this.conversationsService.sendMessage(
      user.sub,
      conversationId,
      dto.text
    );
  }

  @Post(":id/voice")
  @UseInterceptors(FileInterceptor("audio"))
  sendVoice(
    @CurrentUser() user: JwtPayload,
    @Param("id") conversationId: string,
    @UploadedFile() file: Express.Multer.File
  ) {
    return this.conversationsService.sendVoiceMessage(
      user.sub,
      conversationId,
      file.buffer,
      file.mimetype
    );
  }

  @Get()
  list(
    @CurrentUser() user: JwtPayload,
    @Query("page", new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query("limit", new DefaultValuePipe(10), ParseIntPipe) limit: number
  ) {
    return this.conversationsService.listConversations(user.sub, page, limit);
  }

  @Get(":id")
  get(@CurrentUser() user: JwtPayload, @Param("id") id: string) {
    return this.conversationsService.getConversation(user.sub, id);
  }

  @Post("translate")
  translate(@CurrentUser() user: JwtPayload, @Body() dto: TranslateDto) {
    return this.conversationsService.translate(
      user.sub,
      dto.text,
      dto.direction
    );
  }
}
