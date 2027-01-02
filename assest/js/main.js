/**
 * THIN MARGIN - RED & BLACK BRAND ENGINE
 * Interactions, Hero Slide Dissolves, Typewriter Typing Animation & Counters
 */

function initThinMargin() {
  // 1. Header Sticky on Scroll
  const siteHeader = document.getElementById('siteHeader');
  const handleScrollHeader = () => {
    if (window.scrollY > 30) {
      siteHeader?.classList.add('scrolled', 'is-sticky');
    } else {
      siteHeader?.classList.remove('scrolled', 'is-sticky');
    }
  };
  window.addEventListener('scroll', handleScrollHeader, { passive: true });
  handleScrollHeader();

  // ==========================================================================
  // 2. HERO DISSOLVING BACKGROUND SLIDES & DYNAMIC INTERACTIVE TEXT ENGINE
  // ==========================================================================
  const heroSlides = document.querySelectorAll('.hero-bg-slide');
  const heroBarsReveal = document.getElementById('heroBarsReveal');
  const heroCenterContent = document.getElementById('heroCenterContent');
  const dockDots = document.querySelectorAll('.dock-dot');
  const kickerEl = document.querySelector('.hero-cursive-kicker');
  const subtextEl = document.querySelector('.hero-subtext');
  const typingElement = document.getElementById('heroTypingText');

  const heroSlideData = [
    {
      kicker: "Warehouse Management • Supply Chain Stewardship",
      phrase: "Supply Chain Success",
      subtext: "Institutional-grade material custody, 24-hour seaport container decantation at Mundra & Kandla, and SAP S/4HANA integrated laydown yard management for mega infrastructure projects."
    },
    {
      kicker: "Enterprise ERP Sync • Real-Time Inventory Control",
      phrase: "Warehouse Excellence",
      subtext: "Direct physical-to-digital inventory reconciliations with live SAP S/4HANA integration, eliminating phantom shortages and transit demurrage."
    },
    {
      kicker: "Seaport Container Decantation & Port Logistics Gateway",
      phrase: "Zero Demurrage",
      subtext: "Rapid 24-hour container decantation at Mundra, Kandla, and Nhava Sheva guaranteeing zero demurrage and fast-track clearance for high-value cargo."
    },
    {
      kicker: "SAP S/4HANA Integration • Live MIGO Reconciliation",
      phrase: "SAP S/4HANA Integration",
      subtext: "Seamless ERP integration connecting seaport dispatch gates, laydown yards, and physical store management directly to SAP S/4HANA with zero telemetry lag."
    },
    {
      kicker: "Laydown Yard Stewardship & Critical Asset Custody",
      phrase: "Material Stewardship",
      subtext: "Field-tested logistics engineering and dedicated on-ground stewardship across 100+ acre yards for utility-scale solar, wind, and infrastructure assets."
    }
  ];

  let currentSlideIndex = 0;
  let heroTimer = null;
  let typingTimeout = null;
  let heroBarsTimeout = null;
  let heroTextTimeout = null;

  const tmLogoCurtain = document.getElementById('tmLogoCurtain');

  const triggerHeroBarsAndText = () => {
    if (heroBarsReveal) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          heroBarsReveal.classList.remove('is-covered');
          if (heroCenterContent) {
            heroTextTimeout = setTimeout(() => {
              heroCenterContent.classList.remove('is-text-hidden');
            }, 340);
          }
        });
      });
    } else if (heroCenterContent) {
      heroCenterContent.classList.remove('is-text-hidden');
    }
  };

  // Full-Viewport Morph-Motion Icon Reveal -> Exact transparent M-T emblem scales small -> big while morphing the entire site outward
  if (tmLogoCurtain) {
    const curtainBg = document.getElementById('iconCurtainBg');
    const emblemBox = document.getElementById('iconCurtainEmblem');

    if (typeof gsap !== 'undefined' && emblemBox && curtainBg) {
      const morphProxy = { r: 0 };
      const tl = gsap.timeline({
        onComplete: () => {
          curtainBg.style.setProperty('--curtain-hole', '140%');
          tmLogoCurtain.classList.add('is-curtain-done');
        }
      });

      tl
        .fromTo(emblemBox, { scale: 0.16, opacity: 0 }, { scale: 1.05, opacity: 1, duration: 0.62, ease: 'back.out(1.45)' })
        .to(morphProxy, {
          r: 9,
          duration: 0.62,
          ease: 'power2.out',
          onUpdate: () => {
            curtainBg.style.setProperty('--curtain-hole', `${morphProxy.r.toFixed(1)}%`);
          }
        }, '<')
        .to(emblemBox, { scale: 3.4, opacity: 0, duration: 0.88, ease: 'expo.inOut' }, '+=0.08')
        .to(morphProxy, {
          r: 140,
          duration: 0.92,
          ease: 'expo.inOut',
          onUpdate: () => {
            curtainBg.style.setProperty('--curtain-hole', `${morphProxy.r.toFixed(1)}%`);
          }
        }, '<')
        .call(triggerHeroBarsAndText, null, '-=0.58');
    } else {
      if (curtainBg) curtainBg.style.setProperty('--curtain-hole', '140%');
      tmLogoCurtain.classList.add('is-curtain-done');
      triggerHeroBarsAndText();
    }
  } else {
    triggerHeroBarsAndText();
  }

  function switchHeroSlide(targetIndex) {
    if (!heroSlides.length) return;
    if (targetIndex >= heroSlides.length) targetIndex = 0;
    if (targetIndex < 0) targetIndex = heroSlides.length - 1;

    const data = heroSlideData[targetIndex];

    // 1. Toggle dock dots
    dockDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === targetIndex);
    });

    // 2. Flip vertical bars closed -> swap BG -> flip bars open -> animate text after BG is visible
    if (heroBarsReveal && targetIndex !== currentSlideIndex) {
      clearTimeout(heroBarsTimeout);
      clearTimeout(heroTextTimeout);
      if (heroCenterContent) {
        heroCenterContent.classList.add('is-text-hidden');
      }
      heroBarsReveal.classList.add('is-closing', 'is-covered');
      heroBarsTimeout = setTimeout(() => {
        heroSlides.forEach((slide, idx) => {
          slide.classList.toggle('active', idx === targetIndex);
        });
        if (data && kickerEl && subtextEl) {
          kickerEl.textContent = data.kicker;
          subtextEl.textContent = data.subtext;
        }
        heroBarsReveal.classList.remove('is-closing');
        requestAnimationFrame(() => {
          heroBarsReveal.classList.remove('is-covered');
          heroTextTimeout = setTimeout(() => {
            if (heroCenterContent) {
              heroCenterContent.classList.remove('is-text-hidden');
            }
            if (data && typingElement) {
              typeSpecificPhrase(data.phrase);
            }
          }, 420);
        });
      }, 440);
    } else {
      heroSlides.forEach((slide, idx) => {
        slide.classList.toggle('active', idx === targetIndex);
      });
      if (data && kickerEl && subtextEl) {
        kickerEl.textContent = data.kicker;
        subtextEl.textContent = data.subtext;
      }
      if (data && typingElement) {
        typeSpecificPhrase(data.phrase);
      }
    }

    currentSlideIndex = targetIndex;
  }

  function startHeroTimer() {
    stopHeroTimer();
    heroTimer = setInterval(() => {
      switchHeroSlide(currentSlideIndex + 1);
    }, 6000);
  }

  function stopHeroTimer() {
    if (heroTimer) {
      clearInterval(heroTimer);
      heroTimer = null;
    }
  }

  dockDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.getAttribute('data-slide-index'), 10) || 0;
      switchHeroSlide(idx);
      startHeroTimer();
    });
  });

  // Touch Swipe Gesture for Hero Section on Mobile / Tablets
  const heroSec = document.getElementById('home');
  if (heroSec) {
    let heroTouchStartX = 0;
    let heroTouchStartY = 0;
    heroSec.addEventListener('touchstart', (e) => {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      heroTouchStartX = e.changedTouches[0].screenX;
      heroTouchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    heroSec.addEventListener('touchend', (e) => {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      const heroTouchEndX = e.changedTouches[0].screenX;
      const heroTouchEndY = e.changedTouches[0].screenY;
      const diffX = heroTouchStartX - heroTouchEndX;
      const diffY = heroTouchStartY - heroTouchEndY;

      // Handle horizontal swipe if magnitude > 40px and dominant
      if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX > 0) {
          switchHeroSlide(currentSlideIndex + 1);
        } else {
          switchHeroSlide(currentSlideIndex - 1);
        }
        startHeroTimer();
      }
    }, { passive: true });
  }

  if (heroSlides.length > 1) {
    startHeroTimer();
  }

  // ==========================================================================
  // 3. TYPESCRIPT / TYPEWRITER ANIMATION (SYNCHRONIZED WITH SLIDER)
  // ==========================================================================
  function typeSpecificPhrase(targetPhrase) {
    if (!typingElement) return;
    if (typingTimeout) clearTimeout(typingTimeout);

    const currentText = typingElement.textContent || '';

    // Quick backspace if text already exists
    function eraseText(callback) {
      if (typingElement.textContent.length > 0) {
        typingElement.textContent = typingElement.textContent.slice(0, -1);
        typingTimeout = setTimeout(() => eraseText(callback), 25);
      } else {
        callback();
      }
    }

    // Type in new phrase
    function writeText(charIdx) {
      if (charIdx <= targetPhrase.length) {
        typingElement.textContent = targetPhrase.substring(0, charIdx);
        typingTimeout = setTimeout(() => writeText(charIdx + 1), 55);
      }
    }

    if (currentText === targetPhrase) {
      return; // Already showing target phrase
    }

    eraseText(() => {
      setTimeout(() => writeText(1), 80);
    });
  }

  // Initial typing trigger for slide 0
  if (typingElement && heroSlideData[0]) {
    setTimeout(() => {
      typeSpecificPhrase(heroSlideData[0].phrase);
    }, 600);
  }

  // ==========================================================================
  // 4. MULTI-SCROLL REVEAL SECTION, HEADING & CARD TRANSITIONS
  // Whenever user scrolls to any section (down or up, multiple times),
  // animations and heading transitions re-trigger cleanly.
  // ==========================================================================
  // Ensure key section content containers also trigger scroll-reveal cleanly
  document.querySelectorAll('.ref-section-header, .upfronts-counters-row, .achieve-left-content').forEach((el) => {
    el.classList.add('reveal-fade-up');
  });

  // Ensure every section heading (h2) has word-wave spans and scroll-reveal hook
  document.querySelectorAll('section h2').forEach((heading) => {
    if (heading.classList.contains('ref-header-title')) return;
    const revealParent = heading.closest('.reveal-fade-up');
    if (!revealParent) {
      heading.classList.add('reveal-fade-up');
    }

    if (!heading.querySelector('.word-anim') && !heading.querySelector('.career-title-word')) {
      const wrapWords = (node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent;
          if (!text.trim()) return;
          const frag = document.createDocumentFragment();
          const tokens = text.split(/(\s+)/);
          tokens.forEach((tok) => {
            if (/^\s+$/.test(tok)) {
              frag.appendChild(document.createTextNode(tok));
            } else if (tok.length > 0) {
              const span = document.createElement('span');
              span.className = 'word-anim';
              span.textContent = tok;
              frag.appendChild(span);
            }
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR') {
          Array.from(node.childNodes).forEach(wrapWords);
        }
      };
      Array.from(heading.childNodes).forEach(wrapWords);
    }

    heading.querySelectorAll('.word-anim').forEach((wordEl, idx) => {
      wordEl.style.setProperty('--word-i', idx);
    });
  });

  const revealElements = document.querySelectorAll('.reveal-fade-up');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      } else {
        // When scrolled completely out of view above or below, reset so re-scrolling back triggers fresh entrance
        const rect = entry.boundingClientRect;
        if (rect.top > window.innerHeight || rect.bottom < 0) {
          entry.target.classList.remove('revealed');
        }
      }
    });
  }, {
    threshold: 0.18,
    rootMargin: '0px 0px -60px 0px'
  });

  revealElements.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && !el.classList.contains('service-card')) {
      el.classList.add('revealed');
    }
    revealObserver.observe(el);
  });

  // ==========================================================================
  // 5. ANIMATED NUMBER COUNTERS: INDIVIDUAL ROTATING ODOMETER / SLIDER TICKER
  // ==========================================================================
  const counterEls = document.querySelectorAll('.counter-number-val');
  let hasCountersAnimated = false;
  const rollerInstances = [];

  function initCounterRoller(el) {
    const rawValue = (el.getAttribute('data-value') || el.textContent || '').trim();
    if (!rawValue) return null;

    el.setAttribute('data-value', rawValue);
    el.innerHTML = '';
    const chars = rawValue.split('');
    const digitRollers = [];

    chars.forEach((ch, colIdx) => {
      if (/[0-9]/.test(ch)) {
        const targetDigit = parseInt(ch, 10);
        const col = document.createElement('span');
        col.className = 'counter-roller-col';

        const strip = document.createElement('span');
        strip.className = 'counter-roller-strip';

        // Build 2 full cycles (0-9, 0-9) + up to targetDigit for smooth rolling reel
        const sequence = [];
        for (let cycle = 0; cycle < 2; cycle++) {
          for (let d = 0; d <= 9; d++) sequence.push(d);
        }
        for (let d = 0; d <= targetDigit; d++) sequence.push(d);

        sequence.forEach((d) => {
          const digitSpan = document.createElement('span');
          digitSpan.className = 'counter-roller-digit';
          digitSpan.textContent = d;
          strip.appendChild(digitSpan);
        });

        col.appendChild(strip);
        el.appendChild(col);

        const finalIndex = sequence.length - 1;
        // Staggered delay for each digit like a bank amount odometer
        const delay = colIdx * 0.12;
        digitRollers.push({ strip, finalIndex, delay });
      } else {
        const staticSpan = document.createElement('span');
        staticSpan.className = 'counter-roller-static';
        staticSpan.textContent = ch;
        el.appendChild(staticSpan);
      }
    });

    const roll = (duration = 1800) => {
      digitRollers.forEach(({ strip, finalIndex, delay }) => {
        strip.style.transition = 'none';
        strip.style.transform = 'translateY(0)';
        // Force layout reflow
        void strip.offsetHeight;
        strip.style.transition = `transform ${duration}ms cubic-bezier(0.12, 0.8, 0.2, 1) ${delay}s`;
        strip.style.transform = `translateY(-${finalIndex * 1.18}em)`;
      });
    };

    return roll;
  }

  counterEls.forEach((el) => {
    const rollFn = initCounterRoller(el);
    if (rollFn) {
      rollerInstances.push(rollFn);
    }
  });

  const triggerCounters = () => {
    if (hasCountersAnimated) return;
    hasCountersAnimated = true;
    rollerInstances.forEach((rollFn) => rollFn(1800));
  };

  const counterSection = document.querySelector('.upfronts-counters-row');
  if (counterSection) {
    const rect = counterSection.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setTimeout(triggerCounters, 250);
    } else {
      const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            triggerCounters();
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -20px 0px' });
      counterObserver.observe(counterSection);
    }
  }

  // ==========================================================================
  // 6. CLIENT TESTIMONIALS CAROUSEL CONTROLLER (MATCHING REFERENCE DESIGN)
    // ==========================================================================
  // 6. CLIENT TESTIMONIALS (MAGIC UI & ACETERNETY 3D ARCS & SPOTLIGHT CONTROLLER)
  // ==========================================================================
  const refCarouselTrack = document.getElementById('refCarouselTrack');
  const refCarouselDots = document.getElementById('refCarouselDots');
  const testiSection = document.getElementById('testimonials');
  const refSpotlight = document.getElementById('refSpotlight');

  // Aceternity UI Spotlight Mouse Tracking
  if (testiSection && refSpotlight) {
    testiSection.addEventListener('mousemove', (e) => {
      const rect = testiSection.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      refSpotlight.style.setProperty('--spotlight-x', x.toFixed(1) + '%');
      refSpotlight.style.setProperty('--spotlight-y', y.toFixed(1) + '%');
    }, { passive: true });
  }

  if (refCarouselTrack) {
    const cards = refCarouselTrack.querySelectorAll('.ref-testi-card');
    let currentPage = 0;
    let autoSlideTimer = null;
    let touchStartX = 0;

    // 3D Arc Motion Parallax with Smooth Inertia Follow-Through
    cards.forEach((card) => {
      let rafId = null;

      card.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 992) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        // Micro arc rotation: Max 4.2 degrees for subtle professional elegance
        const rotateX = -(y / (rect.height / 2)) * 4.2;
        const rotateY = (x / (rect.width / 2)) * 4.2;

        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          card.style.transform = "perspective(1000px) translateY(-8px) scale(1.01) rotateX(" + rotateX.toFixed(2) + "deg) rotateY(" + rotateY.toFixed(2) + "deg)";
        });
      }, { passive: true });

      card.addEventListener('mouseleave', () => {
        if (rafId) cancelAnimationFrame(rafId);
        card.style.transform = '';
      });
    });

    const getVisibleCount = () => {
      return window.innerWidth <= 992 ? 1 : 2;
    };

    const getTotalPages = () => {
      const visible = getVisibleCount();
      return Math.ceil(cards.length / visible);
    };

    const updateSlider = (smooth = true) => {
      const totalPages = getTotalPages();
      if (currentPage >= totalPages) currentPage = totalPages - 1;
      if (currentPage < 0) currentPage = 0;

      const card = cards[0];
      if (!card) return;

      const visible = getVisibleCount();
      const cardWidth = card.getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(refCarouselTrack).gap || getComputedStyle(refCarouselTrack).columnGap) || 28;
      const offset = (cardWidth + gap) * (currentPage * visible);

      refCarouselTrack.style.transition = smooth ? 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)' : 'none';
      refCarouselTrack.style.transform = 'translateX(-' + offset + 'px)';

      // Update morphing pill dots
      if (refCarouselDots) {
        const dots = refCarouselDots.querySelectorAll('.ref-dot');
        dots.forEach((dot, idx) => {
          dot.classList.toggle('active', idx === currentPage);
        });
      }
    };

    const buildDots = () => {
      if (!refCarouselDots) return;
      refCarouselDots.innerHTML = '';
      const totalPages = getTotalPages();

      for (let i = 0; i < totalPages; i++) {
        const dot = document.createElement('button');
        dot.className = "ref-dot " + (i === currentPage ? 'active' : '');
        dot.setAttribute('aria-label', "Navigate to testimonial slide " + (i + 1));
        dot.addEventListener('click', () => {
          currentPage = i;
          updateSlider();
          resetAutoSlide();
        });
        refCarouselDots.appendChild(dot);
      }
    };

    const nextSlide = () => {
      const totalPages = getTotalPages();
      currentPage = currentPage >= totalPages - 1 ? 0 : currentPage + 1;
      updateSlider();
    };

    const prevSlide = () => {
      const totalPages = getTotalPages();
      currentPage = currentPage <= 0 ? totalPages - 1 : currentPage - 1;
      updateSlider();
    };

    // Touch Swipe Support with Follow-Through
    refCarouselTrack.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      stopAutoSlide();
    }, { passive: true });

    refCarouselTrack.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) nextSlide();
        else prevSlide();
      }
      resetAutoSlide();
    }, { passive: true });

    // Autoplay & Hover Pausing
    const startAutoSlide = () => {
      stopAutoSlide();
      autoSlideTimer = setInterval(() => {
        nextSlide();
      }, 5500);
    };

    const stopAutoSlide = () => {
      if (autoSlideTimer) {
        clearInterval(autoSlideTimer);
        autoSlideTimer = null;
      }
    };

    const resetAutoSlide = () => {
      startAutoSlide();
    };

    refCarouselTrack.addEventListener('mouseenter', stopAutoSlide);
    refCarouselTrack.addEventListener('mouseleave', startAutoSlide);

    // Dynamic Window Resize Listener
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        buildDots();
        updateSlider(false);
      }, 150);
    });

    // Initial setup
    buildDots();
    updateSlider(false);
    startAutoSlide();
  }

  // ==========================================================================
  // 7. STRATEGIC CONSULTATION & ENQUIRY SIDE DRAWER LOGIC
  // ==========================================================================
  const consultModal = document.getElementById('consultModal');
  const closeConsultModal = document.getElementById('closeConsultModal');
  const openButtons = document.querySelectorAll('.open-consult-modal');

  const tabBtnEnquiry = document.getElementById('tabBtnEnquiry');
  const tabBtnConsultation = document.getElementById('tabBtnConsultation');
  const paneEnquiry = document.getElementById('paneEnquiry');
  const paneConsultation = document.getElementById('paneConsultation');

  const switchDrawerTab = (tabName) => {
    if (tabName === 'consultation') {
      tabBtnConsultation?.classList.add('active');
      tabBtnEnquiry?.classList.remove('active');
      paneConsultation?.classList.add('active');
      paneEnquiry?.classList.remove('active');
    } else {
      tabBtnEnquiry?.classList.add('active');
      tabBtnConsultation?.classList.remove('active');
      paneEnquiry?.classList.add('active');
      paneConsultation?.classList.remove('active');
    }
  };

  tabBtnEnquiry?.addEventListener('click', () => switchDrawerTab('enquiry'));
  tabBtnConsultation?.addEventListener('click', () => switchDrawerTab('consultation'));

  const openDrawer = (tabName, enquiryTopic) => {
    if (!consultModal) return;
    // Close mobile navigation drawer if open so modal appears cleanly
    const tmNavEl = document.querySelector('.tm-nav');
    const mobileToggleEl = document.getElementById('mobileToggle');
    if (tmNavEl?.classList.contains('is-open') || mobileToggleEl?.classList.contains('is-active')) {
      tmNavEl?.classList.remove('is-open');
      mobileToggleEl?.classList.remove('is-active');
      document.body.classList.remove('mobile-nav-lock');
    }
    switchDrawerTab(tabName || 'enquiry');
    const drawerSelect = document.getElementById('enquiryServiceTopic');
    if (drawerSelect) {
      drawerSelect.value = enquiryTopic || '';
    }
    if (enquiryTopic) {
      const contactSelect = document.getElementById('cEnquiry');
      if (contactSelect) contactSelect.value = enquiryTopic;
    }
    const consultDateInput = document.getElementById('consultDate');
    if (consultDateInput) {
      consultDateInput.min = new Date().toISOString().split('T')[0];
    }
    consultModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    if (!consultModal) return;
    consultModal.classList.remove('open');
    document.body.style.overflow = '';
    document.querySelector('.tm-nav')?.classList.remove('is-open');
    document.getElementById('mobileToggle')?.classList.remove('is-active');
    document.body.classList.remove('mobile-nav-lock');
  };

  openButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetTab = btn.getAttribute('data-drawer-tab') || (btn.classList.contains('btn-hero-secondary') ? 'consultation' : 'enquiry');
      let enquiryTopic = btn.getAttribute('data-enquiry-topic') || '';
      if (!enquiryTopic && /audit/i.test(btn.textContent || '')) {
        enquiryTopic = 'Book Audit';
      }
      openDrawer(targetTab, enquiryTopic);
    });
  });

  closeConsultModal?.addEventListener('click', () => {
    closeDrawer();
  });

  consultModal?.addEventListener('click', (e) => {
    if (e.target === consultModal) {
      closeDrawer();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && consultModal?.classList.contains('open')) {
      closeDrawer();
    }
  });

  const postLeadToMail = async (formEl, formType) => {
    const fd = new FormData(formEl);
    const payload = { form_type: formType, page_url: window.location.href };
    fd.forEach((val, key) => { payload[key] = val; });

    let serverResult = { success: false, mailSent: false, recipient: 'info@thinmargin.in' };
    try {
      const res = await fetch('/api/submit-lead.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const rawText = await res.text();
        if (rawText.trim().startsWith('{')) {
          serverResult = JSON.parse(rawText);
        }
      }
    } catch (_) {}

    // Reliable inbox fallback when PHP mail() / SMTP is unavailable or unconfigured
    if (!serverResult.mailSent) {
      const targetEmail = serverResult.recipient || 'info@thinmargin.in';
      const senderName = payload.name || payload.full_name || 'Website Visitor';
      const senderEmail = payload.email || payload.email_id || '';
      const senderPhone = payload.phone || payload.phone_number || payload.mobile_number || '';
      const mailPayload = {
        _subject: `[Thin Margin Lead] ${formType} - ${senderName}`,
        _template: 'table',
        _captcha: 'false',
        _replyto: senderEmail,
        _autoresponse: `Thank you for contacting Thin Margin, ${senderName}.\n\nWe have received your ${formType} and our operations desk will respond within 24 hours.\n\nThin Margin Operations Desk\ninfo@thinmargin.in\n+91 9918894477 / +91 8094002666`,
        form_type: formType,
        name: senderName,
        email: senderEmail,
        phone: senderPhone,
        company: payload.company_name || payload.company || '—',
        service_enquiry: payload.service_enquiry || payload.service || payload.enquiry || '—',
        preferred_date: payload.meeting_date || payload.preferred_date || '—',
        preferred_time: payload.meeting_time || payload.preferred_time || '—',
        message: payload.message || payload.query_points || '—',
        page_url: payload.page_url
      };
      try {
        const fsRes = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(mailPayload)
        });
        if (fsRes.ok) {
          serverResult.mailSent = true;
          serverResult.mailMethod = 'formsubmit';
        }
      } catch (_) {}
    }

    return serverResult;
  };

  // Handle Enquiry Form Submit
  const enquiryForm = document.getElementById('enquiryForm');
  if (enquiryForm) {
    enquiryForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = enquiryForm.querySelector('button[type="submit"]');
      const origHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>SENDING ENQUIRY...</span>';
      }
      await postLeadToMail(enquiryForm, 'Service Enquiry');
      if (submitBtn) {
        submitBtn.innerHTML = '<span>ENQUIRY RECEIVED! WE WILL CONTACT YOU.</span>';
        submitBtn.style.backgroundColor = '#10b981';
      }
      setTimeout(() => {
        closeDrawer();
        enquiryForm.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = origHtml;
          submitBtn.style.backgroundColor = '';
        }
      }, 2200);
    });
  }

  // Handle Free Consultation Form Submit
  const consultationForm = document.getElementById('consultationForm');
  if (consultationForm) {
    consultationForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = consultationForm.querySelector('button[type="submit"]');
      const origHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>BOOKING CONSULTATION...</span>';
      }
      await postLeadToMail(consultationForm, 'Free Consultation');
      if (submitBtn) {
        submitBtn.innerHTML = '<span>CONSULTATION SCHEDULED! CHECK YOUR EMAIL.</span>';
        submitBtn.style.backgroundColor = '#10b981';
      }
      setTimeout(() => {
        closeDrawer();
        consultationForm.reset();
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = origHtml;
          submitBtn.style.backgroundColor = '';
        }
      }, 2200);
    });
  }

  // ==========================================================================
  // 8. DYNAMIC RESPONSIVE MOBILE NAVIGATION TOGGLE
  // Handles iPhone, iPad, Android & Tablet Touch Gestures with Accordion Dropdowns
  // ==========================================================================
  const mobileToggle = document.getElementById('mobileToggle');
  const tmNav = document.querySelector('.tm-nav');
  
  if (mobileToggle && tmNav) {
    // Clean inline styles if previously set
    tmNav.style.display = '';
    tmNav.style.position = '';
    tmNav.style.top = '';
    tmNav.style.left = '';
    tmNav.style.width = '';
    tmNav.style.background = '';
    tmNav.style.padding = '';
    tmNav.style.flexDirection = '';

    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = tmNav.classList.toggle('is-open');
      mobileToggle.classList.toggle('is-active', isOpen);
      document.body.classList.toggle('mobile-nav-lock', isOpen);
    });

    // Close on mobile link click (or toggle dropdown ONLY when arrow is tapped)
    const navLinks = tmNav.querySelectorAll('.nav-link, .dropdown-item');
    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const parentDropdown = link.closest('.has-dropdown');
        if (parentDropdown && link.classList.contains('nav-link') && window.innerWidth <= 1050) {
          const rect = link.getBoundingClientRect();
          const hitArrow = e.target.closest('.fa-chevron-down, .nav-dropdown-arrow') || (e.clientX && e.clientX >= rect.right - 56);
          if (hitArrow) {
            e.preventDefault();
            parentDropdown.classList.toggle('dropdown-open');
            return;
          }
        }

        // Otherwise close menu and follow link (e.g. Services text -> services.html)
        tmNav.classList.remove('is-open');
        mobileToggle.classList.remove('is-active');
        document.body.classList.remove('mobile-nav-lock');
      });
    });

    // Close when tapping outside
    document.addEventListener('click', (e) => {
      if (tmNav.classList.contains('is-open')) {
        if (!tmNav.contains(e.target) && !mobileToggle.contains(e.target)) {
          tmNav.classList.remove('is-open');
          mobileToggle.classList.remove('is-active');
          document.body.classList.remove('mobile-nav-lock');
        }
      }
    });

    // Auto cleanup on resize to desktop / laptop / macbook
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1050) {
        tmNav.classList.remove('is-open');
        mobileToggle.classList.remove('is-active');
        document.body.classList.remove('mobile-nav-lock');
        const openDropdowns = tmNav.querySelectorAll('.dropdown-open');
        openDropdowns.forEach(d => d.classList.remove('dropdown-open'));
      }
    }, { passive: true });
  }

  // ==========================================================================
  // 9. CONTINUOUS-FLOW BUTTON SWIPE ANIMATION
  // Hover: Sweeps in from left
  // Unhover: Sweeps out to right (revealing real original color from the left)
  // ==========================================================================
  const swipeButtons = document.querySelectorAll('.btn-custom, .btn-swipe');
  swipeButtons.forEach((btn) => {
    btn.addEventListener('mouseenter', () => {
      btn.classList.remove('btn-unhovering');
      btn.classList.add('btn-hovering');
    });

    btn.addEventListener('mouseleave', () => {
      btn.classList.remove('btn-hovering');
      btn.classList.add('btn-unhovering');
      setTimeout(() => {
        if (!btn.matches(':hover') && !btn.classList.contains('btn-hovering')) {
          btn.classList.remove('btn-unhovering');
        }
      }, 360);
    });
  });

  // ==========================================================================
  // 10. SERVICE CARDS AUTO-CYCLE & INTERACTIVE SPOTLIGHT
  // - In resting state: Card title & gradient line show.
  // - Auto-cycle activates cards one by one (adding .is-active) every 2.8 seconds
  //   when the services grid is visible in viewport.
  // - Manual mouse hover immediately pauses auto-cycle, highlights hovered card,
  //   and lets CSS :hover smoothly expand whichever card the user points to.
  // - On mouseleave, auto-cycle resumes smoothly from the next card.
  // ==========================================================================
  const servicesGrid = document.querySelector('.services-cards-grid');
  const serviceCards = document.querySelectorAll('.services-cards-grid .service-card');

  if (servicesGrid && serviceCards.length > 0) {
    let currentActiveIdx = 0;
    let autoCycleTimer = null;
    let isUserHoveringGrid = false;
    let isGridVisible = false;
    let resumeTimeout = null;
    let lastHoverActivatedIdx = -1;
    let lastHoverActivatedAt = 0;

    const getVisibleCardIndices = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const visible = [];
      serviceCards.forEach((card, idx) => {
        const rect = card.getBoundingClientRect();
        if (rect.bottom > 80 && rect.top < vh - 40) {
          visible.push(idx);
        }
      });
      return visible;
    };

    const setCardActive = (index) => {
      serviceCards.forEach((card, idx) => {
        if (idx === index) {
          card.classList.add('is-active');
        } else {
          card.classList.remove('is-active');
        }
      });
    };

    const clearActiveCards = () => {
      serviceCards.forEach((card) => {
        card.classList.remove('is-active');
      });
    };

    const activateNextVisibleCard = () => {
      const visible = getVisibleCardIndices();
      if (visible.length === 0) return;
      const posInVisible = visible.indexOf(currentActiveIdx);
      if (posInVisible === -1) {
        currentActiveIdx = visible[0];
      } else {
        currentActiveIdx = visible[(posInVisible + 1) % visible.length];
      }
      setCardActive(currentActiveIdx);
    };

    const startAutoCycle = () => {
      if (autoCycleTimer || isUserHoveringGrid || !isGridVisible) return;
      const visible = getVisibleCardIndices();
      if (visible.length > 0 && !visible.includes(currentActiveIdx)) {
        currentActiveIdx = visible[0];
      }
      setCardActive(currentActiveIdx);

      autoCycleTimer = setInterval(() => {
        if (isUserHoveringGrid || !isGridVisible) return;
        activateNextVisibleCard();
      }, 2600);
    };

    const stopAutoCycle = () => {
      if (autoCycleTimer) {
        clearInterval(autoCycleTimer);
        autoCycleTimer = null;
      }
    };

    // Viewport Intersection Observer so auto-cycle runs whenever services section is in view
    if ('IntersectionObserver' in window) {
      const cardsObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            isGridVisible = true;
            startAutoCycle();
          } else {
            isGridVisible = false;
            stopAutoCycle();
          }
        });
      }, {
        threshold: 0,
        rootMargin: '150px 0px 150px 0px'
      });
      cardsObserver.observe(servicesGrid);
    } else {
      isGridVisible = true;
      startAutoCycle();
    }

    // When scrolling on mobile/tablet through tall stacked cards, immediately highlight the card entering view
    let scrollSyncTimer = null;
    window.addEventListener('scroll', () => {
      if (!isGridVisible || isUserHoveringGrid || !autoCycleTimer) return;
      clearTimeout(scrollSyncTimer);
      scrollSyncTimer = setTimeout(() => {
        const visible = getVisibleCardIndices();
        if (visible.length > 0 && !visible.includes(currentActiveIdx)) {
          currentActiveIdx = visible[0];
          setCardActive(currentActiveIdx);
        }
      }, 140);
    }, { passive: true });

    const canHover = window.matchMedia('(hover: hover)').matches;

    // Individual card hover (pointer devices): activate hovered card & pause auto-cycle
    if (canHover) {
      serviceCards.forEach((card, idx) => {
        card.addEventListener('mouseenter', () => {
          isUserHoveringGrid = true;
          clearTimeout(resumeTimeout);
          stopAutoCycle();
          currentActiveIdx = idx;
          lastHoverActivatedIdx = idx;
          lastHoverActivatedAt = Date.now();
          setCardActive(idx);
        });
      });

      // When mouse leaves the entire services grid, resume auto-cycle after a graceful pause
      servicesGrid.addEventListener('mouseleave', () => {
        isUserHoveringGrid = false;
        clearTimeout(resumeTimeout);
        resumeTimeout = setTimeout(() => {
          if (!isUserHoveringGrid && isGridVisible) {
            activateNextVisibleCard();
            startAutoCycle();
          }
        }, 1000);
      });
    }

    // Manual click / tap support across all devices (race-free with mouseenter)
    serviceCards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.card-action-link')) return;
        clearTimeout(resumeTimeout);
        stopAutoCycle();

        const justHoverActivated =
          idx === lastHoverActivatedIdx && (Date.now() - lastHoverActivatedAt) < 400;
        const wasActive = card.classList.contains('is-active');

        currentActiveIdx = idx;
        clearActiveCards();

        if (justHoverActivated || !wasActive) {
          card.classList.add('is-active');
        }

        resumeTimeout = setTimeout(() => {
          if (!isUserHoveringGrid && isGridVisible) {
            activateNextVisibleCard();
            startAutoCycle();
          }
        }, 4500);
      });
    });

    // Start initial spotlight cycle immediately across all screen sizes
    setTimeout(() => {
      isGridVisible = true;
      startAutoCycle();
    }, 400);
  }

  // ==========================================================================
  // 11. CAREER SECTION MULTI-TRIGGER OBSERVER (HEADINGS & VERTICAL BAR SHUTTER)
  // ==========================================================================
  const careerBox = document.querySelector('.career-banner-box');
  let careerTimer = null;

  if (careerBox) {
    if ('IntersectionObserver' in window) {
      const careerObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            clearTimeout(careerTimer);
            // Deliberate grace delay so user sees animation start cleanly when entering view
            careerTimer = setTimeout(() => {
              careerBox.classList.add('is-in-view');
            }, 90);
          } else {
            clearTimeout(careerTimer);
            // Reset when out of view so it re-triggers multiple times upon re-entering
            careerBox.classList.remove('is-in-view');
          }
        });
      }, {
        threshold: 0.22,
        rootMargin: '0px 0px -40px 0px'
      });
      careerObserver.observe(careerBox);
    } else {
      careerBox.classList.add('is-in-view');
    }
  }

  // ==========================================================================
  // 12. INTERACTIVE FAQ ACCORDION
  // ==========================================================================
  const faqCards = document.querySelectorAll('.faq-card');
  faqCards.forEach((card) => {
    const trigger = card.querySelector('.faq-trigger');
    const collapse = card.querySelector('.faq-content-collapse');
    if (!trigger || !collapse) return;

    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      
      // Close all other FAQ cards for a clean, unified view
      faqCards.forEach((otherCard) => {
        if (otherCard !== card) {
          const otherTrigger = otherCard.querySelector('.faq-trigger');
          const otherCollapse = otherCard.querySelector('.faq-content-collapse');
          if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherCollapse) otherCollapse.classList.remove('active');
          otherCard.classList.remove('active');
        }
      });

      // Toggle current card
      if (isExpanded) {
        trigger.setAttribute('aria-expanded', 'false');
        collapse.classList.remove('active');
        card.classList.remove('active');
      } else {
        trigger.setAttribute('aria-expanded', 'true');
        collapse.classList.add('active');
        card.classList.add('active');
      }
    });
  });

  // ==========================================================================
  // 13. REFERENCE CONTACT FORM SUBMISSION HANDLER & SCROLL-FLIGHT PLANE
  // ==========================================================================
  const contactSectionForm = document.getElementById('contactSectionForm');
  const contactStatus = document.getElementById('contactSectionStatus');
  const airplaneSubmitBtn = document.getElementById('airplaneSubmitBtn');
  const flyingPlaneAnchor = document.getElementById('flyingPlaneAnchor');
  const flyingSubmitPlane = document.getElementById('flyingSubmitPlane');

  // Scroll-driven smooth Bezier flight: icon starts near "Let's talk" heading,
  // flies smoothly on scroll, and lands in Submit button regaining its original size.
  if (flyingPlaneAnchor && flyingSubmitPlane && airplaneSubmitBtn) {
    const flightTrack = airplaneSubmitBtn.querySelector('.airplane-flight-track');
    const formPane = document.querySelector('.talk-form-pane');

    if (flightTrack && formPane) {
      let currentProgress = 0;
      let targetProgress = 0;
      let rafId = null;

      const clamp01 = (v) => Math.max(0, Math.min(1, v));

      const getTargetScrollProgress = () => {
        const rect = formPane.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        // Track .talk-form-pane directly so stacked mobile layout ("Contact us" above "Let's talk")
        // doesn't finish the flight before "Let's talk" even enters the viewport.
        const startTop = vh * 0.78;
        const endTop = vh * 0.14;
        const span = Math.max(200, startTop - endTop);
        return clamp01((startTop - rect.top) / span);
      };

      const renderPlane = (t) => {
        const anchorRect = flyingPlaneAnchor.getBoundingClientRect();
        const trackRect = flightTrack.getBoundingClientRect();

        const dx = (trackRect.left + trackRect.width / 2) - (anchorRect.left + anchorRect.width / 2);
        const dy = (trackRect.top + trackRect.height / 2) - (anchorRect.top + anchorRect.height / 2);

        // Quadratic Bezier control point inside the form pane so it never clips
        const cx = dx * 0.92;
        const cy = dy * 0.25;

        const inv = 1 - t;
        const x = 2 * inv * t * cx + t * t * dx;
        const y = 2 * inv * t * cy + t * t * dy;

        // Scale from 1.85x near heading down to 1.0x original size at Submit
        const scale = 1.85 - 0.85 * t;
        // Bank gracefully mid-flight, settle at -15deg matching .airplane-icon
        const rot = -12 + Math.sin(t * Math.PI) * 34 - 3 * t;

        // Smooth color blend from brand red (#b82232) to white (#ffffff) as it enters button
        const colorMix = clamp01((t - 0.68) / 0.32);
        const r = Math.round(184 + (255 - 184) * colorMix);
        const g = Math.round(34 + (255 - 34) * colorMix);
        const b = Math.round(50 + (255 - 50) * colorMix);

        flyingSubmitPlane.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
        flyingSubmitPlane.style.color = `rgb(${r}, ${g}, ${b})`;

        if (t >= 0.97) {
          airplaneSubmitBtn.classList.remove('is-awaiting-plane');
          flyingSubmitPlane.style.opacity = '0';
        } else {
          airplaneSubmitBtn.classList.add('is-awaiting-plane');
          flyingSubmitPlane.style.opacity = '1';
        }
      };

      const tick = () => {
        targetProgress = getTargetScrollProgress();
        const diff = targetProgress - currentProgress;
        if (Math.abs(diff) < 0.001) {
          currentProgress = targetProgress;
          renderPlane(currentProgress);
          rafId = null;
          return;
        }
        currentProgress += diff * 0.095;
        renderPlane(currentProgress);
        rafId = requestAnimationFrame(tick);
      };

      const scheduleTick = () => {
        if (!rafId) {
          rafId = requestAnimationFrame(tick);
        }
      };

      // Initial render (handles both top-of-page and already-scrolled loads)
      currentProgress = getTargetScrollProgress();
      renderPlane(currentProgress);

      window.addEventListener('scroll', scheduleTick, { passive: true });
      window.addEventListener('resize', () => {
        renderPlane(currentProgress);
        scheduleTick();
      }, { passive: true });
    }
  }

  if (contactSectionForm) {
    contactSectionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = airplaneSubmitBtn || contactSectionForm.querySelector('button[type="submit"]');
      if (!submitBtn) return;

      const btnText = submitBtn.querySelector('.btn-text');
      const originalLabel = btnText ? btnText.innerText : 'Submit';

      // 1. Stage Takeoff Sequence (Airplane accelerates into supersonic climb)
      submitBtn.disabled = true;
      submitBtn.classList.remove('takeoff-success');
      submitBtn.classList.add('is-taking-off');
      if (btnText) btnText.innerText = 'Sending...';

      if (contactStatus) {
        contactStatus.innerHTML = '<span style="color: #ee2130; display: inline-flex; align-items: center; gap: 6px; font-weight: 600;"><i class="fa-solid fa-paper-plane fa-beat"></i> Sending your enquiry...</span>';
      }

      postLeadToMail(contactSectionForm, 'Contact Form');

      // 2. Flight Duration & Mission Landed Success State
      setTimeout(() => {
        submitBtn.classList.remove('is-taking-off');
        submitBtn.classList.add('takeoff-success');
        if (btnText) btnText.innerHTML = '<i class="fa-solid fa-circle-check"></i> Submitted';

        if (contactStatus) {
          contactStatus.innerHTML = '<span style="color: #16a34a; display: inline-flex; align-items: flex-start; gap: 8px; font-weight: 600;"><i class="fa-solid fa-circle-check" style="margin-top: 3px;"></i> <span>Thank you! Your enquiry has been submitted. Our team will reach out within 24 hours.</span></span>';
        }

        contactSectionForm.reset();

        // 3. Graceful Return: Airplane glides back in ("Take-in") ready for next action
        setTimeout(() => {
          submitBtn.classList.remove('takeoff-success');
          submitBtn.disabled = false;
          if (btnText) btnText.innerText = originalLabel;
          setTimeout(() => {
            if (contactStatus) contactStatus.innerHTML = '';
          }, 4000);
        }, 3200);

      }, 1250);
    });
  }

  // Keep Hero full-bleed & steady on scroll (no scroll shrink animation)
  const heroSectionEl = document.querySelector('.tm-hero');
  if (heroSectionEl && typeof gsap !== 'undefined') {
    gsap.set(heroSectionEl, {
      scale: 1,
      borderRadius: '0px',
      y: 0,
      opacity: 1,
      boxShadow: '0 0 0 rgba(15, 23, 42, 0)'
    });
  }

  // Nav Menu & Contact Us Button Vertical Text-Scroll Hover Roll
  const applyTextRoll = (el) => {
    if (!el || el.querySelector('.nav-roll-wrap')) return;
    const text = el.textContent.trim();
    if (!text) return;
    el.innerHTML = `<span class="nav-roll-wrap"><span class="nav-roll-top">${text}</span><span class="nav-roll-bot" aria-hidden="true">${text}</span></span>`;
  };

  document.querySelectorAll('.tm-nav .nav-link').forEach((link) => {
    const directSpan = Array.from(link.children).find((c) => c.tagName === 'SPAN');
    if (directSpan) {
      applyTextRoll(directSpan);
    } else {
      const textNode = Array.from(link.childNodes).find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
      if (textNode) {
        const text = textNode.textContent.trim();
        const wrap = document.createElement('span');
        wrap.className = 'nav-roll-wrap';
        wrap.innerHTML = `<span class="nav-roll-top">${text}</span><span class="nav-roll-bot" aria-hidden="true">${text}</span>`;
        textNode.replaceWith(wrap);
      }
    }
  });

  document.querySelectorAll('.btn-nav-cta .btn-text, .btn-custom .btn-text').forEach(applyTextRoll);

  // Active Page Highlight in Navbar & Services Dropdown (supports clean extensionless URLs)
  const normPageName = (val) => (val || '').split('#')[0].split('?')[0].split('/').pop().toLowerCase().replace(/\.html$/, '') || 'index';
  const currentPageFile = normPageName(window.location.pathname);
  document.querySelectorAll('.tm-dropdown-panel .dropdown-item').forEach((item) => {
    const hrefFile = normPageName(item.getAttribute('href'));
    if (hrefFile && hrefFile === currentPageFile) {
      item.classList.add('is-active');
      item.setAttribute('aria-current', 'page');
      const parentNav = item.closest('.has-dropdown')?.querySelector(':scope > .nav-link');
      if (parentNav) parentNav.classList.add('active');
    }
  });
  document.querySelectorAll('.tm-nav > .nav-list > .nav-item > .nav-link').forEach((link) => {
    const hrefFile = normPageName(link.getAttribute('href'));
    if (hrefFile && hrefFile === currentPageFile) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // ==========================================================================
  // 10. PRIVACY-FIRST GOOGLE ANALYTICS 4 (CONSENT MODE V2)
  // ==========================================================================
  const GA4_MEASUREMENT_ID = window.TM_GA4_ID || 'G-XXXXXXXXXX';
  const CONSENT_KEY = 'tm_analytics_consent_v1';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500
  });

  const loadGA4Script = () => {
    if (!GA4_MEASUREMENT_ID || GA4_MEASUREMENT_ID === 'G-XXXXXXXXXX') return;
    if (document.querySelector('script[data-tm-ga4]')) return;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_MEASUREMENT_ID)}`;
    s.setAttribute('data-tm-ga4', 'true');
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA4_MEASUREMENT_ID, { anonymize_ip: true });
  };

  const applyConsentChoice = (choice) => {
    const granted = choice === 'granted';
    gtag('consent', 'update', {
      analytics_storage: granted ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    if (granted) loadGA4Script();
  };

  const savedConsent = localStorage.getItem(CONSENT_KEY);
  if (savedConsent === 'granted' || savedConsent === 'denied') {
    applyConsentChoice(savedConsent);
  } else if (!document.getElementById('tmConsentBanner')) {
    const banner = document.createElement('aside');
    banner.id = 'tmConsentBanner';
    banner.className = 'tm-consent-banner';
    banner.setAttribute('aria-label', 'Cookie and analytics consent');
    banner.innerHTML = `
      <p>We use privacy-safe analytics to improve site performance.</p>
      <div class="tm-consent-actions">
        <button type="button" class="tm-consent-btn tm-consent-accept" data-consent="granted">Accept</button>
        <button type="button" class="tm-consent-btn tm-consent-decline" data-consent="denied">Essential Only</button>
      </div>
    `;
    document.body.appendChild(banner);
    banner.querySelectorAll('button[data-consent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-consent');
        localStorage.setItem(CONSENT_KEY, val);
        applyConsentChoice(val);
        banner.remove();
      });
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initThinMargin);
} else {
  initThinMargin();
}

// ==========================================================================
// BUSINESS EMAIL PORTAL LOGIN MODAL (.js-open-mail-login)
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  const triggers = document.querySelectorAll('.js-open-mail-login');
  if (!triggers.length) return;

  let backdrop = document.getElementById('tmMailLoginModal');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'tmMailLoginModal';
    backdrop.className = 'tm-mail-modal-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.innerHTML = `
      <div class="tm-mail-modal-card" role="dialog" aria-modal="true" aria-labelledby="tmMailModalTitle">
        <div class="tm-mail-modal-head">
          <div>
            <span class="section-kicker-pill" style="margin-bottom:4px;">EMPLOYEE &amp; OPERATIONS PORTAL</span>
            <h3 id="tmMailModalTitle">Business Mail Login</h3>
            <p>Sign in with your Thin Margin business email ID.</p>
          </div>
          <button type="button" class="side-drawer-close" id="tmCloseMailModal" aria-label="Close mail login">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <form class="tm-mail-form" id="tmBusinessMailForm">
          <div class="tm-mail-field">
            <label for="tmBizEmail">Business Email ID *</label>
            <div class="tm-mail-input-wrap">
              <i class="fa-solid fa-envelope"></i>
              <input type="email" id="tmBizEmail" required placeholder="name@thinmargin.in">
            </div>
          </div>
          <div class="tm-mail-field">
            <label for="tmBizPass">Password *</label>
            <div class="tm-mail-input-wrap">
              <i class="fa-solid fa-lock"></i>
              <input type="password" id="tmBizPass" required placeholder="Enter your mail password">
            </div>
          </div>
          <div class="tm-mail-field">
            <label for="tmBizPortal">Webmail Portal</label>
            <div class="tm-mail-input-wrap">
              <i class="fa-solid fa-globe"></i>
              <select id="tmBizPortal">
                <option value="https://mail.hostinger.com/">Hostinger Webmail (thinmargin.in)</option>
              </select>
            </div>
          </div>
          <button type="submit" class="tm-mail-submit-btn">
            <span>SIGN IN TO BUSINESS MAIL</span>
            <i class="fa-solid fa-arrow-right-to-bracket"></i>
          </button>
          <p class="tm-mail-status" id="tmMailStatus" aria-live="polite"></p>
        </form>
      </div>
    `;
    document.body.appendChild(backdrop);
  }

  const emailInput = document.getElementById('tmBizEmail');
  const passInput = document.getElementById('tmBizPass');
  const portalSelect = document.getElementById('tmBizPortal');
  const statusEl = document.getElementById('tmMailStatus');
  const closeBtn = document.getElementById('tmCloseMailModal');
  const form = document.getElementById('tmBusinessMailForm');

  const savedEmail = localStorage.getItem('tm_biz_email');
  if (savedEmail && emailInput) emailInput.value = savedEmail;

  const openMailModal = () => {
    statusEl.textContent = '';
    statusEl.className = 'tm-mail-status';
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => emailInput?.focus(), 100);
  };

  const closeMailModal = () => {
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  triggers.forEach((btn) => btn.addEventListener('click', openMailModal));
  closeBtn?.addEventListener('click', closeMailModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeMailModal();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const mail = (emailInput?.value || '').trim();
    const pass = (passInput?.value || '').trim();
    if (!mail || !mail.includes('@') || !pass) {
      statusEl.textContent = 'Please enter a valid business email ID and password.';
      statusEl.className = 'tm-mail-status is-error';
      return;
    }
    localStorage.setItem('tm_biz_email', mail);
    const portalBase = portalSelect?.value || 'https://mail.hostinger.com/';
    const targetUrl = portalBase.includes('hostinger')
      ? `${portalBase}?email=${encodeURIComponent(mail)}`
      : `${portalBase}?_user=${encodeURIComponent(mail)}`;
    statusEl.textContent = `Opening webmail for ${mail}...`;
    statusEl.className = 'tm-mail-status';
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    setTimeout(closeMailModal, 900);
  });
});

// WebMCP Tool Registration for In-Browser AI Agents
(() => {
  try {
    if (typeof navigator === 'undefined' || !navigator.modelContext || typeof navigator.modelContext.registerTool !== 'function') {
      return;
    }
    navigator.modelContext.registerTool({
      name: 'get_thinmargin_services',
      description: 'Get Thin Margin supply chain, warehousing, SAP S/4HANA, and port decantation services and contact details.',
      inputSchema: { type: 'object', properties: {} },
      execute: async () => ({
        company: 'Thin Margin',
        website: 'https://thinmargin.in/',
        email: 'info@thinmargin.in',
        phones: ['+91 9918894477', '+91 8094002666'],
        services: [
          { name: 'Warehouse & Stores Management', url: 'https://thinmargin.in/warehouse-stores-management' },
          { name: 'Material & Inventory Management', url: 'https://thinmargin.in/material-inventory-management' },
          { name: 'Logistics & Supply Chain', url: 'https://thinmargin.in/logistics-supply-chain' },
          { name: 'Manpower Supply', url: 'https://thinmargin.in/manpower-supply' },
          { name: 'SAP / ERP Solutions', url: 'https://thinmargin.in/sap-erp-solutions' },
          { name: 'EHS & Compliance', url: 'https://thinmargin.in/ehs-compliance' },
          { name: 'Asset & Facility Management', url: 'https://thinmargin.in/asset-facility-management' },
          { name: 'EXIM & Port Operations', url: 'https://thinmargin.in/exim-port-operations' },
          { name: 'Scrap Management', url: 'https://thinmargin.in/scrap-management' }
        ]
      })
    });
    navigator.modelContext.registerTool({
      name: 'submit_service_enquiry',
      description: 'Submit a Thin Margin service enquiry or site audit request to info@thinmargin.in.',
      inputSchema: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Full name of the requester' },
          email: { type: 'string', description: 'Work email address' },
          phone: { type: 'string', description: 'Contact phone number' },
          service_enquiry: { type: 'string', description: 'Requested service topic' },
          message: { type: 'string', description: 'Project or enquiry details' }
        },
        required: ['name', 'email', 'phone']
      },
      execute: async (input) => {
        const res = await fetch('/api/submit-lead.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ form_type: 'WebMCP Enquiry', page_url: window.location.href, ...(input || {}) })
        });
        return res.ok ? await res.json() : { success: false, message: 'Submission failed' };
      }
    });
  } catch (_) {}
})();
