document.addEventListener('DOMContentLoaded', () => {
  const navLinks = document.querySelectorAll('.topnav a, .btn-contact');
  const slidePages = document.querySelectorAll('.slide-page');
  const backdrop = document.getElementById('slideBackdrop');
  const closeButtons = document.querySelectorAll('[data-close]');
  const triggerLinks = document.querySelectorAll('[data-page]');

  function closeAllSlides() {
    const activeEl = document.activeElement;
    if (activeEl && activeEl.closest('.slide-page')) {
      activeEl.blur();
    }

    slidePages.forEach((page) => {
      page.classList.remove('active');
      page.setAttribute('aria-hidden', 'true');
      page.setAttribute('inert', '');
    });
    if (backdrop) backdrop.classList.remove('active');
    document.body.classList.remove('no-scroll');

    document.querySelectorAll('.topnav a').forEach((a) => a.classList.remove('active'));
    const homeLink = document.querySelector('.topnav a[href="#home"]');
    if (homeLink) homeLink.classList.add('active');
  }

  function openSlide(pageName) {
    const targetPage = document.getElementById(`page-${pageName}`);
    if (!targetPage) return;

    const activeEl = document.activeElement;
    if (activeEl && activeEl.closest('.slide-page') && !targetPage.contains(activeEl)) {
      activeEl.blur();
    }

    slidePages.forEach((page) => {
      if (page !== targetPage) {
        page.classList.remove('active');
        page.setAttribute('aria-hidden', 'true');
        page.setAttribute('inert', '');
      }
    });

    targetPage.classList.add('active');
    targetPage.setAttribute('aria-hidden', 'false');
    targetPage.removeAttribute('inert');
    if (backdrop) backdrop.classList.add('active');
    document.body.classList.add('no-scroll');

    document.querySelectorAll('.topnav a').forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${pageName}`);
    });
  }

  // Top navbar + Contact button clicks
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      e.preventDefault();

      const target = href.slice(1);
      if (target === 'home') {
        closeAllSlides();
        window.location.reload();
      } else {
        openSlide(target);
      }
    });
  });

  // Internal triggers
  triggerLinks.forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openSlide(el.dataset.page);
    });
  });

  closeButtons.forEach((btn) => btn.addEventListener('click', closeAllSlides));
  if (backdrop) backdrop.addEventListener('click', closeAllSlides);

  // INTERACTIVE CONTACT FORM
  const contactForm = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const submitBtn = document.getElementById('submitBtn');
  const btnText = submitBtn ? submitBtn.querySelector('.btn-text') : null;

  const cName = document.getElementById('cName');
  const cEmail = document.getElementById('cEmail');
  const cMessage = document.getElementById('cMessage');
  const charCount = document.getElementById('charCount');

  const errName = document.getElementById('errName');
  const errEmail = document.getElementById('errEmail');
  const errMessage = document.getElementById('errMessage');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldState(input, errEl, message) {
    if (!input || !errEl) return true;
    if (message) {
      input.classList.add('invalid');
      input.classList.remove('valid');
      errEl.textContent = message;
      return false;
    }
    input.classList.remove('invalid');
    input.classList.add('valid');
    errEl.textContent = '';
    return true;
  }

  function validateName() {
    const val = cName.value.trim();
    if (!val) return setFieldState(cName, errName, 'Please enter your name.');
    if (val.length < 2) return setFieldState(cName, errName, 'Name is too short.');
    return setFieldState(cName, errName, '');
  }

  function validateEmail() {
    const val = cEmail.value.trim();
    if (!val) return setFieldState(cEmail, errEmail, 'Please enter your email.');
    if (!emailRegex.test(val)) return setFieldState(cEmail, errEmail, 'Enter a valid email address.');
    return setFieldState(cEmail, errEmail, '');
  }

  function validateMessage() {
    const val = cMessage.value.trim();
    if (!val) return setFieldState(cMessage, errMessage, 'Please write a message.');
    if (val.length < 10) return setFieldState(cMessage, errMessage, 'Message must be at least 10 characters.');
    return setFieldState(cMessage, errMessage, '');
  }

  if (contactForm && formStatus) {
    cName.addEventListener('input', validateName);
    cEmail.addEventListener('input', validateEmail);
    cMessage.addEventListener('input', () => {
      charCount.textContent = `${cMessage.value.length} / 500`;
      validateMessage();
    });

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      formStatus.textContent = '';
      formStatus.classList.remove('error');

      const okName = validateName();
      const okEmail = validateEmail();
      const okMsg = validateMessage();
      if (!okName || !okEmail || !okMsg) return;

      submitBtn.disabled = true;
      submitBtn.classList.add('loading');
      btnText.textContent = 'Sending...';

      const accessKey = 'eae56827-b538-41e7-a6fb-ea16fe7deb82';

      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: accessKey,
            subject: `Portfolio Inquiry from ${cName.value.trim()}`,
            name: cName.value.trim(),
            email: cEmail.value.trim(),
            message: cMessage.value.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || 'Send failed');

        formStatus.textContent = 'Message sent! I will get back to you soon.';
        contactForm.reset();
        charCount.textContent = '0 / 500';
        [cName, cEmail, cMessage].forEach((el) => el.classList.remove('valid', 'invalid'));
      } catch (err) {
        formStatus.classList.add('error');
        formStatus.textContent = 'Could not send right now. Please email rajs14571@gmail.com directly.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
        btnText.textContent = 'Send Message →';
      }
    });
  }

  // LIVE (IST) CLOCK
  const railClock = document.getElementById('railClock');
  function updateClock() {
    if (!railClock) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    railClock.textContent = `${timeStr} IST`;
  }
  updateClock();
  setInterval(updateClock, 30000);

  // PROJECTS CATEGORY TABS
  const projTabs = document.querySelectorAll('.proj-tab');
  const projGroups = document.querySelectorAll('[data-proj-group]');
  const clientQuoteCard = document.querySelector('.client-feedback');

  projTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.projTab;

      projTabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle('active', isActive);
        t.setAttribute('aria-selected', String(isActive));
      });

      projGroups.forEach((group) => {
        const shouldShow = group.dataset.projGroup === target;
        group.hidden = !shouldShow;
      });

      if (clientQuoteCard) {
        clientQuoteCard.style.display = target === 'real' ? 'block' : 'none';
      }
    });
  });

  // MEDIA LIGHTBOX MODAL
  const mediaModal = document.getElementById('mediaModal');
  const mediaModalBackdrop = document.getElementById('mediaModalBackdrop');
  const mediaModalClose = document.getElementById('mediaModalClose');
  const mediaModalTitle = document.getElementById('mediaModalTitle');
  const mediaModalBody = document.getElementById('mediaModalBody');
  const mediaTriggers = document.querySelectorAll('[data-media-trigger]');

  function closeMediaModal() {
    if (!mediaModal) return;
    if (mediaModal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    const activeVideo = mediaModalBody.querySelector('video');
    if (activeVideo) {
      activeVideo.pause();
      activeVideo.currentTime = 0;
    }
    mediaModal.classList.remove('open');
    mediaModal.setAttribute('aria-hidden', 'true');
    mediaModal.setAttribute('inert', '');
    mediaModalBody.innerHTML = '';
  }

  mediaTriggers.forEach((wrap) => {
    wrap.addEventListener('click', () => {
      const card = wrap.closest('.proj-card');
      const titleEl = card ? card.querySelector('h3') : null;
      const title = titleEl ? titleEl.textContent : 'Project Preview';

      const video = wrap.querySelector('video');
      const img = wrap.querySelector('img');

      mediaModalTitle.textContent = title;
      mediaModalBody.innerHTML = '';

      if (video) {
        const modalVideo = document.createElement('video');
        modalVideo.src = video.getAttribute('src');
        modalVideo.controls = true;
        modalVideo.autoplay = true;
        modalVideo.loop = true;
        modalVideo.playsInline = true;
        mediaModalBody.appendChild(modalVideo);
      } else if (img) {
        const modalImg = document.createElement('img');
        modalImg.src = img.getAttribute('src');
        modalImg.alt = img.getAttribute('alt') || title;
        mediaModalBody.appendChild(modalImg);
      } else {
        return;
      }

      mediaModal.classList.add('open');
      mediaModal.setAttribute('aria-hidden', 'false');
      mediaModal.removeAttribute('inert');
    });
  });

  if (mediaModalClose) mediaModalClose.addEventListener('click', closeMediaModal);
  if (mediaModalBackdrop) mediaModalBackdrop.addEventListener('click', closeMediaModal);

  // RIGHT-MENU INFO MODAL
  const infoModal = document.getElementById('infoModal');
  const infoModalBackdrop = document.getElementById('infoModalBackdrop');
  const infoModalClose = document.getElementById('infoModalClose');
  const infoModalEyebrow = document.getElementById('infoModalEyebrow');
  const infoModalBody = document.getElementById('infoModalBody');
  const infoTriggers = document.querySelectorAll('[data-info-modal]');

  function closeInfoModal() {
    if (!infoModal) return;
    if (infoModal.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    infoModal.classList.remove('open');
    infoModal.setAttribute('aria-hidden', 'true');
    infoModal.setAttribute('inert', '');
  }

  const infoModalData = {
    services: {
      eyebrow: '01 / SERVICES',
      title: 'What I Offer',
      desc: 'End-to-end web development solutions tailored for clients and growing businesses.',
      items: [
        { label: 'Website Development', img: 'assets/Website Development.webp' },
        { label: 'Full-Stack Applications', img: 'assets/Full-Stack Applications.webp' },
        { label: 'Responsive Web Design', img: 'assets/Responsive Web Design.webp' },
        { label: 'Website Maintenance', img: 'assets/Website Maintenance.webp' },
        { label: 'API Integration', img: 'assets/API Integration.webp' },
      ],
      ctaText: 'Start a Project →',
      ctaPage: 'contact',
    },
    'tech-stack': {
      eyebrow: '02 / TECH STACK',
      title: 'Core Technologies',
      desc: 'Organized by layer—what I actually use to build, ship, and maintain web applications.',
      categories: [
        { name: 'Frontend', count: '03', tags: ['HTML5', 'CSS3', 'Vanilla JS'] },
        {
          name: 'Backend & Database',
          count: '06',
          tags: [
            'Node.js',
            'Express',
            'Socket.IO',
            'WebRTC',
            'SQL Server (T-SQL)',
            'ASP.NET Core / C#',
          ],
        },
        {
          name: 'Tools & Deployment',
          count: '04',
          tags: ['Git', 'GitHub', 'Cloudflare Workers / Pages', 'SSMS'],
        },
      ],
      ctaText: 'View About Me →',
      ctaPage: 'about',
    },
    'featured-work': {
      eyebrow: '03 / FEATURED WORK',
      title: 'Best Completed Projects',
      desc: 'Selected projects with screenshots, live demos, and interactive video previews.',
      items: [
        { label: 'ChatWeb', img: 'assets/chatweb.webp' },
        { label: 'MS Enterprises', img: 'assets/msenterprises.webp' },
        { label: 'Todo Application', img: 'assets/todo.webp' },
        { label: 'Vision Academy', img: 'assets/vision Academy.webp' },
      ],
      ctaText: 'Open All Projects →',
      ctaPage: 'projects',
    },
    'case-studies': {
      eyebrow: '04 / CASE STUDIES',
      title: 'How I Build Projects',
      desc: 'Deep dives into architecture, problem solving, and real-world development decisions.',
      items: [
        { label: 'Project Architecture', img: 'assets/Project Architecture.webp' },
        { label: 'Database Design', img: 'assets/Database Design.webp' },
        { label: 'Authentication', img: 'assets/Authentication.webp' },
        { label: 'Problems & Solutions', img: 'assets/Problems & Solutions.webp' },
        { label: 'Development Decisions', img: 'assets/Development Decisions.webp' },
      ],
      ctaText: 'Read Blog Notes →',
      ctaPage: 'blog',
    },
    toolkit: {
      eyebrow: '05 / TOOLKIT',
      title: 'Development Environment',
      desc: 'Daily tools I rely on for coding, API testing, UI design, and 3D modeling.',
      items: [
        { label: 'VS Code', img: 'assets/VS Code.webp' },
        { label: 'GitHub', img: 'assets/GitHub.webp' },
        { label: 'Postman', img: 'assets/Postman.webp' },
        { label: 'Figma', img: 'assets/Figma.webp' },
        { label: 'Blender', img: 'assets/Blender.webp' },
        { label: 'SQL Server Management Studio', img: 'assets/SQL Server Management Studio.webp' },
      ],
      ctaText: 'Get in Touch →',
      ctaPage: 'contact',
    },
  };

  infoTriggers.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const key = link.dataset.infoModal;
      const data = infoModalData[key];
      if (!data || !infoModal) return;

      document.querySelectorAll('.right-menu a').forEach((a) => {
        a.classList.toggle('active', a === link);
      });

      infoModalEyebrow.textContent = data.eyebrow;

      let contentHtml = '';
      if (data.categories) {
        contentHtml = `
          <div class="stack-groups">
            ${data.categories
            .map(
              (cat) => `
                <div class="stack-group">
                  <div class="stack-group-head">
                    <span class="stack-group-title">${cat.name}</span>
                    <span class="stack-group-count">${cat.count}</span>
                  </div>
                  <div class="stack-tags">
                    ${cat.tags.map((tag) => `<span class="stack-tag">${tag}</span>`).join('')}
                  </div>
                </div>
              `
            )
            .join('')}
          </div>
        `;
      } else {
        const listHtml = data.items
          .map(
            (item) => `
            <div class="info-item-card">
              <div class="info-card-thumb">
                <img src="${item.img}" alt="${item.label}" loading="lazy" decoding="async" />
              </div>
              <div class="info-card-label">
                <span class="info-arrow">▸</span>
                <span>${item.label}</span>
              </div>
            </div>
          `
          )
          .join('');
        contentHtml = `<div class="info-list">${listHtml}</div>`;
      }

      infoModalBody.innerHTML = `
        <h3 class="info-modal-title">${data.title}</h3>
        <p class="info-modal-desc">${data.desc}</p>
        ${contentHtml}
        <div class="info-modal-actions">
          <a href="#${data.ctaPage}" class="btn-connect" id="infoModalCta">${data.ctaText}</a>
        </div>
      `;

      const ctaBtn = document.getElementById('infoModalCta');
      if (ctaBtn) {
        ctaBtn.addEventListener('click', (ev) => {
          ev.preventDefault();
          closeInfoModal();
          openSlide(data.ctaPage);
        });
      }

      infoModal.classList.add('open');
      infoModal.setAttribute('aria-hidden', 'false');
      infoModal.removeAttribute('inert');
    });
  });

  if (infoModalClose) infoModalClose.addEventListener('click', closeInfoModal);
  if (infoModalBackdrop) infoModalBackdrop.addEventListener('click', closeInfoModal);

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (mediaModal && mediaModal.classList.contains('open')) {
      closeMediaModal();
    } else if (infoModal && infoModal.classList.contains('open')) {
      closeInfoModal();
    } else {
      closeAllSlides();
    }
  });

  // READABLE BLOG POSTS & CASE STUDIES
  const blogArticles = {
    'cloudflare-workers': {
      eyebrow: '04 / BLOG • DEC 2026',
      title: 'Deploying Static Sites Fast on Cloudflare Workers',
      readTime: '3 min read',
      tag: 'Cloudflare Workers',
      body: `
        <p>When building the commercial catalog site for <strong>MS Enterprises</strong>, I wanted instant load times, zero server maintenance, and a simple way to update machine listings without touching a heavy backend.</p>
        <h4>Why Static JSON + Workers?</h4>
        <ul>
          <li>All product details live in structured JSON files under <code>public/data</code>.</li>
          <li>Cloudflare serves assets directly from the edge, keeping Time to First Byte low for visitors across India.</li>
          <li>No database idling costs or cold-start delays on a catalog site that changes occasionally.</li>
        </ul>
        <h4>What I Learned</h4>
        <p>Keeping content decoupled from HTML templates made it much easier to add new fusing and sublimation machines while keeping the UI consistent across mobile and desktop.</p>
      `,
      ctaText: 'View Repo on GitHub ↗',
      ctaUrl: 'https://github.com/Gaurav2001singh/ms-enterprises/tree/main/public/data',
    },
    'webrtc-socketio': {
      eyebrow: '04 / BLOG • NOV 2026',
      title: 'Building WebRTC Video Calls with Socket.IO',
      readTime: '4 min read',
      tag: 'WebRTC & Socket.IO',
      body: `
        <p>While building <strong>ChatWeb</strong>, adding real-time text messaging with Socket.IO was straightforward—the real challenge was wiring up reliable 1-to-1 audio and video calls using WebRTC.</p>
        <h4>The Signaling Flow</h4>
        <ul>
          <li>Caller creates an <code>RTCPeerConnection</code> and emits an SDP <strong>offer</strong> over Socket.IO.</li>
          <li>Callee sets the remote description, generates an <strong>answer</strong>, and sends it back through the room.</li>
          <li>Both peers exchange <code>ICE candidates</code> in real time until a direct media stream connects.</li>
        </ul>
        <h4>Handling Edge Cases</h4>
        <p>Cleanly stopping camera/microphone tracks on hang-up, handling declined calls, and resetting peer state made the calling flow feel like a real production messaging app.</p>
      `,
      ctaText: 'View ChatWeb Repo ↗',
      ctaUrl: 'https://github.com/Gaurav2001singh/ChatWeb',
    },
    'sql-triggers': {
      eyebrow: '04 / BLOG • OCT 2026',
      title: 'SQL Server Triggers & Stored Procedures for Beginners',
      readTime: '3 min read',
      tag: 'SQL Server',
      body: `
        <p>For backend projects like <strong>Todo-Web</strong> and <strong>ChatWeb</strong>, moving repetitive data rules into SQL Server stored procedures and triggers kept the Node.js API layer much cleaner.</p>
        <h4>Practical Patterns I Use</h4>
        <ul>
          <li><strong>Stored Procedures:</strong> Bundle multi-step inserts/updates and return clean result sets to Express routes.</li>
          <li><strong>Triggers:</strong> Automatically log timestamps or maintain audit fields whenever a row is updated.</li>
          <li><strong>Identity Reseeding:</strong> Resetting test table IDs cleanly with <code>DBCC CHECKIDENT</code> during local development.</li>
        </ul>
      `,
      ctaText: 'View Todo-Web Repo ↗',
      ctaUrl: 'https://github.com/Gaurav2001singh/Todo-Web',
    },
  };

  const caseStudyArticles = {
    chatweb: {
      eyebrow: 'CASE STUDY / CHATWEB',
      title: 'ChatWeb — Real-Time Messaging & Calling',
      readTime: 'Architecture Overview',
      tag: 'Full-Stack',
      body: `
        <p><strong>Goal:</strong> Build a WhatsApp Web–inspired real-time communication platform from scratch without relying on third-party chat SDKs.</p>
        <h4>Stack &amp; Architecture</h4>
        <ul>
          <li><strong>Frontend:</strong> HTML5, CSS3, and Vanilla JavaScript with a dark slate UI.</li>
          <li><strong>Backend:</strong> Node.js + Express REST APIs paired with Socket.IO for live events.</li>
          <li><strong>Calling:</strong> Peer-to-peer WebRTC audio and video calling signaled over Socket.IO.</li>
          <li><strong>Database:</strong> Microsoft SQL Server storing users, conversations, and message history.</li>
        </ul>
        <p>Because the backend needs a local SQL Server instance, the video preview in the Projects tab lets you explore the full calling and messaging flow right away without cloning the repo.</p>
      `,
      ctaText: 'View Source on GitHub ↗',
      ctaUrl: 'https://github.com/Gaurav2001singh/ChatWeb',
    },
  };

  function openArticleModal(article) {
    if (!article || !infoModal) return;
    infoModalEyebrow.textContent = article.eyebrow;
    infoModalBody.innerHTML = `
      <h3 class="info-modal-title">${article.title}</h3>
      <div class="article-meta">
        <span class="article-tag">${article.tag}</span>
        <span>${article.readTime}</span>
      </div>
      <div class="article-body">${article.body}</div>
      <div class="info-modal-actions">
        <a href="${article.ctaUrl}" target="_blank" rel="noopener" class="btn-connect">${article.ctaText}</a>
      </div>
    `;
    infoModal.classList.add('open');
    infoModal.setAttribute('aria-hidden', 'false');
    infoModal.removeAttribute('inert');
  }

  document.querySelectorAll('[data-blog-post]').forEach((item) => {
    item.addEventListener('click', () => {
      openArticleModal(blogArticles[item.dataset.blogPost]);
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openArticleModal(blogArticles[item.dataset.blogPost]);
      }
    });
  });

  document.querySelectorAll('[data-case-study]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openArticleModal(caseStudyArticles[btn.dataset.caseStudy]);
    });
  });

  // CV PDF PREVIEW
  const previewCvBtn = document.getElementById('previewCvBtn');
  if (previewCvBtn && mediaModal && mediaModalBody && mediaModalTitle) {
    previewCvBtn.addEventListener('click', () => {
      const pdfUrl = previewCvBtn.dataset.cvSrc;
      const fullPdfUrl = new URL(pdfUrl, window.location.href).href;
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

      const viewerSrc = isMobile
        ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(fullPdfUrl)}`
        : pdfUrl;

      mediaModalTitle.textContent = 'Gaurav Singh — CV (PDF)';
      mediaModalBody.innerHTML = `
        <div style="width: 100%; display: flex; flex-direction: column; gap: 10px;">
          <iframe src="${viewerSrc}" class="cv-preview-frame" title="Gaurav Singh CV Preview"></iframe>
          <a href="${pdfUrl}" target="_blank" rel="noopener" class="btn-connect" style="align-self: center; font-size: 0.78rem; padding: 8px 18px;">
            Open Full PDF ↗
          </a>
        </div>
      `;
      mediaModal.classList.add('open');
      mediaModal.setAttribute('aria-hidden', 'false');
      mediaModal.removeAttribute('inert');
    });
  }

  // ===== Step 1: Name Gate → Step 2: Welcome Splash Overlay =====
  (function initWelcomeScreen() {
    const nameGate = document.getElementById('name-gate');
    const nameForm = document.getElementById('nameGateForm');
    const nameInput = document.getElementById('visitorNameInput');
    const nameSkipBtn = document.getElementById('nameGateSkip');

    const screen = document.getElementById('welcome-screen');
    const skipBtn = document.getElementById('welcome-skip');
    if (!screen) return;

    if (sessionStorage.getItem('portfolioWelcomeSeen') === 'true') {
      if (nameGate) nameGate.remove();
      screen.remove();
      return;
    }

    document.body.classList.add('welcome-lock');

    function startWelcome(visitorName) {
      // Hide name gate cleanly
      if (nameGate) {
        nameGate.classList.add('is-hidden');
        setTimeout(() => nameGate.remove(), 550);
      }

      // Trigger wpFrameFadeUp animation now
      screen.classList.add('is-active');

      const percentEl = document.getElementById('percentage');
      const progressBar = screen.querySelector('.wp-progress-bar');

      if (percentEl || progressBar) {
        const duration = 2200;
        const startTime = performance.now();

        const updateProgress = (now) => {
          const progress = Math.min((now - startTime) / duration, 1);
          if (percentEl) percentEl.textContent = `${Math.round(progress * 100)}%`;
          if (progressBar) progressBar.style.transform = `scaleX(${progress})`;
          if (progress < 1) {
            requestAnimationFrame(updateProgress);
          }
        };

        requestAnimationFrame(updateProgress);
      }

      const closeWelcome = () => {
        if (screen.classList.contains('is-hidden')) return;
        screen.classList.add('is-hidden');
        document.body.classList.remove('welcome-lock');
        sessionStorage.setItem('portfolioWelcomeSeen', 'true');
        setTimeout(() => screen.remove(), 750);
      };

      const timer = setTimeout(closeWelcome, 3200);

      if (skipBtn) {
        skipBtn.addEventListener('click', () => {
          clearTimeout(timer);
          closeWelcome();
        });
      }

      initWelcomeHeader(visitorName);
    }

    function initWelcomeHeader(visitorName) {
      const greetingEl = document.getElementById('wpGreeting');
      const yearEl = document.getElementById('wpYear');
      const timeEl = document.getElementById('wpTime');
      if (!greetingEl && !yearEl && !timeEl) return;

      const now = new Date();

      const istHour = Number(
        new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          hour12: false,
        }).format(now)
      );

      const istYear = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
      }).format(now);

      let baseGreeting = 'Good evening';
      let emoji = '🌇';
      if (istHour >= 5 && istHour < 12) {
        baseGreeting = 'Good morning';
        emoji = '🌅';
      } else if (istHour >= 12 && istHour < 17) {
        baseGreeting = 'Good afternoon';
        emoji = '☀️';
      } else if (istHour >= 17 && istHour < 22) {
        baseGreeting = 'Good evening';
        emoji = '🌇';
      } else {
        baseGreeting = 'Good night';
        emoji = '🌙';
      }

      const cleanName = (visitorName || '').trim();
      const greeting = cleanName
        ? `${baseGreeting}, ${cleanName} ${emoji}`
        : `${baseGreeting} ${emoji}`;

      if (yearEl) yearEl.textContent = istYear;

      if (greetingEl) {
        greetingEl.innerHTML = '';
        greetingEl.classList.add('is-typing');

        const prefixChars = Array.from(cleanName ? `${baseGreeting}, ` : `${baseGreeting} `);
        const nameChars = cleanName ? Array.from(cleanName) : [];
        const suffixChars = cleanName ? Array.from(` ${emoji}`) : Array.from(emoji);

        // Create target nodes: prefix text + styled name span + emoji suffix
        const prefixNode = document.createTextNode('');
        const nameSpan = document.createElement('span');
        nameSpan.className = 'wp-visitor-name';
        const suffixNode = document.createTextNode('');

        greetingEl.appendChild(prefixNode);
        if (cleanName) greetingEl.appendChild(nameSpan);
        greetingEl.appendChild(suffixNode);

        let step = 0;
        const typeSpeed = 65;

        const typeNext = () => {
          if (step < prefixChars.length) {
            prefixNode.textContent += prefixChars[step];
          } else if (step < prefixChars.length + nameChars.length) {
            nameSpan.textContent += nameChars[step - prefixChars.length];
          } else if (step < prefixChars.length + nameChars.length + suffixChars.length) {
            suffixNode.textContent += suffixChars[step - prefixChars.length - nameChars.length];
          } else {
            setTimeout(() => greetingEl.classList.remove('is-typing'), 1000);
            return;
          }
          step++;
          setTimeout(typeNext, typeSpeed);
        };

        setTimeout(typeNext, 450);
      }

      const updateClock = () => {
        if (!timeEl) return;
        const istTime = new Date().toLocaleTimeString('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });
        timeEl.textContent = `${istTime.toUpperCase()} IST`;
      };

      updateClock();
      setInterval(updateClock, 10000);
    }

    // Wire up Step 1 form
    if (nameGate && nameForm) {
      nameForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const enteredName = nameInput ? nameInput.value.trim() : '';
        if (enteredName) {
          sessionStorage.setItem('portfolioVisitorName', enteredName);
        }
        startWelcome(enteredName);
      });

      if (nameSkipBtn) {
        nameSkipBtn.addEventListener('click', () => {
          startWelcome('');
        });
      }
    } else {
      startWelcome('');
    }
  })();


  const themeToggle = document.getElementById('themeToggle');
  const rootEl = document.documentElement;

  function applyTheme(theme) {
    const isLight = theme === 'light';
    if (isLight) {
      rootEl.setAttribute('data-theme', 'light');
      themeToggle.title = "Dark Mode ?"
    } else {
      rootEl.removeAttribute('data-theme');
      themeToggle.title = "Light Mode ?"
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-checked', String(isLight));
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
    }
  }

  applyTheme(localStorage.getItem('portfolioTheme') || 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isLight = rootEl.getAttribute('data-theme') === 'light';
      const nextTheme = isLight ? 'dark' : 'light';
      localStorage.setItem('portfolioTheme', nextTheme);
      applyTheme(nextTheme);
    });
  }
});