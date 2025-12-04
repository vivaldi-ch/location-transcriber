import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { GeminiService } from '../gemini/gemini.service';
import { YoutubeService } from '../youtube/youtube.service';

@Injectable()
export class TranscriptionService {
  constructor(
    private readonly youtubeService: YoutubeService,
    private readonly geminiService: GeminiService,
  ) {}

  async processYouTubeUrl(url: string): Promise<string[]> {
    const videoId = this._validateAndGetVideoId(url);
    const foundPlaces = new Set<string>();

    // Level 1a: Try to get places from the description
    try {
      const metadata = await this.youtubeService.getVideoMetadata(videoId);
      if (metadata?.description) {
        const places = await this.geminiService.extractPlacesFromText(metadata.description);
        places.forEach((place) => foundPlaces.add(place));
      }
    } catch (error) {
      console.warn('Could not process video description:', error);
    }

    // Level 1b: Try to get places from the transcript
    try {
      const transcript = await this.youtubeService.getTranscript(videoId);
      if (transcript) {
        const places = await this.geminiService.extractPlacesFromText(transcript);
        places.forEach((place) => foundPlaces.add(place));
      }
    } catch (error) {
      console.warn('Could not process video transcript:', error);
    }

    // Level 2: Fallback to Gemini's direct URL processing if no places were found
    if (foundPlaces.size === 0) {
      console.log('No places found in text methods, falling back to audio processing...');
      try {
        const places = await this.geminiService.extractPlacesFromYouTubeUrl(url);
        places.forEach((place) => foundPlaces.add(place));
      } catch (error) {
        console.error('Gemini fallback processing failed:', error);
        // If even the robust fallback fails, we throw an error.
        throw new InternalServerErrorException('Failed to extract locations from all available sources.');
      }
    }

    if (foundPlaces.size === 0) {
      // Optional: Decide if we should return an empty array or throw an error if nothing is found.
      // For now, returning an empty array is a reasonable default.
      console.log('No locations found in the video.');
    }

    return Array.from(foundPlaces);
  }

  private _validateAndGetVideoId(url: string): string {
    if (!url || typeof url !== 'string') {
      throw new BadRequestException('URL must be a non-empty string.');
    }

    const regex =
      /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);

    if (match && match[1]) {
      return match[1];
    }

    throw new BadRequestException('Invalid or malformed YouTube URL.');
  }
}
