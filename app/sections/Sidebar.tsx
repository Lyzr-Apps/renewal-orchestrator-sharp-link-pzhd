'use client'

import { HiOutlineViewGrid, HiOutlineDocumentText, HiOutlineScale, HiOutlineClipboardList, HiOutlineClock, HiOutlineChevronLeft, HiOutlineChevronRight } from 'react-icons/hi'
import { cn } from '@/lib/utils'

export type NavScreen = 'pipeline' | 'renewal' | 'comparison' | 'audit' | 'schedules'

interface SidebarProps {
  activeScreen: NavScreen
  onNavigate: (screen: NavScreen) => void
  collapsed: boolean
  onToggleCollapse: () => void
  activeAgentId: string | null
}

const AGENTS = [
  { id: '69a57500059a4ee7c52aae19', name: 'Data Request' },
  { id: '69a57500152e7c89c6797c45', name: 'Data Ingestion' },
  { id: '69a57532bea5c1e41fb859a0', name: 'Analysis Coordinator' },
  { id: '69a5750190d5dd3396dc8429', name: 'Submission & Quoting' },
  { id: '69a5750190d5dd3396dc842b', name: 'Post-Bind' },
  { id: '69a57532c127aac6679366cc', name: 'Pipeline Monitor' },
]

const NAV_ITEMS: { screen: NavScreen; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { screen: 'pipeline', label: 'Pipeline Dashboard', icon: HiOutlineViewGrid },
  { screen: 'renewal', label: 'Renewal Detail', icon: HiOutlineDocumentText },
  { screen: 'comparison', label: 'Comparison Center', icon: HiOutlineScale },
  { screen: 'audit', label: 'Audit Trail', icon: HiOutlineClipboardList },
  { screen: 'schedules', label: 'Schedules', icon: HiOutlineClock },
]

export default function Sidebar({ activeScreen, onNavigate, collapsed, onToggleCollapse, activeAgentId }: SidebarProps) {
  return (
    <aside className={cn('flex flex-col h-screen border-r border-border bg-[hsl(270,30%,5%)] transition-all duration-300', collapsed ? 'w-16' : 'w-60')}>
      <div className="flex items-center justify-between p-4 border-b border-border">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[hsl(262,70%,50%)] flex items-center justify-center">
              <span className="text-white font-bold text-sm">RP</span>
            </div>
            <span className="font-bold text-foreground tracking-tight text-lg">RenewalPilot</span>
          </div>
        )}
        <button onClick={onToggleCollapse} className="p-1.5 rounded-md hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground">
          {collapsed ? <HiOutlineChevronRight className="w-4 h-4" /> : <HiOutlineChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 py-3 px-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeScreen === item.screen
          return (
            <button key={item.screen} onClick={() => onNavigate(item.screen)} className={cn('w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200', isActive ? 'bg-[hsl(262,70%,50%)] text-white shadow-md shadow-[hsl(262,70%,50%)]/20' : 'text-muted-foreground hover:text-foreground hover:bg-secondary')}>
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>

      {!collapsed && (
        <div className="p-3 border-t border-border">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2 px-2 font-semibold">Agent Status</p>
          <div className="space-y-1">
            {AGENTS.map((agent) => (
              <div key={agent.id} className="flex items-center gap-2 px-2 py-1">
                <div className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', activeAgentId === agent.id ? 'bg-green-400 animate-pulse' : 'bg-muted-foreground/40')} />
                <span className="text-xs text-muted-foreground truncate">{agent.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  )
}
