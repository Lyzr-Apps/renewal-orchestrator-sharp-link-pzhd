'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { HiOutlineEye, HiOutlineRefresh } from 'react-icons/hi'
import { cn } from '@/lib/utils'

export interface Renewal {
  id: string
  policyName: string
  client: string
  coverageLines: string[]
  stage: string
  slaTimer: number
  broker: string
  urgency: string
  expiryDate: string
}

interface PipelineMonitorResponse {
  scan_timestamp?: string
  total_active_renewals?: number
  renewals_by_stage?: { data_collection?: number; analysis?: number; submission?: number; quoting?: number; post_bind?: number }
  sla_status?: { red_count?: number; amber_count?: number; green_count?: number; red_items?: any[]; amber_items?: any[] }
  upcoming_expirations?: { next_7_days?: number; next_14_days?: number; next_30_days?: number }
  daily_summary?: string
  escalation_emails_sent?: number
}

interface PipelineDashboardProps {
  renewals: Renewal[]
  pipelineData: PipelineMonitorResponse | null
  loading: boolean
  onRunScan: () => void
  onViewRenewal: (renewal: Renewal) => void
}

const STAGE_MAP: Record<string, { label: string; color: string }> = {
  data_collection: { label: 'Data Collection', color: 'bg-[hsl(262,75%,60%)] text-white' },
  analysis: { label: 'Analysis', color: 'bg-[hsl(280,65%,55%)] text-white' },
  submission: { label: 'Submission', color: 'bg-[hsl(250,60%,60%)] text-white' },
  quoting: { label: 'Quoting', color: 'bg-[hsl(290,55%,60%)] text-white' },
  post_bind: { label: 'Post-Bind', color: 'bg-[hsl(240,55%,60%)] text-white' },
}

function slaColor(days: number) {
  if (days > 5) return 'text-green-400'
  if (days >= 2) return 'text-amber-400'
  return 'text-red-400'
}

function slaBg(days: number) {
  if (days > 5) return 'bg-green-400/10 border-green-400/20'
  if (days >= 2) return 'bg-amber-400/10 border-amber-400/20'
  return 'bg-red-400/10 border-red-400/20'
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{line.slice(2)}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{line}</p>
      })}
    </div>
  )
}

export default function PipelineDashboard({ renewals, pipelineData, loading, onRunScan, onViewRenewal }: PipelineDashboardProps) {
  const activeCount = pipelineData?.total_active_renewals ?? renewals.length
  const redCount = pipelineData?.sla_status?.red_count ?? renewals.filter(r => r.slaTimer < 2).length
  const avgDays = renewals.length > 0 ? Math.round(renewals.reduce((s, r) => s + r.slaTimer, 0) / renewals.length) : 0
  const completionRate = renewals.length > 0 ? Math.round((renewals.filter(r => r.stage === 'post_bind').length / renewals.length) * 100) : 0

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Pipeline Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Monitor all active commercial insurance renewals</p>
        </div>
        <Button onClick={onRunScan} disabled={loading} className="bg-[hsl(262,70%,50%)] hover:bg-[hsl(262,70%,45%)] text-white">
          <HiOutlineRefresh className={cn('w-4 h-4 mr-2', loading && 'animate-spin')} />
          {loading ? 'Scanning...' : 'Run Pipeline Scan'}
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-card border-border shadow-md">
              <CardContent className="pt-5 pb-4 px-5">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Active Renewals</p>
                <p className="text-3xl font-bold mt-1 text-[hsl(262,75%,60%)]">{activeCount}</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border shadow-md">
              <CardContent className="pt-5 pb-4 px-5">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Overdue (SLA Red)</p>
                <p className="text-3xl font-bold mt-1 text-red-400">{redCount}</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border shadow-md">
              <CardContent className="pt-5 pb-4 px-5">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Avg Days to Expiry</p>
                <p className="text-3xl font-bold mt-1 text-[hsl(280,65%,55%)]">{avgDays}</p>
              </CardContent>
            </Card>
            <Card className="bg-card border-border shadow-md">
              <CardContent className="pt-5 pb-4 px-5">
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Completion Rate</p>
                <p className="text-3xl font-bold mt-1 text-[hsl(250,60%,60%)]">{completionRate}%</p>
              </CardContent>
            </Card>
          </div>

          {pipelineData?.upcoming_expirations && (
            <Card className="bg-card border-border shadow-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Upcoming Expirations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-6">
                  <div><span className="text-2xl font-bold text-red-400">{pipelineData.upcoming_expirations.next_7_days ?? 0}</span><p className="text-xs text-muted-foreground">Next 7 days</p></div>
                  <div><span className="text-2xl font-bold text-amber-400">{pipelineData.upcoming_expirations.next_14_days ?? 0}</span><p className="text-xs text-muted-foreground">Next 14 days</p></div>
                  <div><span className="text-2xl font-bold text-green-400">{pipelineData.upcoming_expirations.next_30_days ?? 0}</span><p className="text-xs text-muted-foreground">Next 30 days</p></div>
                </div>
              </CardContent>
            </Card>
          )}

          {loading && (
            <Card className="bg-card border-border shadow-md">
              <CardContent className="p-6 space-y-3">
                <Skeleton className="h-4 w-3/4 bg-muted" />
                <Skeleton className="h-4 w-1/2 bg-muted" />
                <Skeleton className="h-4 w-2/3 bg-muted" />
              </CardContent>
            </Card>
          )}

          {pipelineData?.daily_summary && (
            <Card className="bg-card border-border shadow-md">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Daily Summary</CardTitle></CardHeader>
              <CardContent>{renderMarkdown(pipelineData.daily_summary)}</CardContent>
            </Card>
          )}

          {Array.isArray(pipelineData?.sla_status?.red_items) && (pipelineData?.sla_status?.red_items?.length ?? 0) > 0 && (
            <Card className="bg-card border-red-500/30 shadow-md">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold text-red-400">SLA Red Items - Immediate Action Required</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {pipelineData!.sla_status!.red_items!.map((item: any, i: number) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-red-500/5 border border-red-500/10">
                      <div>
                        <p className="text-sm font-medium">{item?.policy ?? 'N/A'} - {item?.client ?? 'N/A'}</p>
                        <p className="text-xs text-muted-foreground">Stage: {item?.stage ?? 'N/A'} | {item?.days_overdue ?? 0} days overdue</p>
                      </div>
                      <p className="text-xs text-red-400">{item?.action_required ?? ''}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="bg-card border-border shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Renewal Pipeline</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground text-xs">Policy</TableHead>
                    <TableHead className="text-muted-foreground text-xs">Client</TableHead>
                    <TableHead className="text-muted-foreground text-xs">Coverage Lines</TableHead>
                    <TableHead className="text-muted-foreground text-xs">Stage</TableHead>
                    <TableHead className="text-muted-foreground text-xs">SLA Timer</TableHead>
                    <TableHead className="text-muted-foreground text-xs">Broker</TableHead>
                    <TableHead className="text-muted-foreground text-xs">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {renewals.map((r) => {
                    const stageInfo = STAGE_MAP[r.stage] ?? { label: r.stage, color: 'bg-muted text-foreground' }
                    return (
                      <TableRow key={r.id} className="border-border hover:bg-secondary/50 cursor-pointer" onClick={() => onViewRenewal(r)}>
                        <TableCell className="font-medium text-sm">{r.policyName}</TableCell>
                        <TableCell className="text-sm">{r.client}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {r.coverageLines.map((cl, i) => (
                              <Badge key={i} variant="secondary" className="text-[10px] px-1.5 py-0">{cl}</Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell><Badge className={cn('text-[10px] px-2 py-0.5 border-0', stageInfo.color)}>{stageInfo.label}</Badge></TableCell>
                        <TableCell>
                          <span className={cn('text-sm font-semibold px-2 py-0.5 rounded-md border', slaBg(r.slaTimer), slaColor(r.slaTimer))}>{r.slaTimer}d</span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{r.broker}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <button onClick={(e) => { e.stopPropagation(); onViewRenewal(r) }} className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"><HiOutlineEye className="w-4 h-4" /></button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  )
}
