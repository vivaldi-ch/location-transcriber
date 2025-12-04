import { Injectable } from '@nestjs/common';
import { ICaptionService } from './i-caption.service';
import { youtubeCaptionsScraper } from 'youtube-captions-scraper';

@Injectable()
export class YoutubeCaptionsService implements ICaptionService {
  async getTranscript(url: string): Promise<string> {
    try {
      const captions = await youtubeCaptionsScraper.getSubtitles({
        videoID: this.extractVideoId(url),
        lang: 'en',
      });

      // Concatenate all text parts into a single transcript block
      return captions.map((line) => line.text).join(' ');
    } catch (error) {
      console.error('Failed to fetch youtube captions:', error);
      // Return an empty string or throw a custom error
      return '';
    }
  }

  private extractVideoId(url: string): string {
    const regex =
      /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);
    if (match && match[1]) {
      return match[1];
    }
    throw new Error('Invalid YouTube URL');
  }
}
