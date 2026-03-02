'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { formatCurrency, daysUntil, renewalStatus } from '@/lib/utils'
import { Calendar, AlertTriangle, Clock, CheckCircle } from 'lucide-react'

type Tool = {
  id: string
  name: string
  category: string | null
  cost_monthly: number | null
  billing_cycle: string
  renewal_date: string | null
  owner_email: string | null
  status: string
}

export default function RenewalsPage() {
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data: org } = await supabase.from('organizations').select('id').eq('owner_id', user.id).single()
      if (!org) { setLoading(false); return }
      const { data } = await supabase.from('tools').select('*').eq('org_id', org.id).eq('status', 'active').not('renewal_date', 'is', null).order('renewal_date')
      setTools(data || [])
      setLoading(false)
    }
    load()
  }, [])

  const withDays = tools.map(t => ({ ...t, days: daysUntil(t.renewal_date) }))
  const expired = withDays.filter(t => (t.days || 0) < 0)
  const urgent = withDays.filter(t => t.days !== null && t.days >= 0 && t.days <= 7)
  const soon = withDays.filter(t => t.days !== null && t.days > 7 && t.days <= 30)
  const ok = withDays.filter(t => t.days !== null && t.days > 30)

  const sections = [
    { title: 'Overdue', items: expired, icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-950 border-red-800' },
    { title: 'Urgent (next 7 days)', items: urgent, icon: AlertTriangle, color: 'text-orange-400', bg: 'bg-orange-950 border-orange-800' },
    { title: 'Upcoming (30 days)', items: soon, icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-950 border-yellow-800' },
    { title: 'Future renewals', items: ok, icon: CheckCircle, color: 'text-green-400', bg: 'bg-gray-800 border-gray-700' },
  ]

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="text-gray-500">Loading...</div></div>

  return (
    <div className="p-8">
      <div className="flex items-center gap-3 mb-8">
        <Calendar className="h-6 w-6 text-indigo-400" />
        <div>
          <h1 className="text-2xl font-bold">Renewals</h1>
          <p className="text-gray-400 text-sm">{tools.length} tools with renewal dates tracked</p>
        </div>
      </div>

      {tools.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-16 text-center">
          <Calendar className="h-10 w-10 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No renewal dates set yet.</p>
          <Link href="/tools/new" className="text-indigo-400 hover:text-indigo-300 text-sm">Add a tool with a renewal date →</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {sections.map(section => section.items.length > 0 && (
            <div key={section.title}>
              <div className="flex items-center gap-2 mb-3">
                <section.icon className={`h-4 w-4 ${section.color}`} />
                <h2 className="font-semibold text-sm">{section.title}</h2>
                <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">{section.items.length}</span>
              </div>
              <div className={`border rounded-xl overflow-hidden ${section.bg}`}>
                <table className="w-full">
                  <tbody className="divide-y divide-gray-800/50">
                    {section.items.map(tool => (
                      <tr key={tool.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-5 py-3.5">
                          <Link href={`/tools/${tool.id}`} className="font-medium text-sm hover:text-indigo-400 transition-colors">{tool.name}</Link>
                          <div className="text-xs text-gray-500">{tool.category}</div>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-400">
                          {new Date(tool.renewal_date!).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="px-5 py-3.5 text-sm">
                          {tool.days === null ? '—' : tool.days < 0 ? `${Math.abs(tool.days)}d overdue` : tool.days === 0 ? 'Today' : `${tool.days} days`}
                        </td>
                        <td className="px-5 py-3.5 text-sm text-right font-medium">
                          {formatCurrency(tool.cost_monthly)}<span className="text-gray-500">/{tool.billing_cycle === 'annual' ? 'yr' : 'mo'}</span>
                        </td>
                        <td className="px-5 py-3.5 text-sm text-gray-400">{tool.owner_email || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
