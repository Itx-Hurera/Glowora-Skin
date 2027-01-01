import productsData from '../data/products.json';
import type {
  CartMap,
  CartVariantsMap,
  CustomerDetails,
  PaymentMethod,
  Product,
} from '../types/store';

export const WA_NUMBER = '923180170306';
export const WA_DISPLAY = '0318 0170306';
export const CONTACT_EMAIL = 'sudaisderiv6@gmail.com';
export const EASYPAISA_NUMBER = '0325 7474650';
export const JAZZCASH_NUMBER = '0325 2474650';

export const HERO_BANNER_IMG = '/images/glowora/img_001_77deff9719b0.jpg';
export const NAILS_FEATURE_IMG = '/images/glowora/img_002_94533ae9436b.webp';
export const DUO_ARENCIA_IMG = '/images/glowora/img_003_cac58b0b001c.jpg';
export const DUO_345_IMG = '/images/glowora/img_004_98d951a76bd6.jpg';

export const PRODUCTS: Product[] = productsData as Product[];

export const DEFAULT_BLUSH_SHADE = 'Soft Peach';
export const DEFAULT_LIP_SHADE = 'Rose Envy';

export function formatPkr(amount: number): string {
  return `Rs. ${Number(amount).toLocaleString('en-PK')}`;
}

export function getSelectedVariantLabel(
  product: Product,
  variants: CartVariantsMap,
): string | null {
  if (product.id === 'elfcamo') return variants.elfcamo || DEFAULT_BLUSH_SHADE;
  if (product.id === 'elfglow') return variants.elfglow || DEFAULT_LIP_SHADE;
  return null;
}

export interface CartLine {
  product: Product;
  quantity: number;
}

export function buildCartLines(cart: CartMap): CartLine[] {
  return Object.entries(cart)
    .filter(([, q]) => q > 0)
    .map(([id, quantity]) => {
      const product = PRODUCTS.find((p) => p.id === id);
      return product ? { product, quantity } : null;
    })
    .filter((item): item is CartLine => item !== null);
}

export function getSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
}

export function getDuoDiscount(cart: CartMap): number {
  const arencia = PRODUCTS.find((p) => p.id === 'arencia');
  const cream345 = PRODUCTS.find((p) => p.id === '345');
  if (!arencia || !cream345) return 0;
  const duoCount = Math.min(cart.arencia || 0, cart['345'] || 0);
  return Math.round(duoCount * (arencia.price + cream345.price) * 0.05);
}

export function getRelatedProducts(current: Product): {
  heading: string;
  items: Product[];
} {
  let items: Product[] = [];
  if (current.category === 'Nails') {
    items = PRODUCTS.filter((x) => x.category === 'Nails' && x.id !== current.id);
  } else if ((current.brand || '').toLowerCase().includes('cerave')) {
    items = PRODUCTS.filter(
      (x) => (x.brand || '').toLowerCase().includes('cerave') && x.id !== current.id,
    );
  } else {
    items = PRODUCTS.filter(
      (x) => x.category === current.category && x.id !== current.id,
    );
  }

  const heading =
    current.category === 'Nails'
      ? 'Explore More Nail Designs'
      : (current.brand || '').toLowerCase().includes('cerave')
        ? 'Shop All CeraVe Products'
        : `Explore More ${current.category} Products`;

  return { heading, items };
}

export function makeWhatsAppOrderText(params: {
  orderId: string;
  customer: CustomerDetails;
  lines: CartLine[];
  variants: CartVariantsMap;
  subtotal: number;
  discount: number;
  total: number;
  method: PaymentMethod;
}): string {
  const { orderId, customer, lines, variants, subtotal, discount, total, method } = params;
  const orderLines = lines
    .map(({ product, quantity }) => {
      const shade = getSelectedVariantLabel(product, variants);
      return `${product.name}${shade ? ` — Shade: ${shade}` : ''} × ${quantity} = ${formatPkr(product.price * quantity)}`;
    })
    .join('\n');

  return [
    'Hello Glowora Skin! I have submitted an order on your website.',
    `Order ID: ${orderId}`,
    '',
    'CUSTOMER',
    `Name: ${customer.name}`,
    `Phone: ${customer.phone}`,
    `WhatsApp: ${customer.whatsapp || '-'}`,
    `Email: ${customer.email || '-'}`,
    `City: ${customer.city}`,
    `Address: ${customer.address}`,
    customer.instructions ? `Instructions: ${customer.instructions}` : null,
    '',
    'ORDER',
    orderLines,
    `Subtotal: ${formatPkr(subtotal)}`,
    `Duo discount: ${formatPkr(discount)}`,
    `Total: ${formatPkr(total)}`,
    `Payment: ${method}`,
    'Please confirm availability, delivery charges and order acceptance. Thank you!',
  ]
    .filter((line) => line !== null)
    .join('\n');
}

export function generateOrderId(): string {
  const now = new Date();
  const stamp = `${now.getFullYear().toString().slice(-2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `GS-${stamp}-${rand}`;
}
