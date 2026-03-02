'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { HiOutlineClipboardList, HiOutlineSearch, HiOutlineMail, HiOutlineDocumentText, HiOutlineChartBar, HiOutlineUpload, HiOutlineCheckCircle } from 'react-icons/hi'
import { cn } from '@/lib/utils'

export interface AuditEntry {
  id: string
  timestamp: string
  renewal: string
  stage: string
  actionType: string
  actor: string
  description: string
}

interface AuditTrailProps {
  entries: AuditEntry[]
}

const ACTION_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'data_request': HiOutlineMail,
  'document_upload': HiOutlineUpload,
  'analysis': HiOutlineChartBar,
  'submission': HiOutlineDocumentText,
  'bind': HiOutlineCheckCircle,
  'scan': HiOutlineSearch,
}

const ACTION_COLORS: Record<string, string> = {
  'data_request': 'bg-[hsl(262,75%,60%)]/10 text-[hsl(262,75%,60%)] border-[hsl(262,75%,60%)]/20',
  'document_upload': 'bg-[hsl(280,65%,55%)]/10 text-[hsl(280,65%,55%)] border-[hsl(280,65%,55%)]/20',
  'analysis': 'bg-[hsl(250,60%,60%)]/10 text-[hsl(250,60%,60%)] border-[hsl(250,60%,60%)]/20',
  'submission': 'bg-[hsl(290,55%,60%)]/10 text-[hsl(290,55%,60%)] border-[hsl(290,55%,60%)]/20',
  'bind': 'bg-green-500/10 text-green-400 border-green-500/20',
  'scan': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
}

export default function AuditTrail({ entries }: AuditTrailProps) {
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [filterStage, setFilterStage] = useState('all')

  const filtered = entries.filter(e => {
    const matchSearch = !search || e.renewal.toLowerCase().includes(search.toLowerCase()) || e.description.toLowerCase().includes(search.toLowerCase()) || e.actor.toLowerCase().includes(search.toLowerCase())
    const matchType = filterType === 'all' || e.actionType === filterType
    const matchStage = filterStage === 'all' || e.stage === filterStage
    return matchSearch && matchType && matchStage
  })

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Audit Trail</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Global activity log across all renewals</p>
        </div>
      </div>

      <div className="px-6 py-3 flex items-center gap-3 border-b border-border">
        <div className="relative flex-1 max-w-sm">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search renewals, actions..." className="pl-9 bg-input border-border" />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-40 bg-input border-border"><SelectValue placeholder="Action Type" /></SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="data_request">Data Request</SelectItem>
            <SelectItem value="document_upload">Upload</SelectItem>
            <SelectItem value="analysis">Analysis</SelectItem>
            <SelectItem value="submission">Submission</SelectItem>
            <SelectItem value="bind">Bind</SelectItem>
            <SelectItem value="scan">Scan</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStage} onValueChange={setFilterStage}>
          <SelectTrigger className="w-40 bg-input border-border"><SelectValue placeholder="Stage" /></SelectTrigger>
          <SelectContent className="bg-popover border-border">
            <SelectItem value="all">All Stages</SelectItem>
            <SelectItem value="data_collection">Data Collection</SelectItem>
            <SelectItem value="analysis">Analysis</SelectItem>
            <SelectItem value="submission">Submission</SelectItem>
            <SelectItem value="quoting">Quoting</SelectItem>
            <SelectItem value="post_bind">Post-Bind</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6">
          {filtered.length === 0 ? (
            <Card className="bg-card border-border shadow-md">
              <CardContent className="p-8 text-center">
                <HiOutlineClipboardList className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                <p className="text-sm text-muted-foreground">No audit entries match your filters</p>
              </CardContent>
            </Card>
          ) : (
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
              <div className="space-y-4">
                {filtered.map((entry) => {
                  const IconComp = ACTION_ICONS[entry.actionType] ?? HiOutlineClipboardList
                  const colorClass = ACTION_COLORS[entry.actionType] ?? 'bg-muted text-muted-foreground border-border'
                  return (
                    <div key={entry.id} className="relative pl-14">
                      <div className={cn('absolute left-4 top-3 w-5 h-5 rounded-full flex items-center justify-center border', colorClass)}>
                        <IconComp className="w-3 h-3" />
                      </div>
                      <Card className="bg-card border-border shadow-sm hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-semibold">{entry.renewal}</span>
                                <Badge variant="secondary" className="text-[10px]">{entry.stage}</Badge>
                              </div>
                              <p className="text-sm text-foreground">{entry.description}</p>
                              <p className="text-xs text-muted-foreground mt-1">by {entry.actor}</p>
                            </div>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">{entry.timestamp}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
