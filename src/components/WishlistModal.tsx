import { formatPkr } from '../lib/store';
import type { Product } from '../types/store';

interface WishlistModalProps {
  open: boolean;
  items: Product[];
  onAddToCart: (productId: string) => void;
  onRemove: (productId: string) => void;
  onOpenProduct: (product: Product) => void;
  onClose: () => void;
}

export function WishlistModal({
  open,
  items,
  onAddToCart,
  onRemove,
  onOpenProduct,
  onClose,
}: WishlistModalProps) {
  if (!open) return null;

  return (
    <div
      className="modalShade open"
      role="dialog"
      aria-modal="true"
      aria-label="Your Wishlist"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" style={{ maxWidth: 560 }}>
        <div className="modalTop">
          <strong>Your Wishlist</strong>
          <button
            className="closeBtn"
            type="button"
            aria-label="Close wishlist"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="cartRows">
          {items.length === 0 ? (
            <p className="fine" style={{ padding: '24px 0', textAlign: 'center' }}>
              No saved items yet. Tap the heart icon on any product to save it for
              later.
            </p>
          ) : (
            items.map((product) => (
              <div key={product.id} className="cartLine">
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 0,
                    padding: 0,
                    textAlign: 'left',
                    color: 'inherit',
                  }}
                  onClick={() => {
                    onClose();
                    onOpenProduct(product);
                  }}
                >
                  <b>{product.name}</b>
                  <small>{formatPkr(product.price)}</small>
                </button>
                <button
                  type="button"
                  className="addCart"
                  style={{ padding: '8px 12px' }}
                  onClick={() => onAddToCart(product.id)}
                >
                  Add to Bag
                </button>
                <button
                  type="button"
                  className="closeBtn"
                  aria-label={`Remove ${product.name} from wishlist`}
                  onClick={() => onRemove(product.id)}
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
