// Shared customer/address normalization for auth endpoints.

export function normalizeAddress(addr?: Record<string, string>) {
  if (!addr) return emptyAddress()
  return {
    first_name: addr.first_name || '',
    last_name: addr.last_name || '',
    company: addr.company || '',
    address_1: addr.address_1 || '',
    address_2: addr.address_2 || '',
    city: addr.city || '',
    state: addr.state || '',
    postcode: addr.postcode || '',
    country: addr.country || '',
    phone: addr.phone || '',
  }
}

export function emptyAddress() {
  return {
    first_name: '',
    last_name: '',
    company: '',
    address_1: '',
    address_2: '',
    city: '',
    state: '',
    postcode: '',
    country: '',
    phone: '',
  }
}

export function normalizeCustomer(raw: Record<string, unknown>) {
  return {
    id: raw.id as number,
    email: (raw.email as string) || '',
    first_name: (raw.first_name as string) || '',
    last_name: (raw.last_name as string) || '',
    billing: normalizeAddress(raw.billing as Record<string, string> | undefined),
    shipping: normalizeAddress(raw.shipping as Record<string, string> | undefined),
    avatar_url: (raw.avatar_url as string) || '',
    date_created: (raw.date_created as string) || '',
  }
}
