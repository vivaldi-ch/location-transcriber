import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TranscriptionModule } from './transcription/transcription.module';
import { YoutubeModule } from './youtube/youtube.module';
import { GeminiModule } from './gemini/gemini.module';

@Module({
  imports: [TranscriptionModule, YoutubeModule, GeminiModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
