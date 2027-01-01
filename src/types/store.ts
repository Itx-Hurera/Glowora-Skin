export interface ShadeVariant {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: 'Korean' | 'CeraVe' | 'Beauty' | 'Nails' | string;
  sub: string;
  size: string;
  price: number;
  old?: number;
  discount?: number;
  badge: string;
  best: boolean;
  preorder?: boolean;
  shade?: string;
  shape?: string;
  variants?: ShadeVariant[];
  image: string;
  gallery: string[];
  desc: string;
  details: string;
  ingredients: string[];
  use: string;
}

export type CategoryFilter =
  | 'All'
  | 'Korean'
  | 'CeraVe'
  | 'Cleansers'
  | 'Moisturisers'
  | 'Serums'
  | 'Beauty'
  | 'Nails'
  | 'Best';

export type SortOption = 'featured' | 'low' | 'high';

export type PaymentMethod = 'Cash on Delivery' | 'Easypaisa' | 'JazzCash';

export type CartMap = Record<string, number>;

export interface CartVariantsMap {
  elfcamo?: string;
  elfglow?: string;
  [key: string]: string | undefined;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  city: string;
  address: string;
  instructions: string;
}

export interface SavedOrder {
  orderId: string;
  createdAt: string;
  customer: CustomerDetails;
  items: Array<{
    id: string;
    name: string;
    variant: string | null;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  receiptName?: string;
}
