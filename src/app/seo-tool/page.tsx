'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  type SeoInput,
  type SeoResult,
  RAKUTEN_TITLE_MAX_CHARS,
  getScoreColor,
  getScoreBgColor,
  getScoreLabel,
} from '@/lib/seo-tool'

export default function SeoToolPage() {
  const [input, setInput] = useState<SeoInput>({
    title: '',
    keywords: '',
    category: '',
  })
  const [result, setResult] = useState<SeoResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const charCount = input.title.length
  const isOverLimit = charCount > RAKUTEN_TITLE_MAX_CHARS

  const handleAnalyze = async () => {
    if (!input.title.trim()) {
      setError('商品タイトルを入力してください')
      return
    }
    if (!input.keywords.trim()) {
      setError('ターゲットキーワードを入力してください')
      return
    }

    setIsLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch('/api/seo-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      })

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.error || `HTTP ${response.status}`)
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'エラーが発生しました')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = (title: string, index: number) => {
    navigator.clipboard.writeText(title)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  const handleUseSuggestion = (title: string) => {
    setInput(prev => ({ ...prev, title }))
    setResult(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="mx-auto max-w-4xl">
        {/* ヘッダー */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">
                商品タイトルSEO最適化ツール
              </h1>
              <p className="text-gray-600">
                楽天市場の商品タイトルをSEO観点で分析・改善提案します
              </p>
            </div>
            <Link href="/">
              <Button variant="outline">← トップへ</Button>
            </Link>
          </div>
        </header>

        {/* 入力フォーム */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>タイトル入力</CardTitle>
            <CardDescription>
              現在の商品タイトルとターゲットキーワードを入力してください
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* タイトル入力 */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">
                商品タイトル <span className="text-red-500">*</span>
              </label>
              <Textarea
                placeholder="例: 猫 爪とぎ ダンボール 縦型 取り換えシート付き ネコ つめとぎ 爪磨き キャットスクラッチャー"
                value={input.title}
                onChange={(e) => setInput(prev => ({ ...prev, title: e.target.value }))}
                rows={3}
                className={isOverLimit ? 'border-red-400' : ''}
              />
              <div className="flex items-center justify-between text-sm">
                <span className={isOverLimit ? 'text-red-500 font-medium' : 'text-gray-500'}>
                  {charCount} / {RAKUTEN_TITLE_MAX_CHARS} 文字
                  {isOverLimit && ' ⚠️ 上限超過'}
                </span>
                {charCount > 0 && charCount < 70 && (
                  <span className="text-yellow-600 text-xs">70文字以上推奨</span>
                )}
              </div>
            </div>

            {/* キーワード入力 */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">
                ターゲットキーワード <span className="text-red-500">*</span>
              </label>
              <Input
                placeholder="例: 猫 爪とぎ, ダンボール, キャットタワー"
                value={input.keywords}
                onChange={(e) => setInput(prev => ({ ...prev, keywords: e.target.value }))}
              />
              <p className="text-xs text-gray-500">カンマ区切りで複数入力できます</p>
            </div>

            {/* カテゴリ入力（任意） */}
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">
                商品カテゴリ <span className="text-gray-400 font-normal">（任意）</span>
              </label>
              <Input
                placeholder="例: ペット用品 > 猫用品 > 爪とぎ"
                value={input.category}
                onChange={(e) => setInput(prev => ({ ...prev, category: e.target.value }))}
              />
            </div>

            {/* エラー表示 */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded p-3 text-red-700 text-sm">
                ⚠️ {error}
              </div>
            )}

            <Button
              onClick={handleAnalyze}
              disabled={isLoading || !input.title.trim() || !input.keywords.trim()}
              className="w-full"
            >
              {isLoading ? '分析中...' : '🔍 SEO分析する'}
            </Button>
          </CardContent>
        </Card>

        {/* ローディング */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            <span className="ml-3 text-gray-600">AIがタイトルを分析しています...</span>
          </div>
        )}

        {/* 分析結果 */}
        {result && (
          <div className="space-y-6">
            {/* 総合スコア */}
            <Card>
              <CardHeader>
                <CardTitle>総合SEOスコア</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-6">
                  <div className={`text-6xl font-bold ${getScoreColor(result.currentScore)}`}>
                    {result.currentScore}
                  </div>
                  <div>
                    <div className="text-lg text-gray-600">/ 100</div>
                    <Badge className={`mt-1 ${getScoreBgColor(result.currentScore)} ${getScoreColor(result.currentScore)} border-0`}>
                      {getScoreLabel(result.currentScore)}
                    </Badge>
                  </div>
                  <div className="flex-1 ml-4">
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full transition-all ${result.currentScore >= 80 ? 'bg-green-500' : result.currentScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${result.currentScore}%` }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 詳細分析 */}
            <Card>
              <CardHeader>
                <CardTitle>詳細分析</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* 文字数 */}
                <div className="border-b pb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">文字数</span>
                    <span className="text-sm text-gray-600">{result.analysis.charCount}文字</span>
                  </div>
                  <p className="text-sm text-gray-600">{result.analysis.charCountFeedback}</p>
                </div>

                {/* スコア項目 */}
                {[
                  { label: 'キーワード配置', data: result.analysis.keywordPlacement },
                  { label: 'タイトル構成', data: result.analysis.titleStructure },
                  { label: '可読性', data: result.analysis.readability },
                  { label: '独自性・差別化', data: result.analysis.uniqueness },
                ].map(({ label, data }) => (
                  <div key={label} className="border-b last:border-0 pb-3 last:pb-0">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-sm">{label}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${data.score >= 80 ? 'bg-green-500' : data.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            style={{ width: `${data.score}%` }}
                          />
                        </div>
                        <span className={`text-sm font-bold ${getScoreColor(data.score)}`}>
                          {data.score}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{data.feedback}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* 改善タイトル案 */}
            <Card>
              <CardHeader>
                <CardTitle>改善タイトル案</CardTitle>
                <CardDescription>AIが提案する改善後のタイトル（3パターン）</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {result.suggestions.map((suggestion, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-medium text-gray-500">案 {index + 1}</span>
                          <span className={`text-sm font-bold ${getScoreColor(suggestion.score)}`}>
                            スコア: {suggestion.score}
                          </span>
                          <span className="text-xs text-gray-400">
                            ({suggestion.title.length}文字)
                          </span>
                        </div>
                        <p className="font-medium text-gray-900 leading-relaxed">
                          {suggestion.title}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 bg-gray-50 rounded p-2">
                      💡 {suggestion.reason}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy(suggestion.title, index)}
                      >
                        {copiedIndex === index ? '✅ コピー済み' : '📋 コピー'}
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        onClick={() => handleUseSuggestion(suggestion.title)}
                      >
                        このタイトルで再分析
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* SEO改善ヒント */}
            <Card>
              <CardHeader>
                <CardTitle>SEO改善のヒント</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.tips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="text-blue-500 mt-0.5">▶</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
