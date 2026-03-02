'use client'

import React, { useState, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { HiOutlineMail, HiOutlineUpload, HiOutlineDocumentSearch, HiOutlineChartBar, HiOutlineCheck, HiOutlineExclamation } from 'react-icons/hi'
import { cn } from '@/lib/utils'

interface RenewalDetailProps {
  renewal: { id: string; policyName: string; client: string; coverageLines: string[]; stage: string; slaTimer: number; broker: string; urgency: string; expiryDate: string } | null
  dataRequestResponse: any | null
  ingestionResponse: any | null
  analysisResponse: any | null
  submissionResponse: any | null
  postBindResponse: any | null
  loadingAgent: string | null
  onSendDataRequest: (clientEmail: string, coverageLines: string, policyInfo: string) => void
  onProcessDocuments: (files: File[]) => void
  onRunAnalysis: (priorPremium: string, exposureDetails: string) => void
  onGenerateSubmissions: (policyInfo: string) => void
  onRunComparison: (policyInfo: string) => void
  onProcessBind: (carrier: string, effectiveDate: string, policyNumber: string) => void
  statusMessage: string
  auditEntries: any[]
}

const STAGES = ['data_collection', 'analysis', 'submission', 'quoting', 'post_bind']
const STAGE_LABELS: Record<string, string> = { data_collection: 'Data Collection', analysis: 'Analysis', submission: 'Submission', quoting: 'Quoting', post_bind: 'Post-Bind' }

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

export default function RenewalDetail({ renewal, dataRequestResponse, ingestionResponse, analysisResponse, submissionResponse, postBindResponse, loadingAgent, onSendDataRequest, onProcessDocuments, onRunAnalysis, onGenerateSubmissions, onRunComparison, onProcessBind, statusMessage, auditEntries }: RenewalDetailProps) {
  const [clientEmail, setClientEmail] = useState('')
  const [coverageInput, setCoverageInput] = useState('')
  const [priorPremium, setPriorPremium] = useState('')
  const [exposureDetails, setExposureDetails] = useState('')
  const [bindCarrier, setBindCarrier] = useState('')
  const [bindDate, setBindDate] = useState('')
  const [bindPolicyNum, setBindPolicyNum] = useState('')
  const [submissionInfo, setSubmissionInfo] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!renewal) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Card className="bg-card border-border shadow-md max-w-md">
          <CardContent className="p-8 text-center">
            <HiOutlineDocumentSearch className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-lg font-semibold mb-2">No Renewal Selected</h2>
            <p className="text-sm text-muted-foreground">Select a renewal from the Pipeline Dashboard to view its details and manage the renewal workflow.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentStageIdx = STAGES.indexOf(renewal.stage)
  const dr = dataRequestResponse
  const ing = ingestionResponse
  const an = analysisResponse
  const sub = submissionResponse
  const pb = postBindResponse

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold tracking-tight">{renewal.policyName}</h1>
              <Badge variant="secondary">{renewal.client}</Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">Expiry: {renewal.expiryDate} | Broker: {renewal.broker}</p>
          </div>
          {statusMessage && <p className="text-xs text-[hsl(262,75%,60%)]">{statusMessage}</p>}
        </div>
        <div className="flex items-center gap-1">
          {STAGES.map((s, i) => (
            <React.Fragment key={s}>
              <div className={cn('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all', i <= currentStageIdx ? 'bg-[hsl(262,70%,50%)] text-white' : 'bg-secondary text-muted-foreground')}>
                {i < currentStageIdx && <HiOutlineCheck className="w-3.5 h-3.5" />}
                {STAGE_LABELS[s]}
              </div>
              {i < STAGES.length - 1 && <div className={cn('w-4 h-0.5 rounded', i < currentStageIdx ? 'bg-[hsl(262,70%,50%)]' : 'bg-border')} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <Tabs defaultValue="data" className="flex-1 flex flex-col overflow-hidden">
        <div className="px-6 pt-2 border-b border-border">
          <TabsList className="bg-transparent gap-1">
            <TabsTrigger value="data" className="data-[state=active]:bg-secondary text-xs">Data Collection</TabsTrigger>
            <TabsTrigger value="analysis" className="data-[state=active]:bg-secondary text-xs">Analysis</TabsTrigger>
            <TabsTrigger value="submissions" className="data-[state=active]:bg-secondary text-xs">Submissions & Quotes</TabsTrigger>
            <TabsTrigger value="postbind" className="data-[state=active]:bg-secondary text-xs">Post-Bind</TabsTrigger>
            <TabsTrigger value="audit" className="data-[state=active]:bg-secondary text-xs">Audit Trail</TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          <TabsContent value="data" className="p-6 space-y-4 mt-0">
            <Card className="bg-card border-border shadow-md">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Send Data Request</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div><Label className="text-xs text-muted-foreground">Client Email *</Label><Input value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="client@company.com" type="email" className="mt-1 bg-input border-border" /></div>
                  <div><Label className="text-xs text-muted-foreground">Coverage Lines</Label><Input value={coverageInput} onChange={(e) => setCoverageInput(e.target.value)} placeholder="General Liability, Property" className="mt-1 bg-input border-border" /></div>
                </div>
                <Button onClick={() => onSendDataRequest(clientEmail, coverageInput || renewal.coverageLines.join(', '), `Policy: ${renewal.policyName}, Client: ${renewal.client}, Expiry: ${renewal.expiryDate}`)} disabled={loadingAgent === 'data_request' || !clientEmail} className="bg-[hsl(262,70%,50%)] hover:bg-[hsl(262,70%,45%)] text-white">
                  <HiOutlineMail className="w-4 h-4 mr-2" />{loadingAgent === 'data_request' ? 'Sending...' : 'Send Data Request'}
                </Button>
              </CardContent>
            </Card>

            {loadingAgent === 'data_request' && <Skeleton className="h-32 w-full bg-muted rounded-xl" />}

            {dr && (
              <Card className="bg-card border-border shadow-md">
                <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Data Request Sent</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Client</p><p className="text-sm">{dr?.client_name ?? 'N/A'}</p></div>
                    <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Policy</p><p className="text-sm">{dr?.policy_number ?? 'N/A'}</p></div>
                    <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Email Status</p><Badge variant="secondary" className="text-[10px]">{dr?.email_status ?? 'N/A'}</Badge></div>
                    <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Follow-up</p><p className="text-sm">{dr?.follow_up_date ?? 'N/A'}</p></div>
                  </div>
                  {dr?.email_subject && <div className="p-3 rounded-lg bg-secondary/50"><p className="text-xs font-semibold mb-1">Subject: {dr.email_subject}</p><p className="text-sm text-muted-foreground whitespace-pre-wrap">{dr?.email_body ?? ''}</p></div>}
                  {Array.isArray(dr?.coverage_lines) && dr.coverage_lines.map((cl: any, i: number) => (
                    <div key={i} className="p-3 rounded-lg border border-border space-y-1">
                      <div className="flex items-center justify-between"><span className="text-sm font-medium">{cl?.line_name ?? 'N/A'}</span><Badge variant={cl?.priority === 'high' ? 'destructive' : 'secondary'} className="text-[10px]">{cl?.priority ?? 'normal'}</Badge></div>
                      <p className="text-xs text-muted-foreground">Deadline: {cl?.deadline ?? 'N/A'}</p>
                      {Array.isArray(cl?.required_documents) && <div className="flex flex-wrap gap-1">{cl.required_documents.map((d: string, j: number) => <Badge key={j} variant="outline" className="text-[10px] border-border">{d}</Badge>)}</div>}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card className="bg-card border-border shadow-md">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Upload & Process Documents</CardTitle></CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-[hsl(262,70%,50%)]/50 transition-colors cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  <HiOutlineUpload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Click or drag files to upload</p>
                  <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) onProcessDocuments(Array.from(e.target.files)) }} />
                </div>
              </CardContent>
            </Card>

            {loadingAgent === 'data_ingestion' && <Skeleton className="h-32 w-full bg-muted rounded-xl" />}

            {ing && (
              <Card className="bg-card border-border shadow-md">
                <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Ingestion Results</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-3 gap-3">
                    <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Docs Processed</p><p className="text-2xl font-bold text-[hsl(262,75%,60%)]">{ing?.documents_processed ?? 0}</p></div>
                    <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Overall Completeness</p><p className="text-2xl font-bold text-[hsl(280,65%,55%)]">{ing?.overall_completeness ?? 0}%</p></div>
                    <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Gaps Found</p><p className="text-2xl font-bold text-amber-400">{ing?.gaps_found ?? 0}</p></div>
                  </div>
                  {Array.isArray(ing?.coverage_lines) && ing.coverage_lines.map((cl: any, i: number) => (
                    <div key={i} className="p-3 rounded-lg border border-border space-y-2">
                      <div className="flex items-center justify-between"><span className="text-sm font-medium">{cl?.line_name ?? 'N/A'}</span><Badge variant="secondary" className="text-[10px]">{cl?.status ?? 'N/A'}</Badge></div>
                      <div className="flex items-center gap-2"><Progress value={cl?.completeness_percent ?? 0} className="flex-1 h-2" /><span className="text-xs font-semibold">{cl?.completeness_percent ?? 0}%</span></div>
                      <p className="text-xs text-muted-foreground">{cl?.filled_fields ?? 0}/{cl?.required_fields ?? 0} fields</p>
                      {Array.isArray(cl?.missing_items) && cl.missing_items.length > 0 && <div className="flex flex-wrap gap-1">{cl.missing_items.map((m: string, j: number) => <Badge key={j} variant="destructive" className="text-[10px]">{m}</Badge>)}</div>}
                      {Array.isArray(cl?.data_quality_flags) && cl.data_quality_flags.length > 0 && <div className="flex flex-wrap gap-1">{cl.data_quality_flags.map((f: string, j: number) => <Badge key={j} variant="outline" className="text-[10px] border-amber-500/30 text-amber-400">{f}</Badge>)}</div>}
                    </div>
                  ))}
                  {ing?.validation_summary && <div className="p-3 rounded-lg bg-secondary/50">{renderMarkdown(ing.validation_summary)}</div>}
                  {ing?.follow_up_required && ing?.follow_up_email && <div className="p-3 rounded-lg border border-amber-500/20 bg-amber-500/5"><p className="text-xs font-semibold text-amber-400 mb-1">Follow-up Email Generated</p><p className="text-sm text-muted-foreground whitespace-pre-wrap">{ing.follow_up_email}</p></div>}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="analysis" className="p-6 space-y-4 mt-0">
            <Card className="bg-card border-border shadow-md">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Run Renewal Analysis</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div><Label className="text-xs text-muted-foreground">Prior Year Premium</Label><Input value={priorPremium} onChange={(e) => setPriorPremium(e.target.value)} placeholder="$150,000" className="mt-1 bg-input border-border" /></div>
                  <div><Label className="text-xs text-muted-foreground">Policy Info</Label><Input value={renewal.policyName} disabled className="mt-1 bg-input border-border opacity-60" /></div>
                </div>
                <div><Label className="text-xs text-muted-foreground">Exposure Details</Label><Textarea value={exposureDetails} onChange={(e) => setExposureDetails(e.target.value)} placeholder="Revenue growth, new locations, fleet changes..." rows={3} className="mt-1 bg-input border-border" /></div>
                <Button onClick={() => onRunAnalysis(priorPremium, exposureDetails)} disabled={loadingAgent === 'analysis'} className="bg-[hsl(262,70%,50%)] hover:bg-[hsl(262,70%,45%)] text-white">
                  <HiOutlineChartBar className="w-4 h-4 mr-2" />{loadingAgent === 'analysis' ? 'Analyzing...' : 'Run Analysis'}
                </Button>
              </CardContent>
            </Card>

            {loadingAgent === 'analysis' && <div className="space-y-3"><Skeleton className="h-4 w-3/4 bg-muted" /><Skeleton className="h-4 w-1/2 bg-muted" /><Skeleton className="h-32 w-full bg-muted rounded-xl" /></div>}

            {an && (
              <>
                <Card className="bg-card border-border shadow-md">
                  <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">{an?.report_title ?? 'Renewal Analysis Report'}</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2"><span className="text-xs text-muted-foreground">Difficulty:</span><Badge className={cn('text-sm px-3 py-1', (an?.renewal_difficulty_rating ?? 0) > 7 ? 'bg-red-500/20 text-red-400' : (an?.renewal_difficulty_rating ?? 0) > 4 ? 'bg-amber-500/20 text-amber-400' : 'bg-green-500/20 text-green-400')}>{an?.renewal_difficulty_rating ?? 'N/A'}/10</Badge></div>
                      <Badge variant="outline" className="border-[hsl(262,70%,50%)]/30 text-[hsl(262,75%,60%)]">{an?.recommended_strategy ?? 'N/A'}</Badge>
                    </div>
                    {an?.executive_summary && <div className="p-4 rounded-lg bg-secondary/50">{renderMarkdown(an.executive_summary)}</div>}
                  </CardContent>
                </Card>

                {Array.isArray(an?.exposure_summary) && an.exposure_summary.length > 0 && (
                  <Card className="bg-card border-border shadow-md">
                    <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Exposure Summary</CardTitle></CardHeader>
                    <CardContent className="p-0">
                      <Table><TableHeader><TableRow className="border-border hover:bg-transparent"><TableHead className="text-muted-foreground text-xs">Coverage Line</TableHead><TableHead className="text-muted-foreground text-xs">Exposure Change</TableHead><TableHead className="text-muted-foreground text-xs">Market Trend</TableHead><TableHead className="text-muted-foreground text-xs">Impact</TableHead><TableHead className="text-muted-foreground text-xs">Risk</TableHead></TableRow></TableHeader>
                        <TableBody>{an.exposure_summary.map((e: any, i: number) => (
                          <TableRow key={i} className="border-border"><TableCell className="text-sm font-medium">{e?.coverage_line ?? 'N/A'}</TableCell><TableCell className="text-sm">{e?.exposure_change ?? 'N/A'}</TableCell><TableCell className="text-sm">{e?.market_trend ?? 'N/A'}</TableCell><TableCell className="text-sm">{e?.combined_impact ?? 'N/A'}</TableCell><TableCell><Badge variant="secondary" className={cn('text-[10px]', e?.risk_level === 'high' ? 'bg-red-500/10 text-red-400' : e?.risk_level === 'medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-green-500/10 text-green-400')}>{e?.risk_level ?? 'N/A'}</Badge></TableCell></TableRow>
                        ))}</TableBody></Table>
                    </CardContent>
                  </Card>
                )}

                {an?.premium_budget && (
                  <Card className="bg-card border-border shadow-md">
                    <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Premium Budget Range</CardTitle></CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Low</p><p className="text-lg font-bold text-green-400">{an.premium_budget.low_estimate ?? 'N/A'}</p></div>
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Mid</p><p className="text-lg font-bold text-[hsl(262,75%,60%)]">{an.premium_budget.mid_estimate ?? 'N/A'}</p></div>
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">High</p><p className="text-lg font-bold text-red-400">{an.premium_budget.high_estimate ?? 'N/A'}</p></div>
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Prior Year</p><p className="text-lg font-bold">{an.premium_budget.prior_year_premium ?? 'N/A'}</p></div>
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Projected Change</p><p className="text-lg font-bold text-amber-400">{an.premium_budget.projected_change_percent ?? 'N/A'}</p></div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Array.isArray(an?.client_talking_points) && an.client_talking_points.length > 0 && (
                    <Card className="bg-card border-border shadow-md"><CardHeader className="pb-2"><CardTitle className="text-xs font-semibold">Client Talking Points</CardTitle></CardHeader><CardContent><ul className="space-y-1">{an.client_talking_points.map((p: string, i: number) => <li key={i} className="text-sm flex items-start gap-2"><HiOutlineCheck className="w-3.5 h-3.5 mt-0.5 text-green-400 flex-shrink-0" />{p}</li>)}</ul></CardContent></Card>
                  )}
                  {Array.isArray(an?.carrier_recommendations) && an.carrier_recommendations.length > 0 && (
                    <Card className="bg-card border-border shadow-md"><CardHeader className="pb-2"><CardTitle className="text-xs font-semibold">Carrier Recommendations</CardTitle></CardHeader><CardContent><ul className="space-y-1">{an.carrier_recommendations.map((c: string, i: number) => <li key={i} className="text-sm flex items-start gap-2"><span className="w-1.5 h-1.5 rounded-full bg-[hsl(262,75%,60%)] mt-1.5 flex-shrink-0" />{c}</li>)}</ul></CardContent></Card>
                  )}
                  {Array.isArray(an?.risk_alerts) && an.risk_alerts.length > 0 && (
                    <Card className="bg-card border-red-500/20 shadow-md"><CardHeader className="pb-2"><CardTitle className="text-xs font-semibold text-red-400">Risk Alerts</CardTitle></CardHeader><CardContent><ul className="space-y-1">{an.risk_alerts.map((r: string, i: number) => <li key={i} className="text-sm flex items-start gap-2"><HiOutlineExclamation className="w-3.5 h-3.5 mt-0.5 text-red-400 flex-shrink-0" />{r}</li>)}</ul></CardContent></Card>
                  )}
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="submissions" className="p-6 space-y-4 mt-0">
            <Card className="bg-card border-border shadow-md">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Generate Submission Package</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div><Label className="text-xs text-muted-foreground">Additional Policy Info</Label><Textarea value={submissionInfo} onChange={(e) => setSubmissionInfo(e.target.value)} placeholder="Named insured details, loss history notes, special conditions..." rows={3} className="mt-1 bg-input border-border" /></div>
                <div className="flex gap-2">
                  <Button onClick={() => onGenerateSubmissions(submissionInfo || `Policy: ${renewal.policyName}, Client: ${renewal.client}, Lines: ${renewal.coverageLines.join(', ')}`)} disabled={loadingAgent === 'submission'} className="bg-[hsl(262,70%,50%)] hover:bg-[hsl(262,70%,45%)] text-white">{loadingAgent === 'submission' ? 'Generating...' : 'Generate Submissions'}</Button>
                  <Button onClick={() => onRunComparison(submissionInfo || `Policy: ${renewal.policyName}`)} disabled={loadingAgent === 'comparison'} variant="outline" className="border-border text-foreground">{loadingAgent === 'comparison' ? 'Building...' : 'Build Comparison'}</Button>
                </div>
              </CardContent>
            </Card>

            {(loadingAgent === 'submission' || loadingAgent === 'comparison') && <Skeleton className="h-32 w-full bg-muted rounded-xl" />}

            {Array.isArray(sub?.recommended_carriers) && sub.recommended_carriers.length > 0 && (
              <Card className="bg-card border-border shadow-md">
                <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Recommended Carriers</CardTitle></CardHeader>
                <CardContent><div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {sub.recommended_carriers.map((c: any, i: number) => (
                    <div key={i} className="p-3 rounded-lg border border-border space-y-2">
                      <div className="flex items-center justify-between"><span className="text-sm font-semibold">{c?.carrier_name ?? 'N/A'}</span><Badge className="bg-[hsl(262,75%,60%)]/20 text-[hsl(262,75%,60%)] text-[10px]">Fit: {c?.fit_score ?? 0}/10</Badge></div>
                      <p className="text-xs text-muted-foreground">{c?.rationale ?? ''}</p>
                      {Array.isArray(c?.target_lines) && <div className="flex flex-wrap gap-1">{c.target_lines.map((l: string, j: number) => <Badge key={j} variant="secondary" className="text-[10px]">{l}</Badge>)}</div>}
                    </div>
                  ))}
                </div></CardContent>
              </Card>
            )}

            {sub?.submission_package && (
              <Card className="bg-card border-border shadow-md">
                <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Submission Package</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Named Insured</p><p className="text-sm">{sub.submission_package?.named_insured ?? 'N/A'}</p></div>
                    <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Policy Period</p><p className="text-sm">{sub.submission_package?.policy_period ?? 'N/A'}</p></div>
                  </div>
                  {Array.isArray(sub.submission_package?.lines_of_coverage) && <div className="flex flex-wrap gap-1">{sub.submission_package.lines_of_coverage.map((l: string, j: number) => <Badge key={j} variant="secondary" className="text-[10px]">{l}</Badge>)}</div>}
                  {sub.submission_package?.submission_narrative && <div className="p-3 rounded-lg bg-secondary/50">{renderMarkdown(sub.submission_package.submission_narrative)}</div>}
                  {sub.submission_package?.loss_summary && <div><p className="text-xs font-semibold mb-1">Loss Summary</p><p className="text-sm text-muted-foreground">{sub.submission_package.loss_summary}</p></div>}
                  {Array.isArray(sub.submission_package?.risk_highlights) && <div><p className="text-xs font-semibold mb-1">Risk Highlights</p><ul className="space-y-1">{sub.submission_package.risk_highlights.map((r: string, i: number) => <li key={i} className="text-sm flex items-start gap-2"><HiOutlineExclamation className="w-3.5 h-3.5 mt-0.5 text-amber-400 flex-shrink-0" />{r}</li>)}</ul></div>}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="postbind" className="p-6 space-y-4 mt-0">
            <Card className="bg-card border-border shadow-md">
              <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Process Bind</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div><Label className="text-xs text-muted-foreground">Carrier *</Label><Input value={bindCarrier} onChange={(e) => setBindCarrier(e.target.value)} placeholder="e.g. Hartford" className="mt-1 bg-input border-border" /></div>
                  <div><Label className="text-xs text-muted-foreground">Effective Date *</Label><Input value={bindDate} onChange={(e) => setBindDate(e.target.value)} type="date" className="mt-1 bg-input border-border" /></div>
                  <div><Label className="text-xs text-muted-foreground">Policy Number</Label><Input value={bindPolicyNum} onChange={(e) => setBindPolicyNum(e.target.value)} placeholder={renewal.policyName} className="mt-1 bg-input border-border" /></div>
                </div>
                <Button onClick={() => onProcessBind(bindCarrier, bindDate, bindPolicyNum || renewal.policyName)} disabled={loadingAgent === 'post_bind' || !bindCarrier || !bindDate} className="bg-[hsl(262,70%,50%)] hover:bg-[hsl(262,70%,45%)] text-white">{loadingAgent === 'post_bind' ? 'Processing...' : 'Process Bind'}</Button>
              </CardContent>
            </Card>

            {loadingAgent === 'post_bind' && <Skeleton className="h-32 w-full bg-muted rounded-xl" />}

            {pb && (
              <>
                <Card className="bg-card border-border shadow-md">
                  <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Bind Confirmation</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Policy</p><p className="text-sm">{pb?.policy_number ?? 'N/A'}</p></div>
                      <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Carrier</p><p className="text-sm">{pb?.carrier ?? 'N/A'}</p></div>
                      <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Bind Date</p><p className="text-sm">{pb?.bind_date ?? 'N/A'}</p></div>
                    </div>
                    <Badge className={cn('text-xs', pb?.status === 'complete' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400')}>{pb?.status ?? 'N/A'}</Badge>
                  </CardContent>
                </Card>

                {pb?.binder_document && (
                  <Card className="bg-card border-border shadow-md">
                    <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Binder Document</CardTitle></CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-3 gap-3">
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Named Insured</p><p className="text-sm">{pb.binder_document?.named_insured ?? 'N/A'}</p></div>
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Period</p><p className="text-sm">{pb.binder_document?.policy_period ?? 'N/A'}</p></div>
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Effective</p><p className="text-sm">{pb.binder_document?.effective_date ?? 'N/A'}</p></div>
                      </div>
                      {Array.isArray(pb.binder_document?.coverage_summary) && (
                        <Table><TableHeader><TableRow className="border-border hover:bg-transparent"><TableHead className="text-muted-foreground text-xs">Line</TableHead><TableHead className="text-muted-foreground text-xs">Limit</TableHead><TableHead className="text-muted-foreground text-xs">Deductible</TableHead><TableHead className="text-muted-foreground text-xs">Premium</TableHead></TableRow></TableHeader>
                          <TableBody>{pb.binder_document.coverage_summary.map((c: any, i: number) => <TableRow key={i} className="border-border"><TableCell className="text-sm">{c?.line ?? 'N/A'}</TableCell><TableCell className="text-sm">{c?.limit ?? 'N/A'}</TableCell><TableCell className="text-sm">{c?.deductible ?? 'N/A'}</TableCell><TableCell className="text-sm font-semibold text-[hsl(262,75%,60%)]">{c?.premium ?? 'N/A'}</TableCell></TableRow>)}</TableBody></Table>
                      )}
                      {Array.isArray(pb.binder_document?.special_conditions) && pb.binder_document.special_conditions.length > 0 && <div><p className="text-xs font-semibold mb-1">Special Conditions</p>{pb.binder_document.special_conditions.map((s: string, i: number) => <p key={i} className="text-sm text-muted-foreground">- {s}</p>)}</div>}
                    </CardContent>
                  </Card>
                )}

                {pb?.invoicing && (
                  <Card className="bg-card border-border shadow-md">
                    <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Invoicing</CardTitle></CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Total Premium</p><p className="text-lg font-bold text-[hsl(262,75%,60%)]">{pb.invoicing?.total_premium ?? 'N/A'}</p></div>
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Commission</p><p className="text-lg font-bold text-green-400">{pb.invoicing?.commission_amount ?? 'N/A'}</p></div>
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Taxes & Fees</p><p className="text-lg font-bold">{pb.invoicing?.taxes_and_fees ?? 'N/A'}</p></div>
                        <div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Payment Terms</p><p className="text-sm">{pb.invoicing?.payment_terms ?? 'N/A'}</p></div>
                      </div>
                      {Array.isArray(pb.invoicing?.installments) && pb.invoicing.installments.length > 0 && (
                        <Table><TableHeader><TableRow className="border-border hover:bg-transparent"><TableHead className="text-muted-foreground text-xs">Due Date</TableHead><TableHead className="text-muted-foreground text-xs">Amount</TableHead></TableRow></TableHeader>
                          <TableBody>{pb.invoicing.installments.map((inst: any, i: number) => <TableRow key={i} className="border-border"><TableCell className="text-sm">{inst?.due_date ?? 'N/A'}</TableCell><TableCell className="text-sm font-semibold">{inst?.amount ?? 'N/A'}</TableCell></TableRow>)}</TableBody></Table>
                      )}
                    </CardContent>
                  </Card>
                )}

                {pb?.compliance_archive && (
                  <Card className="bg-card border-border shadow-md">
                    <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Compliance Archive</CardTitle></CardHeader>
                    <CardContent className="space-y-2">
                      <div className="grid grid-cols-2 gap-3"><div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Documents</p><p className="text-sm">{pb.compliance_archive?.document_count ?? 0}</p></div><div><p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Archive ID</p><p className="text-sm font-mono text-xs">{pb.compliance_archive?.archive_id ?? 'N/A'}</p></div></div>
                      {Array.isArray(pb.compliance_archive?.compliance_checklist) && pb.compliance_archive.compliance_checklist.map((item: any, i: number) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded border border-border"><span className="text-sm">{item?.item ?? 'N/A'}</span><Badge variant="secondary" className={cn('text-[10px]', item?.status === 'complete' ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400')}>{item?.status ?? 'N/A'}</Badge></div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {Array.isArray(pb?.emails_sent) && pb.emails_sent.length > 0 && (
                  <Card className="bg-card border-border shadow-md">
                    <CardHeader className="pb-3"><CardTitle className="text-sm font-semibold">Emails Sent</CardTitle></CardHeader>
                    <CardContent><div className="space-y-1">{pb.emails_sent.map((e: string, i: number) => <p key={i} className="text-sm flex items-center gap-2"><HiOutlineMail className="w-3.5 h-3.5 text-muted-foreground" />{e}</p>)}</div></CardContent>
                  </Card>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="audit" className="p-6 mt-0">
            {auditEntries.length === 0 ? (
              <Card className="bg-card border-border shadow-md"><CardContent className="p-8 text-center"><p className="text-sm text-muted-foreground">No audit entries for this renewal yet</p></CardContent></Card>
            ) : (
              <div className="space-y-3">
                {auditEntries.map((entry: any) => (
                  <div key={entry.id} className="flex items-start gap-3 p-3 rounded-lg border border-border bg-card">
                    <div className="w-2 h-2 rounded-full bg-[hsl(262,75%,60%)] mt-1.5 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between"><span className="text-sm font-medium">{entry.description}</span><span className="text-xs text-muted-foreground">{entry.timestamp}</span></div>
                      <p className="text-xs text-muted-foreground mt-0.5">{entry.actor} - {entry.stage}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  )
}
