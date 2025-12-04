import { Module } from '@nestjs/common';
import { LocationService } from './location.service';
import { LocationController } from './location.controller';
import { CaptionsModule } from '../captions/captions.module';
import { PlaceExtractorModule } from '../place-extractor/place-extractor.module';

@Module({
  imports: [CaptionsModule, PlaceExtractorModule],
  providers: [LocationService],
  controllers: [LocationController],
})
export class LocationModule {}
