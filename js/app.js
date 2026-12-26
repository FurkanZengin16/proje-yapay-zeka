// ==========================================================================
// ATELIER AURA — Interactive Gallery Logic (Carousel, Slider, Filters, Cart)
// ==========================================================================

(function () {
  const STORAGE_FAVS = 'atelier_aura_favs_v1';
  const STORAGE_CART = 'atelier_aura_cart_v1';

  let favorites = loadStorage(STORAGE_FAVS);
  let cart = loadStorage(STORAGE_CART);

  function loadStorage(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage errors
    }
  }

  function formatUSD(amount) {
    return '$' + Number(amount).toLocaleString('en-US');
  }

  function filterArtworks(filterKey) {
    if (!filterKey || filterKey === 'all') return GALLERY_ARTWORKS;
    if (filterKey === '2500-alti') {
      return GALLERY_ARTWORKS.filter((item) => item.price < 2500);
    }
    return GALLERY_ARTWORKS.filter((item) => item.categories.includes(filterKey));
  }

  // ------------------------------------------------------------------------
  // Shared Card Builder
  // ------------------------------------------------------------------------
  function createArtworkCardHTML(art, wrapperClass = 'artwork-slide-card') {
    const isFav = favorites.includes(art.id);
    const inCart = cart.includes(art.id);

    return `
      <article class="${wrapperClass}" data-art-id="${art.id}">
        <div class="artwork-visual-box">
          <div class="artwork-thumb-wrap">
            <img src="${art.image}" alt="${art.title} - ${art.artist}" loading="lazy">
            <div class="artwork-quick-actions">
              <button type="button" class="quick-circle-btn ${isFav ? 'liked' : ''}" data-action="toggle-fav" data-id="${art.id}" title="Beğen">
                <i class="bi ${isFav ? 'bi-heart-fill' : 'bi-heart'}"></i>
              </button>
              <button type="button" class="quick-circle-btn ${inCart ? 'bg-dark text-white' : ''}" data-action="toggle-cart" data-id="${art.id}" title="Sepete Ekle">
                <i class="bi ${inCart ? 'bi-bag-check-fill' : 'bi-bag-plus'}"></i>
              </button>
            </div>
          </div>
          <div class="artwork-card-body">
            <div class="artwork-artist-name">${art.artist}</div>
            <div class="artwork-collection-name">${art.collection} · <span class="text-secondary fw-normal">${art.title}</span></div>
          </div>
        </div>
        <div class="artwork-meta-bar">
          <span>${art.dimensions}</span>
          <span class="artwork-price-pill">${formatUSD(art.price)}</span>
        </div>
      </article>
    `;
  }

  // ------------------------------------------------------------------------
  // Badges, Favorites & Cart Offcanvas
  // ------------------------------------------------------------------------
  function updateHeaderState() {
    document.querySelectorAll('#favCountBadge').forEach((el) => {
      el.textContent = favorites.length;
    });
    document.querySelectorAll('#cartCountBadge').forEach((el) => {
      el.textContent = cart.length;
    });
    renderFavoritesOffcanvas();
    renderCartOffcanvas();
    renderCheckoutSummary();
  }

  function renderFavoritesOffcanvas() {
    const container = document.getElementById('favoritesBody');
    if (!container) return;

    const items = GALLERY_ARTWORKS.filter((a) => favorites.includes(a.id));
    if (items.length === 0) {
      container.innerHTML = `
        <div class="text-center my-auto py-5 text-secondary">
          <i class="bi bi-heart fs-1 mb-2 d-block"></i>
          <p class="mb-3">Henüz beğendiğiniz bir eser bulunmuyor.</p>
          <a href="artworks.html" class="btn btn-gallery-outline">Eserleri Keşfet</a>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div class="d-flex flex-column gap-3 flex-grow-1 overflow-auto">
        ${items
          .map(
            (art) => `
          <div class="d-flex gap-3 align-items-center border-bottom pb-3">
            <img src="${art.image}" alt="${art.title}" style="width:64px;height:80px;object-fit:cover;">
            <div class="flex-grow-1">
              <div class="fw-semibold small">${art.title}</div>
              <div class="small text-secondary">${art.artist} · ${art.collection}</div>
              <div class="small fw-semibold mt-1">${formatUSD(art.price)}</div>
            </div>
            <div class="d-flex flex-column gap-1">
              <button class="btn btn-sm btn-outline-dark rounded-0" data-action="add-cart-only" data-id="${art.id}" title="Sepete Ekle"><i class="bi bi-bag-plus"></i></button>
              <button class="btn btn-sm btn-outline-secondary rounded-0" data-action="toggle-fav" data-id="${art.id}" title="Kaldır"><i class="bi bi-trash"></i></button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  }

  function renderCartOffcanvas() {
    const container = document.getElementById('cartBody');
    if (!container) return;

    const items = GALLERY_ARTWORKS.filter((a) => cart.includes(a.id));
    if (items.length === 0) {
      container.innerHTML = `
        <div class="text-center my-auto py-5 text-secondary">
          <i class="bi bi-bag fs-1 mb-2 d-block"></i>
          <p class="mb-3">Sepetiniz şu an boş.</p>
          <a href="artworks.html" class="btn btn-gallery-outline">Eserlere Göz At</a>
        </div>
      `;
      return;
    }

    const total = items.reduce((sum, item) => sum + item.price, 0);
    container.innerHTML = `
      <div class="d-flex flex-column gap-3 flex-grow-1 overflow-auto">
        ${items
          .map(
            (art) => `
          <div class="d-flex gap-3 align-items-center border-bottom pb-3">
            <img src="${art.image}" alt="${art.title}" style="width:64px;height:80px;object-fit:cover;">
            <div class="flex-grow-1">
              <div class="fw-semibold small">${art.title}</div>
              <div class="small text-secondary">${art.artist} · ${art.dimensions}</div>
              <div class="small fw-semibold mt-1">${formatUSD(art.price)}</div>
            </div>
            <button class="btn btn-sm btn-outline-secondary rounded-0" data-action="toggle-cart" data-id="${art.id}" title="Sepetten Çıkar"><i class="bi bi-x-lg"></i></button>
          </div>
        `
          )
          .join('')}
      </div>
      <div class="border-top pt-3 mt-3">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <span class="text-secondary">Toplam Tutar</span>
          <span class="fs-5 font-serif fw-bold">${formatUSD(total)}</span>
        </div>
        <a href="checkout.html" class="btn btn-gallery-dark w-100 text-center">Ödeme Sayfasına Git</a>
      </div>
    `;
  }

  // ------------------------------------------------------------------------
  // Row 2: 3-Second Auto-Rotating Art News Carousel
  // ------------------------------------------------------------------------
  function initNewsCarousel() {
    const inner = document.getElementById('newsCarouselInner');
    const indicators = document.getElementById('newsCarouselIndicators');
    const carouselEl = document.getElementById('artNewsCarousel');
    if (!inner || !indicators || !carouselEl) return;

    indicators.innerHTML = GALLERY_NEWS.map(
      (_, idx) => `
      <button type="button" data-bs-target="#artNewsCarousel" data-bs-slide-to="${idx}" class="${idx === 0 ? 'active' : ''}" aria-label="Haber ${idx + 1}"></button>
    `
    ).join('');

    inner.innerHTML = GALLERY_NEWS.map(
      (news, idx) => `
      <div class="carousel-item news-slide-item ${idx === 0 ? 'active' : ''}" data-bs-interval="3000">
        <img src="${news.image}" class="d-block w-100 news-slide-img" alt="${news.title}">
        <div class="news-slide-overlay">
          <div>
            <span class="news-tag">${news.tag}</span>
            <h2 class="news-title font-serif">${news.title}</h2>
            <p class="news-excerpt">${news.shortSummary || news.excerpt}</p>
            <a href="news.html?id=${news.id}" class="btn btn-gallery-light">
              Haber Detayları <i class="bi bi-arrow-right ms-2"></i>
            </a>
          </div>
        </div>
      </div>
    `
    ).join('');

    new bootstrap.Carousel(carouselEl, {
      interval: 3000,
      ride: 'carousel',
      pause: false,
      wrap: true
    });
  }

  // ------------------------------------------------------------------------
  // Row 2: 4-Card Horizontal Artwork Slider + Category Filters
  // ------------------------------------------------------------------------
  let activeHomeFilter = 'all';

  function renderHomeSlider() {
    const track = document.getElementById('artworkSliderTrack');
    const countEl = document.getElementById('showcaseResultCount');
    if (!track) return;

    const filtered = filterArtworks(activeHomeFilter);
    if (countEl) {
      countEl.textContent = `${filtered.length} eser listeleniyor`;
    }

    track.innerHTML = filtered.map((art) => createArtworkCardHTML(art, 'artwork-slide-card')).join('');
    track.scrollTo({ left: 0, behavior: 'smooth' });
  }

  function initHomeSliderControls() {
    const track = document.getElementById('artworkSliderTrack');
    const prevBtn = document.getElementById('sliderPrevBtn');
    const nextBtn = document.getElementById('sliderNextBtn');
    if (!track || !prevBtn || !nextBtn) return;

    const getScrollStep = () => {
      const card = track.querySelector('.artwork-slide-card');
      if (!card) return track.clientWidth;
      const gap = 20;
      return window.innerWidth >= 1200 ? (card.offsetWidth + gap) * 4 : track.clientWidth + gap;
    };

    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -getScrollStep(), behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: getScrollStep(), behavior: 'smooth' });
    });

    document.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeHomeFilter = btn.getAttribute('data-filter');
        renderHomeSlider();
      });
    });
  }

  // ------------------------------------------------------------------------
  // Row 3 & Row 4: Artists Spotlight & Collections
  // ------------------------------------------------------------------------
  function renderArtistsAndCollections() {
    const artistsList = document.getElementById('artistsSpotlightList');
    if (artistsList) {
      artistsList.innerHTML = GALLERY_ARTISTS.map(
        (artist) => `
        <div class="col-12 col-md-6 col-lg-3">
          <div class="artist-spotlight-item h-100 d-flex flex-column justify-content-between gap-2">
            <div>
              <h5 class="font-serif mb-1">${artist.name}</h5>
              <div class="small text-secondary mb-1">${artist.discipline} · ${artist.city}</div>
              <p class="small text-muted mb-0">${artist.bio}</p>
            </div>
            <div><span class="badge bg-light text-dark border rounded-0 fw-normal">${artist.worksCount}</span></div>
          </div>
        </div>
      `
      ).join('');
    }

    const colGrid = document.getElementById('collectionsGrid');
    if (colGrid) {
      colGrid.innerHTML = GALLERY_COLLECTIONS.map(
        (col) => `
        <div class="col-12 col-sm-6 col-lg-3">
          <a href="artworks.html?cat=koleksiyonlar" class="collection-tile">
            <img src="${col.image}" alt="${col.title}" loading="lazy">
            <div class="collection-tile-caption">
              <div class="small text-uppercase" style="letter-spacing:0.15em;color:#e9d5b5;">${col.count}</div>
              <h4 class="font-serif mb-0">${col.title}</h4>
              <div class="small text-white-50">${col.subtitle}</div>
            </div>
          </a>
        </div>
      `
      ).join('');
    }
  }

  // ------------------------------------------------------------------------
  // Dedicated Page: artworks.html
  // ------------------------------------------------------------------------
  function initCatalogPage() {
    const grid = document.getElementById('catalogGrid');
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    let currentCat = params.get('cat') || 'all';

    function renderGrid(cat) {
      document.querySelectorAll('[data-catalog-filter]').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-catalog-filter') === cat);
      });
      const items = filterArtworks(cat);
      grid.innerHTML = items
        .map((art) => `<div class="col-12 col-sm-6 col-lg-3">${createArtworkCardHTML(art, 'artwork-slide-card w-100 h-100')}</div>`)
        .join('');
    }

    document.querySelectorAll('[data-catalog-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentCat = btn.getAttribute('data-catalog-filter');
        renderGrid(currentCat);
      });
    });

    renderGrid(currentCat);
  }

  // ------------------------------------------------------------------------
  // Dedicated Page: news.html
  // ------------------------------------------------------------------------
  function initNewsPage() {
    const detailContainer = document.getElementById('newsDetailContainer');
    const allGrid = document.getElementById('allNewsGrid');
    if (!detailContainer || !allGrid) return;

    const params = new URLSearchParams(window.location.search);
    const activeId = params.get('id') || GALLERY_NEWS[0].id;
    const activeNews = GALLERY_NEWS.find((n) => n.id === activeId) || GALLERY_NEWS[0];

    detailContainer.innerHTML = `
      <div class="col-12 col-lg-6">
        <img src="${activeNews.image}" alt="${activeNews.title}" class="w-100 h-100 object-fit-cover border" style="max-height:460px;border-color:var(--border-hairline)!important;">
      </div>
      <div class="col-12 col-lg-6 d-flex flex-column justify-content-center">
        <div class="section-eyebrow">${activeNews.tag} · ${activeNews.date}</div>
        <h2 class="section-heading mb-3">${activeNews.title}</h2>
        <div class="small text-secondary mb-3">Küratör: ${activeNews.curator}</div>
        ${activeNews.fullContent.map((p) => `<p class="text-secondary">${p}</p>`).join('')}
        <div class="mt-3">
          <a href="artworks.html" class="btn btn-gallery-outline">İlgili Eserleri Gör</a>
        </div>
      </div>
    `;

    allGrid.innerHTML = GALLERY_NEWS.map(
      (n) => `
      <div class="col-12 col-md-6 col-lg-3">
        <div class="bg-white border h-100 d-flex flex-column" style="border-color:var(--border-hairline)!important;">
          <img src="${n.image}" alt="${n.title}" style="height:190px;object-fit:cover;">
          <div class="p-3 d-flex flex-column flex-grow-1">
            <div class="small text-uppercase text-secondary mb-1" style="font-size:0.7rem;letter-spacing:0.12em;">${n.tag}</div>
            <h5 class="font-serif mb-2">${n.title}</h5>
            <p class="small text-secondary flex-grow-1">${n.excerpt}</p>
            <a href="news.html?id=${n.id}" class="btn btn-sm btn-gallery-outline mt-2">Detayları Oku</a>
          </div>
        </div>
      </div>
    `
    ).join('');
  }

  // ------------------------------------------------------------------------
  // Dedicated Page: checkout.html
  // ------------------------------------------------------------------------
  function renderCheckoutSummary() {
    const summaryEl = document.getElementById('checkoutSummaryItems');
    const totalEl = document.getElementById('checkoutTotalAmount');
    if (!summaryEl || !totalEl) return;

    const items = GALLERY_ARTWORKS.filter((a) => cart.includes(a.id));
    if (items.length === 0) {
      summaryEl.innerHTML = '<div class="small text-secondary">Sepetinizde eser bulunmuyor.</div>';
      totalEl.textContent = '$0';
      return;
    }

    const total = items.reduce((s, i) => s + i.price, 0);
    summaryEl.innerHTML = items
      .map(
        (art) => `
      <div class="d-flex justify-content-between align-items-center small">
        <div>
          <div class="fw-semibold">${art.title}</div>
          <div class="text-secondary">${art.artist} · ${art.dimensions}</div>
        </div>
        <span class="fw-semibold">${formatUSD(art.price)}</span>
      </div>
    `
      )
      .join('');
    totalEl.textContent = formatUSD(total);
  }

  function initCheckoutForm() {
    const form = document.getElementById('checkoutForm');
    const successBox = document.getElementById('checkoutSuccessBox');
    if (!form || !successBox) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      cart = [];
      saveStorage(STORAGE_CART, cart);
      updateHeaderState();
      form.classList.add('d-none');
      successBox.classList.remove('d-none');
    });
  }

  // ------------------------------------------------------------------------
  // Search Modal & Newsletter
  // ------------------------------------------------------------------------
  function initSearchModal() {
    const input = document.getElementById('searchInput');
    const results = document.getElementById('searchResultsList');
    if (!input || !results) return;

    function renderResults(q) {
      const term = q.trim().toLowerCase();
      const matches = term
        ? GALLERY_ARTWORKS.filter(
            (a) =>
              a.title.toLowerCase().includes(term) ||
              a.artist.toLowerCase().includes(term) ||
              a.collection.toLowerCase().includes(term) ||
              a.categoryLabel.toLowerCase().includes(term)
          )
        : GALLERY_ARTWORKS.slice(0, 4);

      if (matches.length === 0) {
        results.innerHTML = '<div class="col-12 text-secondary small">Aramanızla eşleşen eser bulunamadı.</div>';
        return;
      }

      results.innerHTML = matches
        .map(
          (art) => `
        <div class="col-12 col-md-6">
          <div class="d-flex gap-3 align-items-center border p-2">
            <img src="${art.image}" alt="${art.title}" style="width:56px;height:70px;object-fit:cover;">
            <div class="flex-grow-1">
              <div class="fw-semibold small">${art.title}</div>
              <div class="small text-secondary">${art.artist} · ${art.collection}</div>
              <div class="small text-muted">${art.dimensions} · ${formatUSD(art.price)}</div>
            </div>
            <button class="btn btn-sm btn-gallery-dark" data-action="add-cart-only" data-id="${art.id}">Ekle</button>
          </div>
        </div>
      `
        )
        .join('');
    }

    input.addEventListener('input', (e) => renderResults(e.target.value));
    renderResults('');
  }

  function initNewsletter() {
    const form = document.getElementById('newsletterForm');
    const msg = document.getElementById('newsletterMsg');
    if (!form || !msg) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      msg.classList.remove('d-none');
      form.reset();
    });
  }

  // ------------------------------------------------------------------------
  // Global Delegated Clicks (Favorites & Cart)
  // ------------------------------------------------------------------------
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;

    const action = btn.getAttribute('data-action');
    const id = btn.getAttribute('data-id');
    if (!id) return;

    if (action === 'toggle-fav') {
      favorites = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id];
      saveStorage(STORAGE_FAVS, favorites);
    } else if (action === 'toggle-cart') {
      cart = cart.includes(id) ? cart.filter((x) => x !== id) : [...cart, id];
      saveStorage(STORAGE_CART, cart);
    } else if (action === 'add-cart-only') {
      if (!cart.includes(id)) {
        cart = [...cart, id];
        saveStorage(STORAGE_CART, cart);
      }
    }

    updateHeaderState();
    renderHomeSlider();
    initCatalogPage();
  });

  // ------------------------------------------------------------------------
  // Header Scroll Behavior (Transparent over Hero -> Solid White on Scroll)
  // ------------------------------------------------------------------------
  function initHeaderScroll() {
    const header = document.querySelector('.gallery-header');
    if (!header || header.classList.contains('gallery-header--solid')) return;

    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 50);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ------------------------------------------------------------------------
  // Row 3: Load Woman Sitting Photo & Remove White Background via Canvas Flood-Fill
  // ------------------------------------------------------------------------
  function drawDetailedGalleryViewerCanvas() {
    const container = document.getElementById('galleryPersonContainer');
    if (!container) return;

    const img = new Image();
    img.src = 'assets/images/woman-sitting.jpg';
    img.alt = 'Krem kazak ve bej pantolonla yere oturmuş tabloyu izleyen kadın';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        const w = canvas.width;
        const h = canvas.height;
        const visited = new Uint8Array(w * h);
        const queue = [];

        const isBg = (idx) => {
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const max = Math.max(r, g, b);
          const min = Math.min(r, g, b);
          return min > 224 && max - min < 26;
        };

        // Kenarlardan başlayarak dış beyaz arka planı temizle (BFS)
        for (let x = 0; x < w; x++) {
          queue.push(x, (h - 1) * w + x);
        }
        for (let y = 0; y < h; y++) {
          queue.push(y * w, y * w + (w - 1));
        }

        let head = 0;
        while (head < queue.length) {
          const pos = queue[head++];
          if (visited[pos]) continue;
          visited[pos] = 1;

          const pxIdx = pos * 4;
          if (!isBg(pxIdx)) continue;

          data[pxIdx + 3] = 0; // Şeffaf yap

          const x = pos % w;
          const y = (pos - x) / w;
          if (x > 0 && !visited[pos - 1]) queue.push(pos - 1);
          if (x < w - 1 && !visited[pos + 1]) queue.push(pos + 1);
          if (y > 0 && !visited[pos - w]) queue.push(pos - w);
          if (y < h - 1 && !visited[pos + w]) queue.push(pos + w);
        }

        ctx.putImageData(imgData, 0, 0);
        canvas.className = 'gallery-person-photo';
        container.innerHTML = '';
        container.appendChild(canvas);
      } catch {
        // file:// CORS fallback
        img.className = 'gallery-person-photo gallery-person-photo--fallback';
        container.innerHTML = '';
        container.appendChild(img);
      }
    };
  }

  // ------------------------------------------------------------------------
  // Row 3: Interactive Gallery Viewer (Switch Painting on Wall)
  // ------------------------------------------------------------------------
  function initGalleryViewerRoom() {
    const imgEl = document.getElementById('viewerActivePainting');
    const titleEl = document.getElementById('viewerActiveTitle');
    const artistEl = document.getElementById('viewerActiveArtist');
    const buttons = document.querySelectorAll('[data-viewer-img]');
    if (!imgEl || buttons.length === 0) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const nextImg = btn.getAttribute('data-viewer-img');
        const nextTitle = btn.getAttribute('data-viewer-title');
        const nextArtist = btn.getAttribute('data-viewer-artist');

        imgEl.style.opacity = '0.25';
        setTimeout(() => {
          imgEl.src = nextImg;
          imgEl.alt = nextTitle;
          if (titleEl) titleEl.textContent = nextTitle;
          if (artistEl) artistEl.textContent = nextArtist;
          imgEl.style.opacity = '1';
        }, 160);
      });
    });
  }

  // ------------------------------------------------------------------------
  // Row 4: 3D Flipping Artist Book
  // ------------------------------------------------------------------------
  function initArtistBook() {
    const nameEl = document.getElementById('bookArtistName');
    const birthEl = document.getElementById('bookArtistBirthplace');
    const colsEl = document.getElementById('bookArtistCollections');
    const noteEl = document.getElementById('bookArtistNote');
    const pageEl = document.getElementById('bookPageNumber');
    const imgEl = document.getElementById('bookArtistImage');
    const flipSheet = document.getElementById('bookFlipSheet');
    const prevBtn = document.getElementById('bookPrevBtn');
    const nextBtn = document.getElementById('bookNextBtn');

    if (!nameEl || !colsEl || !imgEl || typeof ARTIST_BOOK_PAGES === 'undefined') return;

    let currentIdx = 0;
    let isFlipping = false;

    function renderBookPage(idx) {
      const page = ARTIST_BOOK_PAGES[idx];
      nameEl.textContent = page.name;
      birthEl.textContent = page.birthplace;
      colsEl.innerHTML = page.collections
        .map((c) => `<li class="border-bottom pb-1 small text-dark" style="border-color:#eee7dc!important;"><i class="bi bi-journal-bookmark me-2 text-secondary"></i>${c}</li>`)
        .join('');
      if (noteEl) noteEl.textContent = page.note;
      if (pageEl) pageEl.textContent = `0${idx + 1} / 0${ARTIST_BOOK_PAGES.length}`;
      imgEl.src = page.image;
      imgEl.alt = page.name;
    }

    function turnPage(direction) {
      if (isFlipping) return;
      isFlipping = true;

      if (flipSheet) {
        flipSheet.classList.remove('flip-next', 'flip-prev');
        void flipSheet.offsetWidth; // reflow
        flipSheet.classList.add(direction === 'next' ? 'flip-next' : 'flip-prev');
      }

      setTimeout(() => {
        if (direction === 'next') {
          currentIdx = (currentIdx + 1) % ARTIST_BOOK_PAGES.length;
        } else {
          currentIdx = (currentIdx - 1 + ARTIST_BOOK_PAGES.length) % ARTIST_BOOK_PAGES.length;
        }
        renderBookPage(currentIdx);
      }, 280);

      setTimeout(() => {
        if (flipSheet) flipSheet.classList.remove('flip-next', 'flip-prev');
        isFlipping = false;
      }, 660);
    }

    if (prevBtn) prevBtn.addEventListener('click', () => turnPage('prev'));
    if (nextBtn) nextBtn.addEventListener('click', () => turnPage('next'));
    renderBookPage(currentIdx);
  }

  // ------------------------------------------------------------------------
  // 1:20 Gallery Summary Video Player (Canvas Film + Play/Pause/Seek)
  // ------------------------------------------------------------------------
  function initMissionVideoPlayer() {
    const canvas = document.getElementById('missionVideoCanvas');
    const toggleBtn = document.getElementById('missionVideoToggleBtn');
    const seekEl = document.getElementById('missionVideoSeek');
    const timeEl = document.getElementById('missionVideoTime');
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    const DURATION = 80; // 01:20 (1 dakika 20 saniye)
    let currentTime = 0;
    let isPlaying = true;
    let lastTs = null;

    const scenes = [
      { src: 'assets/images/gallery-viewer.jpg', title: 'ATELIER AURA', sub: '2018’den Bugüne Çağdaş Sanat' },
      { src: 'assets/images/artist-defne.jpg', title: '38+ Özgün Sanatçı', sub: 'Atölyeden Koleksiyonerlere' },
      { src: 'assets/images/art-1.jpg', title: 'Doğal Pigment & Tuval', sub: 'Toprak ve Sessizlik Seçkisi' },
      { src: 'assets/images/art-2.jpg', title: 'Atmosferik Peyzajlar', sub: 'Kuzey Sessizliği Koleksiyonu' },
      { src: 'assets/images/art-3.jpg', title: 'Bronz & Traverten', sub: 'Mekânla Konuşan Heykeller' },
      { src: 'assets/images/art-4.jpg', title: 'Kâğıt Üzerinde İzler', sub: 'Özel Edisyon Çalışmalar' }
    ];

    const loadedImgs = scenes.map((s) => {
      const im = new Image();
      im.src = s.src;
      return im;
    });

    function fmtTime(sec) {
      const s = Math.floor(sec);
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

    function drawFrame() {
      const w = canvas.width;
      const h = canvas.height;
      const sceneDur = DURATION / scenes.length;
      const idx = Math.min(scenes.length - 1, Math.floor(currentTime / sceneDur));
      const localT = (currentTime % sceneDur) / sceneDur;
      const img = loadedImgs[idx];
      const scene = scenes[idx];

      ctx.fillStyle = '#121212';
      ctx.fillRect(0, 0, w, h);

      if (img && img.complete && img.naturalWidth > 0) {
        const scale = 1.0 + localT * 0.08;
        const imgRatio = img.naturalWidth / img.naturalHeight;
        const canvasRatio = w / h;
        let dw = w * scale;
        let dh = h * scale;
        if (imgRatio > canvasRatio) {
          dw = dh * imgRatio;
        } else {
          dh = dw / imgRatio;
        }
        const dx = (w - dw) / 2;
        const dy = (h - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
      }

      // Sinematik alt karartma & başlık
      const grad = ctx.createLinearGradient(0, h * 0.45, 0, h);
      grad.addColorStop(0, 'rgba(14,13,11,0)');
      grad.addColorStop(1, 'rgba(14,13,11,0.86)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#e9d5b5';
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('GALERİ ÖZET FİLMİ · 01:20', 36, h - 78);

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 36px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(scene.title, 36, h - 42);

      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(scene.sub, 36, h - 18);

      if (seekEl) seekEl.value = currentTime.toFixed(1);
      if (timeEl) timeEl.textContent = `${fmtTime(currentTime)} / ${fmtTime(DURATION)}`;
    }

    function tick(ts) {
      if (lastTs !== null && isPlaying) {
        const dt = (ts - lastTs) / 1000;
        currentTime = (currentTime + dt) % DURATION;
      }
      lastTs = ts;
      drawFrame();
      requestAnimationFrame(tick);
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        isPlaying = !isPlaying;
        toggleBtn.innerHTML = isPlaying
          ? '<i class="bi bi-pause-fill me-1"></i> Duraklat'
          : '<i class="bi bi-play-fill me-1"></i> Oynat';
      });
    }

    if (seekEl) {
      seekEl.addEventListener('input', (e) => {
        currentTime = parseFloat(e.target.value) || 0;
        drawFrame();
      });
    }

    requestAnimationFrame(tick);
  }

  // ------------------------------------------------------------------------
  // 3-Second Entry Splash Preloader ("A" Monogram)
  // ------------------------------------------------------------------------
  function initPreloader() {
    const preloader = document.getElementById('galleryPreloader');
    if (!preloader) return;

    document.body.style.overflow = 'hidden';
    setTimeout(() => {
      preloader.classList.add('gallery-preloader--hide');
      document.body.style.overflow = '';
      setTimeout(() => preloader.remove(), 700);
    }, 3000);
  }

  // ------------------------------------------------------------------------
  // Boot
  // ------------------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initHeaderScroll();
    initNewsCarousel();
    renderHomeSlider();
    initHomeSliderControls();
    renderArtistsAndCollections();
    drawDetailedGalleryViewerCanvas();
    initGalleryViewerRoom();
    initArtistBook();
    initMissionVideoPlayer();
    initCatalogPage();
    initNewsPage();
    initCheckoutForm();
    initSearchModal();
    initNewsletter();
    updateHeaderState();
  });
})();
