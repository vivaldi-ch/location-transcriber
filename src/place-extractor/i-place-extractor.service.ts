export const IPlaceExtractorService = Symbol('IPlaceExtractorService');

export interface IPlaceExtractorService {
  extractPlaces(text: string): Promise<string[]>;
}
