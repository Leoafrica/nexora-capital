import { supabase } from './supabase'

export async function uploadCustomerProfilePhoto({ userId, file, previousPath }) {
  if (!file) throw new Error('Choose an image first.')
  const allowed = ['image/jpeg', 'image/png', 'image/webp']
  if (!allowed.includes(file.type)) throw new Error('Use a JPG, PNG or WebP image.')
  if (file.size > 5 * 1024 * 1024) throw new Error('Your profile photo must be 5 MB or smaller.')
  const extension = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp'
  const path = `${userId}/profile-${Date.now()}.${extension}`
  const { error: uploadError } = await supabase.storage.from('profile-photos').upload(path, file, { upsert: false, contentType: file.type, cacheControl: '3600' })
  if (uploadError) throw uploadError
  const { error: updateError } = await supabase.from('profiles').update({ avatar_path: path, updated_at: new Date().toISOString() }).eq('user_id', userId)
  if (updateError) {
    await supabase.storage.from('profile-photos').remove([path])
    throw updateError
  }
  if (previousPath && previousPath.startsWith(`${userId}/`)) await supabase.storage.from('profile-photos').remove([previousPath])
  return supabase.storage.from('profile-photos').getPublicUrl(path).data.publicUrl
}

export async function loadCustomerWorkspace(userId) {
  // Refresh cached market quotes securely on the server; a missing provider key must not block the dashboard.
  try { await supabase.functions.invoke('refresh-market-quotes', { body: {} }) } catch (error) { console.warn('Market quote refresh skipped:', error) }
  const requests = await Promise.all([
    supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('customer_accounts').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('portfolio_positions').select('*, market_instruments(name,symbol,market_quotes(price,as_of)), investment_products(name)').eq('user_id', userId).order('updated_at', { ascending: false }),
    supabase.from('ledger_transactions').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
    supabase.from('withdrawal_requests').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
    supabase.from('support_tickets').select('*, support_ticket_messages(id,sender_role,message,created_at)').eq('user_id', userId).order('created_at', { ascending: false }).limit(30),
    supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(30),
    supabase.from('announcements').select('*').eq('is_published', true).order('published_at', { ascending: false }).limit(20),
    supabase.from('user_roles').select('role').eq('user_id', userId),
    supabase.from('investment_products').select('*').eq('is_published', true).order('created_at', { ascending: false }),
    supabase.from('investment_orders').select('*, investment_products(name), market_instruments(name,symbol)').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
    supabase.from('deposit_requests').select('*, deposit_payment_accounts(*)').eq('user_id', userId).order('created_at', { ascending: false }).limit(50),
    supabase.from('deposit_payment_accounts').select('*').eq('is_active', true).order('created_at', { ascending: false }),
    supabase.rpc('get_total_balance'),
    supabase.rpc('get_available_balance'),
    supabase.from('market_instruments').select('*, market_quotes(price,change_percent,as_of,source,is_delayed)').eq('is_active', true).order('symbol'),
    supabase.from('watchlists').select('*, market_instruments(name,symbol,exchange,currency)').eq('user_id', userId).order('created_at', { ascending: false }),
  ])
  const [profile, account, positions, transactions, withdrawals, tickets, notifications, announcements, roles, products, orders, deposits, paymentAccounts, totalBalance, balance, instruments, watchlist] = requests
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
    products: products.data || [],
    orders: orders.data || [],
    deposits: deposits.data || [],
    paymentAccounts: paymentAccounts.data || [],
    totalBalance: Number(totalBalance.data || 0),
    availableBalance: Number(balance.data || 0),
    instruments: instruments.data || [],
    watchlist: watchlist.data || [],
  }
}

export async function submitSupportTicket({ userId, subject, message }) {
  const { data, error } = await supabase.rpc('customer_send_support_message', { p_message: message.trim() })
  if (error) throw error
  const ticket = Array.isArray(data) ? data[0] : data
  if (!ticket?.ticket_id) throw new Error('The support request could not be confirmed.')
  return { id: ticket.ticket_id, ticket_number: ticket.ticket_number, status: ticket.ticket_status, message_id: ticket.message_id }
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
  const isAdmin = roles.includes('admin')
  const canManageProducts = roles.some(role => ['admin','manager'].includes(role))
  const results = await Promise.all([
    supabase.from('profiles').select('user_id,full_name,phone,country_code,created_at,account_tier,tier3_status,tier3_review_note,identity_document_path,proof_of_address_path').order('created_at', { ascending: false }).limit(100),
    canSeeFinance
      ? supabase.from('customer_accounts').select('user_id,account_reference,account_currency,account_status,created_at').order('created_at', { ascending: false }).limit(100)
      : Promise.resolve({ data: [], error: null }),
    canSeeFinance
      ? supabase.from('withdrawal_requests').select('id,user_id,amount,currency,payout_method,payout_details,status,created_at').order('created_at', { ascending: false }).limit(100)
      : Promise.resolve({ data: [], error: null }),
    canSeeFinance
      ? supabase.from('ledger_transactions').select('id,user_id,transaction_type,amount,currency,status,created_at').order('created_at', { ascending: false }).limit(100)
      : Promise.resolve({ data: [], error: null }),
    canSeeSupport
      ? supabase.from('support_tickets').select('id,user_id,subject,message,status,created_at').order('created_at', { ascending: false }).limit(100)
      : Promise.resolve({ data: [], error: null }),
    isAdmin ? supabase.rpc('admin_list_users') : Promise.resolve({ data: [], error: null }),
    canManageProducts
      ? supabase.from('investment_products').select('*').order('created_at', { ascending: false }).limit(100)
      : Promise.resolve({ data: [], error: null }),
    canSeeFinance
      ? supabase.from('investment_orders').select('id,user_id,product_id,instrument_id,order_type,amount,currency,status,customer_note,created_at,investment_products(name),market_instruments(name,symbol,exchange,asset_type)').order('created_at', { ascending: false }).limit(100)
      : Promise.resolve({ data: [], error: null }),
    canSeeSupport ? supabase.rpc('staff_list_customer_contacts') : Promise.resolve({ data: [], error: null }),
    canManageProducts ? supabase.from('market_instruments').select('*').order('symbol').limit(200) : Promise.resolve({ data: [], error: null }),
  ])
  for (const result of results) if (result.error) throw result.error
  const customers = results[0].data || []
  if (isAdmin) for (const customer of customers) {
    if (customer.identity_document_path) {
      const { data } = await supabase.storage.from('customer-kyc').createSignedUrl(customer.identity_document_path, 300)
      customer.identity_document_url = data?.signedUrl || null
    }
    if (customer.proof_of_address_path) {
      const { data } = await supabase.storage.from('customer-kyc').createSignedUrl(customer.proof_of_address_path, 300)
      customer.proof_of_address_url = data?.signedUrl || null
    }
  }
  return {
    customers,
    accounts: results[1].data || [],
    withdrawals: results[2].data || [],
    transactions: results[3].data || [],
    tickets: results[4].data || [],
    staffUsers: results[5].data || [],
    products: results[6].data || [],
    orders: results[7].data || [],
    contacts: results[8].data || [],
    marketInstruments: results[9].data || [],
  }
}

export async function setStaffRole(userId, role, enabled) {
  const { error } = await supabase.rpc('admin_set_user_role', { p_user_id: userId, p_role: role, p_enabled: enabled })
  if (error) throw error
}

export async function creditCustomerAccount(userId, amount, description) {
  const { error } = await supabase.rpc('admin_credit_customer', { p_user_id: userId, p_amount: amount, p_description: description || null })
  if (error) throw error
}

export async function setCustomerAccountStatus(userId, status) {
  const { error } = await supabase.rpc('admin_update_account_status', { p_user_id: userId, p_status: status })
  if (error) throw error
}

export async function reviewWithdrawal(requestId, status, note) {
  const { error } = await supabase.rpc('staff_review_withdrawal', { p_request_id: requestId, p_status: status, p_note: note || null })
  if (error) throw error
}

export async function updateSupportTicket(ticketId, status, note) {
  const { error } = await supabase.rpc('staff_update_support_ticket', { p_ticket_id: ticketId, p_status: status, p_note: note || null })
  if (error) throw error
}

export async function publishAnnouncement(title, body) {
  const { data, error } = await supabase.rpc('admin_publish_announcement', { p_title: title, p_body: body })
  if (error) throw error
  return data
}


export async function submitInvestmentOrder({ userId, productId = null, instrumentId = null, amount, currency, note, orderType }) {
  const { error } = await supabase.from('investment_orders').insert({
    user_id: userId,
    product_id: productId,
    instrument_id: instrumentId,
    order_type: orderType || (instrumentId ? 'buy' : 'subscribe'),
    amount,
    currency,
    customer_note: note || null,
    status: 'submitted',
  })
  if (error) throw error
}

export async function saveInvestmentProduct(product) {
  const { data, error } = await supabase.rpc('admin_save_investment_product', {
    p_id: product.id || null,
    p_name: product.name,
    p_category: product.category,
    p_description: product.description || '',
    p_currency: product.currency,
    p_minimum_amount: product.minimum_amount,
    p_risk_level: product.risk_level || null,
    p_term_label: product.term_label || null,
    p_published: Boolean(product.is_published),
  })
  if (error) throw error
  return data
}

export async function reviewInvestmentOrder(orderId, status, note) {
  const { error } = await supabase.rpc('staff_review_investment_order', {
    p_order_id: orderId,
    p_status: status,
    p_note: note || null,
  })
  if (error) throw error
}

export async function markNotificationRead(notificationId) {
  const { error } = await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', notificationId)
  if (error) throw error
}

export async function sendPasswordResetLink(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin + import.meta.env.BASE_URL,
  })
  if (error) throw error
}

export async function submitWithdrawalRequest({ amount, currency, method, destination }) {
  const { data, error } = await supabase.rpc('submit_withdrawal_request', {
    p_amount: amount,
    p_currency: currency,
    p_method: method,
    p_details: { destination },
  })
  if (error) throw error
  return data
}

export async function updateCustomerProfile({ userId, fullName, phone, countryCode }) {
  const { error } = await supabase.from('profiles').update({
    full_name: fullName.trim(),
    phone: phone.trim() || null,
    country_code: countryCode.trim().toUpperCase() || null,
    updated_at: new Date().toISOString(),
  }).eq('user_id', userId)
  if (error) throw error
  const { error: authError } = await supabase.auth.updateUser({ data: { full_name: fullName.trim() } })
  if (authError) throw authError
}


export async function submitCustomerTierDetails({ userId, dateOfBirth, residentialAddress, identityFile, proofFile }) {
  const { data: existing, error: readError } = await supabase.from('profiles').select('identity_document_path,proof_of_address_path').eq('user_id', userId).single()
  if (readError) throw readError
  const wantsDocuments = Boolean(identityFile?.size || proofFile?.size)
  if (wantsDocuments && !(identityFile?.size || existing.identity_document_path)) throw new Error('Please provide both identity and proof-of-address documents.')
  if (wantsDocuments && !(proofFile?.size || existing.proof_of_address_path)) throw new Error('Please provide both identity and proof-of-address documents.')
  const allowed = ['application/pdf', 'image/jpeg', 'image/png']
  const upload = async (file, kind) => {
    if (!file || !file.size) return null
    if (!allowed.includes(file.type)) throw new Error('Please upload a PDF, JPG or PNG document.')
    if (file.size > 10 * 1024 * 1024) throw new Error('Each document must be 10 MB or smaller.')
    const extension = file.name.split('.').pop()?.toLowerCase() || 'bin'
    const path = `${userId}/${kind}-${Date.now()}.${extension}`
    const { error } = await supabase.storage.from('customer-kyc').upload(path, file, { upsert: false, contentType: file.type })
    if (error) throw error
    return path
  }
  const [identityPath, proofPath] = await Promise.all([
    upload(identityFile, 'identity'),
    upload(proofFile, 'address-proof'),
  ])
  const update = {
    date_of_birth: dateOfBirth || null,
    residential_address: residentialAddress.trim(),
    updated_at: new Date().toISOString(),
  }
  if (identityPath) update.identity_document_path = identityPath
  if (proofPath) update.proof_of_address_path = proofPath
  if (identityPath || proofPath) update.tier3_status = 'pending'
  const { error } = await supabase.from('profiles').update(update).eq('user_id', userId)
  if (error) throw error
}

export async function reviewCustomerTier3(userId, approved, note = '') {
  const { error } = await supabase.rpc('admin_review_customer_tier3', {
    p_user_id: userId,
    p_approved: approved,
    p_note: note || null,
  })
  if (error) throw error
}

export async function changeCustomerPassword(password) {
  const { error } = await supabase.auth.updateUser({ password })
  if (error) throw error
}

export async function saveMarketInstrument(instrument) {
  const { data, error } = await supabase.rpc('admin_save_market_instrument', {
    p_id: instrument.id || null,
    p_symbol: instrument.symbol,
    p_name: instrument.name,
    p_asset_type: instrument.asset_type,
    p_exchange: instrument.exchange || '',
    p_currency: instrument.currency,
    p_country_code: instrument.country_code || '',
    p_sector: instrument.sector || '',
    p_description: instrument.description || '',
    p_is_active: Boolean(instrument.is_active),
  })
  if (error) throw error
  return data
}

export async function addToWatchlist(userId, instrumentId) {
  const { error } = await supabase.from('watchlists').insert({ user_id: userId, instrument_id: instrumentId })
  if (error) throw error
}

export async function removeFromWatchlist(watchlistId) {
  const { error } = await supabase.from('watchlists').delete().eq('id', watchlistId)
  if (error) throw error
}
