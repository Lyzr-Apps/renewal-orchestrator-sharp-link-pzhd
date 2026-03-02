'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import Sidebar, { type NavScreen } from './sections/Sidebar'
import PipelineDashboard, { type Renewal } from './sections/PipelineDashboard'
import RenewalDetail from './sections/RenewalDetail'
import ComparisonCenter from './sections/ComparisonCenter'
import AuditTrail, { type AuditEntry } from './sections/AuditTrail'
import ScheduleManager from './sections/ScheduleManager'

const AGENT_IDS = {
  DATA_REQUEST: '69a57500059a4ee7c52aae19',
  DATA_INGESTION: '69a57500152e7c89c6797c45',
  ANALYSIS_COORDINATOR: '69a57532bea5c1e41fb859a0',
  SUBMISSION_QUOTING: '69a5750190d5dd3396dc8429',
  POST_BIND: '69a5750190d5dd3396dc842b',
  PIPELINE_MONITOR: '69a57532c127aac6679366cc',
} as const

const MOCK_RENEWALS: Renewal[] = [
  { id: '1', policyName: 'CGL-2024-0847', client: 'Meridian Technologies', coverageLines: ['General Liability', 'Umbrella'], stage: 'data_collection', slaTimer: 12, broker: 'Sarah Chen', urgency: 'green', expiryDate: '2026-06-15' },
  { id: '2', policyName: 'PROP-2024-1203', client: 'Apex Manufacturing', coverageLines: ['Property', 'Business Interruption'], stage: 'analysis', slaTimer: 3, broker: 'James Miller', urgency: 'amber', expiryDate: '2026-05-20' },
  { id: '3', policyName: 'WC-2024-0592', client: 'Pacific Logistics Inc', coverageLines: ['Workers Comp', 'Auto'], stage: 'submission', slaTimer: 1, broker: 'Maria Rodriguez', urgency: 'red', expiryDate: '2026-04-10' },
  { id: '4', policyName: 'PKG-2024-0334', client: 'Greenfield Properties', coverageLines: ['Property', 'GL', 'Umbrella'], stage: 'quoting', slaTimer: 8, broker: 'David Park', urgency: 'green', expiryDate: '2026-07-01' },
  { id: '5', policyName: 'AUTO-2024-0721', client: 'Swift Delivery Services', coverageLines: ['Commercial Auto', 'Cargo'], stage: 'post_bind', slaTimer: 2, broker: 'Sarah Chen', urgency: 'amber', expiryDate: '2026-04-30' },
]

const SAMPLE_AUDIT: AuditEntry[] = [
  { id: 'a1', timestamp: '2026-03-01 09:15', renewal: 'CGL-2024-0847', stage: 'data_collection', actionType: 'data_request', actor: 'Data Request Agent', description: 'Sent data request email to Meridian Technologies' },
  { id: 'a2', timestamp: '2026-02-28 14:30', renewal: 'PROP-2024-1203', stage: 'analysis', actionType: 'analysis', actor: 'Analysis Coordinator', description: 'Completed renewal analysis for Apex Manufacturing' },
  { id: 'a3', timestamp: '2026-02-28 11:00', renewal: 'WC-2024-0592', stage: 'submission', actionType: 'submission', actor: 'Submission Agent', description: 'Generated submission package for Pacific Logistics' },
  { id: 'a4', timestamp: '2026-02-27 16:45', renewal: 'PKG-2024-0334', stage: 'quoting', actionType: 'scan', actor: 'Pipeline Monitor', description: 'SLA warning: 8 days remaining for Greenfield Properties' },
  { id: 'a5', timestamp: '2026-02-27 10:00', renewal: 'AUTO-2024-0721', stage: 'post_bind', actionType: 'bind', actor: 'Post-Bind Agent', description: 'Bind processed for Swift Delivery Services' },
]

function parseAgentResponse(result: any) {
  if (!result?.success) return null
  const data = result.response?.result
  if (!data) return null
  if (typeof data === 'string') {
    try { return JSON.parse(data) } catch { return null }
  }
  return data
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

export default function Page() {
  const [activeScreen, setActiveScreen] = useState<NavScreen>('pipeline')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [selectedRenewal, setSelectedRenewal] = useState<Renewal | null>(null)
  const [showSampleData, setShowSampleData] = useState(false)
  const [renewals] = useState<Renewal[]>(MOCK_RENEWALS)
  const [statusMessage, setStatusMessage] = useState('')
  const [scheduleStatus, setScheduleStatus] = useState('')

  const [pipelineData, setPipelineData] = useState<any>(null)
  const [pipelineLoading, setPipelineLoading] = useState(false)
  const [dataRequestResponse, setDataRequestResponse] = useState<any>(null)
  const [ingestionResponse, setIngestionResponse] = useState<any>(null)
  const [analysisResponse, setAnalysisResponse] = useState<any>(null)
  const [submissionResponse, setSubmissionResponse] = useState<any>(null)
  const [postBindResponse, setPostBindResponse] = useState<any>(null)
  const [comparisonData, setComparisonData] = useState<any>(null)
  const [comparisonLoading, setComparisonLoading] = useState(false)
  const [loadingAgent, setLoadingAgent] = useState<string | null>(null)
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>(SAMPLE_AUDIT)

  const addAudit = useCallback((renewal: string, stage: string, actionType: string, actor: string, description: string) => {
    const entry: AuditEntry = {
      id: `a${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      renewal, stage, actionType, actor, description,
    }
    setAuditEntries(prev => [entry, ...prev])
  }, [])

  const handleRunPipelineScan = useCallback(async () => {
    setPipelineLoading(true)
    setActiveAgentId(AGENT_IDS.PIPELINE_MONITOR)
    setStatusMessage('Running pipeline scan...')
    try {
      const result = await callAIAgent('Scan all active renewals, check SLA timers, flag overdue items, and generate daily pipeline summary.', AGENT_IDS.PIPELINE_MONITOR)
      const data = parseAgentResponse(result)
      if (data) {
        setPipelineData(data)
        setStatusMessage('Pipeline scan complete')
        addAudit('All', 'pipeline', 'scan', 'Pipeline Monitor Agent', 'Completed daily pipeline scan')
      } else {
        setStatusMessage('Scan completed but no data returned')
      }
    } catch {
      setStatusMessage('Pipeline scan failed. Please try again.')
    }
    setPipelineLoading(false)
    setActiveAgentId(null)
  }, [addAudit])

  const handleSendDataRequest = useCallback(async (clientEmail: string, coverageLines: string, policyInfo: string) => {
    setLoadingAgent('data_request')
    setActiveAgentId(AGENT_IDS.DATA_REQUEST)
    setStatusMessage('Sending data request...')
    try {
      const message = `Send a data request email to ${clientEmail} for the following renewal. ${policyInfo}. Coverage lines: ${coverageLines}. Request all required documents for each coverage line.`
      const result = await callAIAgent(message, AGENT_IDS.DATA_REQUEST)
      const data = parseAgentResponse(result)
      if (data) {
        setDataRequestResponse(data)
        setStatusMessage('Data request sent successfully')
        addAudit(selectedRenewal?.policyName ?? 'Unknown', 'data_collection', 'data_request', 'Data Request Agent', `Sent data request to ${clientEmail}`)
      } else {
        setStatusMessage('Request sent but no confirmation data returned')
      }
    } catch {
      setStatusMessage('Failed to send data request')
    }
    setLoadingAgent(null)
    setActiveAgentId(null)
  }, [addAudit, selectedRenewal])

  const handleProcessDocuments = useCallback(async (files: File[]) => {
    setLoadingAgent('data_ingestion')
    setActiveAgentId(AGENT_IDS.DATA_INGESTION)
    setStatusMessage('Uploading and processing documents...')
    try {
      const uploadResult = await uploadFiles(files)
      const assetIds = Array.isArray(uploadResult?.asset_ids) ? uploadResult.asset_ids : []
      const message = `Process and validate the uploaded documents for policy ${selectedRenewal?.policyName ?? 'N/A'}, client ${selectedRenewal?.client ?? 'N/A'}. Coverage lines: ${selectedRenewal?.coverageLines?.join(', ') ?? 'N/A'}. Check completeness and flag gaps.`
      const result = await callAIAgent(message, AGENT_IDS.DATA_INGESTION, { assets: assetIds })
      const data = parseAgentResponse(result)
      if (data) {
        setIngestionResponse(data)
        setStatusMessage('Documents processed successfully')
        addAudit(selectedRenewal?.policyName ?? 'Unknown', 'data_collection', 'document_upload', 'Data Ingestion Agent', `Processed ${files.length} document(s)`)
      } else {
        setStatusMessage('Documents processed but no validation data returned')
      }
    } catch {
      setStatusMessage('Failed to process documents')
    }
    setLoadingAgent(null)
    setActiveAgentId(null)
  }, [addAudit, selectedRenewal])

  const handleRunAnalysis = useCallback(async (priorPremium: string, exposureDetails: string) => {
    setLoadingAgent('analysis')
    setActiveAgentId(AGENT_IDS.ANALYSIS_COORDINATOR)
    setStatusMessage('Running renewal analysis...')
    try {
      const message = `Analyze the renewal for policy ${selectedRenewal?.policyName ?? 'N/A'}, client ${selectedRenewal?.client ?? 'N/A'}. Coverage lines: ${selectedRenewal?.coverageLines?.join(', ') ?? 'N/A'}. Prior year premium: ${priorPremium || 'Not specified'}. Exposure details: ${exposureDetails || 'Not specified'}. Coordinate exposure analysis and market benchmarking. Produce a unified pricing outlook report.`
      const result = await callAIAgent(message, AGENT_IDS.ANALYSIS_COORDINATOR)
      const data = parseAgentResponse(result)
      if (data) {
        setAnalysisResponse(data)
        setStatusMessage('Analysis complete')
        addAudit(selectedRenewal?.policyName ?? 'Unknown', 'analysis', 'analysis', 'Analysis Coordinator', 'Completed renewal analysis and pricing outlook')
      } else {
        setStatusMessage('Analysis completed but no report returned')
      }
    } catch {
      setStatusMessage('Analysis failed. Please try again.')
    }
    setLoadingAgent(null)
    setActiveAgentId(null)
  }, [addAudit, selectedRenewal])

  const handleGenerateSubmissions = useCallback(async (policyInfo: string) => {
    setLoadingAgent('submission')
    setActiveAgentId(AGENT_IDS.SUBMISSION_QUOTING)
    setStatusMessage('Generating submission package...')
    try {
      const message = `Generate submission packages for policy ${selectedRenewal?.policyName ?? 'N/A'}, client ${selectedRenewal?.client ?? 'N/A'}. Coverage lines: ${selectedRenewal?.coverageLines?.join(', ') ?? 'N/A'}. Mode: submission. Additional info: ${policyInfo}`
      const result = await callAIAgent(message, AGENT_IDS.SUBMISSION_QUOTING)
      const data = parseAgentResponse(result)
      if (data) {
        setSubmissionResponse(data)
        setStatusMessage('Submissions generated')
        addAudit(selectedRenewal?.policyName ?? 'Unknown', 'submission', 'submission', 'Submission Agent', 'Generated submission package')
      } else {
        setStatusMessage('Submission generated but no data returned')
      }
    } catch {
      setStatusMessage('Failed to generate submissions')
    }
    setLoadingAgent(null)
    setActiveAgentId(null)
  }, [addAudit, selectedRenewal])

  const handleRunComparison = useCallback(async (policyInfo: string) => {
    setLoadingAgent('comparison')
    setActiveAgentId(AGENT_IDS.SUBMISSION_QUOTING)
    setStatusMessage('Building quote comparison...')
    try {
      const message = `Build a quote comparison matrix for policy ${selectedRenewal?.policyName ?? 'N/A'}. Mode: comparison. ${policyInfo}`
      const result = await callAIAgent(message, AGENT_IDS.SUBMISSION_QUOTING)
      const data = parseAgentResponse(result)
      if (data) {
        setSubmissionResponse(data)
        setStatusMessage('Comparison built')
      } else {
        setStatusMessage('Comparison built but no data returned')
      }
    } catch {
      setStatusMessage('Failed to build comparison')
    }
    setLoadingAgent(null)
    setActiveAgentId(null)
  }, [selectedRenewal])

  const handleComparisonCenter = useCallback(async (quotes: any[]) => {
    setComparisonLoading(true)
    setActiveAgentId(AGENT_IDS.SUBMISSION_QUOTING)
    setStatusMessage('Building comparison matrix...')
    try {
      const quotesText = quotes.map(q => `Carrier: ${q.carrier}, Premium: ${q.total_premium}, Coverage: ${q.coverage_breadth}, Deductibles: ${q.deductibles}, Exclusions: ${q.key_exclusions}, Rating: ${q.overall_rating}`).join('; ')
      const message = `Compare the following carrier quotes and provide a recommendation. Mode: comparison. Quotes: ${quotesText}`
      const result = await callAIAgent(message, AGENT_IDS.SUBMISSION_QUOTING)
      const data = parseAgentResponse(result)
      if (data) {
        setComparisonData(data)
        setStatusMessage('Comparison complete')
      } else {
        setStatusMessage('Comparison completed but no data returned')
      }
    } catch {
      setStatusMessage('Comparison failed. Please try again.')
    }
    setComparisonLoading(false)
    setActiveAgentId(null)
  }, [])

  const handleProcessBind = useCallback(async (carrier: string, effectiveDate: string, policyNumber: string) => {
    setLoadingAgent('post_bind')
    setActiveAgentId(AGENT_IDS.POST_BIND)
    setStatusMessage('Processing bind...')
    try {
      const message = `Process bind for policy ${policyNumber}, client ${selectedRenewal?.client ?? 'N/A'}. Carrier: ${carrier}. Effective date: ${effectiveDate}. Generate binder document, invoicing summary, and compliance archive.`
      const result = await callAIAgent(message, AGENT_IDS.POST_BIND)
      const data = parseAgentResponse(result)
      if (data) {
        setPostBindResponse(data)
        setStatusMessage('Bind processed successfully')
        addAudit(selectedRenewal?.policyName ?? 'Unknown', 'post_bind', 'bind', 'Post-Bind Agent', `Bind processed with ${carrier}`)
      } else {
        setStatusMessage('Bind processed but no confirmation returned')
      }
    } catch {
      setStatusMessage('Bind processing failed')
    }
    setLoadingAgent(null)
    setActiveAgentId(null)
  }, [addAudit, selectedRenewal])

  const handleViewRenewal = useCallback((renewal: Renewal) => {
    setSelectedRenewal(renewal)
    setActiveScreen('renewal')
    setDataRequestResponse(null)
    setIngestionResponse(null)
    setAnalysisResponse(null)
    setSubmissionResponse(null)
    setPostBindResponse(null)
    setStatusMessage('')
  }, [])

  const renewalAuditEntries = auditEntries.filter(e => !selectedRenewal || e.renewal === selectedRenewal.policyName)

  const samplePipelineData = {
    scan_timestamp: '2026-03-02T08:00:00Z',
    total_active_renewals: 5,
    renewals_by_stage: { data_collection: 1, analysis: 1, submission: 1, quoting: 1, post_bind: 1 },
    sla_status: {
      red_count: 1, amber_count: 2, green_count: 2,
      red_items: [{ policy: 'WC-2024-0592', client: 'Pacific Logistics Inc', stage: 'submission', days_overdue: 2, action_required: 'Escalate to senior broker' }],
      amber_items: [{ policy: 'PROP-2024-1203', client: 'Apex Manufacturing', stage: 'analysis', days_remaining: 3, risk_note: 'Analysis pending carrier response' }],
    },
    upcoming_expirations: { next_7_days: 1, next_14_days: 2, next_30_days: 4 },
    daily_summary: '**Pipeline Health:** 5 active renewals. 1 critical SLA breach requiring immediate attention.\n\n- WC-2024-0592: **2 days overdue** in submission stage\n- PROP-2024-1203: 3 days remaining, analysis in progress\n- All other renewals within SLA targets',
    escalation_emails_sent: 1,
  }

  const sampleDataRequest = {
    client_name: 'Meridian Technologies',
    policy_number: 'CGL-2024-0847',
    expiry_date: '2026-06-15',
    coverage_lines: [
      { line_name: 'General Liability', required_documents: ['Loss Runs', 'Financials', 'Applications'], deadline: '2026-04-15', priority: 'high' },
      { line_name: 'Umbrella', required_documents: ['Underlying Schedules', 'Claims History'], deadline: '2026-04-20', priority: 'medium' },
    ],
    email_subject: 'Renewal Data Request - CGL-2024-0847',
    email_body: 'Dear Meridian Technologies,\n\nYour commercial general liability and umbrella policies are approaching renewal on June 15, 2026. Please provide the following documents at your earliest convenience to ensure a smooth renewal process.',
    email_status: 'sent',
    follow_up_date: '2026-03-15',
  }

  const sampleAnalysis = {
    report_title: 'Renewal Analysis - Meridian Technologies',
    executive_summary: '**Overview:** Meridian Technologies presents a moderate renewal challenge with exposure growth in technology E&O and expanding operations.\n\n- Revenue increased 18% YoY, driving exposure growth\n- Claims frequency improved but severity increased\n- Market conditions for tech GL are firming at 5-8%',
    renewal_difficulty_rating: 6,
    recommended_strategy: 'Competitive Marketing with Incumbent Priority',
    exposure_summary: [
      { coverage_line: 'General Liability', exposure_change: '+12%', market_trend: 'Firming', combined_impact: 'Moderate increase expected', risk_level: 'medium' },
      { coverage_line: 'Umbrella', exposure_change: '+8%', market_trend: 'Stable', combined_impact: 'Minimal impact', risk_level: 'low' },
    ],
    premium_budget: { low_estimate: '$142,000', mid_estimate: '$158,000', high_estimate: '$175,000', prior_year_premium: '$135,000', projected_change_percent: '+12-17%' },
    client_talking_points: ['Revenue growth demonstrates business strength', 'Improved claims frequency shows risk management investment', 'Market firming requires proactive marketing strategy'],
    carrier_recommendations: ['Hartford - strong tech GL appetite', 'Travelers - competitive umbrella pricing', 'Chubb - broad form coverage preferred'],
    risk_alerts: ['Cyber exposure gap identified', 'New office location needs property review'],
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex bg-background text-foreground">
        <Sidebar
          activeScreen={activeScreen}
          onNavigate={setActiveScreen}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
          activeAgentId={activeAgentId}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center justify-end px-6 py-2 border-b border-border bg-card/50">
            <div className="flex items-center gap-2">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
              <Switch id="sample-toggle" checked={showSampleData} onCheckedChange={setShowSampleData} />
            </div>
          </div>

          {activeScreen === 'pipeline' && (
            <PipelineDashboard
              renewals={renewals}
              pipelineData={showSampleData ? samplePipelineData : pipelineData}
              loading={pipelineLoading}
              onRunScan={handleRunPipelineScan}
              onViewRenewal={handleViewRenewal}
            />
          )}

          {activeScreen === 'renewal' && (
            <RenewalDetail
              renewal={selectedRenewal}
              dataRequestResponse={showSampleData && !dataRequestResponse ? sampleDataRequest : dataRequestResponse}
              ingestionResponse={ingestionResponse}
              analysisResponse={showSampleData && !analysisResponse ? sampleAnalysis : analysisResponse}
              submissionResponse={submissionResponse}
              postBindResponse={postBindResponse}
              loadingAgent={loadingAgent}
              onSendDataRequest={handleSendDataRequest}
              onProcessDocuments={handleProcessDocuments}
              onRunAnalysis={handleRunAnalysis}
              onGenerateSubmissions={handleGenerateSubmissions}
              onRunComparison={handleRunComparison}
              onProcessBind={handleProcessBind}
              statusMessage={statusMessage}
              auditEntries={renewalAuditEntries}
            />
          )}

          {activeScreen === 'comparison' && (
            <ComparisonCenter
              comparisonData={comparisonData}
              loading={comparisonLoading}
              onRunComparison={handleComparisonCenter}
              statusMessage={statusMessage}
            />
          )}

          {activeScreen === 'audit' && (
            <AuditTrail entries={auditEntries} />
          )}

          {activeScreen === 'schedules' && (
            <ScheduleManager statusMessage={scheduleStatus} setStatusMessage={setScheduleStatus} />
          )}
        </div>
      </div>
    </ErrorBoundary>
  )
}
