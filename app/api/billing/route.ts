import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabase } from '@/lib/supabase-server'
import { getStripe, PLANS } from '@/lib/stripe'

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const stripe = getStripe()
  if (!stripe) return NextResponse.json({ error: 'Billing not configured' }, { status: 503 })

  const { plan } = await req.json()
  const planData = PLANS[plan as keyof typeof PLANS]
  if (!planData?.priceId) return NextResponse.json({ error: 'Invalid plan' }, { status: 400 })

  const { data: org } = await supabase.from('organizations').select('*').eq('owner_id', user.id).single()

  let customerId = org?.stripe_customer_id
  if (!customerId) {
    const customer = await stripe.customers.create({ email: user.email, metadata: { org_id: org?.id || '' } })
    customerId = customer.id
    if (org) await supabase.from('organizations').update({ stripe_customer_id: customerId }).eq('id', org.id)
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: planData.priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?success=1`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings`,
    metadata: { org_id: org?.id || '', plan },
  })

  return NextResponse.json({ url: session.url })
}
