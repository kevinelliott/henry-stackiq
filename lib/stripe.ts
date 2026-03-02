let stripeInstance: import('stripe').default | null = null

export function getStripe() {
  if (!stripeInstance) {
    const key = process.env.STRIPE_SECRET_KEY
    if (!key || key === 'sk_test_placeholder') return null
    const Stripe = require('stripe')
    stripeInstance = new Stripe(key, { apiVersion: '2026-02-25.clover' })
  }
  return stripeInstance
}

export const PLANS = {
  starter: {
    name: 'Starter',
    price: 19,
    priceId: process.env.STRIPE_STARTER_PRICE_ID || '',
    tools: 25,
    features: ['25 tools', 'Renewal alerts', 'Spend dashboard', 'CSV export'],
  },
  growth: {
    name: 'Growth',
    price: 49,
    priceId: process.env.STRIPE_GROWTH_PRICE_ID || '',
    tools: -1,
    features: ['Unlimited tools', 'Team members', 'Vendor contacts', 'Slack alerts', 'API access'],
  },
}
