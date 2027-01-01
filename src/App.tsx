import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { BrandMark } from './components/BrandMark';
import { CartCheckoutModal } from './components/CartCheckoutModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { WishlistModal } from './components/WishlistModal';
import {
  CONTACT_EMAIL,
  DEFAULT_BLUSH_SHADE,
  DEFAULT_LIP_SHADE,
  DUO_345_IMG,
  DUO_ARENCIA_IMG,
  HERO_BANNER_IMG,
  NAILS_FEATURE_IMG,
  PRODUCTS,
  WA_DISPLAY,
  WA_NUMBER,
  formatPkr,
} from './lib/store';
import type {
  CartMap,
  CartVariantsMap,
  CategoryFilter,
  Product,
  SavedOrder,
  SortOption,
} from './types/store';

const FILTER_TABS: Array<{ id: CategoryFilter; label: string }> = [
  { id: 'All', label: 'All Products' },
  { id: 'Korean', label: 'Korean' },
  { id: 'CeraVe', label: 'CeraVe' },
  { id: 'Cleansers', label: 'Cleansers' },
  { id: 'Moisturisers', label: 'Moisturisers' },
  { id: 'Beauty', label: 'Beauty' },
  { id: 'Nails', label: 'Nails' },
];

const QUICK_CATEGORIES: Array<{
  label: string;
  glyph: string;
  category?: CategoryFilter;
  scrollTo?: string;
}> = [
  { label: 'All Products', glyph: '▦', category: 'All' },
  { label: 'Korean Skincare', glyph: '◉', category: 'Korean' },
  { label: 'Face Washes', glyph: '♧', category: 'Cleansers' },
  { label: 'Moisturisers', glyph: '◒', category: 'Moisturisers' },
  { label: 'Serums', glyph: '♢', category: 'Serums' },
  { label: 'CeraVe', glyph: '☼', category: 'CeraVe' },
  { label: 'Best Sellers', glyph: '☆', category: 'Best' },
  { label: 'Nails', glyph: '✧', category: 'Nails' },
  { label: 'Offers', glyph: '◇', scrollTo: 'offers' },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cart, setCart] = useState<CartMap>(() =>
    readJson<CartMap>('glowora_cart', {}),
  );
  const [variants, setVariants] = useState<CartVariantsMap>(() =>
    readJson<CartVariantsMap>('glowora_cart_variants', {
      elfcamo: DEFAULT_BLUSH_SHADE,
      elfglow: DEFAULT_LIP_SHADE,
    }),
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readJson<string[]>('glowora_wishlist', []),
  );
  const [cardQtys, setCardQtys] = useState<Record<string, number>>({});
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactWaUrl, setContactWaUrl] = useState<string | null>(null);

  const productsRef = useRef<HTMLElement | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('glowora_cart', JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('glowora_cart_variants', JSON.stringify(variants));
    } catch {
      // ignore quota errors
    }
  }, [variants]);

  useEffect(() => {
    try {
      localStorage.setItem('glowora_wishlist', JSON.stringify(wishlist));
    } catch {
      // ignore quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2600);
  };

  const scrollToProducts = () => {
    productsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectCategory = (next: CategoryFilter, scroll = true) => {
    setCategory(next);
    if (scroll) scrollToProducts();
  };

  const bestSellers = useMemo(
    () => PRODUCTS.filter((p) => p.best).slice(0, 6),
    [],
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      const matchCat =
        category === 'All'
          ? true
          : category === 'Best'
            ? p.best
            : category === 'Korean' ||
                category === 'CeraVe' ||
                category === 'Beauty' ||
                category === 'Nails'
              ? p.category === category
              : p.sub === category;

      if (!matchCat) return false;
      if (!q) return true;

      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sub.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'low') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'high') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [category, searchQuery, sortBy]);

  const wishlistItems = useMemo(
    () => PRODUCTS.filter((p) => wishlist.includes(p.id)),
    [wishlist],
  );

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, q) => sum + q, 0),
    [cart],
  );

  const addToCart = (productId: string, quantity = 1) => {
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + quantity }));
    showToast('Added to your shopping bag');
  };

  const changeQty = (productId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = (prev[productId] || 0) + delta;
      if (nextQty <= 0) {
        const { [productId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [productId]: nextQty };
    });
  };

  const addBundle = () => {
    setCart((prev) => ({
      ...prev,
      arencia: (prev.arencia || 0) + 1,
      '345': (prev['345'] || 0) + 1,
    }));
    setCartOpen(true);
  };

  const handleSelectShade = (productId: 'elfcamo' | 'elfglow', shade: string) => {
    setVariants((prev) => ({ ...prev, [productId]: shade }));
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const stepCardQty = (productId: string, delta: number) => {
    setCardQtys((prev) => {
      const current = prev[productId] || 1;
      return { ...prev, [productId]: Math.max(1, Math.min(10, current + delta)) };
    });
  };

  const handleOrderComplete = (order: SavedOrder) => {
    try {
      const existing = readJson<SavedOrder[]>('glowora_orders', []);
      localStorage.setItem('glowora_orders', JSON.stringify([order, ...existing]));
      localStorage.setItem('glowora_last_order', JSON.stringify(order));
    } catch {
      // ignore storage errors
    }
    setCart({});
    showToast(`Order ${order.orderId} saved`);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setCategory('All');
    scrollToProducts();
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    const msg = `Hello Glowora Skin\nName: ${contactName}\nContact: ${contactPhone}\nMessage: ${contactMessage}`;
    setContactWaUrl(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`);
    showToast('Enquiry ready — tap below to send on WhatsApp');
  };

  const openProductById = (id: string) => {
    const found = PRODUCTS.find((p) => p.id === id);
    if (found) setActiveProduct(found);
  };

  return (
    <>
      <div className="announcement">
        <span>
          🚚 <b>Delivery Support</b> Across Pakistan
        </span>
        <span>
          ♧ <b>Authentic</b> Skincare Products
        </span>
        <span>
          ✦ <b>Real Care</b> · Real Results
        </span>
      </div>

      <header className="header">
        <div className="headrow">
          <button
            type="button"
            className="menuBtn"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            ☰
          </button>

          <a className="brand" href="#home">
            <BrandMark size={34} />
            <span className="brandtext">
              <span className="brandname">Glowora Skin</span>
              <span className="brandtag">The Essence of Natural Radiance</span>
            </span>
          </a>

          <form className="search" onSubmit={handleSearchSubmit}>
            <input
              placeholder="Search for products, brands, skincare..."
              aria-label="Search products"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 5 5" />
              </svg>
            </button>
          </form>

          <div className="actions">
            <button
              type="button"
              className="iconbtn wishlistIcon"
              aria-label="Wishlist"
              onClick={() => setWishlistOpen(true)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.8 8.7c0 5.1-8.8 10.3-8.8 10.3S3.2 13.8 3.2 8.7A4.5 4.5 0 0 1 12 6.3a4.5 4.5 0 0 1 8.8 2.4Z" />
              </svg>
              {wishlist.length > 0 && <span className="count">{wishlist.length}</span>}
            </button>

            <button
              type="button"
              className="iconbtn bagIcon"
              aria-label="Shopping bag"
              onClick={() => setCartOpen(true)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 8h14l1 13H4L5 8Z" />
                <path d="M9 9V6a3 3 0 0 1 6 0v3" />
              </svg>
              <span className="count">{cartCount}</span>
            </button>
          </div>
        </div>

        <nav className="nav" aria-label="Primary navigation">
          <a href="#home">Home</a>
          <a href="#products" onClick={() => selectCategory('All')}>
            All Products⌄
          </a>
          <a href="#products" onClick={() => selectCategory('Korean')}>
            Korean Products⌄
          </a>
          <a href="#products" onClick={() => selectCategory('CeraVe')}>
            CeraVe⌄
          </a>
          <a href="#products" onClick={() => selectCategory('Beauty')}>
            Beauty Products⌄
          </a>
          <a href="#products" onClick={() => selectCategory('Nails')}>
            Nails
          </a>
          <a href="#products" onClick={() => selectCategory('Cleansers')}>
            Face Washes⌄
          </a>
          <a href="#products" onClick={() => selectCategory('Moisturisers')}>
            Moisturisers⌄
          </a>
          <a href="#best">Best Sellers</a>
          <a className="offerNav" href="#offers">
            Offers
          </a>
          <a href="#contact">Contact Us</a>
          <a href="#faqs">FAQs</a>
        </nav>
      </header>

      <div
        className={`drawerShade ${menuOpen ? 'open' : ''}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setMenuOpen(false);
        }}
      >
        <aside className="drawer">
          <div className="drawerHead">
            <strong>Glowora Skin</strong>
            <button
              type="button"
              className="closeBtn"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
            >
              ×
            </button>
          </div>
          <a href="#home" onClick={() => setMenuOpen(false)}>
            Home <small>01</small>
          </a>
          <a
            href="#products"
            onClick={() => {
              selectCategory('All');
              setMenuOpen(false);
            }}
          >
            All Products <small>02</small>
          </a>
          <a
            href="#products"
            onClick={() => {
              selectCategory('Korean');
              setMenuOpen(false);
            }}
          >
            Korean Products <small>03</small>
          </a>
          <a
            href="#products"
            onClick={() => {
              selectCategory('CeraVe');
              setMenuOpen(false);
            }}
          >
            CeraVe <small>04</small>
          </a>
          <a
            href="#products"
            onClick={() => {
              selectCategory('Beauty');
              setMenuOpen(false);
            }}
          >
            Beauty Products <small>05</small>
          </a>
          <a
            href="#products"
            onClick={() => {
              selectCategory('Nails');
              setMenuOpen(false);
            }}
          >
            Nails <small>06</small>
          </a>
          <a href="#best" onClick={() => setMenuOpen(false)}>
            Best Sellers <small>07</small>
          </a>
          <a href="#offers" onClick={() => setMenuOpen(false)}>
            Special Offers <small>08</small>
          </a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>
            Contact Us <small>09</small>
          </a>
          <a href="#faqs" onClick={() => setMenuOpen(false)}>
            FAQs <small>10</small>
          </a>
        </aside>
      </div>

      <main id="home">
        <section className="hero-banner" aria-label="Glowora Skin Korean skincare banner">
          <a
            className="hero-banner-image"
            href="#products"
            aria-label="Shop Glowora Skin products"
          >
            <img
              src={HERO_BANNER_IMG}
              alt="Glowora Skin — The Essence of Natural Radiance. Healthy Skin, Real Results. Korean skincare with Arencia, CeraVe, Dr. Althea 345 and e.l.f. products."
            />
          </a>
          <div className="hero-banner-cta">
            <div className="hero-cta-copy">
              <span>THE GLOWORA COLLECTION</span>
              <small>
                Thoughtful skincare and beauty, selected for your everyday ritual.
              </small>
            </div>
            <div className="hero-cta-actions">
              <a className="btn hero-primary" href="#products">
                Shop Skincare <span aria-hidden="true">↗</span>
              </a>
              <a className="btn hero-secondary" href="#nails-collection">
                Explore Nails <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>

        <div className="couponbar">
          <span className="couponIcon">✦</span>
          <span>
            Shop the <strong>Arencia + Dr. Althea 345 Duo</strong> and get{' '}
            <strong>5% extra off</strong>.
          </span>
          <span className="couponDivider" />
          <span className="couponIcon">♧</span>
          <span>
            Questions before ordering? <strong>WhatsApp us</strong> for stock and
            delivery confirmation.
          </span>
        </div>

        <section className="quickCats" aria-label="Shop categories">
          {QUICK_CATEGORIES.map((item) => (
            <button
              key={item.label}
              type="button"
              className="quickCat"
              onClick={() => {
                if (item.category) selectCategory(item.category);
                else if (item.scrollTo) {
                  document
                    .getElementById(item.scrollTo)
                    ?.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              <span className="quickIcon">{item.glyph}</span>
              {item.label}
            </button>
          ))}
        </section>

        <section className="section" id="best">
          <div className="sectionHead">
            <span className="sectionKicker">Loved skincare essentials</span>
            <h2 className="ruleTitle">Our Best Selling Products</h2>
            <p>Real products · Thoughtful details · Shop with confidence</p>
          </div>
          <div className="bestGrid">
            {bestSellers.map((p) => {
              const cardQty = cardQtys[p.id] || 1;
              return (
                <article
                  key={p.id}
                  className="bestCard"
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveProduct(p)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveProduct(p);
                    }
                  }}
                >
                  <div className="bestImage">
                    <img src={p.image} alt={p.name} loading="lazy" />
                  </div>
                  <div className="bestInfo">
                    <span className="pill">{p.badge}</span>
                    <div className="productBrand">
                      {p.brand} · {p.size}
                    </div>
                    <h3>{p.name}</h3>
                    <div className="ratingLine">
                      ★★★★★ <small>Loved essential</small>
                    </div>
                    <p className="bestDesc">{p.desc}</p>
                    <div className="priceLine">
                      <span className="price">{formatPkr(p.price)}</span>
                      {p.old ? (
                        <span className="oldPrice">{formatPkr(p.old)}</span>
                      ) : null}
                      {p.discount ? (
                        <span className="discountTag">{p.discount}% OFF</span>
                      ) : null}
                    </div>
                    <div
                      className="cardActions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="qtyMini">
                        <button
                          type="button"
                          aria-label={`Decrease quantity for ${p.name}`}
                          onClick={() => stepCardQty(p.id, -1)}
                        >
                          −
                        </button>
                        <span>{cardQty}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity for ${p.name}`}
                          onClick={() => stepCardQty(p.id, 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="addCart"
                        onClick={() => addToCart(p.id, cardQty)}
                      >
                        Add to Bag ↗
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="section nailsFeatureSection" id="nails-collection">
          <div className="nailsFeature">
            <div className="nailsFeaturePhoto">
              <img
                src={NAILS_FEATURE_IMG}
                alt="Glowora Nails editorial manicure collection preview"
                loading="lazy"
              />
            </div>
            <div className="nailsFeatureCopy">
              <span className="sectionKicker">THE GLOWORA NAIL EDIT</span>
              <h2>
                Little details.
                <br />
                <em>Beautiful impact.</em>
              </h2>
              <p>
                Explore glossy finishes, soft neutrals and statement nail looks in
                the Glowora Nails edit.
              </p>
              <div className="nailsFeatureMeta">
                <span>11 curated designs</span>
                <i />
                <span>Updated collection</span>
              </div>
              <button
                type="button"
                className="btn"
                onClick={() => selectCategory('Nails')}
              >
                Shop the Nails Collection <b>↗</b>
              </button>
            </div>
          </div>
        </section>

        <section className="section productSection" id="products" ref={productsRef}>
          <div className="sectionHead">
            <span className="sectionKicker">The Glowora collection</span>
            <h2>Shop All Products</h2>
            <p>
              Choose a product to open its gallery, ingredients, details and usage
              guide.
            </p>
          </div>

          <div className="toolbar">
            <div className="filters">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`filter ${category === tab.id ? 'active' : ''}`}
                  onClick={() => selectCategory(tab.id, false)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              className="sort"
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="featured">Featured</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>

          {category === 'Nails' && (
            <div className="nailsNotice">
              <strong>Glowora Nails · Made to order</strong>
              <br />
              Design previews are styled visuals. Exact supplier colour, shape and
              size are reconfirmed with you before an order is accepted.
            </div>
          )}

          <div className="productGrid">
            {filteredProducts.length === 0 ? (
              <div className="empty">
                No matching products found. Try a different search.
              </div>
            ) : (
              filteredProducts.map((p) => {
                const isSaved = wishlist.includes(p.id);
                const isNail = p.category === 'Nails';
                const hasSwatches =
                  (p.id === 'elfcamo' || p.id === 'elfglow') && p.variants?.length;

                return (
                  <article
                    key={p.id}
                    className={`productCard ${isNail ? 'nailProductCard' : ''}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveProduct(p)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveProduct(p);
                      }
                    }}
                  >
                    <div className="productImage">
                      <span className="productBadge">{p.badge}</span>
                      <button
                        type="button"
                        className="heart"
                        aria-label={
                          isSaved
                            ? `Remove ${p.name} from wishlist`
                            : `Save ${p.name} to wishlist`
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(p.id);
                        }}
                      >
                        {isSaved ? '♥' : '♡'}
                      </button>
                      <img src={p.image} alt={p.name} loading="lazy" />
                    </div>

                    <div className="cardBody">
                      <span className="cardBrand">
                        {p.brand} · {p.size}
                      </span>
                      <h3 className="cardName">{p.name}</h3>
                      <div className="cardDesc">{p.desc}</div>

                      {hasSwatches && p.variants && (
                        <div
                          className="elfCardSwatches"
                          aria-label="Four available shades"
                        >
                          {p.variants.map((v) => (
                            <span
                              key={v.name}
                              title={v.name}
                              style={{ background: v.hex }}
                            />
                          ))}
                        </div>
                      )}

                      <div className="cardFoot">
                        <div className="cardPrice">
                          {formatPkr(p.price)}{' '}
                          {p.old ? <del>{formatPkr(p.old)}</del> : null}{' '}
                          {p.discount ? (
                            <small className="discountTag">{p.discount}% OFF</small>
                          ) : null}
                        </div>
                        <div className="detailHint">
                          {p.preorder
                            ? 'Made to order · confirm design and sizing'
                            : 'View product gallery & details ↗'}
                        </div>
                        <button
                          type="button"
                          className="addCart"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(p.id, 1);
                          }}
                        >
                          Add to Bag <span aria-hidden="true">↗</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        <section className="section offerSection" style={{ paddingTop: 16 }}>
          <div className="offerFeature" id="offers">
            <div className="offerCopy">
              <span className="offerKicker">
                A GLOWORA EXCLUSIVE · LIMITED COMBO
              </span>
              <h2>The Daily Glow Duo</h2>
              <p>
                Pair the Arencia Vitamin C Booster Shot 30ml with Dr. Althea 345
                Relief Cream for a simple, considered skincare duo.
              </p>
              <div className="offerMath">
                <span className="offerWas">Rs. 7,300</span>
                <span className="offerSave">Save Rs. 365 · Extra 5% off</span>
              </div>
              <div className="offerFinal">
                <small>COMBO PRICE</small>
                <strong>Rs. 6,935</strong>
              </div>
              <button type="button" className="btn offerAdd" onClick={addBundle}>
                Add the Duo to My Bag <b>↗</b>
              </button>
              <small className="offerFootnote">
                Includes both products · One combo discount applied at checkout
              </small>
            </div>
            <div className="offerProductShowcase">
              <figure>
                <img
                  src={DUO_ARENCIA_IMG}
                  alt="Arencia Vitamin C Booster Shot 30ml"
                  loading="lazy"
                />
                <figcaption>Arencia Vitamin C Booster Shot · 30ml</figcaption>
              </figure>
              <span className="offerPlus">+</span>
              <figure>
                <img
                  src={DUO_345_IMG}
                  alt="Dr. Althea 345 Relief Cream"
                  loading="lazy"
                />
                <figcaption>Dr. Althea 345 Relief Cream</figcaption>
              </figure>
              <span className="offerSeal">
                <small>EXTRA</small>
                <b>5%</b>
                <small>OFF</small>
              </span>
            </div>
          </div>
          <div className="trustStrip">
            <span>◇ Carefully curated products</span>
            <span>♧ Personal order support</span>
            <span>✓ Secure order records</span>
            <span>↗ Delivery coordination</span>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 16 }}>
          <div className="sectionHead">
            <span className="sectionKicker">Browse by routine</span>
            <h2>Shop by Skin Concern</h2>
            <p>
              Explore products by the skincare needs listed on their product
              information.
            </p>
          </div>
          <div className="skinTypes">
            <button
              type="button"
              className="skinType"
              onClick={() => selectCategory('Cleansers')}
            >
              <span className="skinGlyph">◉</span>Daily Cleansing →
            </button>
            <button
              type="button"
              className="skinType"
              onClick={() => openProductById('moisturizer')}
            >
              <span className="skinGlyph">☁</span>Dry Skin Care →
            </button>
            <button
              type="button"
              className="skinType"
              onClick={() => openProductById('acne')}
            >
              <span className="skinGlyph">✧</span>Acne-prone Care →
            </button>
            <button
              type="button"
              className="skinType"
              onClick={() => openProductById('sa')}
            >
              <span className="skinGlyph">♧</span>Rough &amp; Bumpy →
            </button>
            <button
              type="button"
              className="skinType"
              onClick={() => selectCategory('Korean')}
            >
              <span className="skinGlyph">♡</span>Korean Skincare →
            </button>
          </div>
        </section>

        <section className="section" id="about" style={{ paddingTop: 12 }}>
          <div className="sectionHead">
            <span className="sectionKicker">Our philosophy</span>
            <h2>About Glowora Skin</h2>
            <p>The Essence of Natural Radiance</p>
          </div>
          <div
            style={{
              maxWidth: 820,
              margin: 'auto',
              textAlign: 'center',
              color: '#617064',
              fontSize: 13,
              lineHeight: 1.9,
            }}
          >
            Glowora Skin brings together skincare and beauty favourites in one
            thoughtfully curated online store. We aim to make product information
            clear, shopping simple, and order support personal. Product
            availability, supplier details, delivery charges and payment are
            confirmed with customers before an order is accepted.
          </div>
        </section>

        <section className="section" id="contact" style={{ paddingTop: 24 }}>
          <div className="sectionHead">
            <span className="sectionKicker">We are here to help</span>
            <h2>Contact Glowora Skin</h2>
            <p>For orders, product questions, complaints, payment and stock checks.</p>
          </div>
          <div className="offerBand">
            <div className="offerText">
              <small>NEED HELP WITH YOUR ORDER?</small>
              <h2>Let&apos;s talk skincare.</h2>
              <p>
                WhatsApp: <strong>{WA_DISPLAY}</strong>
                <br />
                Email: <strong>{CONTACT_EMAIL}</strong>
              </p>
              <a
                className="btn"
                target="_blank"
                rel="noopener noreferrer"
                href={`https://wa.me/${WA_NUMBER}?text=Hello%20Glowora%20Skin%2C%20I%20need%20help%20with%20an%20order.`}
              >
                Chat on WhatsApp →
              </a>
            </div>
            <form
              onSubmit={handleContactSubmit}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 9,
              }}
            >
              <input
                required
                placeholder="Your name"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                style={{
                  padding: 12,
                  border: '1px solid #dce5d8',
                  borderRadius: 6,
                  minWidth: 0,
                  background: '#fff',
                }}
              />
              <input
                required
                placeholder="Phone or email"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                style={{
                  padding: 12,
                  border: '1px solid #dce5d8',
                  borderRadius: 6,
                  minWidth: 0,
                  background: '#fff',
                }}
              />
              <textarea
                required
                placeholder="How can we help?"
                rows={3}
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                style={{
                  gridColumn: '1 / -1',
                  padding: 12,
                  border: '1px solid #dce5d8',
                  borderRadius: 6,
                  resize: 'vertical',
                  background: '#fff',
                }}
              />
              <button
                type="submit"
                className="btn"
                style={{ gridColumn: '1 / -1' }}
              >
                Send enquiry →
              </button>
              {contactWaUrl && (
                <a
                  href={contactWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn secondaryBtn"
                  style={{ gridColumn: '1 / -1' }}
                >
                  Open prepared message in WhatsApp ↗
                </a>
              )}
            </form>
          </div>
        </section>

        <section className="section" id="faqs" style={{ paddingTop: 5 }}>
          <div className="sectionHead">
            <span className="sectionKicker">A little more information</span>
            <h2>Frequently Asked Questions</h2>
          </div>
          <div style={{ maxWidth: 850, margin: 'auto' }}>
            <details className="gloworaDetails">
              <summary>How do I place an order?</summary>
              <p>
                Add products to your bag, complete your delivery details, and send
                your order summary on WhatsApp. Our team will confirm availability,
                delivery and the final total.
              </p>
            </details>
            <details className="gloworaDetails">
              <summary>Are products original?</summary>
              <p>
                Glowora Skin states that it sells original products. Customers can
                contact us before ordering for available sourcing, batch, seal and
                packaging information for a particular item.
              </p>
            </details>
            <details className="gloworaDetails">
              <summary>Are the displayed prices final?</summary>
              <p>
                Prices are the current draft prices for the listed variants. Stock,
                pack size, delivery and final order value should be confirmed with
                our team before payment.
              </p>
            </details>
            <details className="gloworaDetails">
              <summary>Can I ask for help choosing a product?</summary>
              <p>
                Yes. Message us with your skincare goals and the products you are
                considering. Product information is general and is not medical
                advice.
              </p>
            </details>
            <details className="gloworaDetails">
              <summary>How can I make a complaint?</summary>
              <p>
                Contact us at {WA_DISPLAY} or {CONTACT_EMAIL} and include your
                order details and a description of the issue.
              </p>
            </details>
          </div>
        </section>

        <section className="section" id="policies" style={{ paddingTop: 8 }}>
          <div className="sectionHead">
            <span className="sectionKicker">Clear shopping information</span>
            <h2>Store Policies</h2>
            <p>Please confirm the final terms with our team before placing an order.</p>
          </div>
          <div style={{ maxWidth: 850, margin: 'auto' }}>
            <details className="gloworaDetails">
              <summary>Shipping &amp; Delivery</summary>
              <p>
                Delivery availability, courier service, estimated delivery time and
                charges are confirmed individually after we receive your order
                request. Tracking details will be shared when available.
              </p>
            </details>
            <details className="gloworaDetails">
              <summary>Returns &amp; Exchanges</summary>
              <p>
                Contact Glowora Skin before returning an item. Eligibility depends
                on the item condition, packaging, order details and the issue
                reported. Do not send a return parcel before receiving return
                instructions.
              </p>
            </details>
            <details className="gloworaDetails">
              <summary>Refunds</summary>
              <p>
                Where a refund is approved, the method and processing time will be
                confirmed directly with the customer. Payment screenshots are not
                treated as proof of verified payment; our team checks transactions
                before dispatch.
              </p>
            </details>
            <details className="gloworaDetails">
              <summary>Privacy</summary>
              <p>
                Customer details are used to respond to enquiries, confirm orders,
                arrange delivery and provide support. Do not send passwords, card
                PINs or other sensitive credentials through the contact form or
                WhatsApp.
              </p>
            </details>
            <details className="gloworaDetails">
              <summary>Terms &amp; Payment</summary>
              <p>
                Prices, product variants, supplier availability and delivery
                charges are subject to confirmation before order acceptance. Nails
                designs are made-to-order and exact colour, shape and size are
                confirmed before accepting an order. Online transfers should only be
                made after the store confirms the order and payment instructions.
              </p>
            </details>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footerGrid">
          <div>
            <div className="footerBrand">
              <BrandMark size={34} />
              Glowora Skin
            </div>
            <p>
              Real Care · Real Results.
              <br />A carefully presented collection of skincare essentials and
              beauty favourites.
            </p>
            <p>
              WhatsApp: {WA_DISPLAY}
              <br />
              Email: {CONTACT_EMAIL}
            </p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <a href="#home">Home</a>
            <a href="#about">About Us</a>
            <a href="#products" onClick={() => selectCategory('All')}>
              All Products
            </a>
            <a href="#products" onClick={() => selectCategory('Korean')}>
              Korean Skincare
            </a>
            <a href="#products" onClick={() => selectCategory('CeraVe')}>
              CeraVe
            </a>
            <a href="#products" onClick={() => selectCategory('Nails')}>
              Nails
            </a>
            <a href="#best">Best Sellers</a>
            <a href="#offers">Duo Offer</a>
          </div>
          <div>
            <h4>Customer Service</h4>
            <a href="#contact">Contact Us</a>
            <a href="#contact">Order Support</a>
            <a href="#contact">Complaints</a>
            <a href="#faqs">FAQs</a>
            <a href="#policies">Shipping &amp; Returns</a>
            <a href="#policies">Privacy &amp; Terms</a>
          </div>
          <div>
            <h4>Join our skincare updates</h4>
            <p>For new arrivals and offers, message us on WhatsApp.</p>
            <a
              className="btn"
              target="_blank"
              rel="noopener noreferrer"
              href={`https://wa.me/${WA_NUMBER}?text=Hello%20Glowora%20Skin%2C%20please%20share%20new%20arrivals%20and%20offers.`}
            >
              Get Updates →
            </a>
          </div>
        </div>
        <div className="footerBottom">
          <span>© {new Date().getFullYear()} Glowora Skin. All rights reserved.</span>
          <span>Skincare · Confidence · You</span>
        </div>
      </footer>

      <a
        className="floatWa"
        href={`https://wa.me/${WA_NUMBER}?text=Hello%20Glowora%20Skin%2C%20I%20need%20help.`}
        target="_blank"
        rel="noopener noreferrer"
      >
        ◉ WhatsApp
      </a>

      <ProductDetailModal
        product={activeProduct}
        variants={variants}
        onSelectShade={handleSelectShade}
        onAddToCart={addToCart}
        onSelectProduct={setActiveProduct}
        onClose={() => setActiveProduct(null)}
      />

      <CartCheckoutModal
        open={cartOpen}
        cart={cart}
        variants={variants}
        onChangeQty={changeQty}
        onOrderComplete={handleOrderComplete}
        onClose={() => setCartOpen(false)}
      />

      <WishlistModal
        open={wishlistOpen}
        items={wishlistItems}
        onAddToCart={(id) => addToCart(id, 1)}
        onRemove={toggleWishlist}
        onOpenProduct={setActiveProduct}
        onClose={() => setWishlistOpen(false)}
      />

      {toastMsg && (
        <div className="gloworaToast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </>
  );
}
