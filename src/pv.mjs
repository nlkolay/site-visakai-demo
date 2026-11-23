// Visuals in the language of the VISAKAI presentation: glass cards, icon tiles, glowing nodes, signals moving along lines.
// Every component reads its words from i18n, works in both themes and folds to one column on phones.
import fs from 'node:fs';

const ICONS = JSON.parse(fs.readFileSync(new URL('./icons.json', import.meta.url), 'utf8'));
Object.assign(ICONS, {
  snow: '<path d="M2 12h20M12 2v20"/><path d="m20 16-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  pulse: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  bank: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7"/><path d="M12 2 20 7H4z"/>',
  tower: '<path d="M4.9 16.1C1 12.2 1 5.8 4.9 1.9M7.8 4.7a6.1 6.1 0 0 0-.8 7.5"/><circle cx="12" cy="9" r="2"/><path d="M16.2 4.8c2 2 2.3 5.1.8 7.5M19.1 1.9a10 10 0 0 1 0 14.1M9.5 18h5M8 22l4-11 4 11"/>',
  factory: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'
});

export function makePV(h) {
  const { t, lang, esc, OKI } = h;
  const I = (n, cls) => `<span class="pi${cls ? ' ' + cls : ''}" aria-hidden="true"><svg viewBox="0 0 24 24">${ICONS[n] || ''}</svg></span>`;
  const split = k => t(k).split('|');

  // ------------------------------------------------------------------ radar: SOC watches around the clock
  const radar = mini => {
    // static picture for no-JS and reduced motion; app.js replaces the points with live ones
    const D = [[118, 92, 0], [292, 74, 1], [312, 238, 1], [104, 268, 0], [212, 338, 1]];
    const pt = (a, r) => { const q = a * Math.PI / 180; return [Math.round(200 + r * Math.sin(q)), Math.round(200 - r * Math.cos(q))]; };
    const trail = [0, 1, 2, 3, 4, 5].map(j => { const a0 = -(j + 1) * 9, a1 = -j * 9, p0 = pt(a0, 190), p1 = pt(a1, 190); return `<path class="swa" style="--o:${(0.2 - j * 0.032).toFixed(3)}" d="M200 200L${p0[0]} ${p0[1]}A190 190 0 0 1 ${p1[0]} ${p1[1]}Z"/>`; }).join('');
    return `<svg class="p-radar${mini ? ' mini' : ''}" data-c="radar" viewBox="0 0 400 400" aria-hidden="true"><defs><radialGradient id="rdg${mini ? 'm' : ''}"><stop offset="0" class="s0"/><stop offset="1" class="s1"/></radialGradient></defs>
<circle class="rg0" cx="200" cy="200" r="190" fill="url(#rdg${mini ? 'm' : ''})"/><circle class="rg1" cx="200" cy="200" r="190"/><circle class="rg2" cx="200" cy="200" r="128"/><circle class="rg3" cx="200" cy="200" r="66"/><path class="rgx" d="M200 10v380M10 200h380"/>
<g class="sw" transform="rotate(250 200 200)">${trail}<path class="swl" d="M200 200V10"/></g>
<g class="thl">${D.map(p => `<g class="tq${p[2] ? ' ok' : ''}"><circle class="tqr" cx="${p[0]}" cy="${p[1]}" r="12"/><circle class="tqd" cx="${p[0]}" cy="${p[1]}" r="6"/></g>`).join('')}</g>
<rect class="rc" x="140" y="166" width="120" height="68" rx="12"/><text class="rt1" x="200" y="203" text-anchor="middle">24/7</text><text class="rt2" x="200" y="222" text-anchor="middle">${esc(t('rd_m'))}</text></svg>`;
  };
  const legend = (a, b) => `<p class="p-leg"><span class="bad">${t(a)}</span><span class="ok">${t(b)}</span></p>`;
  const socBand = () => `<div class="p-band p-socband"><ul class="p-src" aria-hidden="true"><li class="cap">${t('rd_src')}</li>${['SIEM', 'EDR / XDR', 'NGFW', 'DPI', 'DLP', 'WAF'].map((m, i) => `<li style="--k:${i}"><b>${m}</b><i></i></li>`).join('')}</ul>${radar()}${legend('rd_l1', 'rd_l2')}</div>`;

  // ------------------------------------------------------------------ atom: post-quantum
  // hybrid key exchange: a classical and a post-quantum exchange run together; the key holds while either part holds
  const hybrid = mini => `<div class="p-hyb${mini ? ' mini' : ''}" aria-hidden="true"><div class="hy-n">${I('laptop', 'node')}<b>${t('hy_c')}</b></div><div class="hy-ln"><div class="hy-q">${I('cpu')}<span>${t('hy_q')}</span></div><div class="hy-l cl"><span class="hy-t">${t('hy_cl')}</span><i class="tr"></i><i class="pk"></i><i class="x"></i></div><div class="hy-l pq"><span class="hy-t">${t('hy_pq')}</span><i class="tr"></i><i class="pk"></i><i class="pk p2"></i></div></div><div class="hy-n">${I('server', 'node')}<b>${t('hy_s')}</b></div><div class="hy-k">${I('key')}<span>${t('hy_k')}</span></div></div>`;
  const pqBand = () => `<div class="p-band p-pqband">${hybrid()}<ul class="hy-chips">${['ML-KEM', 'ML-DSA', 'SLH-DSA', 'FN-DSA', 'HQC', 'QKD', 'TLS 1.3', 'PKI', 'HSM'].map(x => `<li>${x}</li>`).join('')}</ul></div>`;

  // ------------------------------------------------------------------ floating chips in a panel
  const SPOTS = [[8, 18, -4], [36, 10, 3], [64, 16, -2], [82, 34, 4], [14, 44, 3], [44, 38, -3], [70, 56, -4], [22, 72, -2], [52, 70, 3], [80, 80, -3], [6, 84, 2], [36, 90, -1]];
  const EDGE = [[3, 12, -3], [14, 40, 2], [4, 70, -2], [20, 86, 3], [72, 8, 2], [84, 30, -3], [76, 60, 3], [86, 84, -2], [24, 14, 2], [64, 86, -3]];
  const cloud = (items, labelKey, cls) => { const SP = cls === 'pq' ? EDGE : SPOTS; return `<div class="p-cloud${cls ? ' ' + cls : ''}" aria-hidden="true">${labelKey ? `<span class="cap">${t(labelKey)}</span>` : ''}${items.slice(0, SP.length).map((it, i) => `<span class="cc" style="--x:${SP[i][0]}%;--y:${SP[i][1]}%;--r:${SP[i][2]}deg;--k:${i}">${it[1] ? t(it[1]) : it[0]}</span>`).join('')}</div>`; };

  // ------------------------------------------------------------------ SOC loop: see, warn, stop, report
  const loop = () => `<div class="p-loop" data-r><ol>${[['eye', 'w1'], ['alert', 'w2'], ['zap', 'w3'], ['chart', 'w4']].map((q, i) => `<li style="--k:${i}"><span class="node">${I(q[0])}</span><b>${t(q[1])}</b><p>${t(q[1] + 'p')}</p></li>`).join('')}</ol><p class="back">${I('refresh')}<span>${t('loop_n')}</span></p></div>`;

  // ------------------------------------------------------------------ numbered pipeline with a moving token
  const pipe = rows => `<div class="p-pipe" style="--n:${rows.length}" data-r><i class="ln"></i><i class="tok"></i><ol>${rows.map((r, i) => `<li><span class="num">${i + 1}</span><b>${t(r[0])}</b>${r[1] ? `<span>${t(r[1])}</span>` : ''}</li>`).join('')}</ol></div>`;

  // ------------------------------------------------------------------ an illustrative day: platform around the clock, people for complex cases
  const day = () => {
    let s = 7, ticks = '', dots = '';
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let k = 0; k < 92; k++) {
      const x = +(4 + rnd() * 992).toFixed(1), hard = rnd() < 0.09;
      ticks += `<line class="${hard ? 'w' : 'g'}" x1="${x}" x2="${x}" y1="10" y2="54"/>`;
      if (hard) { const on = x > 333 && x < 750; dots += `<circle class="${on ? 'sd' : 'oc'}" cx="${x}" cy="32" r="${on ? 8 : 6}"/>`; }
    }
    const ax = [0, 3, 6, 9, 12, 15, 18, 21, 24].map(hh => `<span style="--x:${hh / 24 * 100}%">${String(hh).padStart(2, '0')}:00</span>`).join('');
    return `<figure class="p-day" data-r><div class="row"><div class="lb"><b>${t('au_pl')}</b><span>${t('au_pls')}</span></div><div class="ch"><svg viewBox="0 0 1000 64" preserveAspectRatio="none" aria-hidden="true"><rect class="bg" x="0" y="0" width="1000" height="64" rx="10"/>${ticks}</svg></div></div>
<div class="row"><div class="lb"><b>${t('au_sp')}</b><span>${t('au_sps')}</span></div><div class="ch"><svg viewBox="0 0 1000 64" preserveAspectRatio="none" aria-hidden="true"><line class="base" x1="0" x2="1000" y1="32" y2="32"/><rect class="sh" x="333" y="10" width="417" height="44" rx="10"/>${dots}</svg><span class="shl" style="--x:34.6%">${t('au_shift')}</span></div></div>
<div class="row ax"><div></div><div class="axs">${ax}</div></div><i class="cur" aria-hidden="true"></i>
<figcaption><span class="g">${t('au_g1')}</span><span class="w">${t('au_g2')}</span></figcaption></figure>`;
  };

  // ------------------------------------------------------------------ national SOC: a center of centers
  const tree = () => {
    const mids = [86, 260, 434], sens = mids.flatMap(c => [c - 50, c, c + 50]);
    let lines = '', paths = '';
    mids.forEach(c => { lines += `<path d="M260 74 L${c} 140"/>`; });
    sens.forEach((x, i) => { const c = mids[Math.floor(i / 3)]; lines += `<path d="M${c} 186 L${x} 262"/>`; paths += `<circle class="mv" r="4"><animateMotion dur="${3.2 + (i % 4) * 0.6}s" begin="${(i * 0.45).toFixed(2)}s" repeatCount="indefinite" path="M${x} 262 L${c} 186 L${c} 140 L260 74"/></circle>`; });
    return `<figure class="p-tree" data-r><svg viewBox="0 0 520 300" aria-hidden="true"><g class="ln">${lines}</g>${sens.map(x => `<circle class="sn" cx="${x}" cy="270" r="8"/>`).join('')}${paths}</svg>
<div class="top"><b>${t('nat_c')}</b><span>${t('nat_c2')}</span></div>${[1, 2, 3].map((g, i) => `<div class="mid" style="--x:${mids[i] / 5.2}%"><b>${t('nat_g' + g)}</b></div>`).join('')}<figcaption>${t('nat_g4')}</figcaption></figure>`;
  };

  // ------------------------------------------------------------------ icon list and icon cards
  const ilist = (rows, cls) => `<ul class="p-il${cls ? ' ' + cls : ''}">${rows.map((r, i) => `<li data-r style="--d:${i}">${I(r[0])}<div>${r[2] ? `<b>${t(r[1])}</b> <span>${t(r[2])}</span>` : `<span>${t(r[1])}</span>`}</div></li>`).join('')}</ul>`;
  const icards = (rows, n) => `<div class="p-cards" style="--n:${n || rows.length}">${rows.map((r, i) => `<article class="p-cd" data-r style="--d:${i % 4}">${I(r[0], 'lg')}<h3>${t(r[1])}</h3>${r[2] ? `<p>${t(r[2])}</p>` : ''}</article>`).join('')}</div>`;

  // ------------------------------------------------------------------ requirements with check marks
  const checks = (keys, sub) => `<div class="p-req">${keys.map((k, i) => `<div class="it" data-r style="--d:${i % 2}"><span class="ck" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg></span><div><h3 class="h4">${t(k)}</h3>${sub ? `<p>${t(k + sub)}</p>` : ''}</div></div>`).join('')}</div>`;

  // ------------------------------------------------------------------ services before, during and after an incident
  const phases = () => {
    const IC = [['cap', 'users', 'search', 'key', 'cpu'], ['eye', 'zap'], ['sliders', 'file', 'check']];
    return `<div class="p-ph" data-r><div class="phb"><span class="b1">${t('ph1')}</span><span class="b2"><i></i>${t('ph2')}</span><span class="b3">${t('ph3')}</span></div><div class="phc">${[1, 2, 3].map((p, c) => `<ul>${split('ph' + p + 'l').map((x, i) => `<li>${I(IC[c][i] || 'check')}<span>${x}</span></li>`).join('')}</ul>`).join('')}</div></div>`;
  };

  // ------------------------------------------------------------------ training: from every employee to incident responders
  const stairs = () => `<div class="p-stairs" data-r><ol>${[1, 2, 3, 4, 5].map(i => `<li style="--k:${i}"><div class="tx"><b>${t('ta' + i)}</b><span>${t('ta' + i + 'p')}</span></div><i class="bk"></i></li>`).join('')}</ol><p class="ax"><span>${t('tr_depth')}</span><i></i></p></div>`;

  // ------------------------------------------------------------------ assurance: each check moves through four stages
  const assure = () => `<div class="scroll-x" data-r><div class="p-as"><div class="ah"><span></span>${[1, 2, 3, 4].map(i => `<span>${t('as_s' + i)}</span>`).join('')}</div>${[1, 2, 3, 4, 5, 6].map(i => `<div class="rw" style="--k:${i}"><div class="lb"><b>${t('as' + i)}</b><span>${t('as' + i + 'p')}</span></div><div class="tr"><i></i><i></i><i></i><i></i><em class="c${i % 3}"></em></div></div>`).join('')}</div></div>`;

  // ------------------------------------------------------------------ durations in one strip
  const strip = rows => `<div class="p-strip" data-r>${rows.map((r, i) => `<div${i === rows.length - 1 ? ' class="hi"' : ''}><b>${t(r[0])}</b><span>${t(r[1])}</span></div>`).join('')}</div>`;

  // ------------------------------------------------------------------ laws on a vertical line
  const laws = n => `<ol class="p-laws">${(Array.isArray(n) ? n : Array.from({ length: n }, (_, k) => k + 1)).map(i => `<li data-r style="--d:${i}"><time>${t('l' + i + 'd')}</time><span>${t('l' + i)}</span></li>`).join('')}</ol>`;

  // ------------------------------------------------------------------ SOAR at the center: tools in, actions out
  const hub = () => {
    const L = ['SIEM', 'EDR / XDR', 'NGFW', 'DPI', 'DLP', 'WAF'], R = [1, 2, 3, 4, 5];
    const ly = i => 24 + i * (312 / 5), ry = i => 36 + i * (288 / 4);
    let p = '', d = '';
    L.forEach((x, i) => { const y = ly(i); p += `<path d="M0 ${y}C110 ${y} 110 180 152 180"/>`; d += `<circle r="4" class="in"><animateMotion dur="${2.6 + (i % 3) * 0.5}s" begin="${i * 0.4}s" repeatCount="indefinite" path="M0 ${y}C110 ${y} 110 180 152 180"/></circle>`; });
    R.forEach((x, i) => { const y = ry(i); p += `<path d="M248 180C290 180 290 ${y} 400 ${y}"/>`; d += `<circle r="4" class="out"><animateMotion dur="${2.4 + (i % 2) * 0.6}s" begin="${0.9 + i * 0.5}s" repeatCount="indefinite" path="M248 180C290 180 290 ${y} 400 ${y}"/></circle>`; });
    return `<div class="p-hub" data-r><div class="side l"><span class="cap">${t('sh_tools')}</span><ul>${L.map(x => `<li>${x}</li>`).join('')}</ul></div><div class="mid"><svg viewBox="0 0 400 360" aria-hidden="true"><g class="ln">${p}</g>${d}<circle class="hg" cx="200" cy="180" r="74"/><circle class="hb" cx="200" cy="180" r="50"/><text class="h1" x="200" y="180" text-anchor="middle">SOAR</text><text class="h2" x="200" y="200" text-anchor="middle">${esc(t('hub_s2'))}</text></svg></div><div class="side r"><span class="cap">${t('sh_acts')}</span><ul>${R.map(i => `<li>${t('act' + i)}</li>`).join('')}</ul></div></div>
<div class="p-minis">${[1, 2, 3].map(i => `<p data-r style="--d:${i}"><b>${t('spl' + i)}</b> ${t('spl' + i + 'p')}</p>`).join('')}</div>`;
  };

  // ------------------------------------------------------------------ funnel: from raw events to a report
  const funnel = () => `<div class="p-fun" data-r>${[1, 2, 3, 4, 5].map((i, k) => `<div class="rw" style="--k:${k}"><div class="tz"><span>${t('fl' + i)}</span>${k < 2 ? '<i></i><i></i><i></i><i></i>' : ''}</div><p>${t('fl' + i + 'p')}</p></div>`).join('')}</div>`;

  // ------------------------------------------------------------------ delivery models: who does what
  const models = () => {
    const R = [['dm_r1', 'v', 'v'], ['dm_r2', 'y', 'v'], ['dm_r3', 'y', 'e'], ['dm_r4', 'y', 'y'], ['dm_r5', 'y', 'v'], ['dm_r6', 'y', 'm']];
    const pill = c => c === 'v' ? '<span class="pl v">VISAKAI</span>' : c === 'y' ? `<span class="pl y">${t('dm_you')}</span>` : c === 'e' ? `<span class="pl v">VISAKAI</span><span class="sep">›</span><span class="pl y">${t('dm_you')}</span>` : `<span class="pl v">${t('dm_mon')}</span>`;
    return `<div class="scroll-x" data-r><table class="p-dm"><thead><tr><th></th>${[1, 2].map(m => `<th><b>${t('dm' + m)}</b><span>${t('dm_best')}: ${t('dm' + m + 's')}</span></th>`).join('')}</tr></thead><tbody>${R.map(r => `<tr><th scope="row">${t(r[0])}</th><td>${pill(r[1])}</td><td>${pill(r[2])}</td></tr>`).join('')}</tbody></table></div><p class="p-call" data-r>${I('lock')}<span>${t('dm_note')}</span></p>`;
  };

  // ------------------------------------------------------------------ protection layers around the data
  const layers = () => `<div class="p-lay" data-r><div class="box" aria-hidden="true">${[1, 2, 3, 4].map(i => `<div class="l l${i}"><span><em>${t('lr' + i)}</em> ${t('lr' + i + 's')}</span>`).join('')}${'</div>'.repeat(4)}${[0, 1, 2, 3, 4, 5].map(k => `<i class="atk" style="--k:${k};--y:${[12, 30, 46, 62, 78, 90][k]}%;--s:${[6, 16, 27, 6, 16, 37][k]}%"></i>`).join('')}</div>
<div class="side"><span class="cap">${t('lr_lbl')}</span><h3>${t('lr5')}</h3><p>${t('ly2_p')}</p><p class="p-leg"><span class="bad">${t('lr_atk')}</span><span class="mut">${t('lr_stp')}</span></p></div></div>`;

  // ------------------------------------------------------------------ building your own products
  const blocks = () => `<div class="p-blk" data-r><b class="top">${t('bk0')}</b>${[1, 2, 3, 4, 5, 6].map(i => `<span style="--k:${i}">${t('bk' + i)}</span>`).join('')}<i class="base"></i></div>`;

  // ------------------------------------------------------------------ two tracks as chevrons
  const tracks = () => [['tk1', 'tk1s', ['a', 'b', 'c', 'd'], 't1'], ['tk2', 'tk2s', ['a', 'b', 'c', 'd', 'e'], 't2']].map(r => `<div class="p-trk" data-r><p class="cap">${t(r[0])} <span>${t(r[1])}</span></p><ol style="--n:${r[2].length}">${r[2].map((x, i) => `<li${i === r[2].length - 1 ? ' class="hi"' : ''}><b>${t(r[3] + x)}</b><span>${t(r[3] + x + 'v')}</span></li>`).join('')}</ol></div>`).join('');

  // ------------------------------------------------------------------ four topics, one team
  const rings = () => {
    const ring = (id, r) => `<path id="${id}" d="M${300 - r} 300a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0"/>`;
    return `<figure class="p-rings" data-r><svg viewBox="0 0 600 600" role="img" aria-label="${esc(t('hl_h'))}"><defs>${ring('rgo', 262)}${ring('rgm', 196)}</defs><circle class="r4" cx="300" cy="300" r="282"/><circle class="r3" cx="300" cy="300" r="214"/><circle class="r2" cx="300" cy="300" r="148"/><circle class="r1" cx="300" cy="300" r="84"/>
<text class="tp t4" text-anchor="middle"><textPath href="#rgo" startOffset="25%">${esc(t('n_pqc'))}</textPath></text><text class="tp t3" text-anchor="middle"><textPath href="#rgm" startOffset="25%">${esc(t('rg_soc'))}</textPath></text><text class="t2" x="300" y="${300 - 112}" text-anchor="middle">${esc(t('rg_pl'))}</text><text class="t1" x="300" y="300" text-anchor="middle">${esc(t('rg_it'))}</text><text class="t1s" x="300" y="324" text-anchor="middle">${esc(t('rg_its'))}</text>
<circle class="dt d1" r="7"><animateMotion dur="14s" repeatCount="indefinite" path="M38 300a262 262 0 1 1 524 0a262 262 0 1 1 -524 0"/></circle><circle class="dt d2" r="6"><animateMotion dur="10s" repeatCount="indefinite" path="M514 300a214 214 0 1 1 -428 0a214 214 0 1 1 428 0"/></circle></svg></figure>`;
  };

  // ------------------------------------------------------------------ data center: engineering systems at a glance
  const ctaCard = () => `<div class="p-ctac" data-r><a class="ml" href="mailto:contact@visak.ai">contact@visak.ai</a><ul>${[['building', 'cta_c1'], ['clock', 'cta_c2'], ['check', 'cta_c3']].map(r => `<li>${I(r[0])}<span>${t(r[1])}</span></li>`).join('')}</ul></div>`;

  // ------------------------------------------------------------------ security services: an attack surface being scanned, findings fixed
  const scan = () => {
    const A = [['server', 80, 70], ['globe', 250, 40], ['laptop', 420, 80], ['db', 600, 44], ['phone', 770, 86], ['cpu', 920, 50], ['users', 140, 196], ['mail', 330, 216], ['server', 510, 190], ['lock', 690, 220], ['monitor', 870, 196]];
    const E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [0, 6], [6, 7], [7, 8], [8, 9], [9, 10], [2, 8], [3, 9], [1, 7], [5, 10]];
    const F = { 1: 'h', 3: 'm', 7: 'h', 9: 'l', 5: 'm' };
    return `<div class="p-band p-scanb" aria-hidden="true"><svg class="p-scan" viewBox="0 0 1000 280" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="scg" x1="0" x2="1"><stop offset="0" class="g0"/><stop offset="1" class="g1"/></linearGradient></defs>
<g class="ed">${E.map(e => `<line x1="${A[e[0]][1]}" y1="${A[e[0]][2]}" x2="${A[e[1]][1]}" y2="${A[e[1]][2]}"/>`).join('')}</g>
<rect class="beam" x="-120" y="0" width="120" height="280" fill="url(#scg)"/><line class="bl" x1="0" x2="0" y1="0" y2="280"/>
${A.map((a, i) => `<g class="as${F[i] ? ' f ' + F[i] : ''}" style="--k:${i};--x:${a[1] / 10}" transform="translate(${a[1] - 26} ${a[2] - 26})"><rect width="52" height="52" rx="14"/><g transform="translate(14 14)">${ICONS[a[0]]}</g>${F[i] ? '<circle class="bd" cx="50" cy="2" r="9"/><path class="ok" d="M45 2.5l3.5 3.5 6-7"/>' : ''}</g>`).join('')}</svg></div>`;
  };

  // ------------------------------------------------------------------ SOAR flows as a compact band
  const hubBand = () => {
    const SRC = ['SIEM', 'EDR', 'NGFW', 'DPI', 'DLP'], ACT = ['hb_a1', 'hb_a2', 'hb_a3', 'hb_a4'];
    // wide: sources on the left, actions on the right
    const L = [40, 90, 140, 190, 240], R = [60, 120, 180, 240];
    let p = '', d = '';
    L.forEach((y, i) => { const path = `M132 ${y}C320 ${y} 320 140 440 140`; p += `<path d="${path}"/>`; d += `<circle r="5" class="in"><animateMotion dur="${2.4 + (i % 3) * 0.5}s" begin="${i * 0.45}s" repeatCount="indefinite" path="${path}"/></circle>`; });
    R.forEach((y, i) => { const path = `M560 140C690 140 680 ${y} 818 ${y}`; p += `<path d="${path}"/>`; d += `<circle r="5" class="out"><animateMotion dur="${2.2 + (i % 2) * 0.6}s" begin="${0.8 + i * 0.5}s" repeatCount="indefinite" path="${path}"/></circle>`; });
    const wide = `<svg class="p-hubb wd" viewBox="0 0 1000 280" preserveAspectRatio="xMidYMid meet"><g class="ln">${p}</g>${d}${L.map((y, i) => `<rect class="src" x="22" y="${y - 16}" width="110" height="32" rx="9"/><text class="lb" x="77" y="${y + 5}" text-anchor="middle">${SRC[i]}</text>`).join('')}${R.map((y, i) => `<rect class="act" x="818" y="${y - 16}" width="174" height="32" rx="9"/><text class="lb" x="905" y="${y + 5}" text-anchor="middle">${esc(t(ACT[i]))}</text>`).join('')}<circle class="hg" cx="500" cy="140" r="96"/><circle class="hr" cx="500" cy="140" r="78"/><circle class="hb" cx="500" cy="140" r="60"/><text class="h1" x="500" y="138" text-anchor="middle">SOAR</text><text class="h2" x="500" y="162" text-anchor="middle">24/7</text></svg>`;
    // narrow: sources on top, actions below
    const sx = [38, 109, 180, 251, 322], ax = [[92, 352], [268, 352], [92, 400], [268, 400]];
    let p2 = '', d2 = '';
    sx.forEach((x, i) => { const path = `M${x} 52C${x} 120 180 110 180 150`; p2 += `<path d="${path}"/>`; d2 += `<circle r="4.5" class="in"><animateMotion dur="${2.2 + (i % 3) * 0.4}s" begin="${i * 0.4}s" repeatCount="indefinite" path="${path}"/></circle>`; });
    ax.forEach((q, i) => { const path = `M180 266C180 300 ${q[0]} 300 ${q[0]} ${q[1] - 16}`; p2 += `<path d="${path}"/>`; d2 += `<circle r="4.5" class="out"><animateMotion dur="${2 + (i % 2) * 0.5}s" begin="${0.7 + i * 0.45}s" repeatCount="indefinite" path="${path}"/></circle>`; });
    const narrow = `<svg class="p-hubb nr" viewBox="0 0 360 424" preserveAspectRatio="xMidYMid meet"><g class="ln">${p2}</g>${d2}${sx.map((x, i) => `<rect class="src" x="${x - 32}" y="20" width="64" height="32" rx="9"/><text class="lb" x="${x}" y="41" text-anchor="middle">${SRC[i]}</text>`).join('')}${ax.map((q, i) => `<rect class="act" x="${q[0] - 84}" y="${q[1] - 16}" width="168" height="34" rx="9"/><text class="lb" x="${q[0]}" y="${q[1] + 6}" text-anchor="middle">${esc(t(ACT[i]))}</text>`).join('')}<circle class="hg" cx="180" cy="208" r="74"/><circle class="hb" cx="180" cy="208" r="56"/><text class="h1" x="180" y="206" text-anchor="middle">SOAR</text><text class="h2" x="180" y="230" text-anchor="middle">24/7</text></svg>`;
    return `<div class="p-band p-hubband" aria-hidden="true">${wide}${narrow}</div>`;
  };

  // ------------------------------------------------------------------ national SOC: a campaign seen across agencies, indicators shared back
  const natBand = () => {
    const mids = [200, 500, 800], top = [500, 54];
    const sens = mids.flatMap(c => [c - 105, c - 35, c + 35, c + 105]);
    const hit = [1, 6];
    let ln = '', mv = '', sn = '';
    mids.forEach(c => { ln += `<path d="M${top[0]} ${top[1] + 28} L${c} 150"/>`; });
    sens.forEach((x, i) => { const c = mids[Math.floor(i / 4)]; ln += `<path d="M${c} 178 L${x} 250"/>`; sn += `<circle class="sn${hit.includes(i) ? ' hit' : ''}" cx="${x}" cy="256" r="9"/>`; });
    hit.forEach((i, k) => { const x = sens[i], c = mids[Math.floor(i / 4)]; mv += `<circle class="up" r="6"><animateMotion dur="6s" begin="${k * 0.25}s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.3;1" calcMode="linear" path="M${x} 250 L${c} 178 L${c} 150 L${top[0]} ${top[1] + 28}"/></circle>`; });
    mids.forEach((c, k) => { mv += `<circle class="dn" r="5"><animateMotion dur="6s" begin="0s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes="0;.45;.75;1" calcMode="linear" path="M${top[0]} ${top[1] + 28} L${c} 150 L${c} 178"/></circle>`; });
    return `<div class="p-band p-natb" aria-hidden="true"><div class="nb"><svg viewBox="0 0 1000 290" preserveAspectRatio="xMidYMid meet"><g class="ln">${ln}</g>${sn}${mv}<circle class="ring" cx="${top[0]}" cy="${top[1]}" r="40"/></svg>
<div class="top"><b>${t('nat_c')}</b></div>${[1, 2, 3].map((g, i) => `<div class="mid" style="--x:${mids[i] / 10}%"><b>${t('nat_g' + g)}</b></div>`).join('')}</div></div>`;
  };

  // ------------------------------------------------------------------ cards with a title, a class tag and a purpose
  // ------------------------------------------------------------------ two ways to start
  const ways = () => `<div class="p-ways">${[['ns_w1', 'arrowdn'], ['ns_w2', 'arrowup']].map((w, i) => `<article class="p-way" data-r style="--d:${i}"><span class="wi" aria-hidden="true"><svg viewBox="0 0 40 120"><path d="${i ? 'M20 112V12M8 26l12-14 12 14' : 'M20 8v100M8 94l12 14 12-14'}"/></svg></span><div><h3>${t(w[0])}</h3><p>${t(w[0] + 'p')}</p><ol>${split(w[0] + 'l').map(x => `<li>${x}</li>`).join('')}</ol></div></article>`).join('')}</div><p class="p-call" data-r>${I('layers')}<span>${t('ns_w_note')}</span></p>`;

  // ------------------------------------------------------------------ stages with result and duration
  const stages = (pre, n) => `<ol class="p-stg">${Array.from({ length: n }, (_, k) => k + 1).map(i => `<li data-r style="--d:${i % 4}"><span class="num">${i}</span><div class="tx"><b>${t(pre + i)}</b><span>${t(pre + i + 'r')}</span></div><em>${t(pre + i + 't')}</em></li>`).join('')}</ol>`;

  // ------------------------------------------------------------------ three directions of the cybersecurity hub
  const dirCards = rows => `<div class="p-dirs">${rows.map((r, i) => `<article class="p-dir" data-r style="--d:${i}"><div class="dh2">${I(r[1], 'lg')}<h3><a ${r[0]}>${t(r[2])}</a></h3></div><p>${t(r[3])}</p><ul>${split(r[4]).map(x => `<li>${x}</li>`).join('')}</ul>${r[5] || ''}<a class="tlink" ${r[0]}>${t('cy_more')}<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></a></article>`).join('')}</div>`;

  return { hybrid, scan, hubBand, natBand, ways, stages, dirCards, ctaCard, I, radar, legend, socBand, pqBand, cloud, loop, pipe, day, tree, ilist, icards, checks, phases, stairs, assure, strip, laws, hub, funnel, models, layers, blocks, tracks, rings };
}
