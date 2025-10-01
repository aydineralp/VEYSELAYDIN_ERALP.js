(() => {
  // =========================
  // CONFIG
  // =========================
  const DATA_URL = "https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json";
  const STORAGE_KEYS = { products: "case_products", favorites: "case_favs" };

  const THEME = {
    fontFamily: "Inter, Segoe UI, Arial, sans-serif",
    text: "#1F2937",
    textMuted: "#6B7280",
    border: "#E6E9EF",
    cardBg: "#FFFFFF",
    surface: "#FFF3E6",
    accent: "#FFA64D",    
    blue: "#008DD2",
    price: "#0B1320",
    oldPrice: "#9CA3AF",
    success: "#22C55E",
    shadow: "0 12px 24px rgba(0,0,0,.06)",
    radius: 20
  };

  const BREAKPOINTS = [
    { w: 1280, items: 5 },
    { w: 992,  items: 4 },
    { w: 768,  items: 3 },
    { w: 480,  items: 2 },
    { w: 0,    items: 1 }
  ];

  // =========================
  // HELPERS
  // =========================
  const formatTL = n => `${Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 2 })} TL`;
  const discountPct = (oldP, newP) => (oldP > newP ? Math.round((1 - newP / oldP) * 100) : null);

  const isHomePage = () => {
    const path = location.pathname.replace(/\/+$/, "");
    return path === "" || path === "/" || document.body.className.toLowerCase().includes("home");
  };

  const loadFavorites = () => new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites) || "[]"));
  const saveFavorites = favs => localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([...favs]));

  const loadProducts = async () => {
    const cache = localStorage.getItem(STORAGE_KEYS.products);
    if (cache) try { return JSON.parse(cache); } catch {}
    const res = await fetch(DATA_URL, { cache: "no-store" });
    const data = await res.json();
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(data));
    return data;
  };

  const itemsPerView = () => {
    const w = innerWidth;
    for (const bp of BREAKPOINTS) if (w >= bp.w) return bp.items;
    return 1;
  };

  const fixHttps = u => (u || "").replace(/^http:\/\//i, "https://");

  const findHero = () =>
    document.querySelector('[aria-roledescription="carousel"], .swiper, .slick-slider, .hero, .banner, .home-slider')
    || document.querySelector("main")?.firstElementChild
    || document.body.firstElementChild;

  // =========================
  // STYLES
  // =========================
  function injectStyles() {
    const css = `
      .carousel-wrap {
        position: relative; z-index: 999; isolation: isolate;
        font-family: ${THEME.fontFamily}; margin: 24px auto; max-width: 1280px; color: ${THEME.text};
      }
      .carousel-header { background: transparent; border-radius: 0; height: auto; padding: 0; margin: 0 0 16px 0; }
      .carousel-title  { font-size: 22px; font-weight: 600; line-height: 1.2; }

      .carousel-view  { overflow: hidden; margin-top: 0; position: relative; }
      .carousel-track { display:flex; gap:20px; transition:transform .3s ease; padding:8px 4px 28px; }

      .card {
        position: relative; z-index: 1; flex: 0 0 auto; width: 268px;
        background: ${THEME.cardBg}; border: 1px solid ${THEME.border};
        border-radius: ${THEME.radius}px; box-shadow: ${THEME.shadow}; cursor: pointer;
      }
      .card-inner { padding:16px; display:flex; flex-direction:column; gap:10px; position:relative; }
      .card-img   { width:100%; height:220px; object-fit:contain; background:#fff; border-radius:12px; }

      .card-badges { position:absolute; left:12px; top:12px; display:flex; flex-direction:column; gap:6px; }
      .card-badge  { background:${THEME.blue}; color:#fff; border-radius:14px; font-size:11px; padding:4px 8px; font-weight:600; }

      /* favori kalp: aktif turuncu */
      .card-heart {
        position:absolute; right:12px; top:12px; width:34px; height:34px; border-radius:50%;
        background:#fff; border:1px solid ${THEME.border}; display:grid; place-items:center; cursor:pointer;
        color:#9CA3AF; transition:.2s; box-shadow: 0 2px 8px rgba(0,0,0,.06);
      }
      .card-heart svg { width:18px; height:18px; fill:none; stroke:currentColor; stroke-width:2; }
      .card-heart.active { border-color:${THEME.accent}; color:${THEME.accent}; }
      .card-heart.active svg { fill:${THEME.accent}; stroke:${THEME.accent}; }

      .card-name {
        font-size:14px; min-height:38px; line-height:1.35; color:${THEME.text};
        overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical;
      }
      .card-price { display:flex; flex-direction:column; gap:4px; }
      .price-old  { font-size:13px; color:${THEME.oldPrice}; text-decoration:line-through; }
      .price-new  { font-size:22px; font-weight:800; color:${THEME.price}; }
      .price-pill { background:${THEME.success}; color:#fff; font-size:12px; padding:4px 8px; border-radius:999px; font-weight:700; display:inline-block; }

      /* Sağ alttaki turuncu + butonu (FAB) */
      .card-cta {
        position: absolute; right:12px; bottom:12px;
        width:44px; height:44px; border-radius:50%;
        background:${THEME.accent}; border:none;
        display:grid; place-items:center; cursor:pointer;
        box-shadow: 0 6px 16px rgba(0,0,0,.1);
        transition: transform .15s ease;
      }
      .card-cta:hover { transform: translateY(-1px); }
      .card-cta svg  { width:20px; height:20px; stroke:#fff; fill:none; stroke-width:3; }

      /* Oklar: biraz daha dışarıda ve üstte */
      .arrow {
        position:absolute; top:50%; transform:translateY(-50%);
        width:48px; height:48px; border-radius:50%;
        background:#FFF3E6; box-shadow:${THEME.shadow};
        display:grid; place-items:center; cursor:pointer;
        border:1px solid ${THEME.border}; z-index:50; pointer-events:auto;
      }
      .arrow.left  { left: -50px; }
      .arrow.right { right: -50px; }
      @media (max-width:640px){
        .card{ width:86vw; }
        .arrow.left  { left: -22px; }
        .arrow.right { right: -22px; }
      }
    `;
    const s = document.createElement("style");
    s.textContent = css;
    document.head.appendChild(s);
  }

  // =========================
  // RENDER
  // =========================
  function createSvgPath(d) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
    return svg;
  }

  const icons = {
    heart: "M12 21l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41 0.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.18L12 21z",
    left:  "M15 18l-6-6 6-6",
    right: "M9 6l6 6-6 6",
    plus:  "M12 5v14M5 12h14"   // turuncu daire içindeki + için
  };

  function renderSkeleton() {
    injectStyles();

    const wrap = document.createElement("section");
    wrap.className = "carousel-wrap";

    const header = document.createElement("div");
    header.className = "carousel-header";
    const title = document.createElement("div");
    title.className = "carousel-title";
    title.textContent = "Beğenebileceğinizi düşündüklerimiz";
    header.appendChild(title);

    const view = document.createElement("div");
    view.className = "carousel-view";
    const track = document.createElement("div");
    track.className = "carousel-track";

    const left = document.createElement("button");
    left.className = "arrow left";
    left.appendChild(createSvgPath(icons.left));

    const right = document.createElement("button");
    right.className = "arrow right";
    right.appendChild(createSvgPath(icons.right));

    view.appendChild(track);
    wrap.append(header, left, view, right);

    const hero = findHero();
    hero?.insertAdjacentElement("afterend", wrap);

    return { track, left, right };
  }

  function renderCard(track, product, favs) {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.url = fixHttps(product.url || product.link || product.href || "");

    const inner = document.createElement("div");
    inner.className = "card-inner";

    const img = document.createElement("img");
    img.className = "card-img";
    img.src = fixHttps(product.image || product.image_url || product.img || "");
    img.onerror = () => { img.style.background = "#f3f4f6"; };
    inner.appendChild(img);

    if (Array.isArray(product.badges)) {
      const badges = document.createElement("div");
      badges.className = "card-badges";
      product.badges.slice(0,2).forEach(b => {
        const el = document.createElement("div");
        el.className = "card-badge";
        el.textContent = b;
        badges.appendChild(el);
      });
      inner.appendChild(badges);
    }

    const heart = document.createElement("button");
    heart.className = "card-heart";
    heart.appendChild(createSvgPath(icons.heart));
    if (favs.has(product.id)) heart.classList.add("active");
    heart.onclick = e => {
      e.stopPropagation();
      heart.classList.toggle("active");
      if (heart.classList.contains("active")) favs.add(product.id);
      else favs.delete(product.id);
      saveFavorites(favs);
    };
    inner.appendChild(heart);

    const name = document.createElement("div");
    name.className = "card-name";
    name.textContent = product.name || "";
    inner.appendChild(name);

    const price = document.createElement("div");
    price.className = "card-price";
    if (product.original_price && product.price && product.price < product.original_price) {
      const oldP = document.createElement("div");
      oldP.className = "price-old";
      oldP.textContent = formatTL(product.original_price);
      price.appendChild(oldP);
    }
    const newP = document.createElement("div");
    newP.className = "price-new";
    newP.textContent = formatTL(product.price || product.original_price || 0);
    price.appendChild(newP);
    const d = discountPct(product.original_price, product.price);
    if (d) {
      const pill = document.createElement("span");
      pill.className = "price-pill";
      pill.textContent = `%${d}`;
      price.appendChild(pill);
    }
    inner.appendChild(price);

    
    const cta = document.createElement("button");
    cta.className = "card-cta";
    cta.setAttribute("aria-label","Sepete ekle");
    cta.appendChild(createSvgPath(icons.plus));
    cta.onclick = e => { e.stopPropagation(); };
    inner.appendChild(cta);

    card.appendChild(inner);

    // Karta tıklandığında ürün sayfasını yeni sekmede aç
    card.onclick = e => {
      if (!e.target.closest(".card-heart") && !e.target.closest(".card-cta")) {
        if (card.dataset.url) window.open(card.dataset.url, "_blank");
      }
    };

    track.appendChild(card);
  }

  // =========================
  // CAROUSEL LOGIC
  // =========================
  function initCarousel(track, leftBtn, rightBtn) {
    let index = 0;
    let per = itemsPerView();
    const gap = 20;

    const view = track.parentElement; // .carousel-view
    const cardW = () => track.querySelector(".card")?.getBoundingClientRect().width || 268;

    const maxIndex = () => {
      const step = cardW() + gap;
      const totalWidth = track.children.length * step;
      const vpWidth = view.getBoundingClientRect().width;
      return Math.max(0, Math.ceil((totalWidth - vpWidth) / step));
    };

    const clamp = () => {
      if (index < 0) index = 0;
      const mx = maxIndex();
      if (index > mx) index = mx;
    };

    const apply = () => {
      per = itemsPerView();
      clamp();
      const offset = -(index * (cardW() + gap));
      track.style.transform = `translate3d(${offset}px,0,0)`;
    };

    leftBtn.onclick  = (e) => { e.stopPropagation(); index--; apply(); };
    rightBtn.onclick = (e) => { e.stopPropagation(); index++; apply(); };

    let resizeTid;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTid);
      resizeTid = setTimeout(apply, 60);
    });

    // basit swipe
    let startX = 0;
    view.onpointerdown = e => { startX = e.clientX; };
    view.onpointerup = e => {
      const dx = e.clientX - startX;
      if (Math.abs(dx) > cardW() / 3) {
        if (dx < 0) index++; else index--;
        apply();
      }
    };

    apply();
  }

  // =========================
  // MAIN
  // =========================
  (async () => {
    if (!isHomePage()) { console.log("wrong page"); return; }

    try {
      const products = await loadProducts();
      if (!products.length) return;
      const favs = loadFavorites();
      const { track, left, right } = renderSkeleton();
      products.forEach(p => renderCard(track, p, favs));
      initCarousel(track, left, right);
      console.log("Carousel ready");
    } catch (err) {
      console.error("Init error", err);
    }
  })();
})();
