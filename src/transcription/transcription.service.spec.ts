import { Test, TestingModule } from '@nestjs/testing';
import { TranscriptionService } from './transcription.service';
import { YoutubeService } from '../youtube/youtube.service';
import { GeminiService } from '../gemini/gemini.service';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';

describe('TranscriptionService', () => {
  let service: TranscriptionService;
  let youtubeService: YoutubeService;
  let geminiService: GeminiService;

  // Mocks for all dependent service methods
  const mockYoutubeService = {
    getVideoMetadata: jest.fn(),
    getTranscript: jest.fn(),
  };

  const mockGeminiService = {
    extractPlacesFromText: jest.fn(),
    extractPlacesFromYouTubeUrl: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TranscriptionService,
        { provide: YoutubeService, useValue: mockYoutubeService },
        { provide: GeminiService, useValue: mockGeminiService },
      ],
    }).compile();

    service = module.get<TranscriptionService>(TranscriptionService);
    youtubeService = module.get<YoutubeService>(YoutubeService);
    geminiService = module.get<GeminiService>(GeminiService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const YOUTUBE_URL = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

  describe('Validation', () => {
    it('should throw BadRequestException for invalid URL', () => {
      expect(service.processYouTubeUrl('not a url')).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException for non-YouTube URL', () => {
      expect(service.processYouTubeUrl('https://google.com')).rejects.toThrow(BadRequestException);
    });
  });

  describe('Location Extraction Logic', () => {
    it('should return places from description if found', async () => {
      mockYoutubeService.getVideoMetadata.mockResolvedValue({ title: 't', description: 'desc' });
      mockYoutubeService.getTranscript.mockResolvedValue('transcript with no locations'); // Will be called
      mockGeminiService.extractPlacesFromText
        .mockResolvedValueOnce(['Paris']) // For description
        .mockResolvedValueOnce([]); // For transcript

      const result = await service.processYouTubeUrl(YOUTUBE_URL);
      
      expect(result).toEqual(['Paris']);
      expect(mockYoutubeService.getVideoMetadata).toHaveBeenCalledWith('dQw4w9WgXcQ');
      expect(mockYoutubeService.getTranscript).toHaveBeenCalled(); // Should be called
      expect(mockGeminiService.extractPlacesFromText).toHaveBeenCalledTimes(2);
    });

    it('should return places from transcript if description has none', async () => {
      mockYoutubeService.getVideoMetadata.mockResolvedValue({ title: 't', description: 'desc' });
      mockYoutubeService.getTranscript.mockResolvedValue('transcript text');
      // first call for description returns empty, second for transcript returns London
      mockGeminiService.extractPlacesFromText.mockResolvedValueOnce([]).mockResolvedValueOnce(['London']);

      const result = await service.processYouTubeUrl(YOUTUBE_URL);
      
      expect(result).toEqual(['London']);
      expect(mockGeminiService.extractPlacesFromText).toHaveBeenCalledTimes(2);
      expect(mockGeminiService.extractPlacesFromYouTubeUrl).not.toHaveBeenCalled();
    });

    it('should fall back to URL processing if text methods find nothing', async () => {
      mockYoutubeService.getVideoMetadata.mockResolvedValue({ title: 't', description: 'desc' });
      mockYoutubeService.getTranscript.mockResolvedValue('transcript text');
      mockGeminiService.extractPlacesFromText.mockResolvedValue([]); // Both text searches find nothing
      mockGeminiService.extractPlacesFromYouTubeUrl.mockResolvedValue(['New York']);

      const result = await service.processYouTubeUrl(YOUTUBE_URL);

      expect(result).toEqual(['New York']);
      expect(mockGeminiService.extractPlacesFromText).toHaveBeenCalledTimes(2);
      expect(mockGeminiService.extractPlacesFromYouTubeUrl).toHaveBeenCalledWith(YOUTUBE_URL);
    });
    
    it('should consolidate and deduplicate places from all sources', async () => {
      mockYoutubeService.getVideoMetadata.mockResolvedValue({ title: 't', description: 'desc' });
      mockYoutubeService.getTranscript.mockResolvedValue('transcript text');
      // Simulate description having "Paris", and transcript having "Paris" and "London"
      mockGeminiService.extractPlacesFromText.mockResolvedValueOnce(['Paris']).mockResolvedValueOnce(['Paris', 'London']);

      const result = await service.processYouTubeUrl(YOUTUBE_URL);
      
      // It should return the combination of all unique places found in text sources.
      expect(result).toEqual(['Paris', 'London']);
    });

    it('should return an empty array if no locations are ever found', async () => {
      mockYoutubeService.getVideoMetadata.mockResolvedValue(null);
      mockYoutubeService.getTranscript.mockResolvedValue(null);
      mockGeminiService.extractPlacesFromYouTubeUrl.mockResolvedValue([]);

      const result = await service.processYouTubeUrl(YOUTUBE_URL);
      expect(result).toEqual([]);
    });

    it('should throw InternalServerErrorException if fallback fails', () => {
      mockYoutubeService.getVideoMetadata.mockResolvedValue(null);
      mockYoutubeService.getTranscript.mockResolvedValue(null);
      mockGeminiService.extractPlacesFromYouTubeUrl.mockRejectedValue(new Error('API fail'));

      expect(service.processYouTubeUrl(YOUTUBE_URL)).rejects.toThrow(InternalServerErrorException);
    });
  });
});
