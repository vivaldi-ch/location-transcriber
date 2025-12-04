import { Module } from '@nestjs/common';
import { YoutubeCaptionsService } from './youtube-captions.service';
import { ICaptionService } from './i-caption.service';

@Module({
  providers: [
    {
      provide: ICaptionService,
      useClass: YoutubeCaptionsService,
    },
  ],
  exports: [ICaptionService],
})
export class CaptionsModule {}
