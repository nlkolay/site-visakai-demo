// Page templates. One source renders both the production pages and the preview bundle.
import { makePV } from './pv.mjs';
export const LANGS = ['ru', 'en', 'vi'];            // order of strings inside i18n arrays (ru is the working text, it is not published)
export const SITE_LANGS = ['en', 'vi'];             // published languages
export const ORDER = ['vi', 'en'];                  // order in language menus
export const NAMES = { vi: 'Tiếng Việt', en: 'English' };
export const LOC = { en: 'en-US', vi: 'vi-VN' };
export const VIEWS = ['home', 'cybersecurity', 'security-services', 'soc-platform', 'soc', 'national-soc', 'post-quantum', 'unmanned-systems', 'data-centers', 'services', 'projects', 'company', 'contact', 'legal', '404'];
const TITLE = { home: null, cybersecurity: 'cy_h1', 'security-services': 'n_ss', soc: 'n_sb', 'national-soc': 'n_ns', 'soc-platform': 'n_plat', 'post-quantum': 'n_pqc', 'unmanned-systems': 'n_uav', 'data-centers': 'n_dc', services: 'n_svc', projects: 'n_prj', company: 'n_co', contact: 'n_contacts', legal: 'legal_h', '404': 'nf_h' };
const DESC = { home: 'md_home', cybersecurity: 'md_cs', 'security-services': 'md_ss', soc: 'md_sb', 'national-soc': 'md_ns', 'soc-platform': 'md_plat', 'post-quantum': 'md_pqc', 'unmanned-systems': 'md_ua', 'data-centers': 'md_dc', services: 'md_sv', projects: 'md_prj', company: 'md_co', contact: 'md_ct', legal: 'md_lg', '404': 'nf_p' };
const CLIENT_KEYS = ['more_all', 'e_req', 'e_mail', 'e_consent', 'e_svc', 'copy', 'copied', 'from', 'u_user', 'u_cloud', 'est_h', 'est_proj', 'est_proj_p', 'est_bundle', 'est_bundle_n', 'est_none', 'sample', 'est_req_h', 'est_req_p', 'est_users', 'est_bundle_on', 'q_dep', 'q_svc', 'q_users', 'q_co', 'q_h', 'fl_name', 'fl_org', 'fl_pos', 'fl_mail', 'fl_phone', 's_ok', 's_alert', 's_chk', 's_iso', 's_act', 's_blk', 's_wait', 's_ready', 'f_sending', 'f_ok_h', 'f_ok_p', 'f_fail', 'f_mail_h', 'f_mail_p', 'f_open', 'pl_hint', 'dep_dc', 'dep_op', 'q_unsure', 'replay', 'u_core', 'u_tb', 'q_cores', 'q_tb', 'est_hw'];

const AR = '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEV = '<svg class="chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
const PLUS = '<svg class="plus" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2 8h12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const LOGO = '<svg viewBox="0 0 845.82 169.3" aria-hidden="true"><use href="#logo"/></svg>';
const SUN = '<svg class="i-sun" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="3.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10 1.5v2.4M10 16.1v2.4M1.5 10h2.4M16.1 10h2.4M4 4l1.7 1.7M14.3 14.3L16 16M4 16l1.7-1.7M14.3 5.7L16 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
const MOON = '<svg class="i-moon" viewBox="0 0 20 20" aria-hidden="true"><path d="M16.5 12A7 7 0 0 1 8 3.5a7 7 0 1 0 8.5 8.5z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const GLOBE = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2.5 10h15M10 2.5c2.4 2.2 3.4 4.6 3.4 7.5s-1 5.3-3.4 7.5c-2.4-2.2-3.4-4.6-3.4-7.5s1-5.3 3.4-7.5z" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';

const DIRS = [
  { v: 'cybersecurity', h: 'soc_h', s: 'd_soc_s', p: 't_soc', img: 'tile-soc', l: ['soc_l1', 'soc_l2', 'soc_l3'], sub: [['security-services', 'n_ss', 'd_ss_s'], ['soc-platform', 'n_plat', 'd_plat_s'], ['soc', 'n_sb', 'd_sb_s'], ['national-soc', 'n_ns', 'd_ns_s', 1]] },
  { v: 'post-quantum', h: 'n_pqc', s: 'd_pqc_s', p: 'pd_p', l: [] },
  { v: 'unmanned-systems', h: 'n_uav', s: 'd_uav_s', p: 't_uav', img: 'tile-uav', l: ['uav_l1', 'uav_l2', 'uav_l3'] },
  { v: 'data-centers', h: 'n_dc', s: 'd_dc_s', p: 't_dc', img: 'tile-dc', l: ['dc_l1', 'dc_l2', 'dc_l3'] }
];
const MODS = ['SIEM', 'EDR / XDR', 'TI', 'UEBA', 'VS / VM, AM', 'DPI', 'DLP', 'AI-SPM', 'NGFW', 'WAF', 'Anti-DDoS', 'SGRC'];
const PROJ = [
  { id: 1, s: 'bank', a: 'n_soc' }, { id: 2, s: 'tel', a: 'n_dc' }, { id: 3, s: 'tel', a: 'n_soc' }, { id: 4, s: 'bank', a: 'ar_fin' }, { id: 5, s: 'bank', a: 'ar_fin' }
];
const SVC = [
  { id: 'virt', name: 'VISAKAI Virt', d: 'v_d', f: 'v_f', s: 'v_s', u: 'u_core' },
  { id: 'storage', name: 'VISAKAI Storage', d: 's_d', f: 's_f', s: 's_s', u: 'u_tb' },
  { id: 'vdi', name: 'VISAKAI VDI', d: 'd_d', f: 'd_f', s: 'd_s', u: 'u_user' },
  { id: 'mail', name: 'VISAKAI Mail', d: 'm_d', f: 'm_f', s: 'm_s', u: 'u_user' },
  { id: 'link', name: 'VISAKAI Link', d: 'l_d', f: 'l_f', s: 'l_s', u: 'u_user' }
];
// Light pulses that run along the light trails of the hero pictures (picture coordinates, 1920 x 1359).
const TRAILS = {
  night: ['M786 662C840 720 960 750 1040 790S1150 880 1190 896', 'M1332 893C1345 850 1380 838 1420 830S1640 795 1810 762', 'M1460 920C1600 935 1780 975 1905 1052'],
  day: ['M400 1345C520 1310 720 1245 850 1210C940 1185 965 1160 950 1140C930 1112 850 1102 770 1101', 'M1365 929C1420 933 1500 945 1497 962C1494 985 1400 995 1340 1012C1290 1028 1290 1050 1340 1068C1400 1090 1560 1120 1600 1190C1625 1240 1600 1300 1555 1357', 'M1400 1010C1396 1035 1420 1045 1470 1056C1560 1075 1750 1108 1920 1142', 'M1365 1045C1380 1065 1400 1072 1415 1076C1480 1095 1620 1120 1700 1140S1880 1200 1920 1280']
};
const SCENARIO = [
  { log: ['edr     alert    host=WS-0412  process=invoice_scan.exe', 'soar    playbook started: workstation-malware'], st: { host: ['s_alert', 'warn'], acc: ['s_act', 'ok'], card: ['s_wait', 'idle'] } },
  { log: ['ti      lookup   sha256=9f2c..e1  match: known loader', 'siem    search   same hash on other hosts: 0', 'soar    severity: high'], st: { host: ['s_chk', 'warn'], acc: ['s_act', 'ok'], card: ['s_wait', 'idle'] } },
  { log: ['edr     isolate  host WS-0412: done', 'iam     disable  account n.tran: done', 'ngfw    block    2 addresses: done'], st: { host: ['s_iso', 'stop'], acc: ['s_blk', 'stop'], card: ['s_wait', 'idle'] } },
  { log: ['soar    incident INC-2291 created', 'soar    evidence and timeline attached', 'soar    assigned to analyst on duty'], st: { host: ['s_iso', 'stop'], acc: ['s_blk', 'stop'], card: ['s_ready', 'ok'] } }
];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function renderPage(T, cfg, view, lang, mode) {
  if (!SITE_LANGS.includes(lang)) throw new Error('language is not published: ' + lang);
  const li = LANGS.indexOf(lang);
  const t = k => { const v = T[k]; if (!v) throw new Error('i18n key missing: ' + k); return v[li]; };
  const prod = mode === 'prod';
  const root = prod ? (cfg.BASE || '/') : '';
  const url = (v, l = lang) => prod ? `${root}${l}/${v === 'home' ? '' : v + '/'}` : `#${l}-${v}`;
  const L = (v, to) => prod ? `href="${url(v)}${to ? '#' + to : ''}"` : `href="${url(v)}"${to ? ` data-to="${to}"` : ''}`;
  const A = p => `${root}assets/${cfg.asset ? cfg.asset(p) : p}`;
  const nf = (n, dec = 0) => new Intl.NumberFormat(LOC[lang], { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
  const money = n => new Intl.NumberFormat(LOC[lang], { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(n);
  const P = cfg.PRICES;
  const MAIL = cfg.MAIL || 'contact@visak.ai';
  const LEGAL_MAIL = cfg.LEGAL_MAIL || 'info@visak.ai';

  const isrc = (n) => cfg.single ? `data-img="${n}"` : `src="${A(`img/${n}.jpg`)}"`;
  const pic = (n, eager) => `<span class="pic"><img class="day" ${isrc(n + '-day')} alt="" loading="lazy"${eager ? ' fetchpriority="high"' : ''} decoding="async"><img class="night" ${isrc(n + '-night')} alt="" loading="lazy"${eager ? ' fetchpriority="high"' : ''} decoding="async"></span>`;
  const trails = k => `<svg class="trails ${k}" viewBox="0 0 1920 1359" preserveAspectRatio="xMidYMax slice">${TRAILS[k].map((d, i) => `<path class="tr g" style="--i:${i}" pathLength="1" d="${d}"/><path class="tr c" style="--i:${i}" pathLength="1" d="${d}"/>`).join('')}</svg>`;
  const wm = () => '<svg class="wm" viewBox="-4 -4 232.79 177.3" aria-hidden="true" data-r><use href="#mp"/></svg>';
  let altN = 0;
  const sec = (id, cls, inner) => `<section class="sec${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}><div class="wrap">${inner}</div></section>`;
  const sh = (h, p, x) => `<div class="sh"><h2 data-split>${t(h)}</h2>${p ? `<p class="lead" data-r>${t(p)}</p>` : ''}${x || ''}</div>`;
  const colHP = (h, p, i) => `<div data-r style="--d:${i}"><h3 class="h4">${h}</h3><p>${p}</p></div>`;
  const cols = (keys, n) => `<div class="cols" style="--n:${n || keys.length}">${keys.map((k, i) => colHP(t(k), t(k + 'p'), i)).join('')}</div>`;
  const num = (v, dec, sfx, label, i) => `<div data-r style="--d:${i}"><b data-count="${v}" data-dec="${dec}" data-sfx="${esc(sfx)}">${nf(v, dec)}${sfx}</b><span>${label}</span></div>`;
  const nums4 = () => `<div class="nums">${num(25, 0, '', t('n1'), 0)}${num(12, 0, '', t('n2'), 1)}${num(2, 0, '', t('n3'), 2)}${num(1.5, 1, t('mw'), t('n4'), 3)}</div><p class="small src" data-r>${t('nums_src')}</p>`;
  const secName = s => t(s === 'bank' ? 'sec_bank' : 'sec_tel');
  const caseCard = (p, i) => `<a class="case spot" ${L('projects', 'prj-' + p.id)} data-r style="--d:${i}"><span class="tag">${secName(p.s)}</span><h3>${t('p' + p.id + '_n')}</h3><p>${t('p' + p.id + '_r')}</p><span class="case-go">${AR}</span></a>`;
  const TR = [['M640 22H480l-24 24H360', 360, 46], ['M640 58H560l-36 36H420l-18 18H300', 300, 112], ['M640 100H600l-48 48H470', 470, 148], ['M640 150H624l-40 40H548l-28 28H500', 500, 218], ['M300 0V8l22 22H404', 404, 30], ['M196 0V22l-28 28H92', 92, 50]];
  const circ = (pos, n) => { const L = TR.slice(0, n || TR.length); return `<svg class="circ circ-${pos}" viewBox="0 0 640 240" aria-hidden="true" focusable="false">${L.map(q => `<path d="${q[0]}"/><circle cx="${q[1]}" cy="${q[2]}" r="3.2"/>`).join('')}<path class="sig" pathLength="1000" d="${TR[1][0]}"/><path class="sig s2" pathLength="1000" d="${TR[0][0]}"/></svg>`; };
  const scene = (k, a) => `<div class="scene" data-scene="${k}"${a || ''}></div>`;
  const cta = (h, p, b, attrs) => `<section class="cta">${circ('bl', 3)}<div class="wrap cta-g"><div><h2 data-split>${t(h)}</h2><p data-r>${t(p)}</p><a class="btn mag" data-r style="--d:1" ${L('contact')}${attrs || ''}>${t(b)}${AR}</a></div>${PV.ctaCard()}</div></section>`;
  const phead = o => `<section class="ph${o.scene || o.band ? ' ph-sc' : ''}"><div class="wrap"><nav class="crumbs" aria-label="${t('crumbs')}"><a ${L('home')}>${t('home')}</a><span aria-hidden="true">/</span>${(o.parents || (o.parent ? [o.parent] : [])).map(q => `<a ${L(q[0])}>${t(q[1])}</a><span aria-hidden="true">/</span>`).join('')}<span aria-current="page">${t(o.c || o.h)}</span></nav><div class="ph-grid"><h1 data-split>${t(o.h)}</h1><div><p class="lead">${t(o.p)}</p>${o.b ? `<a class="btn" ${o.scroll ? `href="#${o.scroll}" data-scroll="${o.scroll}"` : L('contact')}${o.a || ''}>${t(o.b)}${AR}</a>` : ''}</div></div>${o.x || ''}</div></section>${o.scene ? `<div class="band${o.bcls ? ' ' + o.bcls : ''}" data-scene-host>${scene(o.scene, ' data-hi' + (o.sa || ''))}${o.cap || ''}</div>` : o.band ? `<div class="band pvb">${o.band}</div>` : ''}`;
  const subnav = items => `<div class="subnav" data-c="spy"><div class="wrap">${items.map(i => `<button type="button" data-scroll="${i[0]}">${t(i[1])}</button>`).join('')}</div></div>`;
  const tabs = (id, items, cls) => `<div class="tabs${cls ? ' ' + cls : ''}" data-c="tabs" style="--n:${items.length}"><div class="tablist" role="tablist">${items.map((it, i) => `<button type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${it[0]}</button>`).join('')}</div>${items.map((it, i) => `<div class="tabpanel" role="tabpanel" tabindex="0" id="${id}-p${i}" aria-labelledby="${id}-t${i}"${i ? ' hidden' : ''}>${it[1]}</div>`).join('')}</div>`;
  const faq = pairs => `<div class="faq">${pairs.map((q, i) => `<details data-r style="--d:${i}"><summary>${t(q[0])}${PLUS}</summary><p>${t(q[1])}</p></details>`).join('')}</div>`;
  const rel = p => `<div class="rel" data-r><div><p class="tag">${t('rel_h')}</p><h3>${t('p' + p.id + '_n')}</h3></div><div><p>${t('p' + p.id + '_r')}</p><a class="tlink" ${L('projects', 'prj-' + p.id)}>${t('prj_all')}${AR}</a></div></div>`;
  const stage = i => `<article class="stage spot" data-r style="--d:${i - 1}"><span class="k">${t('e' + i + '_k')}</span><h3>${t('e' + i + '_t')}</h3><ul>${t('e' + i + '_l').split('|').map(x => `<li>${x}</li>`).join('')}</ul><div class="res"><small>${t('res')}</small><p>${t('e' + i + '_r')}</p></div></article>`;
  const field = (id, k, type, ac, req) => `<div class="field"><label for="${id}">${t(k)}</label><input id="${id}" name="${id}" type="${type || 'text'}"${ac ? ` autocomplete="${ac}"` : ''}${req ? ` required aria-describedby="${id}-err"` : ''}>${req ? `<span class="err" id="${id}-err"></span>` : ''}</div>`;
  const consent = id => `<div class="full"><label class="check"><input type="checkbox" id="${id}" aria-describedby="${id}-err"><span>${t('fl_consent')} (<a ${L('legal', 'privacy')}>${t('ft_priv').toLocaleLowerCase(LOC[lang])}</a>)</span></label><span class="err" id="${id}-err"></span></div>`;
  const hp = id => `<div class="hp" aria-hidden="true"><label for="${id}">${t('hp')}</label><input id="${id}" name="website" type="text" tabindex="-1" autocomplete="off"></div>`;
  const price = (id, u) => P ? `<span>${t('from')}</span><b>${money(P[id])}</b><span>${t(u)}</span>` : `<b>${t('pr_req')}</b>`;

  // ---------------------------------------------------------------- helpers v4
  const numx = (o, i) => `<div data-r style="--d:${i}"><b data-count="${o.v}" data-dec="${o.dec || 0}" data-pre="${esc(o.pre || '')}" data-sfx="${esc(o.sfx || '')}">${o.pre || ''}${nf(o.v, o.dec || 0)}${o.sfx || ''}</b><span>${o.l}</span></div>`;
  const ticks = (s, cls) => `<ul class="ticks${cls ? ' ' + cls : ''}">${s.split('|').map((x, i) => `<li data-r style="--d:${i}">${x}</li>`).join('')}</ul>`;
  const OKI = '<svg class="oki" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" stroke-width="1.4"/><path class="ck" pathLength="1" d="M5.5 10.4l3 3 6-6.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const LOCK = '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path class="sh" d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const ENV = '<svg class="env" viewBox="0 0 28 20" aria-hidden="true"><rect x="1" y="1" width="26" height="18" rx="2.5" fill="var(--bg)" stroke="currentColor" stroke-width="1.6"/><path d="M2 2.5l12 9 12-9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const PV = makePV({ t, lang, esc, OKI });
  const lattice = () => {
    let p = '', l = '';
    const cols = 15, rows = 8, gx = 64, gy = 58;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = 20 + c * gx + (r % 2 ? gx / 2 : 0), y = 20 + r * gy;
      if (c < cols - 1) l += `M${x} ${y}L${x + gx} ${y}`;
      if (r < rows - 1) l += `M${x} ${y}L${x + (r % 2 ? gx / 2 : -gx / 2)} ${y + gy}`;
      p += `<circle cx="${x}" cy="${y}" r="${(r * 7 + c * 3) % 11 === 0 ? 3.4 : 1.8}"${(r * 7 + c * 3) % 11 === 0 ? ` class="hot" style="--k:${(r + c) % 6}"` : ''}/>`;
    }
    return `<svg class="lat" viewBox="0 0 1000 440" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><path d="${l}"/>${p}</svg>`;
  };

  const V = {};
  // ---------------------------------------------------------------- home
  const orbit = () => {
    const nodes = [['soc-platform', 'hl_n1', 300, 70], ['services', 'hl_n2', 520, 400], ['post-quantum', 'hl_n3', 80, 400]];
    return `<div class="orb" data-r><svg viewBox="0 0 600 480" aria-hidden="true"><circle class="ring" cx="300" cy="275" r="205"/>${nodes.map((n, i) => `<line class="ln" x1="300" y1="275" x2="${n[2]}" y2="${n[3]}"/><line class="pulse" style="--i:${i}" pathLength="1" x1="${n[2]}" y1="${n[3]}" x2="300" y2="275"/>`).join('')}<circle class="core" cx="300" cy="275" r="92"/></svg>
<div class="orb-c"><b>${t('hl_c')}</b><span>${t('hl_cs')}</span></div>${nodes.map((n, i) => `<a class="orb-n" style="--x:${n[2] / 6}%;--y:${n[3] / 4.8}%" ${L(n[0])}><b>${t(n[1])}</b>${AR}</a>`).join('')}</div>`;
  };
  const clA = mode => ` data-msgs="${esc([0, 1, 2, 3, 4, 5].map(i => t('cl_m' + i)).join('|'))}"${mode ? ` data-mode="${mode}"` : ''}`;
  const clCap = () => `<div class="cl-bar"><p class="cl-st"></p><ul class="cl-leg">${[['virt', 'Virt'], ['vdi', 'VDI'], ['mail', 'Mail'], ['link', 'Link']].map(x => `<li class="${x[0]}">${x[1]}</li>`).join('')}<li class="sto">${t('cl_st')}</li></ul></div>`;
  const DCST = ['c1', 'c2', 'c3', 'c4', 'c_eq', 'c5', 'c6'];
  const dcA = mode => ` data-caps="${esc(DCST.map(k => t(k)).join('|'))}"${mode ? ` data-mode="${mode}"` : ''}`;
  const rackA = (mode) => ` data-names="${esc([t('rk_hdr')].concat(SVC.map(x => x.name.replace('VISAKAI ', ''))).join('|'))}" data-desc="${esc(SVC.map(x => t(x.s)).join('|'))}" data-side="${esc(t('rk_l') + '|SOC VISAKAI')}"${mode ? ` data-mode="${mode}"` : ''}`;
  const BENTO = [['cybersecurity', 'soc_h', 't_soc', 'radar', 'b-soc'], ['post-quantum', 'n_pqc', 'd_pqc_s', 'atom', 'b-pqc'], ['soc-platform', 'n_plat', 'd_plat_s', 'cloud', 'b-plat'], ['unmanned-systems', 'n_uav', 't_uav', 'topo', 'b-uav'], ['data-centers', 'n_dc', 't_dc', 'dcp', 'b-dc'], ['services', 'n_svc', 'bt_it', 'rack', 'b-it']];
  const CLOUD = [['', 'cl1'], ['SOAR'], ['', 'cl2'], ['', 'cl3'], ['SIEM'], ['', 'cl4'], ['', 'cl5'], ['UEBA'], ['', 'cl6'], ['', 'cl8'], ['', 'cl10'], ['', 'cl7']];
  const bvis = k => k === 'radar' ? `<div class="bv bv-r">${PV.radar(1)}${PV.legend('rd_l1', 'rd_l2')}</div>` : k === 'atom' ? `<div class="bv bv-a">${PV.hybrid(1)}</div>` : k === 'cloud' ? `<div class="bv bv-c">${PV.cloud(CLOUD.slice(0, 9), 'cl_lbl', 'mini')}</div>` : k === 'dcp' ? scene('dcbuild', dcA('card') + ' data-hi') : k === 'rack' ? scene('cluster', clA('card') + ' data-hi') : scene(k);
  V.home = () => `
<section class="hero2" data-c="hero" data-scene-host>

<div class="wrap hero-body"><div class="hero-copy"><h1 data-split>${t('hero_h')}</h1><p class="lead" data-r style="--d:3">${t('hero_p')}</p><div class="actions" data-r style="--d:4"><a class="btn mag" ${L('contact')}>${t('cta_prj')}${AR}</a><a class="btn ghost" ${L('company')}>${t('cta_co')}</a></div>
<ul class="hero-meta" data-r style="--d:5"><li><i></i>${t('hm1')} <b data-clock>&nbsp;</b></li><li>${t('hm2')}</li><li>${t('hm3')}</li></ul></div><aside class="hero-facts" data-r style="--d:4">${nums4()}</aside></div>
<nav class="hero-nav" aria-label="${t('n_dirs')}" data-r style="--d:6"><div class="wrap">${DIRS.map(d => `<a ${L(d.v)}><b>${t(d.h)}</b><span>${t(d.s)}</span>${AR}</a>`).join('')}</div></nav>
</section>
<section class="sec"><div class="wrap">${sh('dir_h', 'dir_p')}<div class="bento">${BENTO.map((b, i) => `<a class="bc ${b[4]} spot" ${L(b[0])} data-r data-scene-host style="--d:${i % 3}">${bvis(b[3])}<div class="bc-b"><h3>${t(b[1])}</h3><p>${t(b[2])}</p></div><span class="go">${AR}</span></a>`).join('')}</div></div></section>
<section class="sec alt"><div class="wrap">${sh('hl_h', 'hl_p')}<div class="p-rwrap">${PV.rings()}${PV.ilist([['server', 'hl1'], ['key', 'hl2'], ['eye', 'hl3'], ['file', 'hl4'], ['building', 'hl5']], 'lg')}</div></div></section>
${sec('', '', `${sh('pr_h', 'pr_lead')}${PV.icards([['globe', 'pr1_t', 'pr1_p'], ['server', 'pr2_t', 'pr2_p'], ['file', 'pr3_t', 'pr3_p'], ['check', 'pr4_t', 'pr4_p']], 4)}`)}
${sec('', 'alt', `${sh('how_h', 'how_p')}${PV.pipe([['s1_t', 's1_p'], ['s2_t', 's2_p'], ['s3_t', 's3_p'], ['s4_t', 's4_p']])}`)}
${sec('', '', `${sh('g_h', 'g_p')}${PV.icards([['building', 'g1', 'g1p'], ['bank', 'g2', 'g2p'], ['tower', 'g3', 'g3p'], ['factory', 'g4', 'g4p']], 4)}`)}
${sec('', 'alt', `${sh('fs_h', 'fs_p')}<div class="idx fs">${[['cybersecurity', 'soc_h', 1], ['soc-platform', 'n_plat', 2], ['services', 'n_svc', 3], ['post-quantum', 'n_pqc', 4]].map((r, i) => `<a ${L(r[0])} data-r style="--d:${i}"><b>${t(r[1])}</b><span>${t('fs' + r[2])}</span><em>${t('fs' + r[2] + 'v')}</em>${AR}</a>`).join('')}</div>`)}
${sec('', '', `${sh('prj_h', null, `<a class="tlink" data-r ${L('projects')}>${t('prj_all')}${AR}</a>`)}<div class="cases">${PROJ.slice(0, 3).map(caseCard).join('')}</div>`)}
${cta('ct_h', 'ct_p', 'n_ct')}`;

  // ------------------------------------------------------- cybersecurity
  const scenario = () => `<div class="scn" data-c="scenario" data-r><div class="scn-side"><ol class="scn-steps">${[1, 2, 3, 4].map(i => `<li><button type="button" data-i="${i - 1}"><b>${t('sc' + i)}</b><span>${t('sc' + i + 'p')}</span></button></li>`).join('')}</ol><p class="scn-desc"></p></div>
<div class="scn-screen" aria-hidden="true"><div class="scn-bar"><i></i><i></i><i></i><span>soar / playbook: workstation-malware</span></div><pre class="scn-log"></pre><div class="scn-state"><div class="chipc" data-k="host"><small>${t('sc_host')}</small><b>WS-0412</b><em></em></div><div class="chipc" data-k="acc"><small>${t('sc_acc')}</small><b>n.tran</b><em></em></div><div class="chipc" data-k="card"><small>${t('sc_card')}</small><b>INC-2291</b><em></em></div></div></div>
<script type="application/json">${JSON.stringify(SCENARIO)}</script></div><p class="small scn-note">${t('pb_note')}</p>`;
  const soar = () => {
    const half = MODS.length / 2;
    const li = (m, i) => `<li><button type="button" data-n="${esc(m)}" data-d="${esc(t('ml' + (i + 1)))}" style="--i:${i}"><b>${m}</b><span>${t('m' + (i + 1))}</span></button></li>`;
    return `<div class="soar" data-c="soar" data-r><figure class="zone" role="group" aria-label="${t('soc_a')}"><span class="zl">${t('zone')}</span><div class="soc-grid"><ul class="mods l">${MODS.slice(0, half).map((m, i) => li(m, i)).join('')}</ul><div class="hub"><b>SOAR</b><span>${t('hub_s')}</span></div><ul class="mods r">${MODS.slice(half).map((m, i) => li(m, i + half)).join('')}</ul></div></figure><div class="soar-info" aria-live="polite"><b></b><p>${t('pl_hint')}</p></div></div>`;
  };
  const natd = () => {
    const cx = 300, cy = 300, groups = [[-150, -30, 'g1'], [-30, 90, 'g2'], [90, 210, 'g3']];
    let nodes = '', lines = '', sens = '';
    groups.forEach((g, gi) => {
      for (let k = 0; k < 4; k++) {
        const a = (g[0] + 15 + k * 30) * Math.PI / 180, x = cx + 178 * Math.cos(a), y = cy + 178 * Math.sin(a);
        lines += `<line class="nl" x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${cx}" y2="${cy}"/><line class="nf ${g[2]}" style="--k:${gi * 4 + k}" pathLength="1" x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${cx}" y2="${cy}"/>`;
        nodes += `<circle class="nn ${g[2]}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15"/>`;
      }
    });
    for (let k = 0; k < 36; k++) { const a = k * 10 * Math.PI / 180; sens += `<circle class="ns" style="--k:${k % 9}" cx="${(cx + 262 * Math.cos(a)).toFixed(1)}" cy="${(cy + 262 * Math.sin(a)).toFixed(1)}" r="3.2"/>`; }
    return `<figure class="natd" data-r><svg viewBox="0 0 600 600" role="img" aria-label="${t('nat_a')}"><circle class="nring" cx="${cx}" cy="${cy}" r="262"/><circle class="nring" cx="${cx}" cy="${cy}" r="178"/>${lines}${sens}${nodes}<circle class="ncore" cx="${cx}" cy="${cy}" r="78"/><text x="${cx}" y="${cy - 4}" text-anchor="middle" class="nt1">${t('nat_c')}</text><text x="${cx}" y="${cy + 20}" text-anchor="middle" class="nt2">${t('nat_c2')}</text></svg>
<figcaption class="nleg"><span class="g1">${t('nat_g1')}</span><span class="g2">${t('nat_g2')}</span><span class="g3">${t('nat_g3')}</span><span class="g4">${t('nat_g4')}</span></figcaption></figure>`;
  };
  const stair = () => `<div class="stair" data-r><p class="small">${t('tr_depth')}</p><ol>${[1, 2, 3, 4, 5].map(i => `<li style="--i:${i}"><b>${t('ta' + i)}</b><span>${t('ta' + i + 'p')}</span><i></i></li>`).join('')}</ol></div>`;
  const paths = () => {
    const rows = ['t', 's', 'c', 'r', 'g'];
    return `<div class="scroll-x paths-wrap" data-r><table class="cmp paths"><thead><tr><th></th><th>${t('pa1')}</th><th>${t('pa2')}</th><th class="hi">${t('pa3')}</th></tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${t('pr_' + r)}</th><td>${t('pr_' + r + '1')}</td><td>${t('pr_' + r + '2')}</td><td class="hi">${t('pr_' + r + '3')}</td></tr>`).join('')}</tbody></table></div>`;
  };
  const nowSec = (id, cls) => sec(id, cls, `${sh('cs_now_h', 'cs_now_p')}<div class="nums">${num(552000, 0, '', t('k1'), 0)}${num(52.3, 1, '%', t('k2'), 1)}${num(56, 0, '%', t('k4'), 2)}${num(11, 0, '%', t('k3'), 3)}</div><div class="thr" data-r><span>${t('thr_h')}</span>${[['eye', 1], ['file', 2], ['users', 3], ['zap', 4]].map(q => `<b>${PV.I(q[0])}${t('thr' + q[1])}</b>`).join('')}</div><p class="small src" data-r>${t('k_src')}</p>`);
  V.cybersecurity = () => `
${phead({ h: 'cy_h1', p: 'cy_lead', b: 'cy_cta', a: ' data-topic="soc"', band: PV.socBand() })}
${subnav([['cy-dirs', 'sn_dirs2'], ['cy-now', 'sn_why'], ['cy-ord', 'sn_order'], ['cy-law', 'sn_law']])}
${sec('cy-dirs', '', `${sh('cy_dir_h', 'cy_dir_p')}${PV.dirCards([[L('security-services'), 'search', 'n_ss', 'cy_d1p', 'cy_d1l'], [L('soc-platform'), 'layers', 'n_plat', 'cy_d2p', 'cy_d2l'], [L('soc'), 'shield', 'n_sb', 'cy_d3p', 'cy_d3l', `<a class="p-sub" ${L('national-soc')}>${PV.I('globe')}<span><b>${t('n_ns')}</b>${t('d_ns_s')}</span></a>`]])}`)}
${nowSec('cy-now', 'alt')}
${sec('cy-ord', '', `${sh('cy_ord_h', 'cy_ord_p')}${PV.pipe([1, 2, 3, 4, 5, 6].map(i => ['cy_o' + i, 'cy_o' + i + 'p']))}`)}
${sec('cy-law', 'alt', `${sh('cs_law_h', 'cs_law_p')}${PV.laws([1, 2, 4, 3])}`)}
${sec('', '', rel(PROJ[0]))}
${cta('cs_cta_h', 'cs_cta_p', 'cy_cta', ' data-topic="soc"')}`;

  V['security-services'] = () => `
${phead({ h: 'ss_h1', c: 'n_ss', p: 'ss_lead', b: 'soc_cta', a: ' data-topic="soc"', parents: [['cybersecurity', 'soc_h']], band: PV.scan() })}
${subnav([['ss-what', 'ss_c_h'], ['ss-ph', 'sn_svc'], ['ss-as', 'sn_as'], ['ss-proc', 'sn_proc'], ['ss-tr', 'sn_tr'], ['ss-res', 'sn_res']])}
${sec('ss-what', '', `${sh('ss_c_h', 'ss_c_p')}${PV.icards([['file', 'ss_c1', 'ss_c1p'], ['target', 'ss_c2', 'ss_c2p'], ['users', 'ss_c3', 'ss_c3p'], ['box', 'ss_c4', 'ss_c4p'], ['cpu', 'ss_c5', 'ss_c5p'], ['key', 'ss_c6', 'ss_c6p'], ['zap', 'ss_c7', 'ss_c7p'], ['cap', 'ss_c8', 'ss_c8p']], 4)}`)}
${sec('ss-ph', 'alt', `${sh('svc4_h', 'svc4_p')}${PV.phases()}`)}
${sec('ss-as', '', `${sh('as_h')}${PV.assure()}<p class="small src" data-r>${t('as_note')}</p>`)}
${sec('ss-proc', 'alt', `${sh('ss_s_h')}${PV.pipe([1, 2, 3, 4].map(i => ['as_s' + i, 'ss_s' + i + 'p']))}`)}
${sec('ss-tr', '', `${sh('tr_h', 'tr_p')}${PV.stairs()}<p class="small src" data-r>${t('tr_note')}</p>`)}
${sec('ss-res', 'alt', `${sh('ss_r_h')}${PV.icards([['file', 'ss_r1', 'ss_r1p'], ['chart', 'ss_r2', 'ss_r2p'], ['route', 'ss_r3', 'ss_r3p'], ['refresh', 'ss_r4', 'ss_r4p']], 4)}`)}
${cta('cs_cta_h', 'cs_cta_p', 'soc_cta', ' data-topic="soc"')}`;

  V.soc = () => `
${phead({ h: 'sb_h1', c: 'n_sb', p: 'sb_lead', b: 'soc_cta', a: ' data-topic="soc"', parents: [['cybersecurity', 'soc_h']], band: PV.hubBand() })}
${subnav([['sb-what', 'cs_what_h'], ['sb-scn', 'sn_scn'], ['sb-stages', 'sn_stages'], ['sb-platform', 'cs_pl_h'], ['sb-model', 'sn_mdl'], ['sb-paths', 'sn_paths'], ['sb-time', 'sn_time'], ['sb-ns', 'sn_nat'], ['sb-faq', 'sn_faq']])}
${sec('sb-what', '', `${sh('cs_what_h', 'cs_what_p')}${PV.loop()}<h3 class="sub" data-r>${t('at_h')}</h3>${PV.pipe([1, 2, 3, 4, 5].map(i => ['at' + i, 'at' + i + 'p']))}`)}
${sec('sb-scn', 'alt', `${sh('sc_h', 'sc_p')}${scenario()}<h3 class="sub" data-r>${t('au_day')}</h3>${PV.day()}<div class="auto"><h3 data-r>${t('au_h')}</h3><ul class="ticks lg cols2">${[1, 2, 3, 4].map(i => `<li data-r style="--d:${i}">${t('au' + i)}</li>`).join('')}</ul></div><h3 class="sub" data-r>${t('ib_h')}</h3><div class="nums" style="--n:3">${numx({ v: 1.9, dec: 1, pre: lang === 'en' ? '$' : '', sfx: t('u_mln'), l: t('ib1') }, 0)}${numx({ v: 80, sfx: t('u_days'), l: t('ib2') }, 1)}${numx({ v: 241, sfx: t('u_day1'), l: t('ib3') }, 2)}</div><p class="small src" data-r>${t('ib_src')}</p>`)}
${sec('sb-stages', '', `${sh('cs_st_h', 'cs_st_p')}<div class="stages">${[1, 2, 3].map(stage).join('')}</div>`)}
${sec('sb-platform', 'alt', `${sh('cs_pl_h', 'cs_pl_p')}${PV.hub()}<p class="small src" data-r>${t('cs_pl_n')} <a class="tlink" ${L('soc-platform')}>${t('pl_more')}${AR}</a></p>`)}
${sec('sb-model', '', `${sh('md_h', 'md_p')}<div data-r>${tabs('md', [[t('md2'), `<p class="big sm">${t('md2p')}</p>`], [t('md3'), `<p class="big sm">${t('md3p')}</p>`], [t('md1'), `<p class="big sm">${t('md1p')}</p>`]])}</div><h3 class="sub" data-r>${t('any_h')}</h3>${cols(['mo2', 'mo3', 'mo4'])}`)}
${sec('sb-paths', 'alt', `${sh('pa_h', 'pa_p')}${paths()}`)}
${sec('', '', `${sh('mgm_h')}${PV.icards([['eye', 'mg1', 'mg1p'], ['monitor', 'mg2', 'mg2p'], ['shield', 'mg3', 'mg3p'], ['chart', 'mg4', 'mg4p']], 4)}`)}
${sec('sb-time', 'alt', `${sh('cs_tm_h', 'cs_tm_p')}${PV.strip([1, 2, 3, 4].map(i => ['tm' + i + 'v', 'tm' + i]))}`)}
<section class="sec" id="sb-ns"><div class="wrap"><div class="p-nat">${PV.tree()}<div><h2 data-split>${t('n_ns')}</h2><p class="lead" data-r style="margin-top:18px">${t('sb_ns_p')}</p><a class="btn" data-r style="margin-top:28px" ${L('national-soc')}>${t('sb_ns_more')}${AR}</a></div></div></div></section>
<section class="sec alt" id="sb-faq"><div class="wrap two"><div><h2 data-split>${t('faq_h')}</h2><p class="lead" data-r style="margin-top:20px">${t('cs_disc')}</p></div>${faq([['cq1', 'ca1'], ['cq2', 'ca2'], ['cq3', 'ca3'], ['cq4', 'ca4'], ['cq5', 'ca5'], ['cq6', 'ca6']])}</div></section>
${sec('', '', rel(PROJ[0]))}
${cta('cs_cta_h', 'cs_cta_p', 'soc_cta', ' data-topic="soc"')}`;

  const ARCH = [['ns_a1', 'SOAR', 'layers'], ['ns_a2', t('arch_msoc'), 'clock'], ['ns_a3', t('arch_ti'), 'globe'], ['ns_a4', 'SIEM', 'chart'], ['ns_a5', 'EDR / XDR', 'laptop'], ['ns_a6', 'UEBA, AI-SPM', 'cpu'], ['ns_a7', 'SGRC', 'file'], ['ns_a8', 'NGFW, WAF, Anti-DDoS', 'shield'], ['ns_a9', 'DPI', 'sliders'], ['ns_a10', 'VS / VM, AM', 'search']];
  V['national-soc'] = () => `
${phead({ h: 'ns_h1', c: 'n_ns', p: 'ns_lead', b: 'cta_prj', a: ' data-topic="soc"', parents: [['cybersecurity', 'soc_h'], ['soc', 'n_sb']], band: PV.natBand() })}
${subnav([['ns-why', 'sn_why'], ['ns-dec', 'sn_dec'], ['ns-how', 'sn_nat'], ['ns-arch', 'sn_arch'], ['ns-way', 'sn_way'], ['ns-st', 'sn_stg'], ['ns-rq', 'sn_rq'], ['ns-ppl', 'sn_ppl']])}
${sec('ns-why', '', `${sh('ns_why_h', 'nat_p')}${PV.ilist([['branch', 'ws1', 'ws1p'], ['users', 'ws2', 'ws2p'], ['eye', 'ws3', 'ws3p'], ['layers', 'ws4', 'ws4p']], 'two')}`)}
${sec('ns-dec', 'alt', `${sh('ns_dec_h')}<div class="p-dec">${PV.laws([1, 2, 4, 3])}<div><span class="cap">${t('ns_pr_h')}</span>${PV.ilist([['layers', 'ns_pr1'], ['swap', 'ns_pr2'], ['cpu', 'ns_pr3'], ['building', 'ns_pr4'], ['globe', 'ns_pr5']])}</div></div>`)}
${sec('ns-how', '', `${sh('ns_how_h')}${PV.ilist([['globe', 'nb1'], ['branch', 'nb2'], ['target', 'nb3'], ['layers', 'nb4']], 'lg cols2')}`)}
${sec('ns-arch', 'alt', `${sh('ns_arch_h', 'ns_arch_p')}<div class="p-tags" style="--n:2" data-more="4">${ARCH.map((r, i) => `<article class="p-tg" data-r style="--d:${i % 2}">${PV.I(r[2])}<div><h3>${t(r[0])}</h3><span class="tg">${r[1]}</span><p>${t(r[0] + 'p')}</p></div></article>`).join('')}</div>`)}
${sec('ns-way', '', `${sh('ns_way_h')}${PV.ways()}`)}
${sec('ns-st', 'alt', `${sh('ns_st_h', 'ns_st_p')}${PV.stages('ns_e', 7)}`)}
${sec('ns-rq', '', `${sh('rq_h')}${PV.checks([1, 2, 3, 4, 5, 6].map(i => 'rq' + i), 'p')}<p class="small src" data-r>${t('rq_note')}</p>`)}
${sec('ns-ppl', 'alt', `${sh('ns_k_h', 'ns_k_p')}${PV.icards([['cap', 'ns_k1', 'ns_k1p'], ['users', 'ns_k2', 'ns_k2p'], ['building', 'ns_k3', 'ns_k3p'], ['check', 'ns_k4', 'ns_k4p']], 4)}`)}
${cta('cs_cta_h', 'cs_cta_p', 'cta_prj', ' data-topic="soc"')}`;

  // ----------------------------------------------------- unmanned systems
  // exploded view of a schematic drone; parts grouped by the four technology layers in the list
  const droneX = (Ls, aria) => {
    const W = 500, H = 452, cx = 250, OY = 372, k = 0.866, Z0 = 120;
    const r1 = n => Math.round(n * 10) / 10;
    const P = (x, y, z) => [r1(cx + (x - y) * k), r1(OY + (x + y) * 0.5 - z)];
    const pts = a => a.map(q => q.join(',')).join(' ');
    const poly = (a, c) => `<polygon class="${c}" points="${pts(a)}"/>`;
    const box = (x, y, z, dx, dy, dz) => poly([P(x, y + dy, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], 'f-l') + poly([P(x + dx, y, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x + dx, y, z + dz)], 'f-r') + poly([P(x, y, z + dz), P(x + dx, y, z + dz), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], 'f-t');
    const cyl = (x, y, z, r, h) => { const [sx, sy] = P(x, y, z), rx = r1(r * 1.2247), ry = r1(r * 0.7071), top = r1(sy - h); return `<path class="f-l" d="M${r1(sx - rx)} ${top}V${sy}A${rx} ${ry} 0 0 0 ${r1(sx + rx)} ${sy}V${top}Z"/><ellipse class="f-t" cx="${sx}" cy="${top}" rx="${rx}" ry="${ry}"/>`; };
    const leaf = (x, y, z, th, L, w) => { const c = Math.cos(th), sn = Math.sin(th), q = (a, b) => P(x + a * c - b * sn, y + a * sn + b * c, z); return poly([q(0, -1.6), q(L * 0.42, -w), q(L, -0.6), q(L, 0.6), q(L * 0.5, w * 0.45), q(0, 1.6)], 'f-t bl'); };
    const TIPS = [[-78, 0], [0, -78], [78, 0], [0, 78]];
    let n = 0; const leg = [];
    const lab = (key, ax, ay, side, i) => {
      n++; leg.push([n, key, i]);
      const ex = side < 0 ? 113 : W - 113, tx = side < 0 ? 104 : W - 104, lines = t(key).split('|');
      return `<g class="dx-lb"><path class="dx-ld" d="M${ax} ${ay}H${ex}"/><circle class="dx-dot" cx="${ax}" cy="${ay}" r="2.4"/><text class="dx-tx" x="${tx}" y="${r1(ay + 4)}" text-anchor="${side < 0 ? 'end' : 'start'}">${lines.map((l, j) => `<tspan x="${tx}"${j ? ' dy="13.5"' : ''}>${l}</tspan>`).join('')}</text><g class="dx-no"><circle cx="${ex}" cy="${ay}" r="9"/><text x="${ex}" y="${r1(ay + 4)}" text-anchor="middle">${n}</text></g></g>`;
    };
    const part = (i, z, body, label) => `<g class="dxp" data-i="${i}" style="--dy:${r1((z - Z0) * 0.78)}px">${body}${label}</g>`;
    // guide lines of the exploded view
    let ax = `<path d="M${P(0, 0, -34).join(' ')}V${P(0, 0, 226)[1]}"/>`;
    TIPS.forEach(tp => { const a = P(tp[0], tp[1], 137), b = P(tp[0], tp[1], 300); ax += `<path d="M${a.join(' ')}V${b[1]}"/>`; });
    const out = [];
    // labels are numbered top to bottom, parts are painted bottom to top
    const L = {};
    L.prop = lab('dx1', r1(P(0, -78, 300)[0] + 41.6), P(0, -78, 300)[1], 1, 3);
    L.gnss = lab('dx2', r1(cx - 18.4), r1(P(0, 0, 228)[1] - 3.5), -1, 1);
    L.fc = lab('dx3', P(-24, 24, 188)[0], r1(P(-24, 24, 188)[1] - 1.5), -1, 0);
    L.radio = lab('dx4', P(44, -44, 194)[0], r1(P(44, -44, 194)[1] - 4.5), 1, 0);
    L.frame = lab('dx5', P(-26, 26, 124)[0], r1(P(-26, 26, 124)[1]), -1, 3);
    L.motor = lab('dx6', r1(P(78, 0, 125)[0] + 12.2), r1(P(78, 0, 125)[1] - 6), 1, 3);
    L.bat = lab('dx7', P(22, 0, 66)[0], P(22, 0, 66)[1], 1, 3);
    L.rng = lab('dx8', P(-7, 7, 20)[0], r1(P(-7, 7, 20)[1] - 0.5), -1, 1);
    L.cam = lab('dx9', P(9, -4, -39)[0], P(9, -4, -39)[1], 1, 2);
    // camera on a gimbal
    const lens = P(9, 0, -39);
    out.push(part(2, -40, box(-6, -6, -10, 12, 12, 3) + box(-2, -2, -26, 4, 4, 16) + box(-2, -13, -30, 4, 26, 4) + box(-2, -13, -44, 4, 3, 14) + box(-9, -9, -46, 18, 18, 14) + box(-2, 10, -44, 4, 3, 14) + `<circle class="lens" r="5.2" transform="matrix(-0.866 0.5 0 -1 ${lens[0]} ${lens[1]})" vector-effect="non-scaling-stroke"/><circle class="lens2" r="2.2" transform="matrix(-0.866 0.5 0 -1 ${lens[0]} ${lens[1]})"/>`, L.cam));
    // altitude sensor for landing
    out.push(part(1, 18, box(-7, -7, 18, 14, 14, 5), L.rng));
    // battery
    out.push(part(3, 62, box(-22, -14, 62, 44, 28, 16) + box(-14, -6, 78, 5, 5, 3) + box(9, -6, 78, 5, 5, 3), L.bat));
    // frame: back arms, centre plate, front arms
    const arm = d => d[0] ? box(d[0] < 0 ? -78 : 20, -4, Z0, 58, 8, 5) : box(-4, d[1] < 0 ? -78 : 20, Z0, 8, 58, 5);
    out.push(part(3, Z0, arm([-1, 0]) + arm([0, -1]) + box(-26, -26, Z0 - 2, 52, 52, 9) + arm([1, 0]) + arm([0, 1]), L.frame));
    out.push(part(3, Z0, TIPS.map(tp => cyl(tp[0], tp[1], Z0 + 5, 10, 12)).join(''), L.motor));
    // flight controller and radio
    out.push(part(0, 188, box(-24, -24, 188, 48, 48, 3) + box(-9, -9, 191, 18, 18, 3) + [[-18, -18], [18, -18], [18, 18], [-18, 18]].map(c => { const q = P(c[0], c[1], 191); return `<circle class="pin" cx="${q[0]}" cy="${q[1]}" r="1.6"/>`; }).join(''), L.fc));
    const at = P(37, -34, 203), atop = P(37, -34, 228);
    out.push(part(0, 194, box(30, -44, 194, 14, 20, 9) + `<path class="ant" d="M${at.join(' ')}V${atop[1]}"/><circle class="pin" cx="${atop[0]}" cy="${atop[1]}" r="2.4"/>`, L.radio));
    // satellite navigation module
    out.push(part(1, 228, cyl(0, 0, 228, 15, 7) + (() => { const q = P(0, 0, 235); return `<ellipse class="dome" cx="${q[0]}" cy="${r1(q[1] - 2)}" rx="${r1(9 * 1.2247)}" ry="${r1(9 * 0.7071)}"/>`; })(), L.gnss));
    // propellers
    out.push(part(3, 300, TIPS.map((tp, j) => { const c = P(tp[0], tp[1], 300), th = [0.35, 1.15, 2.05, 2.75][j]; return `<ellipse class="disk" cx="${c[0]}" cy="${c[1]}" rx="41.6" ry="24"/>${leaf(tp[0], tp[1], 300, th, 32, 5)}${leaf(tp[0], tp[1], 300, th + Math.PI, 32, 5)}<ellipse class="f-t" cx="${c[0]}" cy="${c[1]}" rx="4.9" ry="2.8"/>`; }).join(''), L.prop));
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    return `<div class="lay dxw" data-c="layers" data-r><div class="dx-fig"><svg class="dx-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t(aria)}"><g class="dx-ax">${ax}</g>${out.join('')}</svg><ol class="dx-leg">${leg.map(l => `<li data-i="${l[2]}"><b>${l[0]}</b><span>${t(l[1]).replace(/\|/g, ' ')}</span></li>`).join('')}</ol></div><ol class="lay-list">${Ls.map((l, i) => `<li><button type="button" data-i="${i}"${i === 0 ? ' aria-pressed="true"' : ' aria-pressed="false"'}><b>${cap(t(l[0]))}</b><em>${t(l[1])}</em><span>${t(l[2])}</span></button></li>`).join('')}</ol></div>`;
  };
  const USES = [['deliver', 'uu1'], ['agri', 'uu2'], ['patrol', 'uu3'], ['intercept', 'uu4']];
  const CHAIN = [['um1', 'vvvvcv'], ['um2', 'vjjjcj'], ['um3', 'vvcccj']];
  const WHO = { v: 'w_v', j: 'w_j', c: 'w_c' };
  V['unmanned-systems'] = () => `
${phead({ h: 'n_uav', p: 'uav_p', b: 'uav_cta', a: ' data-topic="uav"', scene: 'fleet', sa: ` data-names="${esc(t('ua_fl'))}"`, x: `<ul class="pqf">${[1, 2, 3].map(i => `<li data-r style="--d:${i + 2}">${OKI}<span>${t('uaf' + i)}</span></li>`).join('')}</ul>` })}
${subnav([['ua-use', 'sn_use'], ['ua-models', 'sn_models'], ['ua-tech', 'sn_tech'], ['ua-prod', 'sn_prod'], ['ua-start', 'sn_start']])}
${sec('ua-use', '', `${sh('uu_h', 'uu_p')}<div class="pdg">${USES.map((q, i) => `<article class="pdc spot" data-r data-scene-host style="--d:${i % 2}"><div class="pdc-vis">${scene(q[0])}</div><div class="pdc-b"><h3>${t(q[1])}</h3><p>${t(q[1] + 'p')}</p>${ticks(t(q[1] + 'l'))}</div></article>`).join('')}</div><p class="small src" data-r>${t('uu_note')}</p>`)}
${sec('ua-models', 'alt', `${sh('um_h', 'um_p')}<div class="umc">${CHAIN.map((m, i) => `<article class="spot" data-r style="--d:${i}"><h3>${t(m[0])}</h3><p>${t(m[0] + 'p')}</p>${ticks(t(m[0] + 'l'))}</article>`).join('')}</div>
<h3 class="sub" data-r>${t('ch_h')}</h3><div class="scroll-x" data-r><table class="cmp chain"><thead><tr><th></th>${[1, 2, 3, 4, 5, 6].map(i => `<th scope="col">${t('ch' + i)}</th>`).join('')}</tr></thead><tbody>${CHAIN.map(m => `<tr><th scope="row">${t(m[0])}</th>${m[1].split('').map(c => `<td><span class="who w-${c}">${t(WHO[c])}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="small src" data-r>${t('ch_note')}</p>`)}
${sec('ua-tech', '', `${sh('ut_h', 'ut_p')}${droneX([['ut1', 'utl1', 'utd1'], ['ut2', 'utl2', 'utd2'], ['ut3', 'utl3', 'utd3'], ['ut4', 'utl4', 'utd4']], 'ua_a')}`)}
${sec('ua-prod', 'alt', `${sh('ua_pr_h', 'ua_pr_p')}${cols(['up1', 'up2', 'up3'])}<h3 class="sub" data-r>${t('upr_h')}</h3><ol class="tl txt" style="--n:6" data-r>${[1, 2, 3, 4, 5, 6].map(i => `<li><b>${t('upr' + i)}</b><span>${t('upr' + i + 'p')}</span></li>`).join('')}</ol>`)}
${sec('ua-start', '', `${sh('us_h', 'us_p')}${cols(['us1', 'us2', 'us3'])}`)}
${cta('ua_cta_h', 'ua_cta_p', 'uav_cta', ' data-topic="uav"')}`;

  // --------------------------------------------------------- data centers
  const dcsys = () => `<div class="sysg" data-more="3">${[1, 2, 3, 4, 5, 6].map(i => `<article class="spot" data-r style="--d:${(i - 1) % 3}">${PV.I(['zap', 'snow', 'globe', 'pulse', 'flame', 'lock'][i - 1], 'lg')}<h3>${t('y' + i)}</h3><p>${t('y' + i + 'p')}</p>${ticks(t('y' + i + 'l'))}</article>`).join('')}</div><p class="small src" data-r>${t('dcs_note')}</p>`;
  V['data-centers'] = () => `
${phead({ h: 'n_dc', p: 'dc_p', b: 'dc_cta', a: ' data-topic="dc"', scene: 'dcbuild', sa: dcA(), bcls: 'dcb', cap: '<p class="dc-cap"></p>' })}
${subnav([['dc-cycle', 'sn_cycle'], ['dc-sys', 'dcs_h'], ['dc-eq', 'eq_h'], ['dc-case', 'sn_case']])}
${sec('dc-cycle', '', `${sh('dcc_h', 'dcc_p')}<div data-r>${tabs('dcc', DCST.map(k => [`<b>${t(k)}</b>`, `<p class="big sm">${t(k + 'p')}</p>`]), 'steps')}</div><div class="dcc-v" data-r data-scene-host>${scene('dcbuild', ' data-follow data-stage="0" data-hi')}</div>`)}
${sec('dc-sys', 'alt', `${sh('dcs_h', 'dp_p')}${dcsys()}`)}
${sec('dc-eq', '', `${sh('eq_h', 'eq_p')}<div class="sysg c2">${[['server', 'eq1'], ['refresh', 'eq2']].map((r, i) => `<article class="spot" data-r style="--d:${i}">${PV.I(r[0], 'lg')}<h3>${t(r[1] + '_h')}</h3><p>${t(r[1] + '_p')}</p>${ticks(t(r[1] + '_l'))}${i === 0 ? `<a class="tlink" ${L('services')}>${t('eq_more')}${AR}</a>` : ''}</article>`).join('')}</div>`)}
<section class="sec alt" id="dc-case"><div class="wrap"><div class="rel" data-r><div><p class="tag">${t('rel_h')}</p><h3>${t('p2_n')}</h3><a class="tlink" ${L('projects', 'prj-2')}>${t('prj_all')}${AR}</a></div><ul class="ticks">${[1, 2, 3, 4].map(i => `<li>${t('dk' + i)}</li>`).join('')}</ul></div></div></section>
${cta('dc_cta_h', 'dc_cta_p', 'dc_cta', ' data-topic="dc"')}`;

  // ------------------------------------------------------------- IT products
  const prodCard = (s, i) => `<article class="prod spot" id="card-${s.id}" data-r style="--d:${i % 3}"><h3>${s.name}</h3><p class="muted">${t(s.d)}</p><ul>${t(s.f).split('|').map(x => `<li>${x}</li>`).join('')}</ul><div class="foot"><div class="price">${price(s.id, s.u)}</div><a class="btn ghost sm" href="#sv-quote" data-pick="${s.id}" data-scroll="sv-quote">${t('card_btn')}</a></div></article>`;
  const ocTable = () => `<div class="scroll-x" data-r><table class="cmp oc"><thead><tr><th></th><th>${t('oc_a')}</th><th class="hi">VISAKAI Virt</th></tr></thead><tbody>${[1, 2, 3, 4].map(i => `<tr><th scope="row">${t('oc_r' + i)}</th><td>${t('oc_r' + i + 'a')}</td><td class="hi">${t('oc_r' + i + 'b')}</td></tr>`).join('')}</tbody></table></div>`;
  const mig = () => {
    const vm = side => Array.from({ length: 12 }, (_, k) => `<i style="--w:${Math.floor(k / 4)};--k:${k % 4}"></i>`).join('');
    return `<div class="mig" data-c="mig" data-r><div class="mig-box l"><small>${t('mig_l')}</small><div class="vms">${vm('l')}</div></div><div class="mig-arrow" aria-hidden="true"><span>${t('mig_w')}</span><svg viewBox="0 0 120 24"><path d="M2 12h112M104 4l10 8-10 8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></div><div class="mig-box r"><small>VISAKAI Virt</small><div class="vms">${vm('r')}</div></div><button type="button" class="btn ghost sm mig-re">${t('replay')}</button></div>
<ol class="tl txt" style="--n:4" data-r>${[1, 2, 3, 4].map(i => `<li><b>${t('mg_s' + i)}</b><span>${t('mg_s' + i + 'p')}</span></li>`).join('')}</ol><p class="small src" data-r>${t('mig_note')}</p>`;
  };
  const vflow = () => `<div class="vflow" data-r><ol>${[1, 2, 3, 4, 5].map(i => `<li style="--i:${i}">${PV.I(['laptop', 'branch', 'swap', 'layers', 'server'][i - 1], 'lg')}<b>${t('vf' + i)}</b><span>${t('vf' + i + 'p')}</span></li>`).join('')}</ol><div class="vline" aria-hidden="true"><i></i><i></i><i></i></div></div>
<div class="nums" style="--n:3">${numx({ v: 9000, sfx: '+', l: t('vn1') }, 0)}<div data-r style="--d:1"><b>${t('vn2')}</b><span>${t('vn2p')}</span></div><div data-r style="--d:2"><b>${t('vn3')}</b><span>${t('vn3p')}</span></div></div>`;
  const mailx = () => `<div class="mx" data-c="mstep" data-s="0" data-r><div class="mx-track"><span class="mx-env" aria-hidden="true">${ENV}${LOCK}</span>${[1, 2, 3, 4].map(i => `<button type="button" data-s="${i - 1}" aria-pressed="${i === 1}">${PV.I(['pen', 'key', 'mail', 'archive'][i - 1], 'node')}<b>${t('mp' + i)}</b></button>`).join('')}</div><div class="mx-panel">${[1, 2, 3, 4].map(i => `<p data-s="${i - 1}"${i > 1 ? ' hidden' : ''}>${t('mp' + i + 'p')}</p>`).join('')}</div></div><p class="small src" data-r>${t('mp_note')}</p>
<div class="two mx-lists"><div data-r><h3>${t('ms_h')}</h3><p class="muted">${t('m_d')}</p>${ticks(t('ms_l'))}</div><div data-r style="--d:1"><h3>${t('mc_h')}</h3><p class="muted">${t('l_d')}</p>${ticks(t('mc_l'))}</div></div>`;
  const IND = [['in1', ['virt', 'vdi', 'storage']], ['in2', ['virt', 'storage']], ['in3', ['virt', 'vdi', 'storage']], ['in4', ['virt', 'storage', 'vdi', 'mail']], ['in5', ['virt', 'vdi', 'storage', 'mail', 'link']], ['in6', ['virt', 'storage', 'vdi']], ['in7', ['virt', 'storage', 'vdi', 'mail', 'link']]];
  const inds = () => tabs('ind', IND.map(r => [t(r[0]), `<div class="ind"><ul class="ticks lg">${t(r[0] + 'l').split('|').map(x => `<li>${x}</li>`).join('')}</ul><div class="ind-p"><small>${t('in_used')}</small><div>${SVC.map(s => `<span class="pchip${r[1].includes(s.id) ? ' on' : ''}">${s.name.replace('VISAKAI ', '')}</span>`).join('')}</div></div></div>`]), 'inds');
  V.services = () => `
${phead({ h: 'sv_h1', c: 'n_svc', p: 'sv_p', b: 'sv_cta', scroll: 'sv-quote', scene: 'cluster', sa: clA(), bcls: 'clb', cap: clCap() })}
${subnav([['sv-scale', 'sn_scale'], ['sv-cat', 'nv_svc'], ['sv-mig', 'sn_mig'], ['sv-vdi', 'sn_vdi'], ['sv-mail', 'sn_mail'], ['sv-ind', 'sn_ind'], ['sv-dep', 'sn_dep'], ['sv-quote', 'sn_quote']])}
${sec('sv-scale', '', `${sh('it_sc_h', 'it_sc_p')}<div class="scale solo"><div class="nums sc6">${numx({ v: 500000, sfx: '+', l: t('it_n1') }, 0)}${`<div data-r style="--d:1"><b>2009</b><span>${t('it_n2')}</span></div>`}${numx({ v: 256, l: t('it_n3') }, 2)}${numx({ v: 60000, l: t('it_n4') }, 3)}${numx({ v: 10, sfx: t('u_pb'), l: t('it_n5') }, 4)}${numx({ v: 9000, sfx: '+', l: t('it_n6') }, 5)}</div></div>`)}
${sec('sv-cat', 'alt', `${sh('sv_cat_h', 'st_p')}<div class="prods p3">${SVC.map(prodCard).join('')}<article class="bundle6" data-r style="--d:2"><h3>${t('b_h')}</h3><p>${t('b_p')}</p><ul>${[1, 2, 3].map(i => `<li>${OKI}${t('b_c' + i)}</li>`).join('')}</ul><a class="btn" href="#sv-quote" data-pick="all" data-scroll="sv-quote">${t('card_btn')}${AR}</a></article></div>${P ? `<p class="small note">${t('sample')}</p>` : ''}`)}
<section class="sec"><div class="wrap two"><div><h2 data-split>${t('oc_h')}</h2><p class="lead" data-r style="margin-top:20px">${t('oc_p')}</p>${ocTable()}</div><div class="tco"><h2 data-split>${t('tco_h')}</h2><div class="tco-n" data-r><b><span data-count="20" data-dec="0">20</span>-<span data-count="40" data-dec="0">40</span>%</b><span>${t('tco_n')}</span></div>${PV.ilist([['file', 'tco' + 1, 'tco1p'], ['users', 'tco2', 'tco2p'], ['clock', 'tco3', 'tco3p']], 'lg')}<p class="small" data-r>${t('tco_note')}</p></div></div></section>
${sec('sv-mig', 'alt', `${sh('mig_h', 'mig_p')}${mig()}`)}
${sec('sv-vdi', '', `${sh('vdi_h')}${vflow()}`)}
${sec('sv-mail', 'alt', `${sh('ml_h', 'ml_p')}${mailx()}`)}
${sec('sv-ind', '', `${sh('in_h', 'in_p')}<div data-r>${inds()}</div>`)}
<section class="sec alt"><div class="wrap two"><div id="sv-dep"><h2 data-split>${t('dep_h')}</h2><div class="scroll-x" data-r><table class="cmp"><thead><tr><th></th><th>${t('dep_dc')}</th><th>${t('dep_op')}</th></tr></thead><tbody><tr><th scope="row">${t('r1')}</th><td>${t('r1a')}</td><td>${t('r1b')}</td></tr><tr><th scope="row">${t('r2')}</th><td>VISAKAI</td><td>${t('r2b')}</td></tr><tr><th scope="row">${t('r3')}</th><td>${t('r3a')}</td><td>${t('r3b')}</td></tr><tr><th scope="row">${t('r4')}</th><td>${t('r4a')}</td><td>${t('r4b')}</td></tr></tbody></table></div></div>
<div id="sv-sec"><h2 data-split>${t('sec_h')}</h2>${PV.ilist([['shield', 'k1_t', 'k1_p'], ['lock', 'k2_t', 'k2_p'], ['eye', 'k3_t', 'k3_p'], ['users', 'k4_t', 'k4_p']], 'lg')}</div></div></section>
${sec('sv-start', '', `${sh('st_h')}${PV.pipe([1, 2, 3, 4, 5].map(i => ['st' + i]))}<div class="two faq-wrap"><div><h2 data-split>${t('faq_h')}</h2><p class="lead" data-r style="margin-top:20px">${t('faq_p')}</p></div>${faq([['q1', 'a1'], ['q2', 'a2'], ['q3', 'a3'], ['q5', 'a5'], ['q6', 'a6'], ['q4', 'a4']])}</div>`)}
<section class="sec alt" id="sv-quote"><div class="wrap">${sh('q_h', 'q_p')}<div class="qgrid"><form class="panel form" id="qf" data-c="quote" novalidate>
<div class="full field"><span class="legend" id="q-svc-l">${t('q_svc')}</span><div class="opts" role="group" aria-labelledby="q-svc-l">${SVC.map(s => `<label class="opt"><input type="checkbox" name="svc" value="${s.id}"${s.id === 'mail' || s.id === 'link' ? ' checked' : ''}><span>${s.name}</span></label>`).join('')}</div><span class="err" id="q-svc-err"></span></div>
<div class="full field"><span class="legend" id="q-dep-l">${t('q_dep')}</span><div class="opts" role="radiogroup" aria-labelledby="q-dep-l"><label class="opt"><input type="radio" name="dep" value="onprem" checked><span>${t('dep_op')}</span></label><label class="opt"><input type="radio" name="dep" value="dc"><span>${t('dep_dc')}</span></label><label class="opt"><input type="radio" name="dep" value="unsure"><span>${t('q_unsure')}</span></label></div></div>
<div class="full field" data-for="users"><label for="q-users">${t('q_users')}</label><div class="range"><input id="q-range" type="range" min="10" max="5000" step="10" value="100" aria-label="${t('q_users')}"><input id="q-users" name="q-users" type="number" min="1" max="1000000" step="1" value="100" inputmode="numeric"></div></div>
<div class="full field" data-for="virt" hidden><label for="q-cores">${t('q_cores')}</label><div class="range"><input id="q-crange" type="range" min="8" max="1024" step="8" value="64" aria-label="${t('q_cores')}"><input id="q-cores" name="q-cores" type="number" min="1" max="100000" step="1" value="64" inputmode="numeric"></div></div>
<div class="full field" data-for="storage" hidden><label for="q-tb">${t('q_tb')}</label><div class="range"><input id="q-trange" type="range" min="1" max="1000" step="1" value="50" aria-label="${t('q_tb')}"><input id="q-tb" name="q-tb" type="number" min="1" max="1000000" step="1" value="50" inputmode="numeric"></div></div>
${field('q-co', 'q_co', 'text', 'organization')}${field('q-name', 'fl_name', 'text', 'name', 1)}${field('q-pos', 'fl_pos', 'text', 'organization-title')}${field('q-mail', 'fl_mail', 'email', 'email', 1)}${field('q-phone', 'fl_phone', 'tel', 'tel')}
<div class="field full"><label for="q-cm">${t('q_cm')}</label><textarea id="q-cm" name="q-cm"></textarea></div>
${hp('q-hp')}${consent('q-consent')}
<div class="full"><button class="btn" type="submit">${t('q_send')}${AR}</button></div><div class="full result" id="qf-res" role="status"></div>
</form><aside class="est" id="est"></aside><p class="sr" id="est-live" aria-live="polite"></p></div></div></section>`;

  // ------------------------------------------------------------- SOC platform
  const PMODS = [['SOAR', 'soar', 1], ['SIEM', 'siem', 1], ['EDR', 'edr', 1], ['VS', 'vs', 1], ['VM', 'vm', 1], ['SPC', 'spc', 1], ['AM / CMDB', 'am', 1], ['CERT', 'cert', 1], ['CM', 'cm', 2], ['RM', 'rm', 2], ['BCM', 'bcm', 2], ['ASOC', 'asoc', 2], ['UEBA', 'ueba', 3], ['TIP', 'tip', 3]];
  const pmods = () => `<div class="gf" data-c="gfilter"><div class="chips" role="group" aria-label="${t('pm_h')}"><button type="button" class="chip" data-g="all" aria-pressed="true">${t('fl_all')}</button>${[1, 2, 3].map(g => `<button type="button" class="chip" data-g="${g}" aria-pressed="false">${t('pg' + g)}<small>${t('pg' + g + 's')}</small></button>`).join('')}</div><div class="pm">${PMODS.map((m, i) => `<div class="pmi g${m[2]}" data-g="${m[2]}" data-r style="--d:${i % 4}"><b>${m[0]}</b><span>${t('pmd_' + m[1])}</span></div>`).join('')}</div></div><p class="small src" data-r>${t('pm_note')}</p>`;
  const conn = () => {
    const C8 = [['cn1', ''], ['cn2', 'cn2s'], ['cn3', 'cn3s'], ['cn4', ''], ['cn5', 'cn5s'], ['cn6', ''], ['cn7', ''], ['cn8', 'cn8s']];
    const cell = (c, i) => `<div class="cni" style="--k:${i}"><b>${t(c[0])}</b>${c[1] ? `<span>${t(c[1])}</span>` : ''}<em>${t('cn_ok')}</em></div>`;
    return `<div class="cn" data-r>${C8.slice(0, 4).map(cell).join('')}<div class="cn-hub"><b>${t('cn_hub')}</b><span>SOAR</span></div>${C8.slice(4).map((c, i) => cell(c, i + 4)).join('')}</div><p class="small src" data-r>${t('cn_note')}</p>`;
  };
  const funnel = () => `<div class="fun" data-c="funnel" data-r><div class="fun-rows">${[1, 2, 3, 4, 5].map((i, k) => `<button type="button" data-i="${k}" aria-pressed="${k === 0}" style="--w:${[100, 66, 40, 24, 14][k]}%"><b>${t('fl' + i)}</b><i></i></button>`).join('')}</div><div class="fun-panel">${[1, 2, 3, 4, 5].map((i, k) => `<p data-i="${k}"${k ? ' hidden' : ''}><b>${t('fl' + i)}</b>${t('fl' + i + 'p')}</p>`).join('')}</div></div><p class="small src" data-r>${t('fl_note')}</p>`;
  const icard = () => {
    const G = [['ic_g1', 10, 60], ['ic_g2', 195, 60], ['ic_g3', 380, 60], ['ic_g4', 195, 190], ['ic_g5', 380, 190]];
    const E = [[0, 1], [1, 2], [1, 3], [3, 4], [2, 3]];
    const MAP = [[0, 1, 2], [1], [3], [2], [1], [4], [0, 1, 2, 3, 4]];
    return `<div class="ic" data-c="icard" data-r><script type="application/json">${JSON.stringify(MAP)}</script><div class="ic-head"><span class="ic-id">INC-0427</span><b>${t('ic_t')}</b><span class="badge hi">${t('ic_hi')}</span><span class="badge st"><span class="s1">${t('ic_s1')}</span><span class="s2">${t('ic_s2')}</span></span></div>
<dl class="ic-meta"><div><dt>${t('ic_c')}</dt><dd>${t('ic_cv')}</dd></div><div><dt>MITRE ATT&amp;CK</dt><dd>T1566 Phishing</dd></div><div><dt>${t('ic_af')}</dt><dd>${t('ic_afv')}</dd></div><div><dt>${t('ic_src')}</dt><dd>${t('ic_srcv')}</dd></div></dl>
<div class="ic-body"><div class="ic-graph"><small>${t('ic_g')}</small><svg viewBox="0 0 520 250" aria-hidden="true">${E.map(e => `<line x1="${G[e[0]][1] + 65}" y1="${G[e[0]][2] + 20}" x2="${G[e[1]][1] + 65}" y2="${G[e[1]][2] + 20}"/>`).join('')}${G.map((g, i) => `<g class="gn" data-n="${i}"><rect x="${g[1]}" y="${g[2]}" width="130" height="40" rx="6"/><text x="${g[1] + 65}" y="${g[2] + 25}" text-anchor="middle">${t(g[0])}</text></g>`).join('')}</svg></div>
<div class="ic-pb"><small>${t('ic_pb')}</small><ol>${['00:00', '00:01', '00:01', '00:02', '00:02', '00:03', '00:04'].map((ts, i) => `<li data-i="${i}"><time>${ts}</time><span>${t('pb' + (i + 1))}</span></li>`).join('')}</ol><button type="button" class="btn ghost sm ic-re">${t('replay')}</button></div></div></div>`;
  };
  const dmt = () => {
    const R = [['dm_r1', 'VISAKAI', 'VISAKAI'], ['dm_r2', t('dm_you'), 'VISAKAI'], ['dm_r3', t('dm_you'), t('dm_esc')], ['dm_r4', t('dm_you'), t('dm_you')], ['dm_r5', t('dm_you'), 'VISAKAI'], ['dm_r6', t('dm_you'), t('dm_mon')]];
    const cell = (v, c) => `<td class="${c}${v.startsWith('VISAKAI') ? ' vk' : ''}">${v}</td>`;
    return `<div class="dmt" data-c="dmt" data-m="1" data-r><div class="seg" role="group">${[1, 2].map(m => `<button type="button" data-m="${m}" aria-pressed="${m === 1}"><b>${t('dm' + m)}</b><span>${t('dm_best')}: ${t('dm' + m + 's')}</span></button>`).join('')}</div><table class="cmp dm"><thead><tr><th></th><th class="c1">${t('dm1')}</th><th class="c2">${t('dm2')}</th></tr></thead><tbody>${R.map(r => `<tr><th scope="row">${t(r[0])}</th>${cell(r[1], 'c1')}${cell(r[2], 'c2')}</tr>`).join('')}</tbody></table></div><p class="small src" data-r>${t('dm_note')}</p>`;
  };
  const rings = () => {
    const c = 260, R = [[240, 'lr1', 'lr1s'], [182, 'lr2', 'lr2s'], [124, 'lr3', 'lr3s'], [66, 'lr4', 'lr4s']];
    const atk = [[200, 240], [-25, 182], [110, 240], [35, 124], [250, 182], [160, 124]];
    return `<figure class="rings" data-r><svg viewBox="0 0 520 520" role="img" aria-label="${t('ly2_a')}">${R.map((r, i) => `<circle class="rg r${i}" cx="${c}" cy="${c}" r="${r[0]}"/>`).join('')}${R.map((r, i) => `<text class="rt" x="${c}" y="${c - r[0] + 22}" text-anchor="middle">${t(r[1])}</text>`).join('')}<circle class="core" cx="${c}" cy="${c}" r="34"/>${atk.map((a, i) => `<g transform="rotate(${a[0]} ${c} ${c})"><circle class="atk" style="--k:${i};--dx:${-(262 - a[1])}px" cx="${c + 262}" cy="${c}" r="5"/><circle class="hit" style="--k:${i}" cx="${c + a[1]}" cy="${c}" r="11"/></g>`).join('')}</svg></figure>`;
  };
  const build = () => `<div class="blk" data-r><b class="b0">${t('bk0')}</b>${[1, 2, 3, 4, 5, 6].map(i => `<span style="--k:${i}">${t('bk' + i)}</span>`).join('')}</div>`;
  const PIL = [['pi1', 4, 6], ['pi2', 4, 8], ['pi3', 3, 6], ['pi4', 2, 4], ['pi5', 2, 4], ['pi6', 1, 2]];
  const gantt = () => `<div class="gantt" data-r><div class="g-axis" aria-hidden="true"><span></span><div>${Array.from({ length: 9 }, (_, w) => `<em style="--x:${w / 8 * 100}%">${w}</em>`).join('')}</div></div>${PIL.map((p, i) => `<div class="g-row"><div class="g-lab"><b>${t(p[0])}</b><span>${t(p[0] + 'p')}</span></div><div class="g-track"><i style="--b:${p[2] / 8 * 100}%;--r:${(p[1] / p[2] * 100).toFixed(1)}%;--k:${i}"><span>${p[1]}-${p[2]} ${t('pi_wk')}</span></i></div></div>`).join('')}</div>`;
  V['soc-platform'] = () => `
${phead({ h: 'pl_h1', c: 'n_plat', p: 'pl_lead', b: 'pl_cta', a: ' data-topic="soc"', parents: [['cybersecurity', 'soc_h']], band: PV.cloud(CLOUD.concat([['EDR'], ['CERT'], ['TIP']]).slice(0, 12), 'cl_lbl', 'plat') })}
${subnav([['pl-mods', 'sn_mods'], ['pl-sol', 'sn_sol'], ['pl-con', 'sn_con'], ['pl-flow', 'sn_flow'], ['pl-card', 'sn_card'], ['pl-dm', 'sn_dm'], ['pl-ly', 'sn_ly'], ['pl-pil', 'sn_pil']])}
${sec('pl-mods', '', `${sh('pm_h', 'pm_p')}${pmods()}<p class="partner" data-r>${t('pl_partner')}</p>`)}
${sec('pl-sol', 'alt', `${sh('sol_h', 'sol_p')}<div class="p-tags" style="--n:3" data-more="4">${MODS.map((m, i) => `<article class="p-tg" data-r style="--d:${i % 3}">${PV.I(['chart', 'laptop', 'globe', 'users', 'search', 'sliders', 'lock', 'cpu', 'shield', 'box', 'zap', 'file'][i])}<div><h3>${m}</h3><span class="tg">${t('m' + (i + 1))}</span><p>${t('ml' + (i + 1))}</p></div></article>`).join('')}</div><h3 class="sub" data-r>${t('sol_f_h')}</h3>${PV.pipe([1, 2, 3, 4].map(i => ['sol_f' + i, 'sol_f' + i + 'p']))}`)}
${sec('pl-con', '', `${sh('cn_h', 'cn_p')}${conn()}`)}
${sec('pl-flow', 'alt', `${sh('fl_h', 'fl_p')}${PV.funnel()}`)}
${sec('pl-card', '', `${sh('ic_h', 'ic_p')}${icard()}`)}
${sec('pl-dm', 'alt', `${sh('dm_h', 'dm_p')}${PV.models()}`)}
${sec('pl-ly', '', `${sh('ly2_h')}${PV.layers()}<p class="small src" data-r>${t('ly2_note')}</p>`)}
<section class="sec alt"><div class="wrap split"><div><h2 data-split>${t('bd_h')}</h2>${PV.ilist([['box', 'bd1', 'bd1p'], ['layers', 'bd2', 'bd2p'], ['users', 'bd3', 'bd3p']], 'lg')}</div>${PV.blocks()}</div></section>
${sec('pl-pil', '', `${sh('pi_h', 'pi_p')}${gantt()}`)}
${cta('pl_cta_h', 'pl_cta_p', 'pl_cta', ' data-topic="soc"')}`;

  // ------------------------------------------------------------- post-quantum
  const rk = () => {
    const sl = (id, k, min, max, v) => `<div class="rk-f"><label for="${id}">${t(k)}</label><div class="rk-in"><input type="range" id="${id}" min="${min}" max="${max}" step="1" value="${v}"><output for="${id}"></output></div></div>`;
    return `<div class="rk" data-c="rk" data-r><div class="rk-form">${sl('rk-x', 'rk_x', 1, 40, 15)}${sl('rk-y', 'rk_y', 1, 15, 6)}${sl('rk-z', 'rk_z', 3, 30, 12)}<p class="small">${t('rk_typ')}</p></div>
<div class="rk-out"><div class="rk-bars"><div class="rk-b b1"><small>${t('rk_bar1')}</small><div class="rk-t"><i class="x"></i><i class="y"></i></div></div><div class="rk-b b2"><small>${t('rk_bar2')}</small><div class="rk-t"><i class="z"></i></div></div><div class="rk-ax" aria-hidden="true">${[0, 10, 20, 30, 40, 50].map(v => `<em style="--x:${v / 55 * 100}%">${v}</em>`).join('')}</div></div><p class="rk-v" aria-live="polite"></p><script type="application/json">${JSON.stringify({ bad: t('rk_bad'), ok: t('rk_ok'), yrs: t('yrs'), lang })}</script></div></div><p class="small src" data-r>${t('rk_rule')}</p>`;
  };
  const qbits = () => `<div class="qb"><div class="qb-bars" data-r><div class="qbr"><b>${t('qb1')}</b><span>${t('qb1l')}</span><i style="--w:100%"></i></div><div class="qbr"><b>${t('qb2')}</b><span>${t('qb2l')}</span><i style="--w:5%"></i></div></div><div class="qb-prob" data-r><div class="qp"><b>28-49%</b><span>${t('qp1')}</span><i style="--a:28%;--b:49%"></i></div><div class="qp"><b>51-70%</b><span>${t('qp2')}</span><i style="--a:51%;--b:70%"></i></div></div></div><p class="small src" data-r>${t('qb_src')}</p>`;
  const cg = () => `<div class="cg">${[1, 2].map(i => `<div class="cgc c${i}" data-r style="--d:${i}"><small>${t('cg' + i)}</small><h3>${t('cg' + i + 'a')}</h3><p>${t('cg' + i + 'p')}</p><div class="tags">${t('cg' + i + 'l').split('|').map(x => `<span>${x}</span>`).join('')}</div></div>`).join('')}</div><p class="lead cg-note" data-r>${t('cg_note')}</p>`;
  const stds = () => `<div class="std">${[['FIPS 203', 'ML-KEM', 'sd1'], ['FIPS 204', 'ML-DSA', 'sd2'], ['FIPS 205', 'SLH-DSA', 'sd3'], [t('sd4k'), 'FN-DSA, HQC', 'sd4']].map((s, i) => `<div class="stdc spot${i === 3 ? ' nx' : ''}" data-r style="--d:${i}"><small>${s[0]}</small><b>${s[1]}</b><p>${t(s[2])}</p></div>`).join('')}</div><div class="std-vn" data-r><b>TCVN</b><p>${t('sd_vn')}</p></div><p class="lead" data-r style="margin-top:28px;max-width:60ch">${t('sd_hyb')}</p>`;
  const DL = [['dj1', [[2030, 'dj1a'], [2035, 'dj1b']]], ['dj2', [[2027, 'dj2a'], [2030, 'dj2b'], [2033, 'dj2c'], [2035, 'dj2d']]], ['dj3', [[2026, 'dj3a'], [2030, 'dj3b'], [2035, 'dj3c']]], ['dj4', [[2028, 'dj4a'], [2031, 'dj4b'], [2035, 'dj4c']]], ['dj5', [[2030, 'dj5a']]], ['dj6', [[2030, 'dj6a'], [2035, 'dj6b']]]];
  const dline = () => `<div class="dl" data-c="dl" data-r><div class="dl-ax" aria-hidden="true"><span></span><div>${Array.from({ length: 11 }, (_, k) => `<em style="--x:${k * 10}%">${2026 + k}</em>`).join('')}</div></div>${DL.map((r, ri) => `<div class="dl-row${r[0] === 'dj6' ? ' vn' : ''}"><b>${t(r[0])}</b><div class="dl-tr"><i class="dl-l" style="--a:${(r[1][0][0] - 2026) * 10}%;--b:${(r[1][r[1].length - 1][0] - 2026) * 10}%"></i>${r[1].map((m, mi) => `<button type="button" class="dl-m${m[0] === 2035 ? ' end' : ''}" style="--x:${(m[0] - 2026) * 10}%;--k:${ri + mi}" aria-label="${m[0]}: ${esc(t(m[1]))}"><span>${m[0]}: ${t(m[1])}</span></button>`).join('')}</div><ul class="dl-list">${r[1].map(m => `<li><time>${m[0]}</time>${t(m[1])}</li>`).join('')}</ul></div>`).join('')}</div><p class="small src" data-r>${t('dl_src')}</p>`;
  const vnchart = () => {
    const X = y => 50 + (y - 2026) * 60, Y = p => 260 - p * 2.1;
    const pts = [[2026, 0], [2029, 0], [2032, 70], [2035, 100], [2036, 100]];
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p[0])} ${Y(p[1])}`).join('');
    const M = [[2028, 0, 'vm1', '2027-2029'], [2030, 23, 'vm2', '2030'], [2032, 70, 'vm3', '2032'], [2033, 80, 'vm4', '2033'], [2035, 100, 'vm5', '2035']];
    return `<div class="vnc" data-r><figure><svg viewBox="0 0 700 300" role="img" aria-label="${t('vn_y')}"><rect class="band" x="${X(2027)}" y="30" width="${X(2029) - X(2027)}" height="230"/>${[0, 50, 100].map(p => `<line class="gl" x1="50" x2="650" y1="${Y(p)}" y2="${Y(p)}"/><text class="yl" x="40" y="${Y(p) + 4}" text-anchor="end">${p}%</text>`).join('')}${[2026, 2028, 2030, 2032, 2034, 2036].map(y => `<text class="xl" x="${X(y)}" y="285" text-anchor="middle">${y}</text>`).join('')}<path class="area" d="${d}L${X(2036)} ${Y(0)}L${X(2026)} ${Y(0)}Z"/><path class="ln" pathLength="1" d="${d}"/>${M.filter(m => m[0] !== 2028).map(m => `<circle class="pt" cx="${X(m[0])}" cy="${Y(m[1])}" r="5"/>`).join('')}</svg><figcaption class="small">${t('vn_y')}. ${t('vn_chart')}.</figcaption></figure><ol class="vm">${M.map(m => `<li><time>${m[3]}</time><span>${t(m[2])}</span></li>`).join('')}</ol></div><p class="small src" data-r>${t('vn_note')}</p>`;
  };
  const qkd = () => {
    const keys = ['qk_n5', 'qk_n7', 'qk_n1', 'qk_n2', 'qk_n3', 'qk_n4', 'qk_n6'];
    const N = keys.map((k, i) => { const a = (240 - i * 20) * Math.PI / 180; return [k, Math.round(520 + 395 * Math.cos(a)), Math.round(180 - 160 * Math.sin(a))]; });
    const A = [520, 180], B = [700, 180];
    return `<div class="qkd" data-c="qkd" data-mode="all" data-r><div class="seg" role="group">${[['all', 'fl_all'], ['pqc', 'qk1'], ['qkd', 'qk2']].map((m, i) => `<button type="button" data-mode="${m[0]}" aria-pressed="${i === 0}"><b>${t(m[1])}</b></button>`).join('')}</div><figure><svg viewBox="0 0 780 360" role="img" aria-label="${t('qk_a')}">${N.map(n => `<line class="pq" pathLength="1" x1="${n[1] + Math.max(70, Math.round(t(n[0]).length * 3.85 + 15))}" y1="${n[2]}" x2="${A[0] - 50}" y2="${A[1]}"/>`).join('')}<line class="qline" x1="${A[0] + 50}" y1="${A[1]}" x2="${B[0] - 50}" y2="${B[1]}"/><line class="qph" pathLength="1" x1="${A[0] + 50}" y1="${A[1]}" x2="${B[0] - 50}" y2="${B[1]}"/><text class="qft" x="${(A[0] + B[0]) / 2}" y="${A[1] - 16}" text-anchor="middle">QKD</text><text class="qfs" x="${(A[0] + B[0]) / 2}" y="${A[1] + 52}" text-anchor="middle">${t('qk_fib')}</text>${N.map(n => { const w = Math.max(140, Math.round(t(n[0]).length * 7.7 + 30)); return `<g class="node"><rect x="${n[1] - w / 2}" y="${n[2] - 15}" width="${w}" height="30" rx="15"/><text x="${n[1]}" y="${n[2] + 5}" text-anchor="middle">${t(n[0])}</text></g>`; }).join('')}${[[A, 'A'], [B, 'B']].map(d => { const lbl = t('qk_dc'), two = lbl.length > 12 && lbl.indexOf(' ') > 0, cut = two ? lbl.lastIndexOf(' ', Math.ceil(lbl.length / 2) + 2) : -1, ls = two ? [lbl.slice(0, cut), lbl.slice(cut + 1)] : [lbl], w = Math.max(104, Math.round(Math.max(...ls.map(x => x.length)) * 8 + 26)), h = 52 + (ls.length - 1) * 16; return `<g class="dc"><rect x="${d[0][0] - w / 2}" y="${d[0][1] - h / 2}" width="${w}" height="${h}" rx="8"/>${ls.map((x, j) => `<text x="${d[0][0]}" y="${d[0][1] - h / 2 + 22 + j * 16}" text-anchor="middle">${x}</text>`).join('')}<text class="s" x="${d[0][0]}" y="${d[0][1] + h / 2 - 10}" text-anchor="middle">${d[1]}</text></g>`; }).join('')}</svg></figure><div class="two qk-cols">${[1, 2].map(i => `<div class="qkc k${i}"><small>${t('qk' + i + 's')}</small><h3>${t('qk' + i)}</h3>${ticks(t('qk' + i + 'l'))}</div>`).join('')}</div></div><p class="small src" data-r>${t('qk_note')}</p>`;
  };
  const pprod = () => tabs('pp', [
    [t('pp1'), `<div class="pp"><p class="big sm">${t('pp1p')}</p><div class="nums" style="--n:2">${numx({ v: 10, l: t('pp1n1') }, 0)}${numx({ v: 10000, l: t('pp1n2') }, 1)}</div>${ticks(t('pp1l'))}</div>`],
    [t('pp2'), `<div class="pp"><p class="big sm">${t('pp2p')}</p><div class="nums" style="--n:2">${numx({ v: 100, pre: t('pp2n1p') + ' ', l: t('pp2n1') }, 0)}${numx({ v: 30, l: t('pp2n2') }, 1)}</div>${ticks(t('pp2l'))}</div>`],
    [t('pp3'), `<div class="pp"><p class="big sm">${t('pp3p')}</p>${ticks(t('pp3l'), 'lg')}</div>`]
  ], 'ppt');
  const tracks = () => tabs('tk', [
    [`<b>${t('tk1')}</b><small>${t('tk1s')}</small>`, `<ol class="tl txt in" style="--n:4">${['a', 'b', 'c', 'd'].map(x => `<li><b>${t('t1' + x)}</b><span>${t('t1' + x + 'v')}</span></li>`).join('')}</ol>`],
    [`<b>${t('tk2')}</b><small>${t('tk2s')}</small>`, `<ol class="tl txt in" style="--n:5">${['a', 'b', 'c', 'd', 'e'].map(x => `<li><b>${t('t2' + x)}</b><span>${t('t2' + x + 'v')}</span></li>`).join('')}</ol>`]
  ], 'tks');
  V['post-quantum'] = () => `
${phead({ h: 'pq_h1', c: 'n_pqc', p: 'pq_lead', b: 'pq_cta', scroll: 'pq-dirs', band: PV.pqBand(), x: `<ul class="pqf">${[1, 2, 3].map(i => `<li data-r style="--d:${i + 2}">${OKI}<span>${t('pqf' + i)}</span></li>`).join('')}</ul>` })}
${subnav([['pq-dirs', 'sn_dirs'], ['pq-risk', 'sn_risk'], ['pq-chg', 'sn_chg'], ['pq-std', 'sn_std'], ['pq-dl', 'sn_dl'], ['pq-vn', 'sn_vn'], ['pq-qkd', 'sn_qkd'], ['pq-prod', 'sn_prod2'], ['pq-tracks', 'sn_tracks']])}
${sec('pq-dirs', '', `${sh('pd_h', 'pd_p')}<div class="pdg">${[['lattice', 'pd1'], ['route', 'pd2'], ['flow', 'pd3'], ['dist', 'pd4']].map((q, i) => `<article class="pdc spot" data-r data-scene-host style="--d:${i % 2}"><div class="pdc-vis">${scene(q[0])}</div><div class="pdc-b"><h3>${t(q[1])}</h3><p>${t(q[1] + 'p')}</p>${ticks(t(q[1] + 'l'))}</div></article>`).join('')}</div>`)}
${sec('pq-risk', 'alt', `<p class="eyebrow grp" data-r>${t('sec_grp_h')}</p>${sh('rk_h', 'rk_p')}${rk()}<h3 class="sub" data-r>${t('qb_h')}</h3><p class="lead" data-r style="max-width:56ch;margin:-12px 0 28px">${t('qb_p')}</p>${qbits()}`)}
${sec('pq-chg', '', `${sh('cg_h')}${cg()}`)}
${sec('pq-std', 'alt', `${sh('sd_h')}${stds()}`)}
${sec('pq-dl', '', `${sh('dl_h', 'dl_p')}${dline()}`)}
${sec('pq-vn', 'alt', `${sh('vn_h', 'vn_p')}${vnchart()}`)}
${sec('pq-qkd', '', `${sh('qk_h', 'qk_p')}${qkd()}`)}
${sec('pq-prod', 'alt', `${sh('pp_h', 'pp_p')}<div data-r>${pprod()}</div><h3 class="sub" data-r>${t('ex_h')}</h3><p class="lead" data-r style="max-width:60ch;margin:-12px 0 28px">${t('ex_p2')}</p><div class="cases">${[1, 2, 3].map(i => `<div class="case exc" data-r style="--d:${i}"><span class="tag">${t('ex' + i)}</span><p>${t('ex' + i + 'p')}</p></div>`).join('')}</div><p class="small src" data-r>${t('ex_note')}</p>`)}
${sec('pq-tracks', '', `${sh('tk_h')}${PV.tracks()}<p class="small src" data-r>${t('tk_note')}</p>`)}
${sec('', 'alt', `${sh('wy_h')}${PV.icards([['users', 'wy1', 'wy1p'], ['box', 'wy2', 'wy2p'], ['sliders', 'wy3', 'wy3p'], ['shield', 'wy4', 'wy4p'], ['search', 'wy5', 'wy5p'], ['building', 'wy6', 'wy6p']], 3)}`)}
${cta('pq_cta_h', 'pq_cta_p', 'pq_cta_b', ' data-topic="pqc"')}`;

  // ------------------------------------------------------------- projects
  V.projects = () => `
${phead({ h: 'n_prj', p: 'prj_lead' })}
<section class="sec" style="padding-top:0"><div class="wrap" data-c="filter"><div class="chips" role="group" aria-label="${t('th_sec')}">${[['all', 'fl_all'], ['bank', 'sec_banks'], ['tel', 'sec_tel']].map((c, i) => `<button type="button" class="chip" data-sector="${c[0]}" aria-pressed="${i === 0}">${t(c[1])}</button>`).join('')}</div>
<h2 class="sr">${t('prj_list')}</h2><div class="pcases">${PROJ.map((p, i) => `<article class="pcase spot" id="prj-${p.id}" data-s="${p.s}" data-r style="--d:${i % 2}"><p class="pc-tags"><span class="tag">${secName(p.s)}</span><span class="tag">${t(p.a)}</span></p><h3>${t('p' + p.id + '_n')}</h3><dl><div><dt>${t('lb_task')}</dt><dd>${t('pt' + p.id)}</dd></div><div><dt>${t('lb_done')}</dt><dd>${t('p' + p.id + '_r')}</dd></div>${p.id === 1 ? `<div><dt>${t('lb_more')}</dt><dd>${t('p1_x')}</dd></div>` : ''}</dl></article>`).join('')}</div></div></section>
${cta('ct_h', 'ct_p', 'n_ct')}`;

  // -------------------------------------------------------------- company
  V.company = () => `
${phead({ h: 'co_h1', c: 'n_co', p: 'co_lead' })}
${subnav([['co-ex', 'ex_h'], ['co-cmp', 'cmp_h'], ['co-off', 'co_off_h']])}
<section class="sec" id="co-ex"><div class="wrap split"><div><h2 data-split>${t('ex_h')}</h2></div><div><p class="big sm" data-scrub>${t('stmt')}</p><p class="co-ex" data-r>${t('ex_p')}</p><p class="small" data-r style="margin-top:20px;max-width:60ch">${t('ex_law')}</p></div></div></section>
${sec('co-cmp', 'alt', `${sh('cmp_h', 'cmp_p')}${PV.ilist([['shield', 'cmp1'], ['pulse', 'cmp2'], ['key', 'cmp3'], ['layers', 'cmp4'], ['route', 'cmp5'], ['building', 'cmp6']], 'lg cols2')}`)}
<section class="quote"><div class="wrap"><p class="big" data-scrub>${t('val')}</p></div></section>
${sec('co-off', '', `${sh('co_off_h')}<div class="co-off"><div class="cols" style="--n:2">${colHP(t('ct_hq'), t('ct_hq_v'), 0)}${colHP(t('ct_of'), t('ct_of_v'), 1)}</div><div class="co-leg" data-r><h3 class="h4">${t('co_leg_h')}</h3><dl class="kv"><dt>${t('ft_co')}</dt><dd>VISAKAI TECHNOLOGY JOINT STOCK COMPANY</dd><dt>${t('ft_reg')}</dt><dd>3703009989</dd><dt>${t('ft_addr')}</dt><dd lang="vi">Số 424/11A, đường Lê Hồng Phong, Khu 4, Phường Phú Lợi, Thành phố Hồ Chí Minh, Việt Nam</dd><dt>${t('ft_mail')}</dt><dd><a href="mailto:${esc(MAIL)}">${esc(MAIL)}</a>, <a href="mailto:${esc(LEGAL_MAIL)}">${esc(LEGAL_MAIL)}</a></dd></dl></div></div>`)}
${cta('ct_h', 'ct_p', 'n_ct')}`;

  // -------------------------------------------------------------- contact
  V.contact = () => `
${phead({ h: 'ct_h', c: 'n_contacts', p: 'ct_p' })}
<section class="sec alt"><div class="wrap split"><dl class="cdl" data-r><div><dt>${t('ct_mail1')}</dt><dd><a href="mailto:${esc(MAIL)}">${esc(MAIL)}</a></dd></div><div><dt>${t('ct_mail2')}</dt><dd><a href="mailto:${esc(LEGAL_MAIL)}">${esc(LEGAL_MAIL)}</a></dd></div><div><dt>${t('ct_hq')}</dt><dd>${t('ct_hq_v')}</dd></div><div><dt>${t('ct_of')}</dt><dd>${t('ct_of_v')}</dd></div></dl>
<form class="panel form" id="cf" data-c="contact" data-r style="--d:1" novalidate><p class="small muted req">${t('req_note')}</p>${field('cf-name', 'fl_name', 'text', 'name', 1)}${field('cf-org', 'fl_org', 'text', 'organization')}${field('cf-pos', 'fl_pos', 'text', 'organization-title')}${field('cf-mail', 'fl_mail', 'email', 'email', 1)}${field('cf-phone', 'fl_phone', 'tel', 'tel')}
<div class="field"><label for="cf-topic">${t('fl_topic')}</label><select id="cf-topic" name="cf-topic"><option value="soc">${t('tp_soc')}</option><option value="pqc">${t('tp_pqc')}</option><option value="svc">${t('n_svc')}</option><option value="uav">${t('n_uav')}</option><option value="dc">${t('n_dc')}</option><option value="other">${t('tp_oth')}</option></select></div>
<div class="field full"><label for="cf-msg">${t('fl_msg')}</label><textarea id="cf-msg" name="cf-msg"></textarea></div>
${hp('cf-hp')}${consent('cf-consent')}
<div class="full"><button class="btn" type="submit">${t('send')}${AR}</button></div><div class="full result" id="cf-res" role="status"></div></form></div></section>`;

  // ---------------------------------------------------------------- legal
  V.legal = () => `
${phead({ h: 'legal_h', p: 'lg_upd' })}
<section class="sec" style="padding-top:0"><div class="wrap prose">
<h2 id="privacy">${t('ft_priv')}</h2><p>${t('lg_p1')}</p><p>${t('lg_p2')}</p><p>${t('lg_p3')}</p>
<h2 id="terms">${t('ft_terms')}</h2><p>${t('lg_t1')}</p><p>${t('lg_t2')}</p>
<h2 id="cookies">${t('lg_c_h')}</h2><p>${t('lg_c1')}</p>
<dl class="kv"><dt>${t('ft_co')}</dt><dd>VISAKAI TECHNOLOGY JOINT STOCK COMPANY</dd><dt>${t('ft_reg')}</dt><dd>3703009989</dd><dt>${t('ft_addr')}</dt><dd lang="vi">Số 424/11A, đường Lê Hồng Phong, Khu 4, Phường Phú Lợi, Thành phố Hồ Chí Minh, Việt Nam</dd><dt>${t('ft_mail')}</dt><dd><a href="mailto:${esc(LEGAL_MAIL)}">${esc(LEGAL_MAIL)}</a></dd></dl>
</div></section>`;

  V['404'] = () => `
<section class="ph nf"><div class="wrap"><p class="nf-code" aria-hidden="true">404</p><h1 data-split>${t('nf_h')}</h1><p class="lead" data-r style="--d:2">${t('nf_p')}</p><div class="actions" data-r style="--d:3"><a class="btn" ${L('home')}>${t('nf_b')}${AR}</a><a class="btn ghost" ${L('contact')}>${t('n_contacts')}</a></div></div></section>`;

  // ------------------------------------------------------ header / footer
  const cur = v => view === v ? ' aria-current="page"' : '';
  const langLinks = cls => ORDER.map(l => `<a class="${cls}" data-lang="${l}" lang="${l}" hreflang="${l}" href="${url(view === '404' ? 'home' : view, l)}"${l === lang ? ' aria-current="true"' : ''}><span>${NAMES[l]}</span>${cls === 'lm' ? `<small>${l.toUpperCase()}</small>` : ''}</a>`).join('');
  const header = `<div class="bgx" aria-hidden="true"><i class="bo b1"></i><i class="bo b2"></i><i class="bo b3"></i><div class="bgg"></div><div class="scene bgd" data-scene="dust" data-lo></div></div><header class="hd${view === 'home' ? '' : ' solid'}" id="hd"><div class="wrap">
<a class="logo" ${L('home')} aria-label="VISAKAI">${LOGO}</a>
<nav class="nav" aria-label="${t('nav_a')}">
<div class="nv"><button class="nl" type="button" aria-expanded="false" data-mega>${t('n_dirs')}${CHEV}</button><div class="mega"><div class="wrap mega-in"><div><b>${t('n_dirs')}</b><p>${t('mg_dirs_p')}</p></div><div class="mega-links" style="--n:4">${DIRS.map(d => `<div class="mcol"><a ${L(d.v)}><b>${t(d.h)}</b><span>${t(d.s)}</span></a>${(d.sub || []).map(x => `<a class="msub${x[3] ? ' nest' : ''}" ${L(x[0])}><b>${t(x[1])}</b><span>${t(x[2])}</span></a>`).join('')}</div>`).join('')}</div></div></div></div>
<div class="nv"><button class="nl" type="button" aria-expanded="false" data-mega>${t('nv_svc')}${CHEV}</button><div class="mega"><div class="wrap mega-in"><div><b>${t('n_svc')}</b><p>${t('mg_svc_p')}</p><a class="tlink" ${L('services')}>${t('svc_all')}${AR}</a></div><div class="mega-links" style="--n:5">${SVC.map(s => `<a ${L('services', 'card-' + s.id)}><b>${s.name}</b><span>${t(s.d)}</span></a>`).join('')}</div></div></div></div>
<a class="nl" ${L('projects')}${cur('projects')}>${t('n_prj')}</a>
<a class="nl" ${L('company')}${cur('company')}>${t('n_co')}</a>
</nav>
<div class="tools">
<div class="lang"><button class="ib" type="button" aria-expanded="false" aria-label="${t('a_lang')}" data-langbtn>${GLOBE}<span>${lang.toUpperCase()}</span></button><div class="lang-menu">${langLinks('lm')}</div></div>
<button class="ib" type="button" data-theme-toggle aria-pressed="false" aria-label="${t('th_dark')}" title="${t('th_sw')}">${SUN}${MOON}</button>
<a class="btn sm" ${L('contact')}>${t('n_ct')}</a>
<button class="ib menu-btn" type="button" aria-expanded="false" aria-controls="mnav" data-menu data-open="${t('menu')}" data-close="${t('menu_x')}">${t('menu')}</button>
</div></div>
<div class="prog" aria-hidden="true"></div>
<div class="mnav" id="mnav"><p>${t('n_dirs')}</p>${DIRS.map(d => `<a ${L(d.v)}>${t(d.h)}${AR}</a>${(d.sub || []).map(x => `<a class="msub${x[3] ? ' nest' : ''}" ${L(x[0])}>${t(x[1])}${AR}</a>`).join('')}`).join('')}<p>${t('nv_svc')}</p><a ${L('services')}>${t('svc_all')}${AR}</a>${SVC.map(x => `<a class="msub" ${L('services', 'card-' + x.id)}>${x.name}${AR}</a>`).join('')}<p>${t('nv_co')}</p><a ${L('projects')}>${t('n_prj')}${AR}</a><a ${L('company')}>${t('n_co')}${AR}</a><a ${L('contact')}>${t('n_contacts')}${AR}</a><div class="mset">${langLinks('chip')}</div></div>
</header>`;
  const footer = `<footer class="ft"><div class="wrap">
<div class="ft-top"><div class="ft-brand"><a class="logo" ${L('home')} aria-label="VISAKAI">${LOGO}</a><p>${t('ft_tag')}</p></div>
<div><h2 class="fh">${t('n_dirs')}</h2><ul>${DIRS.map(d => `<li><a ${L(d.v)}>${t(d.h)}</a></li>${(d.sub || []).map(x => `<li${x[3] ? ' class="nest"' : ''}><a ${L(x[0])}>${t(x[1])}</a></li>`).join('')}`).join('')}</ul></div>
<div><h2 class="fh">${t('nv_svc')}</h2><ul>${SVC.map(s => `<li><a ${L('services', 'card-' + s.id)}>${s.name}</a></li>`).join('')}</ul></div>
<div><h2 class="fh">${t('nv_co')}</h2><ul><li><a ${L('company')}>${t('n_co')}</a></li><li><a ${L('projects')}>${t('n_prj')}</a></li><li><a ${L('contact')}>${t('n_contacts')}</a></li></ul></div>
<div><h2 class="fh">${t('n_contacts')}</h2><ul><li><a href="mailto:${esc(MAIL)}">${esc(MAIL)}</a></li><li>${t('ct_hq_v')}</li><li>${t('ct_of_v')}</li></ul></div></div>
<div class="ft-legal"><div><small>${t('ft_co')}</small>VISAKAI TECHNOLOGY JOINT STOCK COMPANY</div><div><small>${t('ft_reg')}</small>3703009989</div><div><small>${t('ft_addr')}</small><span lang="vi">Số 424/11A, đường Lê Hồng Phong, Khu 4, Phường Phú Lợi, Thành phố Hồ Chí Minh, Việt Nam</span></div></div>
<div class="ft-bot"><span>&copy; 2026 VISAKAI TECHNOLOGY JSC</span><span class="docs"><a ${L('legal', 'privacy')}>${t('ft_priv')}</a><a ${L('legal', 'terms')}>${t('ft_terms')}</a><a ${L('legal', 'cookies')}>${t('lg_c_h')}</a></span>
<span class="sets">${langLinks('tb')}<span aria-hidden="true">|</span>${[['auto', 'th_a'], ['light', 'th_l'], ['dark', 'th_d']].map(x => `<button type="button" class="tb" data-scheme="${x[0]}">${t(x[1])}</button>`).join('')}</span></div>
</div><div class="ft-mark" aria-hidden="true">${LOGO}</div>${circ('br')}</footer>`;

  const i18n = {}; for (const k of CLIENT_KEYS) i18n[k] = t(k);
  return {
    lang, view,
    title: TITLE[view] ? `${t(TITLE[view])} | VISAKAI` : `${t('hero_h')} | VISAKAI`,
    desc: t(DESC[view]),
    skip: t('skip'),
    header, main: V[view](), footer,
    vk: { lang, view, mode, root, loc: LOC[lang], i18n, svc: SVC.map(s => ({ id: s.id, name: s.name, unit: s.u })), prices: P }
  };
}
