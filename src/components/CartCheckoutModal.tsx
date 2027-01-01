import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  EASYPAISA_NUMBER,
  JAZZCASH_NUMBER,
  WA_NUMBER,
  buildCartLines,
  formatPkr,
  generateOrderId,
  getDuoDiscount,
  getSelectedVariantLabel,
  getSubtotal,
  makeWhatsAppOrderText,
} from '../lib/store';
import type {
  CartMap,
  CartVariantsMap,
  CustomerDetails,
  PaymentMethod,
  SavedOrder,
} from '../types/store';

interface CartCheckoutModalProps {
  open: boolean;
  cart: CartMap;
  variants: CartVariantsMap;
  onChangeQty: (productId: string, delta: number) => void;
  onOrderComplete: (order: SavedOrder) => void;
  onClose: () => void;
}

type Stage = 'bag' | 'checkout' | 'done';

const INITIAL_CUSTOMER: CustomerDetails = {
  name: '',
  phone: '',
  whatsapp: '',
  email: '',
  city: '',
  address: '',
  instructions: '',
};

export function CartCheckoutModal({
  open,
  cart,
  variants,
  onChangeQty,
  onOrderComplete,
  onClose,
}: CartCheckoutModalProps) {
  const [stage, setStage] = useState<Stage>('bag');
  const [customer, setCustomer] = useState<CustomerDetails>(INITIAL_CUSTOMER);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('Cash on Delivery');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [lastOrder, setLastOrder] = useState<SavedOrder | null>(null);
  const [lastWaUrl, setLastWaUrl] = useState<string>('');

  useEffect(() => {
    if (open) {
      setStage('bag');
      setFormError('');
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (receiptPreviewUrl) URL.revokeObjectURL(receiptPreviewUrl);
    };
  }, [receiptPreviewUrl]);

  if (!open) return null;

  const lines = buildCartLines(cart);
  const subtotal = getSubtotal(lines);
  const discount = getDuoDiscount(cart);
  const total = subtotal - discount;

  const handleReceiptChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (receiptPreviewUrl) {
      URL.revokeObjectURL(receiptPreviewUrl);
      setReceiptPreviewUrl('');
    }
    if (!file) {
      setReceiptFile(null);
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setFormError('Payment screenshot must be under 3 MB.');
      setReceiptFile(null);
      return;
    }
    setFormError('');
    setReceiptFile(file);
    setReceiptPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!lines.length) {
      setFormError('Your bag is empty.');
      return;
    }
    if (paymentMethod !== 'Cash on Delivery' && !receiptFile) {
      setFormError('Please select your payment screenshot.');
      return;
    }

    const orderId = generateOrderId();
    const order: SavedOrder = {
      orderId,
      createdAt: new Date().toISOString(),
      customer: { ...customer },
      items: lines.map(({ product, quantity }) => ({
        id: product.id,
        name: product.name,
        variant: getSelectedVariantLabel(product, variants),
        quantity,
        unitPrice: product.price,
        subtotal: product.price * quantity,
      })),
      subtotal,
      discount,
      total,
      paymentMethod,
      receiptName: receiptFile?.name,
    };

    const message = makeWhatsAppOrderText({
      orderId,
      customer,
      lines,
      variants,
      subtotal,
      discount,
      total,
      method: paymentMethod,
    });

    setLastOrder(order);
    setLastWaUrl(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`);
    setFormError('');
    onOrderComplete(order);
    setStage('done');
  };

  const modalTitle =
    stage === 'bag'
      ? 'Your Shopping Bag & Checkout'
      : stage === 'checkout'
        ? 'Delivery & Payment Details'
        : 'Order Submitted';

  return (
    <div
      className="modalShade open"
      role="dialog"
      aria-modal="true"
      aria-label={modalTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" style={{ maxWidth: 760 }}>
        <div className="modalTop">
          <strong>{modalTitle}</strong>
          <button
            className="closeBtn"
            type="button"
            aria-label="Close shopping bag"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        {stage === 'bag' && (
          <div>
            <div className="cartRows">
              {lines.length === 0 ? (
                <p className="fine" style={{ padding: '24px 0', textAlign: 'center' }}>
                  Your bag is empty. Add your favourite skincare or nail sets to get
                  started.
                </p>
              ) : (
                lines.map(({ product, quantity }) => {
                  const shade = getSelectedVariantLabel(product, variants);
                  return (
                    <div key={product.id} className="cartLine">
                      <span>
                        <b>{product.name}</b>
                        <small>
                          {shade ? `Shade: ${shade} · ` : ''}
                          {formatPkr(product.price)} each
                        </small>
                      </span>
                      <span className="qtyMini">
                        <button
                          type="button"
                          aria-label={`Decrease ${product.name}`}
                          onClick={() => onChangeQty(product.id, -1)}
                        >
                          −
                        </button>
                        <span>{quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase ${product.name}`}
                          onClick={() => onChangeQty(product.id, 1)}
                        >
                          +
                        </button>
                      </span>
                      <b>{formatPkr(product.price * quantity)}</b>
                    </div>
                  );
                })
              )}
            </div>

            <div className="cartTotal">
              <span>Estimated Total</span>
              <span>
                {formatPkr(total)}
                {discount > 0 && (
                  <small
                    style={{
                      display: 'block',
                      color: '#68816d',
                      fontSize: 10,
                      fontWeight: 500,
                      marginTop: 4,
                      textAlign: 'right',
                    }}
                  >
                    Includes Arencia + Dr. Althea duo saving: {formatPkr(discount)}
                  </small>
                )}
              </span>
            </div>

            <div className="cartActions">
              <button
                type="button"
                className="btn"
                disabled={lines.length === 0}
                style={{ opacity: lines.length === 0 ? 0.55 : 1 }}
                onClick={() => setStage('checkout')}
              >
                Continue to Checkout →
              </button>
              <button
                type="button"
                className="btn secondaryBtn"
                onClick={onClose}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}

        {stage === 'checkout' && (
          <form className="checkoutWrap" onSubmit={handleSubmit}>
            <div className="checkoutGrid">
              <div className="checkoutField">
                <label htmlFor="custName">Customer name *</label>
                <input
                  id="custName"
                  required
                  autoComplete="name"
                  placeholder="Full name"
                  value={customer.name}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, name: e.target.value }))
                  }
                />
              </div>

              <div className="checkoutField">
                <label htmlFor="custPhone">Phone number *</label>
                <input
                  id="custPhone"
                  required
                  type="tel"
                  autoComplete="tel"
                  placeholder="03XXXXXXXXX"
                  pattern="[0-9+\s-]{10,16}"
                  value={customer.phone}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, phone: e.target.value }))
                  }
                />
              </div>

              <div className="checkoutField">
                <label htmlFor="custWhatsApp">WhatsApp number</label>
                <input
                  id="custWhatsApp"
                  type="tel"
                  placeholder="03XXXXXXXXX"
                  value={customer.whatsapp}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, whatsapp: e.target.value }))
                  }
                />
              </div>

              <div className="checkoutField">
                <label htmlFor="custEmail">Email (optional)</label>
                <input
                  id="custEmail"
                  type="email"
                  placeholder="you@example.com"
                  value={customer.email}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, email: e.target.value }))
                  }
                />
              </div>

              <div className="checkoutField">
                <label htmlFor="custCity">City *</label>
                <input
                  id="custCity"
                  required
                  placeholder="Your city"
                  value={customer.city}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, city: e.target.value }))
                  }
                />
              </div>

              <div className="checkoutField full">
                <label htmlFor="custAddress">Complete delivery address *</label>
                <textarea
                  id="custAddress"
                  required
                  rows={3}
                  autoComplete="street-address"
                  placeholder="House / Flat, Street, Area, Landmark"
                  value={customer.address}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, address: e.target.value }))
                  }
                />
              </div>

              <div className="checkoutField full">
                <label htmlFor="custInstructions">
                  Delivery instructions (optional)
                </label>
                <input
                  id="custInstructions"
                  placeholder="Landmark or delivery note"
                  value={customer.instructions}
                  onChange={(e) =>
                    setCustomer((c) => ({ ...c, instructions: e.target.value }))
                  }
                />
              </div>

              <div className="checkoutField full">
                <label>Choose payment method *</label>
                <div className="payOptions">
                  {(['Cash on Delivery', 'Easypaisa', 'JazzCash'] as PaymentMethod[]).map(
                    (method) => (
                      <label key={method} className="payOption">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={method}
                          checked={paymentMethod === method}
                          onChange={() => {
                            setPaymentMethod(method);
                            setFormError('');
                          }}
                        />
                        {method}
                      </label>
                    ),
                  )}
                </div>

                <div className="paymentInfo">
                  {paymentMethod === 'Easypaisa' ? (
                    <>
                      <strong>Easypaisa</strong>
                      <br />
                      Account / Wallet number: <strong>{EASYPAISA_NUMBER}</strong>
                      <br />
                      Account title: Please confirm with Glowora Skin on WhatsApp
                      before transferring. Send payment only after order
                      confirmation.
                    </>
                  ) : paymentMethod === 'JazzCash' ? (
                    <>
                      <strong>JazzCash</strong>
                      <br />
                      Account / Wallet number: <strong>{JAZZCASH_NUMBER}</strong>
                      <br />
                      Account title: Please confirm with Glowora Skin on WhatsApp
                      before transferring. Send payment only after order
                      confirmation.
                    </>
                  ) : (
                    'Pay cash when your parcel is delivered. Our team will confirm your order on WhatsApp.'
                  )}
                </div>
              </div>

              {paymentMethod !== 'Cash on Delivery' && (
                <div className="checkoutField full">
                  <label htmlFor="paymentReceipt">
                    Payment screenshot (required for online payment)
                  </label>
                  <div className="receiptBox">
                    <input
                      id="paymentReceipt"
                      type="file"
                      accept="image/*"
                      onChange={handleReceiptChange}
                    />
                    {receiptPreviewUrl && (
                      <img
                        src={receiptPreviewUrl}
                        className="receiptPreview"
                        style={{ display: 'block' }}
                        alt="Payment screenshot preview"
                      />
                    )}
                    <div className="checkoutNotice">
                      Select your Easypaisa/JazzCash payment screenshot. When you
                      open WhatsApp to confirm, attach this same screenshot in the
                      chat manually; browsers do not attach files directly to
                      WhatsApp.
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="checkoutSummary">
              <h4>Complete Order Summary</h4>
              {lines.map(({ product, quantity }) => {
                const shade = getSelectedVariantLabel(product, variants);
                return (
                  <div key={product.id} className="summaryLine">
                    <span>
                      {product.name}
                      {shade ? ` — ${shade}` : ''} × {quantity}
                    </span>
                    <strong>{formatPkr(product.price * quantity)}</strong>
                  </div>
                );
              })}
              <div className="summaryLine">
                <span>Subtotal</span>
                <strong>{formatPkr(subtotal)}</strong>
              </div>
              {discount > 0 && (
                <div className="summaryLine">
                  <span>Arencia + 345 duo discount</span>
                  <strong>− {formatPkr(discount)}</strong>
                </div>
              )}
              <div className="summaryLine summaryTotal">
                <span>Order total</span>
                <strong>{formatPkr(total)}</strong>
              </div>
              <div className="checkoutNotice">
                Delivery charges, if applicable, will be confirmed before dispatch.
              </div>
            </div>

            {formError && (
              <p
                style={{
                  color: '#9b2c2c',
                  fontSize: 12,
                  fontWeight: 600,
                  margin: '8px 0 0',
                }}
              >
                {formError}
              </p>
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
              <button
                type="button"
                className="btn secondaryBtn"
                onClick={() => setStage('bag')}
              >
                ← Back
              </button>
              <button
                type="submit"
                className="btn checkoutSubmit"
                style={{ marginTop: 0, flex: 1 }}
              >
                Place Order →
              </button>
            </div>

            <p className="checkoutNotice">
              Glowora Skin will confirm availability, delivery charges and payment
              before dispatch via WhatsApp.
            </p>
          </form>
        )}

        {stage === 'done' && lastOrder && (
          <div className="thankyou">
            <div className="thankIcon">✓</div>
            <h2>Your order request is ready!</h2>
            <p>
              <strong>Order ID: {lastOrder.orderId}</strong>
            </p>
            <p>
              Your order details have been saved in this browser for reference.
              Tap below to send your order summary directly to Glowora Skin on
              WhatsApp so our team can confirm availability, delivery charges and
              payment.
              {lastOrder.paymentMethod !== 'Cash on Delivery' &&
                ' Please remember to attach your payment screenshot in the WhatsApp chat.'}
            </p>
            <div
              style={{
                display: 'flex',
                gap: 10,
                justifyContent: 'center',
                flexWrap: 'wrap',
              }}
            >
              <a
                className="btn"
                href={lastWaUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Send Order on WhatsApp →
              </a>
              <button
                type="button"
                className="btn secondaryBtn"
                onClick={onClose}
              >
                Continue Shopping ♡
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
