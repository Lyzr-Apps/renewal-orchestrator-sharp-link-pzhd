'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { HiOutlineScale, HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi'
import { cn } from '@/lib/utils'

interface QuoteEntry {
  carrier: string
  total_premium: string
  coverage_breadth: string
  deductibles: string
  key_exclusions: string
  overall_rating: string
}

interface ComparisonCenterProps {
  comparisonData: any | null
  loading: boolean
  onRunComparison: (quotes: QuoteEntry[]) => void
  statusMessage: string
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{line}</p>
      })}
    </div>
  )
}

const EMPTY_QUOTE: QuoteEntry = { carrier: '', total_premium: '', coverage_breadth: '', deductibles: '', key_exclusions: '', overall_rating: '' }

export default function ComparisonCenter({ comparisonData, loading, onRunComparison, statusMessage }: ComparisonCenterProps) {
  const [quotes, setQuotes] = useState<QuoteEntry[]>([{ ...EMPTY_QUOTE }, { ...EMPTY_QUOTE }])

  const updateQuote = (idx: number, field: keyof QuoteEntry, value: string) => {
    setQuotes(prev => prev.map((q, i) => i === idx ? { ...q, [field]: value } : q))
  }

  const addQuote = () => setQuotes(prev => [...prev, { ...EMPTY_QUOTE }])
  const removeQuote = (idx: number) => setQuotes(prev => prev.filter((_, i) => i !== idx))

  const matrix = Array.isArray(comparisonData?.quote_comparison?.comparison_matrix) ? comparisonData.quote_comparison.comparison_matrix : []

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Comparison Center</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Compare carrier quotes side-by-side</p>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          <Card className="bg-card border-border shadow-md">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Enter Carrier Quotes</CardTitle>
                <Button size="sm" variant="outline" onClick={addQuote} className="border-border text-foreground">
                  <HiOutlinePlus className="w-4 h-4 mr-1" /> Add Carrier
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {quotes.map((q, idx) => (
                  <div key={idx} className="p-4 rounded-lg border border-border bg-secondary/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-muted-foreground uppercase">Carrier {idx + 1}</span>
                      {quotes.length > 2 && (
                        <button onClick={() => removeQuote(idx)} className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-red-400 transition-colors">
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      <div>
                        <Label className="text-xs text-muted-foreground">Carrier Name *</Label>
                        <Input value={q.carrier} onChange={(e) => updateQuote(idx, 'carrier', e.target.value)} placeholder="e.g. Hartford" className="mt-1 bg-input border-border" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Total Premium *</Label>
                        <Input value={q.total_premium} onChange={(e) => updateQuote(idx, 'total_premium', e.target.value)} placeholder="e.g. $125,000" className="mt-1 bg-input border-border" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Coverage Breadth</Label>
                        <Input value={q.coverage_breadth} onChange={(e) => updateQuote(idx, 'coverage_breadth', e.target.value)} placeholder="Broad / Standard" className="mt-1 bg-input border-border" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Deductibles</Label>
                        <Input value={q.deductibles} onChange={(e) => updateQuote(idx, 'deductibles', e.target.value)} placeholder="e.g. $10,000" className="mt-1 bg-input border-border" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Key Exclusions</Label>
                        <Input value={q.key_exclusions} onChange={(e) => updateQuote(idx, 'key_exclusions', e.target.value)} placeholder="Comma-separated" className="mt-1 bg-input border-border" />
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground">Rating</Label>
                        <Input value={q.overall_rating} onChange={(e) => updateQuote(idx, 'overall_rating', e.target.value)} placeholder="A+ / A / B+" className="mt-1 bg-input border-border" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Button onClick={() => onRunComparison(quotes)} disabled={loading || quotes.some(q => !q.carrier || !q.total_premium)} className="bg-[hsl(262,70%,50%)] hover:bg-[hsl(262,70%,45%)] text-white">
                  <HiOutlineScale className="w-4 h-4 mr-2" />
                  {loading ? 'Building Comparison...' : 'Build Comparison'}
                </Button>
                {statusMessage && <p className="text-xs text-muted-foreground">{statusMessage}</p>}
              </div>
            </CardContent>
          </Card>

          {loading && (
            <Card className="bg-card border-border shadow-md"><CardContent className="p-6 space-y-3"><Skeleton className="h-4 w-3/4 bg-muted" /><Skeleton className="h-4 w-1/2 bg-muted" /><Skeleton className="h-4 w-2/3 bg-muted" /></CardContent></Card>
          )}

          {matrix.length > 0 && (
            <Card className="bg-card border-border shadow-md">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Quote Comparison Matrix</CardTitle></CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="text-muted-foreground text-xs">Carrier</TableHead>
                      <TableHead className="text-muted-foreground text-xs">Premium</TableHead>
                      <TableHead className="text-muted-foreground text-xs">Coverage Breadth</TableHead>
                      <TableHead className="text-muted-foreground text-xs">Deductibles</TableHead>
                      <TableHead className="text-muted-foreground text-xs">Key Exclusions</TableHead>
                      <TableHead className="text-muted-foreground text-xs">Rating</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {matrix.map((row: any, i: number) => (
                      <TableRow key={i} className="border-border">
                        <TableCell className="font-medium text-sm">{row?.carrier ?? 'N/A'}</TableCell>
                        <TableCell className="text-sm font-semibold text-[hsl(262,75%,60%)]">{row?.total_premium ?? 'N/A'}</TableCell>
                        <TableCell className="text-sm">{row?.coverage_breadth ?? 'N/A'}</TableCell>
                        <TableCell className="text-sm">{row?.deductibles ?? 'N/A'}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {Array.isArray(row?.key_exclusions) ? row.key_exclusions.map((ex: string, j: number) => (
                              <Badge key={j} variant="secondary" className="text-[10px]">{ex}</Badge>
                            )) : <span className="text-sm text-muted-foreground">{row?.key_exclusions ?? 'N/A'}</span>}
                          </div>
                        </TableCell>
                        <TableCell><Badge variant="outline" className="border-border text-foreground">{row?.overall_rating ?? 'N/A'}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          {comparisonData?.quote_comparison?.recommended_option && (
            <Card className="bg-card border-[hsl(262,70%,50%)]/30 shadow-md">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-[hsl(262,75%,60%)]">Recommended Option</CardTitle></CardHeader>
              <CardContent>
                <p className="text-base font-semibold mb-2">{comparisonData.quote_comparison.recommended_option}</p>
                {comparisonData.quote_comparison?.recommendation_narrative && renderMarkdown(comparisonData.quote_comparison.recommendation_narrative)}
              </CardContent>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
