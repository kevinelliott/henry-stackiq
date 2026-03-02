'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { PLANS } from '@/lib/stripe'
import { Settings, CreditCard, Check } from 'lucide-react'

export default function SettingsPage() {
  const [org, setOrg] = useState<any>(null)
  const [orgName, setOrgName] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('organizations').select('*').eq('owner_id', user.id).single()
      if (data) { setOrg(data); setOrgName(data.name) }
    }
    load()
  }, [])

  async function saveName(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await supabase.from('organizations').update({ name: orgName }).eq('id', org.id)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function startBilling(plan: 'starter' | 'growth') {
    const res = await fetch('/api/billing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan }),
    })
    const data = await res.json()
    if (data.url) window.location.href = data.url
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-3 mb-8">
        <Settings className="h-6 w-6 text-indigo-400" />
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      {/* Org settings */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
        <h2 className="font-semibold mb-4">Organization</h2>
        <form onSubmit={saveName} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">Company name</label>
            <input value={orgName} onChange={e => setOrgName(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500" />
          </div>
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            {saved ? <><Check className="h-4 w-4" /> Saved</> : saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </div>

      {/* Plan */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Plan</h2>
          <CreditCard className="h-4 w-4 text-gray-500" />
        </div>
        <div className="text-sm text-gray-400 mb-6">
          Current plan: <span className="text-white font-medium capitalize">{org?.plan || 'free'}</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {(['starter', 'growth'] as const).map(plan => {
            const p = PLANS[plan]
            const current = org?.plan === plan
            return (
              <div key={plan} className={`border rounded-xl p-5 ${current ? 'border-indigo-500 bg-indigo-950' : 'border-gray-700'}`}>
                <div className="font-semibold mb-1">{p.name}</div>
                <div className="text-2xl font-bold mb-3">${p.price}<span className="text-sm text-gray-500 font-normal">/mo</span></div>
                <ul className="space-y-1.5 mb-5">
                  {p.features.map(f => (
                    <li key={f} className="text-xs text-gray-400 flex items-center gap-2">
                      <Check className="h-3 w-3 text-indigo-400 shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => !current && startBilling(plan)}
                  disabled={current}
                  className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${
                    current
                      ? 'bg-indigo-600 text-white cursor-default'
                      : 'border border-gray-600 hover:border-indigo-500 hover:text-indigo-400'
                  }`}
                >
                  {current ? 'Current plan' : `Upgrade to ${p.name}`}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
