export const ICaptionService = Symbol('ICaptionService');

export interface ICaptionService {
  getTranscript(url: string): Promise<string>;
}
