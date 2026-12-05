/**
 * Page chrome: theme switch, mobile menu, reading progress, active nav link, reveal-on-scroll.
 * Independent from the converter logic in app.js.
 */
(function () {
    const root = document.documentElement;

    // Theme (blush afternoon / cocoa evening)
    const themeToggle = document.getElementById('themeToggle');
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    function applyThemeLabel() {
        const cocoa = root.getAttribute('data-theme') === 'cocoa';
        if (themeToggle) themeToggle.setAttribute('aria-label', cocoa ? 'Switch to blush afternoon theme' : 'Switch to cocoa evening theme');
        if (themeMeta) themeMeta.setAttribute('content', cocoa ? '#2e211e' : '#f8f2eb');
    }
    applyThemeLabel();
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const cocoa = root.getAttribute('data-theme') === 'cocoa';
            if (cocoa) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', 'cocoa');
            try { localStorage.setItem('bsc-theme', cocoa ? 'blush' : 'cocoa'); } catch (e) {}
            applyThemeLabel();
        });
    }

    // Mobile menu
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.getElementById('mainNav');
    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            const open = nav.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', String(open));
            menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        });
        nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
            nav.classList.remove('open');
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.setAttribute('aria-label', 'Open menu');
        }));
    }

    // Reading progress bar
    const progress = document.getElementById('readingProgress');
    if (progress) {
        const update = () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            progress.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
        };
        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    if (!('IntersectionObserver' in window)) return;

    // Highlight the nav link of the section in view
    const links = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
    const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const navObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            links.forEach(a => {
                if (a.getAttribute('href') === '#' + entry.target.id) a.setAttribute('aria-current', 'true');
                else a.removeAttribute('aria-current');
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => navObserver.observe(s));

    // Gentle reveal of content blocks
    const revealTargets = document.querySelectorAll('.section-heading, .feature, .bank-row, .format-card, .privacy-points > div, .evidence-strip > div');
    root.classList.add('js-reveal');
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    revealTargets.forEach(el => { el.classList.add('reveal'); revealObserver.observe(el); });
})();
