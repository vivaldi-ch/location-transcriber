import { Test, TestingModule } from '@nestjs/testing';
import { LocationService } from './location.service';
import { ICaptionService } from '../captions/i-caption.service';
import { IPlaceExtractorService } from '../place-extractor/i-place-extractor.service';
import { InternalServerErrorException } from '@nestjs/common';

describe('LocationService', () => {
  let service: LocationService;
  let captionService: ICaptionService;
  let placeExtractorService: IPlaceExtractorService;

  const mockCaptionService = {
    getTranscript: jest.fn(),
  };

  const mockPlaceExtractorService = {
    extractPlaces: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LocationService,
        {
          provide: ICaptionService,
          useValue: mockCaptionService,
        },
        {
          provide: IPlaceExtractorService,
          useValue: mockPlaceExtractorService,
        },
      ],
    }).compile();

    service = module.get<LocationService>(LocationService);
    captionService = module.get<ICaptionService>(ICaptionService);
    placeExtractorService = module.get<IPlaceExtractorService>(IPlaceExtractorService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const YOUTUBE_URL = 'https://www.youtube.com/watch?v=some-video-id';

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should fetch transcript and extract places for a valid URL', async () => {
    const transcript = 'I went to Paris and then to London';
    const places = ['Paris', 'London'];

    mockCaptionService.getTranscript.mockResolvedValue(transcript);
    mockPlaceExtractorService.extractPlaces.mockResolvedValue(places);

    const result = await service.getLocationsFromUrl(YOUTUBE_URL);

    expect(result).toEqual(places);
    expect(mockCaptionService.getTranscript).toHaveBeenCalledWith(YOUTUBE_URL);
    expect(mockPlaceExtractorService.extractPlaces).toHaveBeenCalledWith(transcript);
  });

  it('should return an empty array if the transcript is empty', async () => {
    const transcript = '';
    mockCaptionService.getTranscript.mockResolvedValue(transcript);

    const result = await service.getLocationsFromUrl(YOUTUBE_URL);

    expect(result).toEqual([]);
    expect(mockCaptionService.getTranscript).toHaveBeenCalledWith(YOUTUBE_URL);
    // Ensure we don't waste an API call on an empty transcript
    expect(mockPlaceExtractorService.extractPlaces).not.toHaveBeenCalled();
  });
  
  it('should return an empty array if the transcript only contains whitespace', async () => {
    const transcript = '   \n \t ';
    mockCaptionService.getTranscript.mockResolvedValue(transcript);

    const result = await service.getLocationsFromUrl(YOUTUBE_URL);

    expect(result).toEqual([]);
    expect(mockCaptionService.getTranscript).toHaveBeenCalledWith(YOUTUBE_URL);
    expect(mockPlaceExtractorService.extractPlaces).not.toHaveBeenCalled();
  });

  it('should throw an error if the caption service fails', async () => {
    mockCaptionService.getTranscript.mockRejectedValue(new Error('Scraper failed'));

    await expect(service.getLocationsFromUrl(YOUTUBE_URL)).rejects.toThrow(
      InternalServerErrorException,
    );
  });

  it('should throw an error if the place extractor service fails', async () => {
    const transcript = 'I went to Paris';
    mockCaptionService.getTranscript.mockResolvedValue(transcript);
    mockPlaceExtractorService.extractPlaces.mockRejectedValue(new Error('Gemini failed'));

    await expect(service.getLocationsFromUrl(YOUTUBE_URL)).rejects.toThrow(
      InternalServerErrorException,
    );
  });
});
