import Link from 'next/link'
import { Layers, TrendingDown, Bell, Shield, ChevronRight, Check } from 'lucide-react'
import { PLANS } from '@/lib/stripe'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Nav */}
      <nav className="border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="h-6 w-6 text-indigo-400" />
          <span className="font-bold text-xl">StackIQ</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-gray-400 hover:text-white text-sm transition-colors">Sign in</Link>
          <Link href="/signup" className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            Get started free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-indigo-950 border border-indigo-800 rounded-full px-4 py-1.5 text-sm text-indigo-300 mb-8">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
          Stop overpaying for software you forgot you had
        </div>
        <h1 className="text-5xl font-bold tracking-tight mb-6 bg-gradient-to-br from-white to-gray-400 bg-clip-text text-transparent">
          Your entire SaaS stack,<br />under control
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
          Track every tool, every cost, every renewal date. Get alerted before you're charged for something you no longer need. The average team saves $8,400/year.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/signup" className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3 rounded-lg font-medium text-lg flex items-center gap-2 transition-colors">
            Start for free <ChevronRight className="h-5 w-5" />
          </Link>
          <Link href="/login" className="text-gray-400 hover:text-white px-6 py-3 rounded-lg border border-gray-700 hover:border-gray-500 text-lg transition-colors">
            Sign in
          </Link>
        </div>
        <p className="text-sm text-gray-500 mt-4">Free for up to 10 tools. No credit card required.</p>
      </section>

      {/* Stats */}
      <section className="border-y border-gray-800 py-12">
        <div className="max-w-4xl mx-auto px-6 grid grid-cols-3 gap-8 text-center">
          {[
            { value: '$8,400', label: 'Avg. annual savings found' },
            { value: '40+', label: 'SaaS tools per company avg.' },
            { value: '68%', label: 'Teams have zombie subscriptions' },
          ].map(s => (
            <div key={s.label}>
              <div className="text-3xl font-bold text-indigo-400 mb-1">{s.value}</div>
              <div className="text-sm text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-24">
        <h2 className="text-3xl font-bold text-center mb-4">Everything you need to own your stack</h2>
        <p className="text-gray-400 text-center mb-16">No more spreadsheets. No more surprise charges.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              icon: Layers,
              title: 'Full stack inventory',
              desc: 'Catalog every SaaS tool with cost, category, owner, and status. Import from CSV or add one by one.',
            },
            {
              icon: TrendingDown,
              title: 'Spend analytics',
              desc: 'See total monthly and annual spend by category, team, or status. Find duplicate tools and zombie subscriptions instantly.',
            },
            {
              icon: Bell,
              title: 'Renewal alerts',
              desc: 'Get email alerts 30, 14, and 7 days before any renewal. Never get auto-charged for something you wanted to cancel.',
            },
            {
              icon: Shield,
              title: 'Vendor contacts',
              desc: 'Store vendor contacts, contract terms, and notes. Know exactly who to call when you need to cancel or negotiate.',
            },
          ].map(f => (
            <div key={f.title} className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-colors">
              <div className="w-10 h-10 bg-indigo-950 rounded-lg flex items-center justify-center mb-4">
                <f.icon className="h-5 w-5 text-indigo-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-4xl mx-auto px-6 pb-24">
        <h2 className="text-3xl font-bold text-center mb-4">Simple pricing</h2>
        <p className="text-gray-400 text-center mb-16">Start free, upgrade when you need more.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Free */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <div className="text-sm font-medium text-gray-400 mb-2">Free</div>
            <div className="text-3xl font-bold mb-1">$0</div>
            <div className="text-sm text-gray-500 mb-6">forever</div>
            <ul className="space-y-2 mb-8">
              {['Up to 10 tools', 'Basic spend view', 'CSV export'].map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-400">
                  <Check className="h-4 w-4 text-green-500 shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Link href="/signup" className="block text-center border border-gray-700 hover:border-gray-500 rounded-lg py-2 text-sm transition-colors">
              Get started
            </Link>
          </div>

          {/* Starter */}
          <div className="bg-indigo-950 border-2 border-indigo-500 rounded-xl p-6 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-full">POPULAR</div>
            <div className="text-sm font-medium text-indigo-300 mb-2">Starter</div>
            <div className="text-3xl font-bold mb-1">${PLANS.starter.price}</div>
            <div className="text-sm text-indigo-300/60 mb-6">per month</div>
            <ul className="space-y-2 mb-8">
              {PLANS.starter.features.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-indigo-200">
                  <Check className="h-4 w-4 text-indigo-400 shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Link href="/signup?plan=starter" className="block text-center bg-indigo-600 hover:bg-indigo-500 rounded-lg py-2 text-sm font-medium transition-colors">
              Start free trial
            </Link>
          </div>

          {/* Growth */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <div className="text-sm font-medium text-gray-400 mb-2">Growth</div>
            <div className="text-3xl font-bold mb-1">${PLANS.growth.price}</div>
            <div className="text-sm text-gray-500 mb-6">per month</div>
            <ul className="space-y-2 mb-8">
              {PLANS.growth.features.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-400">
                  <Check className="h-4 w-4 text-green-500 shrink-0" /> {f}
                </li>
              ))}
            </ul>
            <Link href="/signup?plan=growth" className="block text-center border border-gray-700 hover:border-gray-500 rounded-lg py-2 text-sm transition-colors">
              Start free trial
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-800 px-6 py-8 text-center text-gray-600 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Layers className="h-4 w-4 text-indigo-400" />
          <span className="font-semibold text-gray-400">StackIQ</span>
        </div>
        <p>Stop overpaying for software. Know what you have, what it costs, when it renews.</p>
      </footer>
    </div>
  )
}
