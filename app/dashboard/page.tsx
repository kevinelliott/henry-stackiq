'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { formatCurrency, daysUntil, renewalStatus } from '@/lib/utils'
import { Package, TrendingDown, AlertTriangle, Bell, Plus, ChevronRight } from 'lucide-react'

type Tool = {
  id: string
  name: string
  category: string | null
  cost_monthly: number | null
  billing_cycle: string
  renewal_date: string | null
  status: string
  owner_email: string | null
}

export default function DashboardPage() {
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [orgName, setOrgName] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: org } = await supabase
      .from('organizations')
      .select('*')
      .eq('owner_id', user.id)
      .single()

    if (org) {
      setOrgName(org.name)
      const { data: toolData } = await supabase
        .from('tools')
        .select('*')
        .eq('org_id', org.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
      setTools(toolData || [])
    }
    setLoading(false)
  }

  const activeTools = tools.filter(t => t.status === 'active')
  const totalMonthly = activeTools.reduce((sum, t) => {
    const monthly = t.billing_cycle === 'annual' ? (t.cost_monthly || 0) / 12 : (t.cost_monthly || 0)
    return sum + monthly
  }, 0)

  const upcoming = tools
    .filter(t => t.renewal_date)
    .map(t => ({ ...t, days: daysUntil(t.renewal_date) }))
    .filter(t => t.days !== null && t.days >= 0 && t.days <= 30)
    .sort((a, b) => (a.days || 0) - (b.days || 0))

  const urgent = upcoming.filter(t => (t.days || 0) <= 7)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">{orgName || 'Your'} Stack</h1>
          <p className="text-gray-400 text-sm mt-1">Overview of all your SaaS tools</p>
        </div>
        <Link href="/tools/new" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus className="h-4 w-4" /> Add tool
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { icon: Package, label: 'Active tools', value: activeTools.length, color: 'text-blue-400' },
          { icon: TrendingDown, label: 'Monthly spend', value: formatCurrency(totalMonthly), color: 'text-green-400' },
          { icon: TrendingDown, label: 'Annual spend', value: formatCurrency(totalMonthly * 12), color: 'text-purple-400' },
          { icon: AlertTriangle, label: 'Urgent renewals', value: urgent.length, color: 'text-red-400' },
        ].map(stat => (
          <div key={stat.label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
              <span className="text-xs text-gray-500">{stat.label}</span>
            </div>
            <div className="text-2xl font-bold">{stat.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Upcoming renewals */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl">
          <div className="flex items-center justify-between p-5 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-400" />
              <h2 className="font-semibold text-sm">Upcoming renewals</h2>
            </div>
            <Link href="/renewals" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              View all <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No renewals in the next 30 days</div>
          ) : (
            <div className="divide-y divide-gray-800">
              {upcoming.slice(0, 5).map(tool => {
                const status = renewalStatus(tool.days)
                const statusColor = status === 'urgent' ? 'text-red-400 bg-red-950' : status === 'soon' ? 'text-yellow-400 bg-yellow-950' : 'text-green-400 bg-green-950'
                return (
                  <div key={tool.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <div className="text-sm font-medium">{tool.name}</div>
                      <div className="text-xs text-gray-500">{tool.category}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium">{formatCurrency(tool.cost_monthly)}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor}`}>
                        {tool.days === 0 ? 'Today' : `${tool.days}d`}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent tools */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl">
          <div className="flex items-center justify-between p-5 border-b border-gray-800">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-indigo-400" />
              <h2 className="font-semibold text-sm">Recent tools</h2>
            </div>
            <Link href="/tools" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              View all <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
          {tools.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500 text-sm mb-4">No tools yet. Add your first tool to get started.</p>
              <Link href="/tools/new" className="text-indigo-400 hover:text-indigo-300 text-sm">
                Add a tool →
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-800">
              {tools.slice(0, 5).map(tool => (
                <Link key={tool.id} href={`/tools/${tool.id}`} className="flex items-center justify-between px-5 py-3 hover:bg-gray-800/50 transition-colors">
                  <div>
                    <div className="text-sm font-medium">{tool.name}</div>
                    <div className="text-xs text-gray-500">{tool.category || 'Uncategorized'}</div>
                  </div>
                  <div className="text-sm font-medium text-gray-300">{formatCurrency(tool.cost_monthly)}<span className="text-gray-500 text-xs">/mo</span></div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
