import { Injectable } from '@nestjs/common';

export interface YouTubeMetadata {
  title: string;
  description: string;
}

@Injectable()
export class YoutubeService {
  async getVideoMetadata(videoId: string): Promise<YouTubeMetadata | null> {
    console.log(`Pretending to fetch metadata for videoId: ${videoId}`);
    return null;
  }

  async getTranscript(videoId: string): Promise<string | null> {
    console.log(`Pretending to fetch transcript for videoId: ${videoId}`);
    return null;
  }
}
