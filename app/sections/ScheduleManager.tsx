'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { listSchedules, getSchedule, getScheduleLogs, pauseSchedule, resumeSchedule, cronToHuman, triggerScheduleNow } from '@/lib/scheduler'
import { HiOutlineClock, HiOutlinePlay, HiOutlineRefresh } from 'react-icons/hi'
import { cn } from '@/lib/utils'

interface ScheduleManagerProps {
  statusMessage: string
  setStatusMessage: (msg: string) => void
}

interface ScheduleItem {
  id: string
  agent_id: string
  cron_expression: string
  timezone: string
  is_active: boolean
  next_run_time: string | null
  last_run_at: string | null
  message: string
}

const SCHEDULE_NAMES: Record<string, string> = {
  '69a57500059a4ee7c52aae19': 'Data Request Agent',
  '69a57532c127aac6679366cc': 'Pipeline Monitor Agent',
}

export default function ScheduleManager({ statusMessage, setStatusMessage }: ScheduleManagerProps) {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([])
  const [logs, setLogs] = useState<Record<string, any[]>>({})
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState<string | null>(null)
  const [triggering, setTriggering] = useState<string | null>(null)

  const loadSchedules = useCallback(async () => {
    setLoading(true)
    try {
      const result = await listSchedules()
      if (result.success && Array.isArray(result.schedules)) {
        setSchedules(result.schedules as ScheduleItem[])
        for (const s of result.schedules) {
          const logsResult = await getScheduleLogs(s.id, { limit: 5 })
          if (logsResult.success && Array.isArray(logsResult.executions)) {
            setLogs(prev => ({ ...prev, [s.id]: logsResult.executions }))
          }
        }
      }
    } catch {
      setStatusMessage('Failed to load schedules')
    }
    setLoading(false)
  }, [setStatusMessage])

  useEffect(() => { loadSchedules() }, [loadSchedules])

  const handleToggle = async (scheduleId: string, currentlyActive: boolean) => {
    setToggling(scheduleId)
    try {
      if (currentlyActive) {
        await pauseSchedule(scheduleId)
        setStatusMessage('Schedule paused')
      } else {
        await resumeSchedule(scheduleId)
        setStatusMessage('Schedule activated')
      }
      await loadSchedules()
    } catch {
      setStatusMessage('Failed to toggle schedule')
    }
    setToggling(null)
  }

  const handleTrigger = async (scheduleId: string) => {
    setTriggering(scheduleId)
    try {
      const result = await triggerScheduleNow(scheduleId)
      if (result.success) {
        setStatusMessage('Schedule triggered successfully')
      } else {
        setStatusMessage(result.error ?? 'Failed to trigger')
      }
      await loadSchedules()
    } catch {
      setStatusMessage('Failed to trigger schedule')
    }
    setTriggering(null)
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Schedule Manager</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Manage automated agent schedules</p>
        </div>
        <Button onClick={loadSchedules} disabled={loading} variant="outline" className="border-border text-foreground">
          <HiOutlineRefresh className={cn('w-4 h-4 mr-2', loading && 'animate-spin')} /> Refresh
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          {statusMessage && (
            <div className="p-3 rounded-lg bg-[hsl(262,70%,50%)]/10 border border-[hsl(262,70%,50%)]/20 text-sm text-foreground">{statusMessage}</div>
          )}

          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-32 w-full bg-muted rounded-xl" />
              <Skeleton className="h-32 w-full bg-muted rounded-xl" />
            </div>
          ) : (
            <div className="space-y-4">
              {schedules.length === 0 && (
                <Card className="bg-card border-border shadow-md">
                  <CardContent className="p-8 text-center">
                    <HiOutlineClock className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-sm text-muted-foreground">No schedules found</p>
                  </CardContent>
                </Card>
              )}

              {schedules.map((s) => {
                const agentName = SCHEDULE_NAMES[s.agent_id] ?? 'Unknown Agent'
                const scheduleLogs = logs[s.id] ?? []
                return (
                  <Card key={s.id} className="bg-card border-border shadow-md">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={cn('w-2.5 h-2.5 rounded-full', s.is_active ? 'bg-green-400' : 'bg-muted-foreground/40')} />
                          <CardTitle className="text-base font-semibold">{agentName}</CardTitle>
                          <Badge variant={s.is_active ? 'default' : 'secondary'} className={cn(s.is_active ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-muted text-muted-foreground', 'text-[10px]')}>
                            {s.is_active ? 'Active' : 'Paused'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleTrigger(s.id)} disabled={triggering === s.id} className="border-border text-foreground text-xs">
                            <HiOutlinePlay className="w-3.5 h-3.5 mr-1" />
                            {triggering === s.id ? 'Running...' : 'Run Now'}
                          </Button>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">{s.is_active ? 'Active' : 'Paused'}</span>
                            <Switch checked={s.is_active} onCheckedChange={() => handleToggle(s.id, s.is_active)} disabled={toggling === s.id} />
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Schedule</p>
                          <p className="text-sm mt-0.5">{s.cron_expression ? cronToHuman(s.cron_expression) : 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Cron</p>
                          <p className="text-sm mt-0.5 font-mono">{s.cron_expression ?? 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Timezone</p>
                          <p className="text-sm mt-0.5">{s.timezone ?? 'N/A'}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Next Run</p>
                          <p className="text-sm mt-0.5">{s.next_run_time ?? 'N/A'}</p>
                        </div>
                      </div>

                      {scheduleLogs.length > 0 && (
                        <div>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold mb-2">Recent Executions</p>
                          <Table>
                            <TableHeader>
                              <TableRow className="border-border hover:bg-transparent">
                                <TableHead className="text-muted-foreground text-[10px]">Executed At</TableHead>
                                <TableHead className="text-muted-foreground text-[10px]">Status</TableHead>
                                <TableHead className="text-muted-foreground text-[10px]">Duration</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {scheduleLogs.map((log: any, i: number) => (
                                <TableRow key={i} className="border-border">
                                  <TableCell className="text-xs">{log?.executed_at ?? 'N/A'}</TableCell>
                                  <TableCell>
                                    <Badge variant="secondary" className={cn('text-[10px]', log?.success ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400')}>
                                      {log?.success ? 'Success' : 'Failed'}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="text-xs text-muted-foreground">Attempt {log?.attempt ?? 1}/{log?.max_attempts ?? 1}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
