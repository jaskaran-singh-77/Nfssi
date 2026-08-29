import OpenAI from 'openai';
import { env } from '../config/env';
import { AppError } from '../utils/appError';
import {
  businessExtractionSchema,
  BusinessExtractionResult,
} from '../ai/schemas/business.schema';
import {
  BUSINESS_EXTRACTION_SYSTEM_PROMPT,
  buildBusinessExtractionUserPrompt,
} from '../ai/prompts/business-extraction.prompt';
import { getOpenAIClient } from '../ai/openai.client';

export class AIService {
  public static getClient(): OpenAI | null {
    return getOpenAIClient();
  }

  /**
   * Interprets natural language transcript using OpenAI or fallback mock mode.
   * OpenAI ONLY interprets natural language into structured business data.
   */
  static async extractBusinessData(
    transcript: string
  ): Promise<{ data: BusinessExtractionResult; isMock: boolean }> {
    const client = this.getClient();

    if (!client) {
      console.warn(
        '⚠️ [MOCK MODE ACTIVATED] OPENAI_API_KEY is not configured. Using deterministic fallback parser.'
      );
      const mockResult = this.generateMockExtraction(transcript);
      // Validate mock result through Zod to guarantee schema integrity
      const validated = businessExtractionSchema.parse(mockResult);
      return { data: validated, isMock: true };
    }

    try {
      const response = await client.chat.completions.create({
        model: 'gpt-4o-mini',
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: BUSINESS_EXTRACTION_SYSTEM_PROMPT },
          { role: 'user', content: buildBusinessExtractionUserPrompt(transcript) },
        ],
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw AppError.internal('Empty response received from OpenAI API');
      }

      let parsedRaw: any;
      try {
        parsedRaw = JSON.parse(content);
      } catch (jsonErr: any) {
        throw AppError.internal('Failed to parse OpenAI JSON output: ' + jsonErr.message);
      }

      // Strict Zod validation: prevents invalid AI output from entering MongoDB
      const validatedData = businessExtractionSchema.parse(parsedRaw);

      return { data: validatedData, isMock: false };
    } catch (error: any) {
      if (error instanceof AppError && error.message.includes('Empty response')) {
        throw error;
      }

      // If OpenAI encounters quota/credit exhaustion (429), network timeout, or API error,
      // gracefully activate mock fallback so the application flow never breaks during demo.
      console.warn(
        `⚠️ [OPENAI API ISSUE - FALLBACK ACTIVATED] ${error.message || 'Error contacting OpenAI'}. Falling back to deterministic parser.`
      );
      const mockResult = this.generateMockExtraction(transcript);
      const validated = businessExtractionSchema.parse(mockResult);
      return { data: validated, isMock: true };
    }
  }

  /**
   * Deterministic mock parser for offline development/demo when OPENAI_API_KEY is omitted.
   */
  private static generateMockExtraction(transcript: string): BusinessExtractionResult {
    const lower = transcript.toLowerCase();

    let kind_of_business: BusinessExtractionResult['kind_of_business'] = 'street_food_vendor';
    const food_categories: string[] = [];

    if (lower.includes('chai') || lower.includes('tea') || lower.includes('cutting')) {
      kind_of_business = 'tea_stall';
      food_categories.push('Tea & Hot Beverages');
    }

    if (lower.includes('samosa') || lower.includes('pakora') || lower.includes('kachori')) {
      food_categories.push('Fried Snacks / Samosa');
    }

    if (lower.includes('momo') || lower.includes('noodles') || lower.includes('roll')) {
      food_categories.push('Street Fast Food / Asian Snacks');
    }

    if (lower.includes('dosa') || lower.includes('idli')) {
      food_categories.push('South Indian Street Foods');
    }

    if (lower.includes('chaat') || lower.includes('golgappe') || lower.includes('pani puri')) {
      food_categories.push('Chaat & Savory Snacks');
    }

    if (lower.includes('ghar') || lower.includes('tiffin') || lower.includes('home')) {
      kind_of_business = 'home_kitchen';
      food_categories.push('Home-Cooked Meals / Tiffin');
    }

    if (lower.includes('ferry') || lower.includes('gali') || lower.includes('peddler')) {
      kind_of_business = 'hawker';
    }

    if (food_categories.length === 0) {
      food_categories.push('Cooked Street Food / Snacks');
    }

    const isHindi =
      /[ऀ-ॿ]/.test(transcript) ||
      /\b(main|mera|thela|hai|hoon|chalata|dukan|aur|ka|ki|bhi)\b/i.test(lower);

    return {
      kind_of_business,
      food_categories,
      business_description: `Operates a small ${kind_of_business.replace('_', ' ')} setup serving ${food_categories.join(', ')}.`,
      language: isHindi ? 'Hindi (Hinglish/Colloquial)' : 'English',
      missing_information: [
        'Exact stall location / designated municipal vending zone',
        'Daily / monthly estimated turnover',
        'Potable water source (tap/packaged jar)',
        'Waste bin and disposal arrangement',
      ],
    };
  }
}