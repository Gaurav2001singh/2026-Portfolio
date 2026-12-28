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
      } else {
        openSlide(target);
      }
    });
  });

  // Internal triggers (About, Projects, Contact links)
  triggerLinks.forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openSlide(el.dataset.page);
    });
  });

  closeButtons.forEach((btn) => btn.addEventListener('click', closeAllSlides));
  if (backdrop) backdrop.addEventListener('click', closeAllSlides);

  // ============================================
  // INTERACTIVE CONTACT FORM (Web3Forms)
  // ============================================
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

  // ============================================
  // LIVE MUMBAI (IST) CLOCK IN LEFT RAIL
  // ============================================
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

  // ============================================
  // PROJECTS CATEGORY TABS (Real vs UI Clones)
  // ============================================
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

  // ============================================
  // MEDIA LIGHTBOX MODAL (Videos, Images & CV PDF)
  // ============================================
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
    });
  });

  if (mediaModalClose) mediaModalClose.addEventListener('click', closeMediaModal);
  if (mediaModalBackdrop) mediaModalBackdrop.addEventListener('click', closeMediaModal);

  // ============================================
  // RIGHT-MENU INFO MODAL
  // ============================================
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
  }

  const infoModalData = {
    services: {
      eyebrow: '01 / SERVICES',
      title: 'What I Offer',
      desc: 'End-to-end web development solutions tailored for clients and growing businesses.',
      items: [
        {
          label: 'Website Development',
          img: 'https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'Full-Stack Applications',
          img: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'Responsive Web Design',
          img: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'Website Maintenance',
          img: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'API Integration',
          img: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
        },
      ],
      ctaText: 'Start a Project →',
      ctaPage: 'contact',
    },
    'tech-stack': {
      eyebrow: '02 / TECH STACK',
      title: 'Core Technologies',
      desc: 'Organized by layer—what I actually use to build, ship, and maintain web applications.',
      categories: [
        {
          name: 'Frontend',
          count: '03',
          tags: ['HTML5', 'CSS3', 'Vanilla JS'],
        },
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
        { label: 'ChatWeb', img: 'assets/chatweb.png' },
        { label: 'MS Enterprises', img: 'assets/msenterprises.png' },
        { label: 'Todo Application', img: 'assets/todo (1).png' },
        {
          label: 'Vision Academy',
          img: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
        },
      ],
      ctaText: 'Open All Projects →',
      ctaPage: 'projects',
    },
    'case-studies': {
      eyebrow: '04 / CASE STUDIES',
      title: 'How I Build Projects',
      desc: 'Deep dives into architecture, problem solving, and real-world development decisions.',
      items: [
        {
          label: 'Project Architecture',
          img: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'Database Design',
          img: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'Authentication',
          img: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'Problems & Solutions',
          img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'Development Decisions',
          img: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=80',
        },
      ],
      ctaText: 'Read Blog Notes →',
      ctaPage: 'blog',
    },
    toolkit: {
      eyebrow: '05 / TOOLKIT',
      title: 'Development Environment',
      desc: 'Daily tools I rely on for coding, API testing, UI design, and 3D modeling.',
      items: [
        {
          label: 'VS Code',
          img: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'GitHub',
          img: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'Postman',
          img: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'Figma',
          img: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'Blender',
          img: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
        },
        {
          label: 'SQL Server Management Studio',
          img: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=600&q=80',
        },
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
                <img src="${item.img}" alt="${item.label}" loading="lazy" />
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
    });
  });

  if (infoModalClose) infoModalClose.addEventListener('click', closeInfoModal);
  if (infoModalBackdrop) infoModalBackdrop.addEventListener('click', closeInfoModal);

  // Unified Escape Key Handler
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

  // ============================================
  // READABLE BLOG POSTS & CASE STUDIES
  // ============================================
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

  // ============================================
  // CV PDF PREVIEW (Uses existing mediaModal)
  // ============================================
  const previewCvBtn = document.getElementById('previewCvBtn');
  if (previewCvBtn && mediaModal && mediaModalBody && mediaModalTitle) {
    previewCvBtn.addEventListener('click', () => {
      const pdfUrl = previewCvBtn.dataset.cvSrc;
      mediaModalTitle.textContent = 'Gaurav Singh — CV (PDF)';
      mediaModalBody.innerHTML = `
        <iframe src="${pdfUrl}" class="cv-preview-frame" title="Gaurav Singh CV Preview"></iframe>
      `;
      mediaModal.classList.add('open');
      mediaModal.setAttribute('aria-hidden', 'false');
    });
  }
});