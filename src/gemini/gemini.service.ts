import { Injectable } from '@nestjs/common';

@Injectable()
export class GeminiService {
  /**
   * Pretends to call Gemini API to extract locations from a block of text.
   */
  async extractPlacesFromText(text: string): Promise<string[]> {
    console.log('Pretending to ask Gemini to extract places from text...');
    // In a real implementation, this would contain the prompt and API call.
    // For now, let's simulate a response.
    const fakeApiResponse = '["Eiffel Tower", "Louvre Museum"]';
    return this._parseJsonSafely(fakeApiResponse);
  }

  /**
   * Pretends to call Gemini API to extract locations directly from a YouTube URL.
   */
  async extractPlacesFromYouTubeUrl(url: string): Promise<string[]> {
    console.log(`Pretending to ask Gemini to process YouTube URL: ${url}`);
    // This simulates Gemini's powerful direct URL processing.
    const fakeApiResponse = '["Statue of Liberty", "Central Park"]';
    return this._parseJsonSafely(fakeApiResponse);
  }

  /**
   * Parses a JSON string safely, with a fallback for malformed responses.
   */
  private _parseJsonSafely(jsonString: string): string[] {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
        return parsed;
      }
      // If parsing succeeds but it's not a string array, treat as invalid.
      console.warn('Parsed JSON is not a string array:', parsed);
      return this._salvageMalformedString(jsonString);
    } catch (error) {
      console.error('Failed to parse JSON, attempting to salvage:', error);
      return this._salvageMalformedString(jsonString);
    }
  }

  /**
   * Attempts to extract quoted strings from a malformed JSON string.
   */
  private _salvageMalformedString(malformedString: string): string[] {
    const regex = /"([^"]*)"/g;
    const matches = malformedString.match(regex) || [];
    // Remove the quotes from the matched strings
    return matches.map((match) => match.substring(1, match.length - 1));
  }
}
