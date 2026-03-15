import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  SeoInputSchema,
  SeoResultSchema,
  SEO_SYSTEM_PROMPT,
  generateSeoUserPrompt,
  type SeoInput,
  type SeoResult,
} from '@/lib/seo-tool';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedInput = SeoInputSchema.parse(body);

    const result = await callGeminiAPI(validatedInput);
    const validatedResult = SeoResultSchema.parse(result);

    return NextResponse.json(validatedResult);
  } catch (error) {
    console.error('SEOツールエラー:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: '入力データの形式が正しくありません', details: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'SEO分析中にエラーが発生しました' },
      { status: 500 }
    );
  }
}

async function callGeminiAPI(input: SeoInput): Promise<SeoResult> {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const prompt = SEO_SYSTEM_PROMPT + '\n\n' + generateSeoUserPrompt(input);

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
  });

  const text = result.response.text();

  const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/);
  const jsonText = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : text;

  const parsed = JSON.parse(jsonText);
  return parsed as SeoResult;
}
