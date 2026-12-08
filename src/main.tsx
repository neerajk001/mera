import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import './style.css';

type Product = {
  id: number;
  name: string;
  short: string;
  price: number;
  image: string;
  number: string;
  details: string;
  size: string;
};
type Item = { id: number; quantity: number };
type Page = 'home' | 'shop' | 'product' | 'cart' | 'checkout' | 'success' | 'about';
const products: Product[] = [
  {
    id: 1,
    name: 'Veo Sculptural Hoops',
    short: 'Fluid, sculptural silver-tone hoops.',
    price: 4200,
    image: '/hoops.png',
    number: '01',
    size: 'EARRINGS / SILVER TONE',
    details: 'A modern take on the everyday hoop, with a softly sculpted silhouette.',
  },
  {
    id: 2,
    name: 'Mini Heart Necklace',
    short: 'A little red detail to keep close.',
    price: 2600,
    image: '/heart.png',
    number: '02',
    size: 'NECKLACE / GOLD TONE',
    details: 'A delicate chain finished with a little red heart.',
  },
  {
    id: 3,
    name: 'Riviera Pearl Drops',
    short: 'A little movement, a lot of charm.',
    price: 3800,
    image: '/pearl.png',
    number: '03',
    size: 'EARRINGS / PEARL STYLE',
    details: 'An asymmetric pair of pearl-inspired drops.',
  },
  {
    id: 4,
    name: 'Atlas Chain Necklace',
    short: 'An everyday chain with presence.',
    price: 5900,
    image: '/chain.png',
    number: '04',
    size: 'NECKLACE / SILVER TONE',
    details: 'A polished chain designed to stand on its own or layer with favourites.',
  },
  {
    id: 5,
    name: 'Azure Studs',
    short: 'A tiny pop of blue for every day.',
    price: 2400,
    image: '/studs.png',
    number: '05',
    size: 'EARRINGS / BLUE STONE',
    details: 'Small, bright blue stones in a clean silver-tone setting.',
  },
  {
    id: 6,
    name: 'Forma Square Pendant',
    short: 'A fine chain with a graphic finish.',
    price: 4800,
    image: '/square.png',
    number: '06',
    size: 'NECKLACE / GOLD TONE',
    details: 'A small geometric pendant on an understated chain.',
  },
];
const money = (price: number) => `₹${price.toLocaleString('en-IN')}`;
const readCart = (): Item[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem('mera-demo-cart') || '[]');
    return Array.isArray(value)
      ? value.filter(
          (item): item is Item =>
            item &&
            typeof item === 'object' &&
            products.some((p) => p.id === item.id) &&
            Number.isInteger(item.quantity) &&
            item.quantity > 0,
        )
      : [];
  } catch {
    return [];
  }
};

function App() {
  const [page, setPage] = useState<Page>('home');
  const [product, setProduct] = useState(products[0]);
  const [cart, setCart] = useState<Item[]>(readCart);
  const [quantity, setQuantity] = useState(1);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState('');
  const [discountCode, setDiscountCode] = useState('');
  const [discount, setDiscount] = useState(false);
  const [discountMessage, setDiscountMessage] = useState('');
  const [delivery, setDelivery] = useState('Standard');
  const [payment, setPayment] = useState('Cash on delivery');
  const [order, setOrder] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [sort, setSort] = useState('Featured');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [favourites, setFavourites] = useState<number[]>([]);
  useEffect(() => {
    localStorage.setItem('mera-demo-cart', JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(''), 3000);
    return () => window.clearTimeout(id);
  }, [toast]);
  const go = (next: Page) => {
    setPage(next);
    setMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const openProduct = (p: Product) => {
    setProduct(p);
    setQuantity(1);
    go('product');
  };
  const toggleFavourite = (p: Product) => {
    const saved = favourites.includes(p.id);
    setFavourites((current) => (saved ? current.filter((id) => id !== p.id) : [...current, p.id]));
    setToast(saved ? `${p.name} removed from favourites.` : `${p.name} saved to favourites.`);
  };
  const add = (p: Product, amount = 1) => {
    setCart((items) => {
      const found = items.find((item) => item.id === p.id);
      return found
        ? items.map((item) =>
            item.id === p.id ? { ...item, quantity: item.quantity + amount } : item,
          )
        : [...items, { id: p.id, quantity: amount }];
    });
    setToast(`${p.name} added to your bag.`);
  };
  const updateQty = (id: number, diff: number) =>
    setCart((items) =>
      items
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + diff } : item))
        .filter((item) => item.quantity > 0),
    );
  const count = cart.reduce((n, item) => n + item.quantity, 0);
  const subtotal = cart.reduce(
    (n, item) => n + (products.find((p) => p.id === item.id)?.price || 0) * item.quantity,
    0,
  );
  const savings = discount ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal && subtotal - savings < 2500 ? 99 : 0;
  const express = page === 'checkout' && delivery === 'Express' ? 150 : 0;
  const total = subtotal - savings + shipping + express;
  const visibleProducts = products
    .filter(
      (p) =>
        (category === 'All' || p.size.toLowerCase().includes(category.toLowerCase())) &&
        `${p.name} ${p.short}`.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'Price: Low to high'
        ? a.price - b.price
        : sort === 'Price: High to low'
          ? b.price - a.price
          : a.id - b.id,
    );
  const summary = (
    <div className="summary">
      <span className="eyebrow">THE DETAILS / 01</span>
      <h2>
        ORDER SUMMARY<span>.</span>
      </h2>
      {cart.map((item) => {
        const p = products.find((x) => x.id === item.id)!;
        return (
          <div className="summary-product" key={item.id}>
            <img src={p.image} alt="" />
            <div>
              <strong>{p.name}</strong>
              <small>QTY {item.quantity}</small>
            </div>
            <b>{money(p.price * item.quantity)}</b>
          </div>
        );
      })}
      <div className="sum-line">
        <span>Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      {discount && (
        <div className="sum-line">
          <span>MERA10</span>
          <span>−{money(savings)}</span>
        </div>
      )}
      <div className="sum-line">
        <span>Shipping</span>
        <span>{shipping ? money(shipping) : 'FREE'}</span>
      </div>
      {express > 0 && (
        <div className="sum-line">
          <span>Express delivery</span>
          <span>{money(express)}</span>
        </div>
      )}
      <div className="sum-total">
        <span>TOTAL</span>
        <strong>{money(total)}</strong>
      </div>
      <p>INCLUSIVE OF ALL TAXES</p>
    </div>
  );
  const card = (p: Product) => (
    <motion.article
      className="product-card"
      key={p.id}
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.35 }}
    >
      <motion.button
        className="product-image"
        onClick={() => openProduct(p)}
        aria-label={`View ${p.name}`}
        whileTap={{ scale: 0.985 }}
      >
        <img src={p.image} alt={p.name} />
        <span className="product-number">{p.number} / THE ESSENTIALS</span>
        <span className="view-detail">VIEW PRODUCT ↗</span>
      </motion.button>
      <motion.button
        className={favourites.includes(p.id) ? 'favourite is-saved' : 'favourite'}
        aria-label={`${favourites.includes(p.id) ? 'Remove' : 'Save'} ${p.name} ${favourites.includes(p.id) ? 'from' : 'to'} favourites`}
        aria-pressed={favourites.includes(p.id)}
        onClick={() => toggleFavourite(p)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.82 }}
      >
        {favourites.includes(p.id) ? '♥' : '♡'}
      </motion.button>
      <div className="product-info">
        <div>
          <span className="eyebrow">{p.size}</span>
          <button onClick={() => openProduct(p)}>
            <h3>{p.name}</h3>
          </button>
          <p>{p.short}</p>
        </div>
        <strong>{money(p.price)}</strong>
      </div>
      <motion.button className="add-link" onClick={() => add(p)} whileTap={{ scale: 0.97 }}>
        ADD TO BAG <span>↗</span>
      </motion.button>
    </motion.article>
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className="announcement">
        <span>JEWELLERY FOR EVERY VERSION OF YOU.</span>
        <span>FREE SHIPPING ABOVE ₹2,500 &nbsp; / &nbsp; INDIA</span>
      </div>
      <header className={page === 'home' ? 'header hero-header' : 'header'}>
        <button className="menu-button" aria-label="Open menu" onClick={() => setMenu(!menu)}>
          ☰
        </button>
        <button className="logo" onClick={() => go('home')}>
          MÉRA<span>®</span>
        </button>
        <nav className={menu ? 'nav open' : 'nav'}>
          <button onClick={() => go('shop')}>SHOP</button>
          <button onClick={() => go('about')}>OUR PHILOSOPHY</button>
          <button
            onClick={() => {
              go('home');
              window.setTimeout(
                () => document.getElementById('ritual')?.scrollIntoView({ behavior: 'smooth' }),
                100,
              );
            }}
          >
            COLLECTIONS
          </button>
        </nav>
        <div className="header-actions">
          <button className="bag" onClick={() => go('cart')}>
            BAG{' '}
            <motion.span
              key={count}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 15 }}
            >
              {count}
            </motion.span>
          </button>
        </div>
      </header>
      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            role="status"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
          >
            <span>✳</span> {toast}
            {!toast.includes('favourites.') && (
              <button onClick={() => go('cart')}>VIEW BAG ↗</button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.main
        className="page"
        key={page}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        {page === 'home' && (
          <>
            <section className="hero">
              <div className="hero-photo" />
              <div className="hero-rail">
                <span>
                  01
                  <br />
                  HOOPS
                </span>
                <span>
                  02
                  <br />
                  NECKLACE
                </span>
              </div>
              <motion.div
                className="hero-content"
                initial="hidden"
                animate="visible"
                variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
              >
                <motion.div
                  className="eyebrow"
                  variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
                >
                  CONTEMPORARY JEWELLERY / 001
                </motion.div>
                <motion.h1
                  variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}
                >
                  A LITTLE
                  <br />
                  SHINE.
                  <br />
                  A LOT
                  <br />
                  OF YOU<span>.</span>
                </motion.h1>
                <motion.p
                  variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
                >
                  Contemporary jewellery for
                  <br />
                  everyday expression.
                </motion.p>
                <motion.button
                  className="button light"
                  onClick={() => go('shop')}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
                >
                  SHOP THE COLLECTION <span>↗</span>
                </motion.button>
              </motion.div>
              <div className="hero-foot">
                <span>THE COLLECTION / 01—06</span>
                <span>SCROLL TO DISCOVER ↓</span>
              </div>
            </section>
            <div className="ticker">
              <div>
                A LITTLE SHINE. A LOT OF YOU. &nbsp;✳&nbsp; MADE FOR EVERY MOOD. &nbsp;✳&nbsp; MADE
                FOR EVERY DAY. &nbsp;✳&nbsp; A LITTLE SHINE. A LOT OF YOU. &nbsp;✳&nbsp;
              </div>
            </div>
            <section className="intro container">
              <div>
                <div className="eyebrow">THE ESSENTIALS / 01—02</div>
                <h2>
                  THE EVERYDAY
                  <br />
                  <span>FAVOURITES.</span>
                </h2>
              </div>
              <div className="intro-copy">
                <p>A collection of expressive pieces to wear your way, every day.</p>
                <button className="text-link" onClick={() => go('shop')}>
                  EXPLORE THE COLLECTION ↗
                </button>
              </div>
            </section>
            <section className="container home-products">
              <div className="product-grid">{products.slice(0, 4).map(card)}</div>
            </section>
            <section className="ritual" id="ritual">
              <div className="ritual-head">
                <span className="eyebrow">FIND YOUR SHINE / 001</span>
                <h2>
                  MADE FOR
                  <br />
                  <span>YOUR MOOD.</span>
                </h2>
                <p>Find the pieces that feel like you.</p>
              </div>
              <div className="ritual-steps">
                <button onClick={() => openProduct(products[0])}>
                  <span>01 / EARRINGS</span>
                  <strong>
                    SCULPTURAL
                    <br />
                    HOOPS
                  </strong>
                  <b>↗</b>
                </button>
                <button onClick={() => openProduct(products[1])}>
                  <span>02 / NECKLACES</span>
                  <strong>
                    HEART
                    <br />
                    NECKLACE
                  </strong>
                  <b>↗</b>
                </button>
              </div>
            </section>
            <section className="duo container">
              <div>
                <div className="eyebrow">THE COLLECTION / 002</div>
                <h2>
                  THE LITTLE
                  <br />
                  <span>DETAILS.</span>
                </h2>
                <p>Find a little something for every day and every mood.</p>
                <button className="button orange" onClick={() => go('shop')}>
                  SHOP THE COLLECTION <span>↗</span>
                </button>
              </div>
              <div className="duo-img">
                <img src="/hero.png" alt="Modern jewellery and everyday style" />
                <span>01 + 02 / THE LITTLE EDIT</span>
              </div>
            </section>
          </>
        )}
        {page === 'shop' && (
          <section className="container collection">
            <div className="breadcrumbs">
              <button onClick={() => go('home')}>HOME</button> / SHOP
            </div>
            <div className="collection-title">
              <div>
                <div className="eyebrow">THE COLLECTION / 01—06</div>
                <h1>
                  FIND YOUR
                  <br />
                  <span>SHINE.</span>
                </h1>
              </div>
              <p>Jewellery for every mood, every day.</p>
            </div>
            <div className="category-tabs">
              {['All', 'Earrings', 'Necklace'].map((c) => (
                <button
                  key={c}
                  className={category === c ? 'active' : ''}
                  onClick={() => setCategory(c)}
                  aria-pressed={category === c}
                >
                  {c.toUpperCase()}
                  {category === c && (
                    <motion.span
                      className="category-indicator"
                      layoutId="category-indicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                </button>
              ))}
            </div>
            <div className="collection-bar">
              <label>
                SEARCH{' '}
                <input
                  className="catalog-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products"
                />
              </label>
              <label>
                SORT{' '}
                <select value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option>Featured</option>
                  <option>Price: Low to high</option>
                  <option>Price: High to low</option>
                </select>
              </label>
              <span>{String(visibleProducts.length).padStart(2, '0')} PRODUCTS</span>
            </div>
            <div className="product-grid">
              <AnimatePresence>{visibleProducts.map(card)}</AnimatePresence>
            </div>
            {visibleProducts.length === 0 && (
              <div className="empty">
                <h2>NO PRODUCTS FOUND.</h2>
                <p>Try another search.</p>
                <button className="button blue" onClick={() => setSearch('')}>
                  CLEAR SEARCH ↗
                </button>
              </div>
            )}
          </section>
        )}
        {page === 'product' && (
          <section className="container detail-page">
            <div className="breadcrumbs">
              <button onClick={() => go('home')}>HOME</button> /{' '}
              <button onClick={() => go('shop')}>SHOP</button> / {product.name.toUpperCase()}
            </div>
            <div className="detail-grid">
              <div className="detail-image">
                <img src={product.image} alt={product.name} />
                <span>{product.number} / MÉRA EVERYDAY ESSENTIALS</span>
              </div>
              <div className="detail-copy">
                <div className="eyebrow">{product.number} / THE LITTLE EDIT</div>
                <h1>
                  {product.name.toUpperCase()}
                  <span>.</span>
                </h1>
                <p className="product-description">{product.details}</p>
                <div className="price">
                  {money(product.price)} <small>INCLUSIVE OF ALL TAXES</small>
                </div>
                <div className="size-line">
                  {product.size} <span>THE EVERYDAY COLLECTION</span>
                </div>
                <div className="buy-row">
                  <div className="quantity">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <motion.button
                    className="button orange"
                    onClick={() => add(product, quantity)}
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    ADD TO BAG <span>↗</span>
                  </motion.button>
                </div>
                <div className="demo-detail">
                  CONCEPT PRODUCT / MATERIALS AND SPECIFICATIONS ARE PLACEHOLDERS
                </div>
                <details>
                  <summary>
                    THE DETAILS <span>+</span>
                  </summary>
                  <p>
                    Product information is illustrative for this storefront concept. The products
                    shown are not available for purchase.
                  </p>
                </details>
                <details>
                  <summary>
                    CARE & MAINTENANCE <span>+</span>
                  </summary>
                  <p>Care instructions would be supplied by the real brand for each piece.</p>
                </details>
                <details>
                  <summary>
                    SHIPPING & RETURNS <span>+</span>
                  </summary>
                  <p>Shipping and returns are simulated in this concept store.</p>
                </details>
              </div>
            </div>
            <div className="more-title">
              <div>
                <span className="eyebrow">A LITTLE MORE TO LOVE / 02</span>
                <h2>
                  ONE MORE
                  <br />
                  <span>GOOD THING.</span>
                </h2>
              </div>
              <button className="text-link" onClick={() => go('shop')}>
                VIEW ALL ↗
              </button>
            </div>
            <div className="other-product">
              {products
                .filter((p) => p.id !== product.id)
                .slice(0, 2)
                .map(card)}
            </div>
          </section>
        )}
        {page === 'cart' && (
          <section className="container cart-page">
            <div className="breadcrumbs">
              <button onClick={() => go('home')}>HOME</button> / BAG
            </div>
            <div className="page-title">
              <div>
                <span className="eyebrow">YOUR SELECTION / 001</span>
                <h1>
                  YOUR BAG <span>({count}).</span>
                </h1>
              </div>
              <button className="text-link" onClick={() => go('shop')}>
                CONTINUE SHOPPING ↗
              </button>
            </div>
            {cart.length ? (
              <div className="cart-layout">
                <div>
                  <div className="cart-head">
                    <span>PRODUCT</span>
                    <span>QUANTITY</span>
                    <span>TOTAL</span>
                  </div>
                  {cart.map((item) => {
                    const p = products.find((x) => x.id === item.id)!;
                    return (
                      <div className="cart-item" key={item.id}>
                        <button className="cart-image" onClick={() => openProduct(p)}>
                          <img src={p.image} alt={p.name} />
                        </button>
                        <div className="cart-product">
                          <button onClick={() => openProduct(p)}>{p.name}</button>
                          <p>{p.size}</p>
                          <strong>{money(p.price)}</strong>
                          <button
                            className="remove"
                            onClick={() =>
                              setCart((items) => items.filter((x) => x.id !== item.id))
                            }
                          >
                            REMOVE
                          </button>
                        </div>
                        <div className="quantity small">
                          <button
                            aria-label="Decrease quantity"
                            onClick={() => updateQty(item.id, -1)}
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            aria-label="Increase quantity"
                            onClick={() => updateQty(item.id, 1)}
                          >
                            +
                          </button>
                        </div>
                        <strong className="item-total">{money(p.price * item.quantity)}</strong>
                      </div>
                    );
                  })}
                  <div className="discount">
                    <label htmlFor="discount">HAVE A CODE?</label>
                    <div>
                      <input
                        id="discount"
                        value={discountCode}
                        onChange={(e) => setDiscountCode(e.target.value)}
                        placeholder="Enter discount code"
                      />
                      <button
                        onClick={() => {
                          const valid = discountCode.trim().toUpperCase() === 'MERA10';
                          setDiscount(valid);
                          setDiscountMessage(
                            valid ? 'MERA10 applied: 10% off.' : 'Code not recognised. Try MERA10.',
                          );
                        }}
                      >
                        APPLY ↗
                      </button>
                    </div>
                    <p>{discountMessage || 'Try MERA10 for 10% off your demo order.'}</p>
                  </div>
                </div>
                <aside>
                  {summary}
                  <button className="button orange full" onClick={() => go('checkout')}>
                    CONTINUE TO CHECKOUT <span>↗</span>
                  </button>
                  <p className="demo-note">SIMULATED CHECKOUT. NO PAYMENT IS COLLECTED.</p>
                </aside>
              </div>
            ) : (
              <div className="empty">
                <span>✳</span>
                <h2>YOUR BAG IS EMPTY.</h2>
                <p>Find something that feels like you.</p>
                <button className="button blue" onClick={() => go('shop')}>
                  SHOP THE ESSENTIALS ↗
                </button>
              </div>
            )}
          </section>
        )}
        {page === 'checkout' && (
          <section className="container checkout-page">
            <div className="breadcrumbs">
              <button onClick={() => go('cart')}>BAG</button> / CHECKOUT
            </div>
            <div className="page-title">
              <div>
                <span className="eyebrow">THE FINAL STEP / 002</span>
                <h1>
                  CHECKOUT<span>.</span>
                </h1>
              </div>
            </div>
            <div className="demo-banner">
              THIS IS A DEMO. USE FICTIONAL DETAILS. NO REAL ORDER OR PAYMENT WILL BE PROCESSED.
            </div>
            {cart.length ? (
              <div className="checkout-layout">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setOrder(`MR${Math.floor(100000 + Math.random() * 900000)}`);
                    setCart([]);
                    setDiscount(false);
                    go('success');
                  }}
                >
                  <div className="form-section">
                    <h2>01 / CONTACT</h2>
                    <label>
                      Email address
                      <input required type="email" placeholder="you@example.com" />
                    </label>
                  </div>
                  <div className="form-section">
                    <h2>02 / DELIVERY ADDRESS</h2>
                    <div className="form-grid">
                      <label>
                        First name
                        <input required placeholder="First name" />
                      </label>
                      <label>
                        Last name
                        <input required placeholder="Last name" />
                      </label>
                      <label className="wide">
                        Address
                        <input required placeholder="Street address" />
                      </label>
                      <label>
                        City
                        <input required placeholder="City" />
                      </label>
                      <label>
                        State
                        <input required placeholder="State" />
                      </label>
                      <label>
                        PIN code
                        <input
                          required
                          inputMode="numeric"
                          pattern="[0-9]{6}"
                          title="Enter a six-digit PIN code"
                          placeholder="6-digit PIN"
                        />
                      </label>
                      <label>
                        Phone
                        <input required type="tel" placeholder="Phone number" />
                      </label>
                    </div>
                  </div>
                  <div className="form-section">
                    <h2>03 / DELIVERY</h2>
                    {['Standard', 'Express'].map((method) => (
                      <label className="radio" key={method}>
                        <input
                          type="radio"
                          name="delivery"
                          checked={delivery === method}
                          onChange={() => setDelivery(method)}
                        />
                        <span>
                          {method} delivery
                          <small>
                            {method === 'Standard' ? '5–7 business days' : '2–3 business days'}
                          </small>
                        </span>
                        <strong>
                          {method === 'Express' ? '+ ₹150' : shipping ? money(shipping) : 'FREE'}
                        </strong>
                      </label>
                    ))}
                  </div>
                  <div className="form-section">
                    <h2>04 / PAYMENT</h2>
                    <p>Simulated options. No payment details are collected.</p>
                    {['Cash on delivery', 'UPI', 'Credit / debit card'].map((method) => (
                      <label className="radio" key={method}>
                        <input
                          type="radio"
                          name="payment"
                          checked={payment === method}
                          onChange={() => setPayment(method)}
                        />
                        <span>{method}</span>
                        <strong>◇</strong>
                      </label>
                    ))}
                  </div>
                  <button className="button orange full" type="submit">
                    PLACE DEMO ORDER <span>↗</span>
                  </button>
                  <p className="demo-note">NO MONEY WILL BE CHARGED. NOTHING WILL BE SHIPPED.</p>
                </form>
                <aside>
                  {summary}
                  <button className="text-link back" onClick={() => go('cart')}>
                    ← RETURN TO BAG
                  </button>
                </aside>
              </div>
            ) : (
              <div className="empty">
                <h2>YOUR BAG IS EMPTY.</h2>
                <button className="button blue" onClick={() => go('shop')}>
                  SHOP THE ESSENTIALS ↗
                </button>
              </div>
            )}
          </section>
        )}
        {page === 'success' && (
          <section className="success">
            <div className="success-mark">✳</div>
            <span className="eyebrow">DEMO ORDER COMPLETE</span>
            <h1>
              THANK YOU.
              <br />
              <span>ALL YOURS.</span>
            </h1>
            <p>
              Your simulated order <strong>#{order}</strong> is complete.
            </p>
            <p>No payment was collected and nothing will be shipped.</p>
            <button className="button blue" onClick={() => go('shop')}>
              BACK TO THE ESSENTIALS ↗
            </button>
          </section>
        )}
        {page === 'about' && (
          <section className="about">
            <div className="about-hero">
              <span className="eyebrow">OUR PHILOSOPHY / 001</span>
              <h1>
                THOUGHTFUL
                <br />
                BY <span>DESIGN.</span>
              </h1>
              <p>A little shine for every day.</p>
            </div>
            <div className="container about-body">
              <span className="eyebrow">LESS, BUT BETTER</span>
              <div>
                <h2>
                  MAKE SPACE
                  <br />
                  FOR <span>LESS.</span>
                </h2>
                <p>
                  MÉRA is a fictional jewellery studio inspired by playful forms and everyday
                  expression. Each piece is a little way to make your look your own.
                </p>
                <button className="button blue" onClick={() => go('shop')}>
                  SHOP THE ESSENTIALS ↗
                </button>
              </div>
            </div>
          </section>
        )}
      </motion.main>
      <footer className="footer">
        <div className="footer-main">
          <div>
            <span className="eyebrow">A LITTLE LESS NOISE / 001</span>
            <h2>
              GOOD THINGS.
              <br />
              <span>NO SPAM.</span>
            </h2>
            <p>New pieces, studio notes, and occasional good news.</p>
          </div>
          <form
            className="newsletter"
            onSubmit={(e) => {
              e.preventDefault();
              setSubscribed(true);
            }}
          >
            <label htmlFor="newsletter">YOUR EMAIL ADDRESS</label>
            <div>
              <input id="newsletter" required type="email" placeholder="Enter your email" />
              <button aria-label="Subscribe">↗</button>
            </div>
            <p>
              {subscribed
                ? 'Thanks! This is a demo subscription.'
                : 'A little shine in your inbox. Demo only.'}
            </p>
          </form>
        </div>
        <div className="footer-bottom">
          <button className="footer-logo" onClick={() => go('home')}>
            MÉRA<span>®</span>
          </button>
          <span>© 2026 MÉRA. A FICTIONAL CONCEPT STORE.</span>
          <div>
            <button onClick={() => go('shop')}>SHOP</button>
            <button onClick={() => go('about')}>OUR PHILOSOPHY</button>
            <button onClick={() => setToast('This is a demo store. No message is sent.')}>
              CONTACT
            </button>
          </div>
        </div>
      </footer>
    </MotionConfig>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
