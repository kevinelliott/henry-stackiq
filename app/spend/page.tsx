'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { formatCurrency } from '@/lib/utils'
import { TrendingDown, DollarSign } from 'lucide-react'

type Tool = {
  id: string
  name: string
  category: string | null
  cost_monthly: number | null
  billing_cycle: string
  status: string
}

type CategorySpend = { category: string; monthly: number; annual: number; count: number }

export default function SpendPage() {
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: org } = await supabase.from('organizations').select('id').eq('owner_id', user.id).single()
      if (!org) { setLoading(false); return }
      const { data } = await supabase.from('tools').select('*').eq('org_id', org.id).order('cost_monthly', { ascending: false })
      setTools(data || [])
      setLoading(false)
    }
    load()
  }, [])

  function getMonthly(t: Tool): number {
    if (!t.cost_monthly) return 0
    return t.billing_cycle === 'annual' ? t.cost_monthly / 12 : t.cost_monthly
  }

  const active = tools.filter(t => t.status === 'active')
  const totalMonthly = active.reduce((s, t) => s + getMonthly(t), 0)
  const totalAnnual = totalMonthly * 12

  // By category
  const byCategory: Record<string, CategorySpend> = {}
  active.forEach(t => {
    const cat = t.category || 'Uncategorized'
    if (!byCategory[cat]) byCategory[cat] = { category: cat, monthly: 0, annual: 0, count: 0 }
    byCategory[cat].monthly += getMonthly(t)
    byCategory[cat].annual += getMonthly(t) * 12
    byCategory[cat].count++
  })
  const categories = Object.values(byCategory).sort((a, b) => b.monthly - a.monthly)

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="text-gray-500">Loading...</div></div>

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-8">
        <TrendingDown className="h-6 w-6 text-indigo-400" />
        <div>
          <h1 className="text-2xl font-bold">Spend Analysis</h1>
          <p className="text-gray-400 text-sm">Track and optimize your SaaS spending</p>
        </div>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Monthly spend', value: formatCurrency(totalMonthly), sub: 'active tools only' },
          { label: 'Annual spend', value: formatCurrency(totalAnnual), sub: 'projected' },
          { label: 'Active tools', value: active.length, sub: `of ${tools.length} total` },
        ].map(s => (
          <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="text-xs text-gray-500 mb-2">{s.label}</div>
            <div className="text-3xl font-bold mb-1">{s.value}</div>
            <div className="text-xs text-gray-600">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* By category */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl">
          <div className="p-5 border-b border-gray-800">
            <h2 className="font-semibold text-sm">Spend by category</h2>
          </div>
          {categories.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No data yet</div>
          ) : (
            <div className="p-5 space-y-4">
              {categories.map(cat => {
                const pct = totalMonthly > 0 ? (cat.monthly / totalMonthly) * 100 : 0
                return (
                  <div key={cat.category}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm">{cat.category}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-gray-500">{cat.count} tools</span>
                        <span className="text-sm font-medium">{formatCurrency(cat.monthly)}/mo</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Top tools by cost */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl">
          <div className="p-5 border-b border-gray-800">
            <h2 className="font-semibold text-sm">Top tools by cost</h2>
          </div>
          {active.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-sm">No tools yet</div>
          ) : (
            <div className="divide-y divide-gray-800">
              {active.slice(0, 8).map((tool, i) => (
                <div key={tool.id} className="flex items-center gap-4 px-5 py-3">
                  <span className="text-xs text-gray-600 w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{tool.name}</div>
                    <div className="text-xs text-gray-500">{tool.category || 'Uncategorized'}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{formatCurrency(getMonthly(tool))}/mo</div>
                    <div className="text-xs text-gray-500">{formatCurrency(getMonthly(tool) * 12)}/yr</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
