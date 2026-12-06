import { supabase } from './supabase'

export async function loadCustomerWorkspace(userId) {
  const requests = await Promise.all([
    supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('customer_accounts').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('portfolio_positions').select('*, market_instruments(name,symbol,market_quotes(price,as_of)), investment_products(name)').eq('user_id', userId).order('updated_at', { ascending: false }),
    supabase.from('ledger_transactions').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
    supabase.from('withdrawal_requests').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
    supabase.from('support_tickets').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(30),
    supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(30),
    supabase.from('announcements').select('*').eq('is_published', true).order('published_at', { ascending: false }).limit(20),
    supabase.from('user_roles').select('role').eq('user_id', userId),
  ])
  const [profile, account, positions, transactions, withdrawals, tickets, notifications, announcements, roles] = requests
  for (const result of requests) if (result.error) throw result.error
  return {
    profile: profile.data,
    account: account.data,
    positions: positions.data || [],
    transactions: transactions.data || [],
    withdrawals: withdrawals.data || [],
    tickets: tickets.data || [],
    notifications: notifications.data || [],
    announcements: announcements.data || [],
    roles: (roles.data || []).map(item => item.role),
  }
}

export async function submitSupportTicket({ userId, subject, message }) {
  const { error } = await supabase.from('support_tickets').insert({
    user_id: userId,
    subject: subject.trim(),
    message: message.trim(),
    category: 'general',
    status: 'open',
  })
  if (error) throw error
}

export function calculateInvestedValue(positions) {
  return (positions || []).reduce((total, position) => total + Number(position.quantity || 0) * Number(position.average_cost || 0), 0)
}

export function calculatePortfolioValue(positions) {
  return (positions || []).reduce((total, position) => {
    const quoteRecord = position.market_instruments?.market_quotes
    const quote = Number((Array.isArray(quoteRecord) ? quoteRecord[0]?.price : quoteRecord?.price) || 0)
    const unitValue = quote > 0 ? quote : Number(position.average_cost || 0)
    return total + Number(position.quantity || 0) * unitValue
  }, 0)
}

export function formatMoney(amount, currency = 'USD') {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(amount || 0))
  } catch {
    return Number(amount || 0).toFixed(2) + ' ' + currency
  }
}


export async function loadStaffWorkspace(roles = []) {
  const canSeeFinance = roles.some(role => ['admin', 'manager', 'cashier'].includes(role))
  const canSeeSupport = roles.some(role => ['admin', 'manager', 'password_support'].includes(role))
  const requests = [
    supabase.from('profiles').select('user_id,full_name,phone,country_code,created_at').order('created_at', { ascending: false }).limit(100),
    supabase.from('customer_accounts').select('user_id,account_reference,account_currency,account_status,created_at').order('created_at', { ascending: false }).limit(100),
  ]
  if (canSeeFinance) {
    requests.push(supabase.from('withdrawal_requests').select('id,user_id,amount,currency,payout_method,status,created_at').order('created_at', { ascending: false }).limit(100))
    requests.push(supabase.from('ledger_transactions').select('id,user_id,transaction_type,amount,currency,status,created_at').order('created_at', { ascending: false }).limit(100))
  }
  if (canSeeSupport) {
    requests.push(supabase.from('support_tickets').select('id,user_id,subject,message,status,created_at').order('created_at', { ascending: false }).limit(100))
  }
  const results = await Promise.all(requests)
  for (const result of results) if (result.error) throw result.error
  let index = 2
  const withdrawals = canSeeFinance ? results[index++].data || [] : []
  const transactions = canSeeFinance ? results[index++].data || [] : []
  const tickets = canSeeSupport ? results[index++].data || [] : []
  return { customers: results[0].data || [], accounts: results[1].data || [], withdrawals, transactions, tickets }
}
