import { Injectable, InternalServerErrorException, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { IPlaceExtractorService } from './i-place-extractor.service';

@Injectable()
export class GeminiPlaceExtractorService implements IPlaceExtractorService, OnModuleInit {
  private generativeModel: GenerativeModel;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const apiKey = this.configService.get<string>('gemini.apiKey');
    // Provide a default fallback directly in the get call for type safety
    const modelName = this.configService.get<string>('gemini.model', 'gemini-1.5-flash');
    
    if (!apiKey) {
      throw new InternalServerErrorException('gemini.apiKey is not configured.');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    this.generativeModel = genAI.getGenerativeModel({ model: modelName });
  }

  async extractPlaces(text: string): Promise<string[]> {
    const prompt =
      'From the following text, extract all real-world locations, cities, countries, and major landmarks mentioned. Return the results as a JSON array of strings. For example: ["Paris, France", "Eiffel Tower", "Nile River"]. If no locations are found, return an empty array []. Do not include any other commentary or text in your response outside of this JSON array. Here is the text:\n\n' +
      text;

    try {
      const result = await this.generativeModel.generateContent(prompt);
      const responseText = result.response.text();
      return this._parseJsonSafely(responseText);
    } catch (error) {
      console.error('Error extracting places with Gemini:', error);
      throw new InternalServerErrorException('Failed to extract places via Gemini API.');
    }
  }

  private _parseJsonSafely(jsonString: string): string[] {
    try {
      // The Gemini API might wrap the JSON in ```json ... ```, so we clean it up.
      const cleanedJsonString = jsonString.replace(/```json\n?|\n?```/g, '').trim();
      if (!cleanedJsonString) {
        return [];
      }
      const parsed = JSON.parse(cleanedJsonString);
      if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
        return parsed;
      }
      console.warn('Parsed JSON is not a string array:', parsed);
      return this._salvageMalformedString(cleanedJsonString);
    } catch (error) {
      console.error('Failed to parse JSON, attempting to salvage:', error);
      return this._salvageMalformedString(jsonString);
    }
  }

  private _salvageMalformedString(malformedString: string): string[] {
    const regex = /"([^"]*)"/g;
    const matches = malformedString.match(regex) || [];
    return matches.map((match) => match.substring(1, match.length - 1));
  }
}
