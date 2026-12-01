// VISAKAI minimal client script (< 4 KB minified).
// Handles: mobile nav toggle, IT product quote calculator, PDPL contact form submission/fallback.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// 1. Mobile navigation toggle
const navBtn = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
const navMenu = document.getElementById('primary-nav');
if (navBtn && navMenu) {
  navBtn.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    navBtn.setAttribute('aria-expanded', String(open));
  });
}

// 2. Indicative IT product quote calculator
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

// 3. Contact form (PDPL 2026 unbundled consent + API POST with timeout + mailto fallback)
const form = document.getElementById('contact-form') as HTMLFormElement | null;
if (form) {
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
    p.style.margin = '6px 0 0';
    p.textContent = body;
    statusEl.append(h, p);

    if (fallbackText) {
      const pre = document.createElement('pre');
      pre.textContent = fallbackText;
      const acts = document.createElement('div');
      acts.className = 'actions';
      acts.style.marginTop = '12px';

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

    setErr('cf-name-err', name ? '' : (form.dataset.errReq || 'Required'));
    setErr('cf-email-err', !email ? (form.dataset.errReq || 'Required') : (!EMAIL_RE.test(email) ? (form.dataset.errEmail || 'Invalid email') : ''));
    setErr('cf-consent-err', consentInquiry ? '' : (form.dataset.errConsent || 'Consent required'));

    if (!name || !EMAIL_RE.test(email) || !consentInquiry) return;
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
            policy_version: '2026-12-01'
          },
          turnstileToken
        })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.reset();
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
