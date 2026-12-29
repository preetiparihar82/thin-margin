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

      // Sync Phone, Address & Ports in Footer/Topbar if updated in Admin
      if (cfg.contactPhone) {
        document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
          a.setAttribute('href', `tel:${cfg.contactPhone.replace(/\s+/g, '')}`);
          if (a.textContent.includes('+91')) a.textContent = cfg.contactPhone;
        });
      }

      // Render dynamic published blogs on index.html (supports .blogs-grid-3)
      const blogGrid = document.querySelector('#blogs .blogs-grid-3, #blogs .blog-grid');
      const openBlogModal = (post) => {
        if (!post) return;
        let modal = document.getElementById('tmBlogReaderModal');
        if (!modal) {
          modal = document.createElement('div');
          modal.id = 'tmBlogReaderModal';
          modal.style.cssText = 'position:fixed;inset:0;z-index:9995;background:rgba(15,23,42,0.68);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:20px;';
          modal.innerHTML = '<div style="background:#fff;max-width:720px;width:100%;max-height:88vh;overflow-y:auto;border-radius:20px;padding:28px 30px;position:relative;box-shadow:0 28px 60px rgba(0,0,0,0.3);"><button type="button" id="tmCloseBlogModal" style="position:absolute;top:16px;right:16px;width:36px;height:36px;border-radius:50%;border:none;background:#0f172a;color:#fff;cursor:pointer;font-size:16px;">&times;</button><span id="tmBlogCat" style="font-size:11px;font-weight:800;letter-spacing:0.08em;color:#e5192a;text-transform:uppercase;"></span><h2 id="tmBlogTitle" style="margin:8px 0 12px;font-size:24px;color:#0f172a;"></h2><p id="tmBlogMeta" style="font-size:12.5px;color:#64748b;margin:0 0 16px;"></p><img id="tmBlogImg" src="" alt="" style="width:100%;height:240px;object-fit:cover;border-radius:14px;margin-bottom:18px;"><div id="tmBlogBody" style="font-size:15px;line-height:1.75;color:#334155;white-space:pre-line;"></div></div>';
          document.body.appendChild(modal);
          modal.addEventListener('click', (me) => {
            if (me.target === modal || me.target.id === 'tmCloseBlogModal') modal.style.display = 'none';
          });
        }
        document.getElementById('tmBlogCat').textContent = post.category || 'Supply Chain';
        document.getElementById('tmBlogTitle').textContent = post.title || '';
        document.getElementById('tmBlogMeta').textContent = `${post.author || 'Thin Margin'} • ${post.readTime || '4 min read'} • ${post.dateBadge || ''}`;
        document.getElementById('tmBlogImg').src = post.image || 'assest/images/hero_indian_warehouse.webp';
        document.getElementById('tmBlogBody').textContent = post.content || post.snippet || '';
        modal.style.display = 'flex';
      };

      if (blogGrid && Array.isArray(data.blogs) && data.blogs.length) {
        const esc = (s) => String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
        blogGrid.innerHTML = data.blogs.slice(0, 6).map((b) => `
          <article class="blog-card img-flash-hover" data-blog-id="${esc(b.id)}">
            <div class="blog-media-wrap">
              <img src="${esc(b.image || 'assest/images/hero_indian_warehouse.webp')}" alt="${esc(b.title)}" loading="lazy">
            </div>
            <div class="blog-body">
              <div class="blog-meta-row">
                <span class="blog-cat">${esc(b.category || 'Supply Chain')}</span>
                <span class="blog-meta-dot" aria-hidden="true">&bull;</span>
                <span class="blog-date-text">${esc(b.dateBadge || 'NEW')}</span>
              </div>
              <h3 class="blog-title"><a href="#blogs" class="tm-blog-read-link" data-blog-id="${esc(b.id)}">${esc(b.title)}</a></h3>
              <p class="blog-snippet">${esc(b.snippet)}</p>
            </div>
          </article>
        `).join('');

        blogGrid.querySelectorAll('.tm-blog-read-link, .blog-card').forEach((el) => {
          el.addEventListener('click', (ev) => {
            ev.preventDefault();
            const id = el.getAttribute('data-blog-id') || el.closest('.blog-card')?.getAttribute('data-blog-id');
            const post = data.blogs.find((x) => x.id === id);
            openBlogModal(post);
          });
        });
      } else if (blogGrid) {
        blogGrid.querySelectorAll('.blog-card').forEach((card) => {
          card.style.cursor = 'pointer';
          card.addEventListener('click', (ev) => {
            ev.preventDefault();
            openBlogModal({
              category: card.querySelector('.blog-cat')?.textContent || 'Operations',
              title: card.querySelector('.blog-title')?.textContent || '',
              dateBadge: card.querySelector('.blog-date-text, .blog-date-badge')?.textContent || '',
              image: card.querySelector('img')?.getAttribute('src') || '',
              snippet: card.querySelector('.blog-snippet')?.textContent || ''
            });
          });
        });
      }
  };

  try {
    const localBlogs = JSON.parse(localStorage.getItem('tm_cms_blogs') || 'null');
    const localCfg = JSON.parse(localStorage.getItem('tm_cms_config') || 'null');
    if (Array.isArray(localBlogs) || (localCfg && typeof localCfg === 'object')) {
      const pubBlogs = Array.isArray(localBlogs) ? localBlogs.filter((b) => (b.status || 'published') === 'published') : [];
      applyBundle({ success: true, config: localCfg || {}, blogs: pubBlogs });
    }
  } catch (_) {}

  fetch('api/admin-api.php?action=public_bundle')
    .then((r) => (r.ok ? r.json() : null))
    .then(applyBundle)
    .catch(() => {});
})();
