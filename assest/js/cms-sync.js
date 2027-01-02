(() => {
  const pageName = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

  // 1. Track Page View & CTA Reach
  const sendTrack = (payload) => {
    try {
      const body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        navigator.sendBeacon('api/track.php', new Blob([body], { type: 'application/json' }));
      } else {
        fetch('api/track.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
      }
    } catch (_) {}
  };

  sendTrack({ type: 'pageview', page: pageName });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-custom, .open-consult-modal, .footer-cta-btn, .side-tab-btn');
    if (!btn) return;
    const label = (btn.textContent || btn.getAttribute('aria-label') || 'CTA').replace(/\s+/g, ' ').trim().slice(0, 48);
    if (label) sendTrack({ type: 'cta_click', page: pageName, label });
  });

  // 2. Sync Public Site Config, SEO & Published Blogs from Admin CMS
  const pageKey = pageName.includes('services') ? 'services' : (pageName.includes('about') ? 'about' : 'index');

  const applyBundle = (data) => {
      if (!data || !data.success) return;
      const cfg = data.config || {};

      // Apply SEO overrides
      const seo = cfg.seo && cfg.seo[pageKey];
      if (seo) {
        if (seo.title) document.title = seo.title;
        if (seo.description) {
          let metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc) metaDesc.setAttribute('content', seo.description);
        }
      }

      // Apply Hero overrides on index.html
      if (pageKey === 'index') {
        const heroSub = document.querySelector('.hero-subtitle, .hero-lead');
        if (heroSub && cfg.heroSubtitle) heroSub.textContent = cfg.heroSubtitle;
      }

      // Sync Primary Phone & WhatsApp if updated in Admin (preserve secondary +91 8094002666 links)
      if (cfg.contactPhone) {
        document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
          if ((a.getAttribute('href') || '').includes('8094002666')) return;
          a.setAttribute('href', `tel:${cfg.contactPhone.replace(/\s+/g, '')}`);
          if (a.textContent.includes('+91')) a.textContent = cfg.contactPhone;
        });
      }

      // Render dynamic published blogs on index.html (supports .blogs-grid-3)
      const blogGrid = document.querySelector('#blogs .blogs-grid-3, #blogs .blog-grid');

      if (blogGrid && Array.isArray(data.blogs) && data.blogs.length) {
        const esc = (s) => String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
        blogGrid.innerHTML = data.blogs.slice(0, 3).map((b) => `
          <article class="blog-card img-flash-hover" data-blog-id="${esc(b.id)}" style="cursor:pointer;">
            <div class="blog-media-wrap">
              <img src="${esc(b.image || 'assest/images/hero_indian_warehouse.webp')}" onerror="this.onerror=null;this.src='assest/images/hero_indian_warehouse.webp';" alt="${esc(b.title)}" loading="lazy">
            </div>
            <div class="blog-body">
              <div class="blog-meta-row">
                <span class="blog-cat">${esc(b.category || 'Supply Chain')}</span>
                <span class="blog-date-text">${esc(b.dateBadge || 'NEW')}</span>
              </div>
              <h3 class="blog-title"><a href="/blog-detail?id=${encodeURIComponent(b.id)}" class="tm-blog-read-link" data-blog-id="${esc(b.id)}">${esc(b.title)}</a></h3>
              <p class="blog-snippet">${esc(b.snippet)}</p>
            </div>
          </article>
        `).join('');

        blogGrid.querySelectorAll('.blog-card').forEach((card) => {
          card.addEventListener('click', (ev) => {
            if (ev.target.closest('a')) return;
            const id = card.getAttribute('data-blog-id');
            if (id) window.location.href = `/blog-detail?id=${encodeURIComponent(id)}`;
          });
        });
      } else if (blogGrid) {
        blogGrid.querySelectorAll('.blog-card').forEach((card) => {
          card.style.cursor = 'pointer';
          card.addEventListener('click', (ev) => {
            if (ev.target.closest('a')) return;
            const id = card.getAttribute('data-blog-id') || 'featured-port';
            window.location.href = `/blog-detail?id=${encodeURIComponent(id)}`;
          });
        });
      }
  };

  try {
    const isDirty = localStorage.getItem('tm_cms_dirty') === '1';
    const localBlogs = isDirty ? JSON.parse(localStorage.getItem('tm_cms_blogs') || 'null') : null;
    const localCfg = JSON.parse(localStorage.getItem('tm_cms_config') || 'null');
    if (Array.isArray(localBlogs) || (localCfg && typeof localCfg === 'object')) {
      const pubBlogs = Array.isArray(localBlogs) ? localBlogs.filter((b) => (b.status || 'published') === 'published') : [];
      applyBundle({ success: true, config: localCfg || {}, blogs: pubBlogs });
    }
  } catch (_) {}

  fetch(`/api/admin-api.php?action=public_bundle&t=${Date.now()}`, { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && data.success) {
        try {
          if (Array.isArray(data.blogs)) localStorage.setItem('tm_cms_blogs', JSON.stringify(data.blogs));
          localStorage.removeItem('tm_cms_dirty');
        } catch (_) {}
        applyBundle(data);
        return true;
      }
      return false;
    })
    .catch(() => false)
    .then((loaded) => {
      if (loaded) return;
      if (localStorage.getItem('tm_cms_dirty') === '1') return;
      return fetch(`/data/blogs.json?t=${Date.now()}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((jsonBlogs) => {
          if (Array.isArray(jsonBlogs) && jsonBlogs.length) {
            const published = jsonBlogs.filter((b) => (b.status || 'published') === 'published');
            if (published.length) applyBundle({ success: true, config: {}, blogs: published });
          }
        })
        .catch(() => {});
    });
})();
