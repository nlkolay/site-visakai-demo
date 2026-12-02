// VISAKAI minimal client script (< 8 KB minified).
// Handles: Light/Dark/Auto theme toggle, mobile nav, HCMC GMT+7 clock,
// project/feed filters, IT quote calculator, GA4 loader, Google reCAPTCHA + PDPL contact form.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const GA4_RE = /^G-[A-Z0-9]+$/i;
const DARK_MQ = window.matchMedia('(prefers-color-scheme: dark)');

// 0. Google Analytics 4 (zero inline scripts — strict CSP compliant)
const ga4Id = (document.body?.dataset.ga4Id || '').trim();
if (ga4Id && GA4_RE.test(ga4Id)) {
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag(...args: unknown[]) {
    w.dataLayer!.push(args);
  };
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
  document.head.appendChild(s);
  w.gtag('js', new Date());
  w.gtag('config', ga4Id, { anonymize_ip: true, send_page_view: true });
}

const trackEvent = (name: string, params: Record<string, string>) => {
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  if (typeof w.gtag === 'function') w.gtag('event', name, params);
};

// 1. Light / Dark / Auto theme management
const getSavedTheme = (): 'light' | 'dark' | 'auto' => {
  try {
    const v = window.localStorage.getItem('vk-theme');
    return v === 'light' || v === 'dark' ? v : 'auto';
  } catch {
    return 'auto';
  }
};

const applyTheme = (mode: 'light' | 'dark' | 'auto') => {
  const root = document.documentElement;
  if (mode === 'auto') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', mode);
  const effDark = mode === 'dark' || (mode === 'auto' && DARK_MQ.matches);
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((b) => {
    b.setAttribute('aria-pressed', String(effDark));
  });
  document.querySelectorAll<HTMLButtonElement>('[data-theme-set]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.themeSet === mode));
  });
};

const setTheme = (mode: 'light' | 'dark' | 'auto') => {
  try {
    if (mode === 'auto') window.localStorage.removeItem('vk-theme');
    else window.localStorage.setItem('vk-theme', mode);
  } catch { /* ignore private mode */ }
  applyTheme(mode);
};

applyTheme(getSavedTheme());
DARK_MQ.addEventListener?.('change', () => {
  if (getSavedTheme() === 'auto') applyTheme('auto');
});

document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement | null;
  if (!target) return;
  const toggleBtn = target.closest<HTMLButtonElement>('[data-theme-toggle]');
  if (toggleBtn) {
    const cur = getSavedTheme();
    const isDarkNow = cur === 'dark' || (cur === 'auto' && DARK_MQ.matches);
    setTheme(isDarkNow ? 'light' : 'dark');
    return;
  }
  const setBtn = target.closest<HTMLButtonElement>('[data-theme-set]');
  if (setBtn) {
    const m = setBtn.dataset.themeSet;
    if (m === 'light' || m === 'dark' || m === 'auto') setTheme(m);
    return;
  }
  const filterBtn = target.closest<HTMLButtonElement>('[data-case-filter]');
  if (filterBtn) {
    const sec = filterBtn.dataset.caseFilter || 'all';
    const root = filterBtn.closest('[data-cases-root]');
    if (!root) return;
    root.querySelectorAll<HTMLButtonElement>('[data-case-filter]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b === filterBtn));
    });
    root.querySelectorAll<HTMLElement>('[data-case-sector]').forEach((card) => {
      const match = sec === 'all' || card.dataset.caseSector === sec;
      card.classList.toggle('is-hidden', !match);
    });
    return;
  }
  const feedBtn = target.closest<HTMLButtonElement>('[data-feed-filter]');
  if (feedBtn) {
    const cat = feedBtn.dataset.feedFilter || 'all';
    const root = feedBtn.closest('[data-feed-root]');
    if (!root) return;
    root.querySelectorAll<HTMLButtonElement>('[data-feed-filter]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b === feedBtn));
    });
    root.querySelectorAll<HTMLElement>('[data-feed-cat]').forEach((card) => {
      const match = cat === 'all' || card.dataset.feedCat === cat;
      card.classList.toggle('is-hidden', !match);
    });
  }
});

// 2. Mobile navigation toggle
const navBtn = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
const navMenu = document.getElementById('primary-nav');
if (navBtn && navMenu) {
  navBtn.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    navBtn.setAttribute('aria-expanded', String(open));
  });
}

// 3. Ho Chi Minh City local clock (GMT+7)
const clockNodes = document.querySelectorAll<HTMLElement>('[data-vn-clock]');
if (clockNodes.length > 0) {
  try {
    const fmt = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Ho_Chi_Minh'
    });
    const tick = () => {
      const s = fmt.format(new Date());
      clockNodes.forEach((n) => { n.textContent = s; });
    };
    tick();
    window.setInterval(tick, 30000);
  } catch { /* ignore */ }
}

// 4. Indicative IT product quote calculator
const calcRoot = document.querySelector<HTMLElement>('[data-quote-calc]');
if (calcRoot) {
  const loc = calcRoot.dataset.locale || 'en-US';
  const totalEl = calcRoot.querySelector<HTMLElement>('[data-quote-total]');
  const fmt = new Intl.NumberFormat(loc, { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });

  const recalc = () => {
    let sum = 0;
    calcRoot.querySelectorAll<HTMLInputElement>('input[name="q-svc"]:checked').forEach((chk) => {
      const price = Number(chk.dataset.price || 0);
      const qtyInput = calcRoot.querySelector<HTMLInputElement>(`[data-qty="${chk.value}"]`);
      const qty = Math.max(1, Math.min(100000, parseInt(qtyInput?.value || '1', 10) || 1));
      sum += price * qty;
    });
    if (totalEl) totalEl.textContent = fmt.format(sum);
  };

  calcRoot.addEventListener('input', recalc);
  calcRoot.addEventListener('change', recalc);
  recalc();
}

// 5. Contact form (PDPL 2026 unbundled consent + Google reCAPTCHA v2 + API POST + mailto fallback)
const form = document.getElementById('contact-form') as HTMLFormElement | null;
if (form) {
  const recaptchaKey = (form.dataset.recaptchaKey || '').trim();
  if (recaptchaKey) {
    const rs = document.createElement('script');
    rs.async = true;
    rs.defer = true;
    const hl = form.dataset.locale === 'vi' ? 'vi' : 'en';
    rs.src = `https://www.google.com/recaptcha/api.js?hl=${hl}`;
    document.head.appendChild(rs);
  }

  const statusEl = document.getElementById('cf-status') as HTMLElement | null;
  const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');

  const setErr = (id: string, msg: string) => {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  };

  const renderStatus = (ok: boolean, title: string, body: string, fallbackText?: string, subject?: string) => {
    if (!statusEl) return;
    statusEl.className = `field full form-status show ${ok ? 'ok' : 'err'}`;
    statusEl.textContent = '';

    const h = document.createElement('strong');
    h.textContent = title;
    const p = document.createElement('p');
    p.className = 'mt-12 mb-0';
    p.textContent = body;
    statusEl.append(h, p);

    if (fallbackText) {
      const pre = document.createElement('pre');
      pre.textContent = fallbackText;
      const acts = document.createElement('div');
      acts.className = 'actions mt-12';

      const mail = document.createElement('a');
      mail.className = 'btn sm';
      mail.textContent = form.dataset.openMail || 'Open email';
      mail.href = `mailto:${form.dataset.mail || 'contact@visak.ai'}?subject=${encodeURIComponent(subject || 'VISAKAI Inquiry')}&body=${encodeURIComponent(fallbackText)}`;

      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'btn secondary sm';
      copy.textContent = form.dataset.copy || 'Copy';
      copy.addEventListener('click', () => {
        navigator.clipboard?.writeText(fallbackText).then(() => {
          copy.textContent = form.dataset.copied || 'Copied';
          setTimeout(() => { copy.textContent = form.dataset.copy || 'Copy'; }, 1800);
        });
      });

      acts.append(mail, copy);
      statusEl.append(pre, acts);
    }
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const hp = String(fd.get('website') || '').trim();
    const consentInquiry = (document.getElementById('cf-consent-inquiry') as HTMLInputElement | null)?.checked === true;
    const consentMarketing = (document.getElementById('cf-consent-marketing') as HTMLInputElement | null)?.checked === true;

    const grecaptchaObj = (window as unknown as { grecaptcha?: { getResponse: () => string; reset: () => void } }).grecaptcha;
    const recaptchaToken = recaptchaKey
      ? String(grecaptchaObj?.getResponse?.() || fd.get('g-recaptcha-response') || '').trim()
      : '';

    setErr('cf-name-err', name ? '' : (form.dataset.errReq || 'Required'));
    setErr('cf-email-err', !email ? (form.dataset.errReq || 'Required') : (!EMAIL_RE.test(email) ? (form.dataset.errEmail || 'Invalid email') : ''));
    setErr('cf-consent-err', consentInquiry ? '' : (form.dataset.errConsent || 'Consent required'));
    if (recaptchaKey) {
      setErr('cf-captcha-err', recaptchaToken ? '' : (form.dataset.errCaptcha || 'Complete reCAPTCHA'));
    }

    if (!name || !EMAIL_RE.test(email) || !consentInquiry || (recaptchaKey && !recaptchaToken)) return;
    if (hp) {
      renderStatus(true, form.dataset.okTitle || 'Received', form.dataset.okBody || '');
      return;
    }

    const topicSel = document.getElementById('cf-topic') as HTMLSelectElement | null;
    const topicLabel = topicSel ? topicSel.options[topicSel.selectedIndex]?.text || '' : '';
    const subject = `VISAKAI: ${topicLabel}`;
    const fields = {
      name,
      organization: String(fd.get('organization') || '').trim(),
      position: String(fd.get('position') || '').trim(),
      email,
      phone: String(fd.get('phone') || '').trim(),
      topic: String(fd.get('topic') || '').trim(),
      message: String(fd.get('message') || '').trim()
    };
    const summary = Object.entries(fields)
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    const endpoint = form.dataset.endpoint || '';
    if (!endpoint) {
      trackEvent('generate_lead', { method: 'mailto_fallback', locale: form.dataset.locale || 'en' });
      renderStatus(true, form.dataset.fbTitle || 'Prepare email', form.dataset.fbBody || '', summary, subject);
      return;
    }

    const prevLabel = submitBtn?.textContent || '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = form.dataset.sending || 'Sending...';
    }

    const ac = new AbortController();
    const timer = window.setTimeout(() => ac.abort(), 12000);
    try {
      const turnstileToken = String(fd.get('cf-turnstile-response') || '');
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        signal: ac.signal,
        body: JSON.stringify({
          form: 'contact',
          locale: form.dataset.locale || 'en',
          page: window.location.href,
          subject,
          fields,
          consent: {
            inquiry: consentInquiry,
            marketing: consentMarketing,
            policy_version: '2026-12-02'
          },
          recaptchaToken,
          turnstileToken
        })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.reset();
      grecaptchaObj?.reset?.();
      trackEvent('generate_lead', { method: 'api', locale: form.dataset.locale || 'en' });
      renderStatus(true, form.dataset.okTitle || 'Received', form.dataset.okBody || '');
    } catch {
      renderStatus(false, form.dataset.fbTitle || 'Fallback', form.dataset.fbBody || '', summary, subject);
    } finally {
      window.clearTimeout(timer);
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevLabel;
      }
    }
  });
}
