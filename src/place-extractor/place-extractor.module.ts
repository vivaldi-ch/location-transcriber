import { Module } from '@nestjs/common';
import { GeminiPlaceExtractorService } from './gemini-place-extractor.service';
import { IPlaceExtractorService } from './i-place-extractor.service';

@Module({
  providers: [
    {
      provide: IPlaceExtractorService,
      useClass: GeminiPlaceExtractorService,
    },
  ],
  exports: [IPlaceExtractorService],
})
export class PlaceExtractorModule {}
