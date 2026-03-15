import { z } from 'zod';

// 入力スキーマ
export const SeoInputSchema = z.object({
  title: z.string().min(1).max(500).describe('現在の商品タイトル'),
  keywords: z.string().describe('ターゲットキーワード（カンマ区切り）'),
  category: z.string().optional().describe('商品カテゴリ（任意）'),
});

// タイトル提案スキーマ
const TitleSuggestionSchema = z.object({
  title: z.string().describe('改善後のタイトル'),
  reason: z.string().describe('改善理由'),
  score: z.number().min(1).max(100).describe('SEOスコア'),
});

// 分析結果スキーマ
export const SeoResultSchema = z.object({
  currentScore: z.number().min(1).max(100).describe('現在のSEOスコア'),
  analysis: z.object({
    charCount: z.number().describe('文字数'),
    charCountFeedback: z.string().describe('文字数に関するフィードバック'),
    keywordPlacement: z.object({
      score: z.number().min(1).max(100),
      feedback: z.string(),
    }),
    titleStructure: z.object({
      score: z.number().min(1).max(100),
      feedback: z.string(),
    }),
    readability: z.object({
      score: z.number().min(1).max(100),
      feedback: z.string(),
    }),
    uniqueness: z.object({
      score: z.number().min(1).max(100),
      feedback: z.string(),
    }),
  }),
  suggestions: z.array(TitleSuggestionSchema).describe('改善タイトル案（3件）'),
  tips: z.array(z.string()).describe('SEO改善のヒント'),
});

export type SeoInput = z.infer<typeof SeoInputSchema>;
export type SeoResult = z.infer<typeof SeoResultSchema>;
export type TitleSuggestion = z.infer<typeof TitleSuggestionSchema>;

// 楽天市場タイトルの文字数上限
export const RAKUTEN_TITLE_MAX_CHARS = 127;

// スコアに応じた色を返す
export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-yellow-600';
  return 'text-red-600';
}

export function getScoreBgColor(score: number): string {
  if (score >= 80) return 'bg-green-100';
  if (score >= 60) return 'bg-yellow-100';
  return 'bg-red-100';
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return '優秀';
  if (score >= 60) return '良好';
  if (score >= 40) return '改善余地あり';
  return '要改善';
}

// Gemini用プロンプト
export const SEO_SYSTEM_PROMPT = `あなたは楽天市場の商品SEO専門家です。
商品タイトルを分析し、検索順位向上のための具体的な改善案を提供してください。

## 楽天市場タイトルSEOの重要ポイント
1. **文字数**: 最大127文字。70〜120文字が理想的
2. **キーワード配置**: 重要キーワードをタイトル前半（最初の30文字以内）に配置
3. **タイトル構成**: [ブランド名] [商品種別] [特徴・スペック] [ターゲット/用途] [数量・サイズ] の順が基本
4. **キーワード網羅**: 検索されやすい関連語・同義語を含める
5. **可読性**: 記号（【】「」/）を適切に使い視認性を高める
6. **独自性**: 競合と差別化できる具体的な数値や特徴を入れる

## 出力形式
必ず以下のJSON形式で返してください：
{
  "currentScore": 現在のSEOスコア(1-100),
  "analysis": {
    "charCount": 文字数(数値),
    "charCountFeedback": "文字数に関するフィードバック",
    "keywordPlacement": {
      "score": スコア(1-100),
      "feedback": "キーワード配置のフィードバック"
    },
    "titleStructure": {
      "score": スコア(1-100),
      "feedback": "タイトル構成のフィードバック"
    },
    "readability": {
      "score": スコア(1-100),
      "feedback": "可読性のフィードバック"
    },
    "uniqueness": {
      "score": スコア(1-100),
      "feedback": "独自性・差別化のフィードバック"
    }
  },
  "suggestions": [
    {
      "title": "改善後タイトル1",
      "reason": "改善理由（どのSEO要素を改善したか具体的に）",
      "score": 改善後のSEOスコア(1-100)
    },
    {
      "title": "改善後タイトル2",
      "reason": "改善理由",
      "score": 改善後のSEOスコア
    },
    {
      "title": "改善後タイトル3",
      "reason": "改善理由",
      "score": 改善後のSEOスコア
    }
  ],
  "tips": ["SEO改善のヒント1", "ヒント2", "ヒント3"]
}

日本語で回答し、実用的で具体的なアドバイスを提供してください。`;

export function generateSeoUserPrompt(input: SeoInput): string {
  return `以下の楽天市場商品タイトルを分析してください：

【現在のタイトル】
${input.title}

【ターゲットキーワード】
${input.keywords}

${input.category ? `【商品カテゴリ】\n${input.category}\n` : ''}
【現在の文字数】
${input.title.length}文字（楽天上限: 127文字）

上記のタイトルをSEO観点で分析し、改善案を3パターン提案してください。
各改善案は127文字以内にしてください。`;
}
