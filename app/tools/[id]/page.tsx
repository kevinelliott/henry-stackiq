'use client'
import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { formatCurrency, daysUntil, renewalStatus, CATEGORIES, BILLING_CYCLES, STATUS_OPTIONS } from '@/lib/utils'
import { ArrowLeft, Save, Trash2, ExternalLink } from 'lucide-react'

export default function ToolDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '', category: '', url: '', cost_monthly: '', billing_cycle: 'monthly',
    renewal_date: '', owner_email: '', status: 'active', notes: '',
  })

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('tools').select('*').eq('id', id).single()
      if (data) setForm({
        name: data.name,
        category: data.category || '',
        url: data.url || '',
        cost_monthly: data.cost_monthly?.toString() || '',
        billing_cycle: data.billing_cycle,
        renewal_date: data.renewal_date || '',
        owner_email: data.owner_email || '',
        status: data.status,
        notes: data.notes || '',
      })
    }
    load()
  }, [id])

  function set(field: string, value: string) { setForm(f => ({ ...f, [field]: value })) }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const { error } = await supabase.from('tools').update({
      name: form.name,
      category: form.category || null,
      url: form.url || null,
      cost_monthly: form.cost_monthly ? parseFloat(form.cost_monthly) : null,
      billing_cycle: form.billing_cycle,
      renewal_date: form.renewal_date || null,
      owner_email: form.owner_email || null,
      status: form.status,
      notes: form.notes || null,
      updated_at: new Date().toISOString(),
    }).eq('id', id as string)
    setSaving(false)
    if (error) setError(error.message)
    else router.push('/tools')
  }

  async function handleDelete() {
    if (!confirm('Delete this tool?')) return
    setDeleting(true)
    await supabase.from('tools').delete().eq('id', id as string)
    router.push('/tools')
  }

  const days = daysUntil(form.renewal_date || null)
  const rs = renewalStatus(days)

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/tools" className="text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold">{form.name || 'Edit tool'}</h1>
        </div>
        <button onClick={handleDelete} disabled={deleting}
          className="flex items-center gap-2 text-red-400 hover:text-red-300 text-sm transition-colors">
          <Trash2 className="h-4 w-4" /> Delete
        </button>
      </div>

      {form.renewal_date && days !== null && days <= 30 && (
        <div className={`mb-4 px-4 py-3 rounded-lg border text-sm ${
          rs === 'urgent' ? 'bg-red-950 border-red-800 text-red-400' :
          rs === 'soon' ? 'bg-yellow-950 border-yellow-800 text-yellow-400' :
          'bg-blue-950 border-blue-800 text-blue-400'
        }`}>
          Renews {days === 0 ? 'today' : `in ${days} days`} on {new Date(form.renewal_date).toLocaleDateString()} — {formatCurrency(form.cost_monthly ? parseFloat(form.cost_monthly) : null)}/{form.billing_cycle}
        </div>
      )}

      <form onSubmit={handleSave} className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-5">
        {error && <div className="bg-red-950 border border-red-800 text-red-400 text-sm rounded-lg px-4 py-3">{error}</div>}
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Tool name *</label>
            <input required value={form.name} onChange={e => set('name', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Category</label>
            <select value={form.category} onChange={e => set('category', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500">
              <option value="">Select category</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Status</label>
            <select value={form.status} onChange={e => set('status', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500">
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Cost</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
              <input type="number" min="0" step="0.01" value={form.cost_monthly} onChange={e => set('cost_monthly', e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-7 pr-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Billing cycle</label>
            <select value={form.billing_cycle} onChange={e => set('billing_cycle', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500">
              {BILLING_CYCLES.map(b => <option key={b} value={b}>{b.charAt(0).toUpperCase() + b.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Renewal date</label>
            <input type="date" value={form.renewal_date} onChange={e => set('renewal_date', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Owner email</label>
            <input type="email" value={form.owner_email} onChange={e => set('owner_email', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Website URL</label>
            <input type="url" value={form.url} onChange={e => set('url', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Notes</label>
            <textarea rows={3} value={form.notes} onChange={e => set('notes', e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 resize-none" />
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors">
            <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save changes'}
          </button>
          <Link href="/tools" className="px-6 py-2.5 rounded-lg text-sm border border-gray-700 hover:border-gray-500 transition-colors">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
