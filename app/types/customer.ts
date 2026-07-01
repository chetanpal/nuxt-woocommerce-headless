// Customer & order types — maps to WooCommerce REST API

export interface CustomerAddress {
  first_name: string
  last_name: string
  company: string
  address_1: string
  address_2: string
  city: string
  state: string
  postcode: string
  country: string
  phone: string
}

export interface Customer {
  id: number
  email: string
  first_name: string
  last_name: string
  billing: CustomerAddress
  shipping: CustomerAddress
  avatar_url: string
  date_created: string
}

export interface OrderLineItem {
  id: number
  name: string
  product_id: number
  quantity: number
  price: number
  total: string
  image: { src: string; alt: string }
  meta_data: { key: string; value: string }[]
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'on-hold'
  | 'completed'
  | 'cancelled'
  | 'refunded'
  | 'failed'

export interface Order {
  id: number
  number: string
  status: OrderStatus
  date_created: string
  total: string
  currency: string
  line_items: OrderLineItem[]
  billing: CustomerAddress
  shipping: CustomerAddress
  payment_method_title: string
  shipping_total: string
  discount_total: string
  customer_note: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  password: string
  first_name: string
  last_name: string
}

export interface AuthResponse {
  token: string
  user: {
    id: number
    email: string
    name: string
  }
}
