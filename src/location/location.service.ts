import { Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ICaptionService } from '../captions/i-caption.service';
import { IPlaceExtractorService } from '../place-extractor/i-place-extractor.service';

@Injectable()
export class LocationService {
  constructor(
    @Inject(ICaptionService)
    private readonly captionService: ICaptionService,
    @Inject(IPlaceExtractorService)
    private readonly placeExtractorService: IPlaceExtractorService,
  ) {}

  async getLocationsFromUrl(url: string): Promise<string[]> {
    try {
      const transcript = await this.captionService.getTranscript(url);

      if (!transcript || transcript.trim() === '') {
        console.log('No transcript found or transcript is empty.');
        return [];
      }

      const places = await this.placeExtractorService.extractPlaces(transcript);
      return places;
    } catch (error) {
      console.error('Failed to get locations from URL:', error);
      throw new InternalServerErrorException('An error occurred while processing the video.');
    }
  }
}
