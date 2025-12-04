import { Module } from '@nestjs/common';
import { TranscriptionService } from './transcription.service';
import { TranscriptionController } from './transcription.controller';
import { YoutubeModule } from '../youtube/youtube.module';
import { GeminiModule } from '../gemini/gemini.module';

@Module({
  imports: [YoutubeModule, GeminiModule],
  providers: [TranscriptionService],
  controllers: [TranscriptionController],
})
export class TranscriptionModule {}
