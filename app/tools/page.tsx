'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { formatCurrency, daysUntil, renewalStatus, CATEGORIES } from '@/lib/utils'
import { Plus, Search, Filter, ExternalLink } from 'lucide-react'

type Tool = {
  id: string
  name: string
  category: string | null
  url: string | null
  cost_monthly: number | null
  billing_cycle: string
  renewal_date: string | null
  owner_email: string | null
  status: string
  notes: string | null
}

export default function ToolsPage() {
  const [tools, setTools] = useState<Tool[]>([])
  const [filtered, setFiltered] = useState<Tool[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('active')
  const [loading, setLoading] = useState(true)
  const [orgId, setOrgId] = useState('')

  useEffect(() => { loadTools() }, [])

  async function loadTools() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: org } = await supabase.from('organizations').select('id').eq('owner_id', user.id).single()
    if (!org) { setLoading(false); return }
    setOrgId(org.id)
    const { data } = await supabase.from('tools').select('*').eq('org_id', org.id).order('name')
    setTools(data || [])
    setLoading(false)
  }

  useEffect(() => {
    let result = tools
    if (status) result = result.filter(t => t.status === status)
    if (category) result = result.filter(t => t.category === category)
    if (search) result = result.filter(t => t.name.toLowerCase().includes(search.toLowerCase()))
    setFiltered(result)
  }, [tools, search, category, status])

  const totalMonthly = filtered.filter(t => t.status === 'active').reduce((sum, t) => {
    const monthly = t.billing_cycle === 'annual' ? (t.cost_monthly || 0) / 12 : (t.cost_monthly || 0)
    return sum + monthly
  }, 0)

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="text-gray-500">Loading...</div></div>

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Tools</h1>
          <p className="text-gray-400 text-sm mt-1">{filtered.length} tools · {formatCurrency(totalMonthly)}/mo</p>
        </div>
        <Link href="/tools/new" className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
          <Plus className="h-4 w-4" /> Add tool
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search tools..."
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="evaluating">Evaluating</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select value={category} onChange={e => setCategory(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-16 text-center">
          <p className="text-gray-500 mb-4">No tools found.</p>
          <Link href="/tools/new" className="text-indigo-400 hover:text-indigo-300 text-sm">Add your first tool →</Link>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800 text-left">
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Tool</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Cost</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Renewal</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Owner</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filtered.map(tool => {
                const days = daysUntil(tool.renewal_date)
                const rs = renewalStatus(days)
                const renewalColor = rs === 'urgent' ? 'text-red-400' : rs === 'soon' ? 'text-yellow-400' : 'text-gray-400'
                const statusBadge = tool.status === 'active' ? 'bg-green-950 text-green-400' :
                  tool.status === 'evaluating' ? 'bg-yellow-950 text-yellow-400' : 'bg-gray-800 text-gray-400'
                return (
                  <tr key={tool.id} className="hover:bg-gray-800/40 transition-colors">
                    <td className="px-4 py-3">
                      <Link href={`/tools/${tool.id}`} className="font-medium text-sm hover:text-indigo-400 transition-colors">
                        {tool.name}
                      </Link>
                      {tool.url && (
                        <a href={tool.url} target="_blank" rel="noopener noreferrer" className="ml-2 text-gray-600 hover:text-gray-400">
                          <ExternalLink className="inline h-3 w-3" />
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-400">{tool.category || '—'}</td>
                    <td className="px-4 py-3 text-sm">
                      {tool.cost_monthly != null ? (
                        <span>{formatCurrency(tool.cost_monthly)}<span className="text-gray-500">/{tool.billing_cycle === 'annual' ? 'yr' : 'mo'}</span></span>
                      ) : '—'}
                    </td>
                    <td className={`px-4 py-3 text-sm ${renewalColor}`}>
                      {tool.renewal_date ? (
                        days !== null && days < 0 ? 'Expired' :
                        days === 0 ? 'Today' :
                        days !== null ? `${days}d` : tool.renewal_date
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-400">{tool.owner_email || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${statusBadge}`}>{tool.status}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
