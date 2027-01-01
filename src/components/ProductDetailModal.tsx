import { useEffect, useState } from 'react';
import {
  DEFAULT_BLUSH_SHADE,
  DEFAULT_LIP_SHADE,
  formatPkr,
  getRelatedProducts,
} from '../lib/store';
import type { CartVariantsMap, Product } from '../types/store';

interface ProductDetailModalProps {
  product: Product | null;
  variants: CartVariantsMap;
  onSelectShade: (productId: 'elfcamo' | 'elfglow', shade: string) => void;
  onAddToCart: (productId: string, quantity: number) => void;
  onSelectProduct: (product: Product) => void;
  onClose: () => void;
}

export function ProductDetailModal({
  product,
  variants,
  onSelectShade,
  onAddToCart,
  onSelectProduct,
  onClose,
}: ProductDetailModalProps) {
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [qty, setQty] = useState<number>(1);

  useEffect(() => {
    if (product) {
      setSelectedImage(product.image);
      setQty(1);
    }
  }, [product]);

  if (!product) return null;

  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const isNail = product.category === 'Nails';
  const hasShadePicker =
    (product.id === 'elfcamo' || product.id === 'elfglow') &&
    product.variants &&
    product.variants.length > 0;
  const activeShade =
    product.id === 'elfcamo'
      ? variants.elfcamo || DEFAULT_BLUSH_SHADE
      : variants.elfglow || DEFAULT_LIP_SHADE;
  const related = getRelatedProducts(product);

  return (
    <div
      className="modalShade open"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modalTop">
          <strong>Product Details</strong>
          <button
            className="closeBtn"
            type="button"
            aria-label="Close product details"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="detailLayout">
          <div>
            <div className="galleryMain">
              <img src={selectedImage || product.image} alt={product.name} />
            </div>
            <div className="thumbs">
              {gallery.map((url, idx) => (
                <button
                  key={`${product.id}-thumb-${idx}`}
                  type="button"
                  className={`thumb ${selectedImage === url ? 'selected' : ''}`}
                  onClick={() => setSelectedImage(url)}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img src={url} alt={`${product.name} view ${idx + 1}`} loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          <div className="detailInfo">
            <span className="pill">{product.badge}</span>
            <p className="productBrand">
              {product.brand} · {product.size}
            </p>
            <h2>{product.name}</h2>
            <p className="desc">{product.desc}</p>

            <div className="detailPrice">
              {formatPkr(product.price)}{' '}
              {product.old ? (
                <del className="oldPrice" style={{ marginLeft: 8 }}>
                  {formatPkr(product.old)}
                </del>
              ) : null}
            </div>

            {hasShadePicker && product.variants && (
              <div className="elfShadePicker">
                <div className="elfShadeTitle">
                  <span>
                    {product.id === 'elfcamo'
                      ? 'Choose your blush shade'
                      : 'Choose your lip oil shade'}
                  </span>
                  <small>{product.variants.length} colours available</small>
                </div>
                <div className="elfShadeOptions">
                  {product.variants.map((variant) => {
                    const selected = activeShade === variant.name;
                    return (
                      <button
                        key={variant.name}
                        type="button"
                        className={`elfShadeOption ${selected ? 'selected' : ''}`}
                        aria-pressed={selected}
                        onClick={() =>
                          onSelectShade(
                            product.id as 'elfcamo' | 'elfglow',
                            variant.name,
                          )
                        }
                      >
                        <span
                          className="elfShadeDot"
                          style={{ background: variant.hex }}
                        />
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {isNail && (
              <div className="nailInfoNotice">
                <strong>Made to order</strong>
                <br />
                This is an illustrative design preview. Before accepting the order,
                Glowora Skin will confirm the supplier&apos;s exact colour, nail shape
                and size with you.
              </div>
            )}

            <div className="detailQty">
              <div className="qtyMini">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="btn"
                style={{ flex: 1 }}
                onClick={() => onAddToCart(product.id, qty)}
              >
                Add to Bag — {formatPkr(product.price * qty)}
              </button>
            </div>

            {product.details && (
              <>
                <h4>Product details</h4>
                <p className="howto">{product.details}</p>
              </>
            )}

            {product.ingredients?.length > 0 && (
              <>
                <h4>Key ingredients &amp; materials</h4>
                <ul>
                  {product.ingredients.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            )}

            {product.use && (
              <>
                <h4>How to use</h4>
                <p className="howto">{product.use}</p>
              </>
            )}

            <p className="fine">
              Prices, stock availability and delivery charges are confirmed with you
              before dispatch. General product information is not medical advice.
            </p>
          </div>
        </div>

        {related.items.length > 0 && (
          <section className="relatedShelf">
            <div className="relatedHead">
              <div>
                <span className="sectionKicker">CONTINUE EXPLORING</span>
                <h3>{related.heading}</h3>
                <p>Discover more from this collection</p>
              </div>
              <span className="relatedCount">{related.items.length} MORE</span>
            </div>
            <div className="relatedGrid">
              {related.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="relatedProduct"
                  onClick={() => onSelectProduct(item)}
                >
                  <div className="relatedPhoto">
                    <img src={item.image} alt={item.name} loading="lazy" />
                  </div>
                  <span className="relatedBrand">{item.brand}</span>
                  <strong>{item.name}</strong>
                  <span className="relatedPrice">{formatPkr(item.price)}</span>
                  <span className="relatedView">View details ↗</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
