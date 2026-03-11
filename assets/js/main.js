// Theme handling with localStorage
(function () {
  const root = document.documentElement;
  const toggleBtn = document.getElementById('theme-toggle');
  const iconSun = document.getElementById('theme-icon-sun');
  const iconMoon = document.getElementById('theme-icon-moon');

  function setTheme(mode) {
    if (mode === 'dark') {
      root.classList.add('dark');
      iconSun && (iconSun.style.display = 'block');
      iconMoon && (iconMoon.style.display = 'none');
    } else {
      root.classList.remove('dark');
      iconSun && (iconSun.style.display = 'none');
      iconMoon && (iconMoon.style.display = 'block');
    }
  }

  // Initial theme
  const storedTheme = localStorage.getItem('theme');
  if (storedTheme) {
    setTheme(storedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    setTheme('dark');
  } else {
    setTheme('light');
  }

  toggleBtn &&
    toggleBtn.addEventListener('click', () => {
      const isDark = root.classList.contains('dark');
      const next = isDark ? 'light' : 'dark';
      setTheme(next);
      localStorage.setItem('theme', next);
    });
})();

// Mobile menu
(function () {
  const btn = document.getElementById('mobile-menu-btn');
  const menu = document.getElementById('mobile-menu');
  if (!btn || !menu) return;

  const links = menu.querySelectorAll('.mobile-link');

  btn.addEventListener('click', () => {
    const isHidden = menu.classList.contains('hidden');
    menu.classList.toggle('hidden', !isHidden);
  });

  links.forEach((link) =>
    link.addEventListener('click', () => {
      menu.classList.add('hidden');
    }),
  );
})();

// Smooth scroll is handled by CSS scroll-smooth; this ensures offset behavior is still nice on some browsers
(function () {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const el = document.querySelector(targetId);
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

// Intersection Observer for reveal animations, counters, and skill bars
(function () {
  const sections = document.querySelectorAll('.section-observe');
  const counters = document.querySelectorAll('.counter');
  const skillBars = document.querySelectorAll('.skill-bar');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('section-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 },
  );

  sections.forEach((sec) => revealObserver.observe(sec));

  const animateValue = (el, target, duration = 1200) => {
    const isFloat = !Number.isInteger(target);
    const decimals = isFloat ? 1 : 0;
    const start = 0;
    const startTime = performance.now();

    function frame(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const val = start + (target - start) * progress;
      el.textContent = val.toFixed(decimals).replace('.0', '');
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  };

  const numberObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = parseFloat(entry.target.getAttribute('data-target') || '0');
          animateValue(entry.target, target);
          numberObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 },
  );

  counters.forEach((c) => numberObserver.observe(c));

  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const level = parseInt(entry.target.getAttribute('data-level') || '0', 10);
          entry.target.style.width = level + '%';
          barObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.45 },
  );

  skillBars.forEach((bar) => {
    bar.style.width = '0%';
    barObserver.observe(bar);
  });
})();

// Project Modal
(function () {
  const modal = document.getElementById('project-modal');
  if (!modal) return;
  const titleEl = document.getElementById('modal-title');
  const clientEl = document.getElementById('modal-client');
  const descEl = document.getElementById('modal-description');
  const roleEl = document.getElementById('modal-role');
  const challengesEl = document.getElementById('modal-challenges');
  const solutionsEl = document.getElementById('modal-solutions');
  const impactEl = document.getElementById('modal-impact');
  const githubEl = document.getElementById('modal-github');
  const closeBtn = document.getElementById('modal-close');

  function openModal(data) {
    if (!data) return;
    titleEl.textContent = data.title || '';
    clientEl.textContent = data.client || '';
    descEl.textContent = data.description || '';
    roleEl.textContent = data.role || '';
    challengesEl.textContent = data.challenges || '';
    solutionsEl.textContent = data.solutions || '';
    impactEl.textContent = data.impact || '';
    if (data.github) {
      githubEl.href = data.github;
      githubEl.classList.remove('hidden');
    } else {
      githubEl.classList.add('hidden');
    }

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('click', () => {
      const raw = card.getAttribute('data-project');
      if (!raw) return;
      try {
        const data = JSON.parse(raw);
        openModal(data);
      } catch (e) {
        console.error('Invalid project JSON', e);
      }
    });
  });

  closeBtn && closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
  });
})();

// Testimonials carousel
(function () {
  const container = document.getElementById('testimonial-content');
  const prevBtn = document.getElementById('testimonial-prev');
  const nextBtn = document.getElementById('testimonial-next');
  const indicators = document.getElementById('testimonial-indicators');
  if (!container || !prevBtn || !nextBtn || !indicators) return;

  const testimonials = [
    {
      name: 'Training Partner – Career 180',
      role: 'Program Coordinator',
      quote:
        'Abdelrahman consistently delivers engaging Flutter sessions. Students appreciate his practical approach and clarity when explaining complex topics.',
      rating: 5,
    },
    {
      name: 'Client – Freelance Project',
      role: 'Product Owner, E‑commerce Startup',
      quote:
        'He transformed our rough idea into a polished mobile app. Communication was excellent, and he always suggested better UX and technical decisions.',
      rating: 5,
    },
    {
      name: 'Student Feedback',
      role: 'Flutter Trainee',
      quote:
        'One of the best instructors I have learned from. The mix between theory, live coding, and real project structure gave me confidence to build my own apps.',
      rating: 5,
    },
  ];

  let index = 0;
  let timerId;

  function render() {
    const t = testimonials[index];
    const stars = '★★★★★☆☆☆☆☆'.slice(0, t.rating) + ''.padEnd(5 - t.rating, '☆');
    container.innerHTML = `
      <figure class="rounded-2xl bg-slate-950/90 p-5 text-xs text-slate-100 shadow-inner">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-full bg-secondaryLight/90 text-sm font-semibold text-slate-900 dark:bg-secondaryDark/90 dark:text-white">
            ${t.name
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)}
          </div>
          <div>
            <figcaption class="text-sm font-semibold text-white">${t.name}</figcaption>
            <p class="text-[11px] text-secondaryLight">${t.role}</p>
          </div>
        </div>
        <p class="mt-3 text-sm leading-relaxed text-slate-100">“${t.quote}”</p>
        <div class="mt-3 text-[11px] text-yellow-400">${'★'.repeat(t.rating)}${'☆'.repeat(5 - t.rating)}</div>
      </figure>
    `;

    indicators.innerHTML = '';
    testimonials.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className =
        'h-1.5 w-4 rounded-full transition ' +
        (i === index ? 'bg-accentLight dark:bg-accentDark' : 'bg-slate-400/50');
      dot.addEventListener('click', () => {
        index = i;
        resetAuto();
        render();
      });
      indicators.appendChild(dot);
    });
  }

  function next() {
    index = (index + 1) % testimonials.length;
    render();
  }
  function prev() {
    index = (index - 1 + testimonials.length) % testimonials.length;
    render();
  }

  function resetAuto() {
    clearInterval(timerId);
    timerId = setInterval(next, 8000);
  }

  nextBtn.addEventListener('click', () => {
    next();
    resetAuto();
  });
  prevBtn.addEventListener('click', () => {
    prev();
    resetAuto();
  });

  render();
  resetAuto();
})();

// Contact form – create mailto link instead of backend submit
(function () {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('contact-status');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();

    const mailto =
      'mailto:abdelrhman.flutter.dev@gmail.com' +
      `?subject=${encodeURIComponent(subject || 'Portfolio Contact')}` +
      `&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;

    window.location.href = mailto;
    if (status) {
      status.classList.remove('hidden');
      status.textContent = 'Thank you! Your email client should be open now.';
    }
  });
})();

// Dynamic year in footer
(function () {
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();

