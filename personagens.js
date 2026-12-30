// Cruz, Fenda, as cabeças de parafuso, a Carinha e a geleia: os mesmos desenhos da marca e dos vídeos.
const AZ = '#1b46d1', TI = '#0b1536', AC = '#e9eef7', GE = '#d8237d'
const linha = (d, w = 8, c = TI) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
let conta = 0
const cabeca = (x, y, r, tipo, a) => { const i = 'corte' + conta++, w = r * .27, l = r * 1.24
  return `<g transform="translate(${x} ${y})"><clipPath id="${i}"><circle r="${r}"/></clipPath><circle r="${r}" cy="${r * .09}" fill="${TI}" opacity=".45"/><circle r="${r}" fill="#a9b8d8"/><circle r="${r}" cx="${-r * .07}" cy="${-r * .09}" clip-path="url(#${i})" fill="${AC}"/><circle r="${r * .8}" fill="#fff" opacity=".6"/><g transform="rotate(${a})"><rect x="${-l / 2}" y="${-w / 2}" width="${l}" height="${w}" rx="${w * .24}" fill="${TI}"/>${tipo === 'cruz' ? `<rect x="${-w / 2}" y="${-l / 2}" width="${w}" height="${l}" rx="${w * .24}" fill="${TI}"/>` : ''}</g></g>` }
const carinha = () => cabeca(88, 130, 62, 'cruz', 45) + cabeca(232, 130, 62, 'fenda', -24) + `<path d="M88 218Q160 330 232 218Q160 238 88 218Z" fill="#ff6a1a"/><path d="M128 262Q160 286 192 262Q160 246 128 262Z" fill="#ffc09c"/>`
/* ---------- quem está vivo na página ---------- */
const poucoMovimento = matchMedia('(prefers-reduced-motion:reduce)')
let parado = poucoMovimento.matches
try { if (localStorage.getItem('parado')) parado = localStorage.getItem('parado') === '1' } catch { }
const espera = ms => new Promise(r => setTimeout(r, ms)), entre = (a, b) => a + Math.random() * (b - a), sorteia = l => l[Math.floor(Math.random() * l.length)]
const elenco = [], aoQuadro = new Set(), ponteiro = { x: 0, y: 0, t: -1e9 }
let vento = 0, rolou = scrollY
const suave = k => k * k * (3 - 2 * k), sino = k => Math.sin(Math.PI * k)

// Cruz e Fenda: o mesmo desenho da marca, montado uma vez, com cada parte se mexendo sozinha.
class Boneco {
  constructor(svg, tipo, { cabeca = false, solo = !cabeca } = {}) {
    Object.assign(this, { svg, tipo, cz: tipo === 'cruz', cabeca, atos: [], base: {}, alvo: null, visivel: false, olho: { x: 0, y: 0 }, passeio: { x: 0, y: 0, ate: 0 }, pisca: entre(1, 4) * 1000, fase: Math.random() * 9, falaAte: 0, solo, prox: 0, ocupado: 0 })
    this.olhos = this.cz ? [[116, 72], [204, 72]] : [[122, 74], [192, 66]]
    const r = 98, l = r * 1.24, w = r * .27, cp = 'M60 110C54 46 104 10 162 10C220 10 268 48 261 112V162a12 12 0 01-24 0V84C237 60 226 44 212 40C204 38 198 42 197 49a10 10 0 01-20 0C176 40 166 36 156 38C148 40 146 46 146 54a10 10 0 01-20 0V50C125 40 112 38 102 44C90 52 86 66 86 84V138a13 13 0 01-26 0Z'
    svg.innerHTML = `<g data-p="raiz">${cabeca ? '' : `<path d="M126 190H194V270L160 304L126 270Z" fill="#a9b8d8"/><path d="M126 190H184V262L160 296L126 262Z" fill="${AC}"/>${[216, 238, 260].map(y => linha(`M118 ${y + 10}L202 ${y - 8}`, 9, '#8fa1c9')).join('')}`}<g data-p="cab"><circle cx="160" cy="${118 + r * .09}" r="${r}" fill="${TI}" opacity=".35"/><circle cx="160" cy="118" r="${r}" fill="#a9b8d8"/><circle cx="155" cy="111" r="${r * .945}" fill="${AC}"/><circle cx="158" cy="115" r="${r * .8}" fill="#fff" opacity=".6"/>
      <circle data-p="fuligem" cx="160" cy="118" r="${r + 1}" fill="#1c1420" opacity="0"/><g data-p="slot"><rect x="${-l / 2}" y="${-w / 2}" width="${l}" height="${w}" rx="7" fill="${TI}"/>${this.cz ? `<rect x="${-w / 2}" y="${-l / 2}" width="${w}" height="${l}" rx="7" fill="${TI}"/>` : ''}</g>
      <g data-p="gel" display="none"><path d="${cp}" fill="#a40e5e" transform="translate(0 7)"/><path d="${cp}" fill="${GE}"/>${linha('M84 52C96 36 116 26 138 23', 10, '#ff8cc6')}<circle cx="160" cy="22" r="5.5" fill="#ff8cc6"/></g>
      ${[0, 1].map(i => `<g data-p="olho${i}"><ellipse data-p="iris${i}" rx="12" ry="16" fill="${TI}"/><circle data-p="luz${i}" r="4.600" fill="#fff"/></g><path data-p="linha${i}" fill="none" stroke="${TI}" stroke-width="7" stroke-linecap="round" display="none"/><path data-p="sobr${i}" d="M-15 3Q0 -5 15 3" fill="none" stroke="${TI}" stroke-width="6.500" stroke-linecap="round" opacity="0"/>`).join('')}
      <g data-p="oculos" display="none"><path d="M66 56H254" stroke="#fff" stroke-width="12"/><rect x="78" y="42" width="74" height="56" rx="10" fill="#fff"/><rect x="168" y="42" width="74" height="56" rx="10" fill="#fff"/><rect x="87" y="51" width="56" height="38" rx="5" fill="#e3263a" opacity=".8"/><rect x="177" y="51" width="56" height="38" rx="5" fill="#2a70e2" opacity=".8"/></g></g></g>`
    this.p = Object.fromEntries([...svg.querySelectorAll('[data-p]')].map(e => [e.dataset.p, e]))
    new IntersectionObserver(([e]) => { this.visivel = e.isIntersecting; if (this.visivel) { this.prox = performance.now() + entre(1500, 4500); if (parado) this.desenha(this.pose(0)) } }).observe(svg)
    elenco.push(this); this.desenha(this.pose(0))
  }
  // f(k, p) soma alguma coisa à pose enquanto k vai de 0 a 1
  ato(ms, f) { if (parado) return Promise.resolve(); this.ocupado++; return new Promise(r => this.atos.push({ t0: performance.now(), ms, f, r: () => { this.ocupado--; r() } })) }
  usa(peca, sim = true) { if (peca === 'fuligem') { this.p.fuligem.setAttribute('opacity', sim ? .93 : 0); for (const i of [0, 1]) { this.p['iris' + i].setAttribute('fill', sim ? '#fff' : TI); this.p['luz' + i].setAttribute('fill', sim ? TI : '#fff') } } else this.p[peca].setAttribute('display', sim ? 'inline' : 'none') }
  centro() { const r = this.svg.getBoundingClientRect(), v = this.svg.viewBox.baseVal; return { x: r.left + (160 - v.x) / v.width * r.width, y: r.top + (118 - v.y) / v.height * r.height, r: 98 / v.width * r.width, larg: r.width } }
  pose(t) {
    const p = { x: 0, y: 0, rot: 0, sq: 0, cab: 0, alto: 0, giro: 0, fala: 0, abre: 1, arco: -1, susto: 0, tedio: 0, bravo: 0, zonzo: 0, dx: 0, dy: 0, ...this.base }
    if (!parado) {
      p.sq += .014 * Math.sin(t / 620 + this.fase); p.cab += 1.6 * Math.sin(t / 1300 + this.fase) + Math.max(-16, Math.min(16, vento * .35)); p.dx += this.olho.x; p.dy += this.olho.y
      if (t > this.pisca) { p.abre = Math.min(p.abre, .05); if (t > this.pisca + 120) this.pisca = t + (Math.random() < .2 ? 160 : entre(1800, 5200)) }
      if (t < this.falaAte) { const v = Math.abs(Math.sin(t / 62)); p.fala += v; p.cab += 3 * Math.sin(t / 110); p.y -= 4 * v }
      for (const a of [...this.atos]) { const k = Math.min(1, (t - a.t0) / a.ms); a.f(Math.max(0, k), p); if (k >= 1) { this.atos.splice(this.atos.indexOf(a), 1); a.r() } }
    }
    return p
  }
  olha(t) {
    if (t < this.passeio.ate && !this.alvo && t - ponteiro.t > 3500) { this.olho.x += (this.passeio.x - this.olho.x) * .12; this.olho.y += (this.passeio.y - this.olho.y) * .12; return }
    let a = typeof this.alvo === 'function' ? this.alvo() : this.alvo
    if (a?.getBoundingClientRect) { const r = a.getBoundingClientRect(); a = { x: r.left + r.width / 2, y: r.top + r.height / 2 } }
    a ??= t - ponteiro.t < 3500 ? ponteiro : null
    if (!a) { this.passeio = { x: entre(-1, 1), y: entre(-.8, .7), ate: t + entre(900, 2600) }; return }
    const c = this.centro(), x = a.x - c.x, y = a.y - c.y, d = Math.max(110, Math.hypot(x, y)); this.olho.x += (x / d - this.olho.x) * .22; this.olho.y += (y / d - this.olho.y) * .22
  }
  desenha(p) {
    const n = v => Math.round(v * 100) / 100, s = (e, v) => this.p[e].setAttribute('transform', v), py = this.cabeca ? 118 : 304
    s('raiz', `translate(${n(160 + p.x)} ${n(py + p.y)}) rotate(${n(p.rot)}) scale(${n(1 + p.sq)} ${n(1 - p.sq)}) translate(-160 ${-py})`)
    s('cab', `translate(0 ${n(-p.alto)}) rotate(${n(p.cab)} 160 ${this.cabeca ? 118 : 205})`)
    s('slot', `translate(160 118) rotate(${n((this.cz ? 0 : -9) + p.giro)}) scale(${n(this.cz ? 1 + .1 * p.fala : 1 - .2 * p.fala)} ${n(this.cz ? 1 + .1 * p.fala : 1 + 1.5 * p.fala)})`)
    if (p.zonzo) { const w = performance.now() / 90; p.dx = Math.cos(w) * p.zonzo; p.dy = Math.sin(w) * p.zonzo }
    const g = 1 + .3 * p.susto, abre = p.abre * (1 - .45 * p.tedio), some = abre < .2
    this.olhos.forEach(([a, b], i) => {
      this.p['olho' + i].setAttribute('display', some ? 'none' : 'inline'); this.p['linha' + i].setAttribute('display', some ? 'inline' : 'none')
      if (some) { s('linha' + i, `translate(${a} ${b})`); this.p['linha' + i].setAttribute('d', p.arco > 0 ? 'M-14 7Q0 -13 14 7' : 'M-14 0Q0 11 14 0') } else { s('olho' + i, `translate(${n(a + p.dx * 5)} ${n(b + p.dy * 5)}) scale(${n(g)} ${n(g * abre)})`); s('luz' + i, `translate(${n(p.dx * 4 + 2.5)} ${n(p.dy * 5 - 4)})`) }
      const v = Math.max(p.susto, Math.abs(p.bravo)); this.p['sobr' + i].setAttribute('opacity', v > .25 ? 1 : 0); if (v > .25) s('sobr' + i, `translate(${a} ${n(b - 27 - 9 * p.susto + 5 * p.bravo)}) rotate(${n((i ? -1 : 1) * (22 * p.bravo - 8 * p.susto))})`)
    })
  }
  /* gestos */
  pulo(h = 70, ms = 560) { som('pulo'); return this.ato(ms, (k, p) => { if (k < .2) p.sq += .2 * sino(k / .4); else if (k < .8) { const u = (k - .2) / .6; p.y -= h * sino(u); p.sq -= .13 * Math.cos(Math.PI * u) ** 2 } else p.sq += .22 * sino((k - .8) / .2) }) }
  gira(v = 1, ms = 700) { som('catraca'); return this.ato(ms, (k, p) => { p.giro += 360 * v * suave(k); p.sq -= .08 * sino(k) }) }
  ri(ms = 1300) { som('risada', this.tipo); return this.ato(ms, (k, p) => { const s = Math.abs(Math.sin(k * ms / 75)), f = Math.min(1, 6 * (1 - k)); p.abre = 0; p.arco = 1; p.fala += s * f; p.y -= 9 * s * f; p.cab += 7 * Math.sin(k * ms / 150) * f }) }
  assusta(ms = 1000) { som('susto'); return this.ato(ms, (k, p) => { const f = 1 - k ** 3; p.susto = f; p.y -= 70 * Math.max(0, sino(Math.min(1, k / .35))); p.sq -= .14 * f * (k < .35 ? 1 : .4); p.x += 3 * Math.sin(k * 60) * f; p.abre = 1 }) }
  nega(ms = 800) { som('nao'); return this.ato(ms, (k, p) => { p.cab += 15 * Math.sin(k * 6 * Math.PI) * (1 - k * .5); p.bravo = sino(k); p.dx = Math.sin(k * 6 * Math.PI) }) }
  concorda(ms = 700) { return this.ato(ms, (k, p) => { const s = Math.abs(Math.sin(k * 2 * Math.PI)); p.y += 9 * s; p.sq += .06 * s; p.abre = Math.min(p.abre, 1 - .6 * s) }) }
  brava(ms = 1400) { return this.ato(ms, (k, p) => { p.bravo = Math.min(1, 5 * sino(k)); p.tedio = .5; p.x += 2 * Math.sin(k * 80) }) }
  danca(ms = 2400) { som('danca'); return this.ato(ms, (k, p) => { const w = k * ms / 1000 * Math.PI * 2.4, f = Math.min(1, 8 * sino(k)); p.rot += 11 * Math.sin(w) * f; p.y -= 22 * Math.abs(Math.sin(w)) * f; p.cab -= 13 * Math.sin(w) * f; p.sq += .07 * Math.cos(2 * w) * f; p.abre = 0; p.arco = 1 }) }
  // a cabeça desrosqueia, sobe e cai de volta no lugar
  desrosqueia(h = 90) { return this.ato(1500, (k, p) => { const u = k < .7 ? k / .7 : 1; p.giro += 1080 * suave(u); p.alto += h * (k < .5 ? suave(k / .5) : k < .7 ? 1 : 1 - ((k - .7) / .16) ** 2 * (k < .86 ? 1 : 0) - (k >= .86 ? 1 : 0)); p.susto = k > .45 && k < .9 ? 1 : 0; if (k > .86) p.sq += .25 * Math.exp(-14 * (k - .86)) * Math.cos((k - .86) * 60) }) }
  esmaga(ms = 1700) { som('mola'); return this.ato(ms, (k, p) => { const a = k < .55 ? .62 : .62 * Math.exp(-9 * (k - .55)) * Math.cos((k - .55) * 38); p.sq += a; p.zonzo = k < .97 ? 1 : 0; p.susto = k < .3 ? 1 : 0 }) }
  zonza(ms = 1500) { return this.ato(ms, (k, p) => { p.zonzo = 1 - k * .3; p.cab += 12 * Math.sin(k * 14) * (1 - k) }) }
  coceira() { return this.ato(1100, (k, p) => { p.susto = 0; p.tedio = .6 * sino(k); p.cab += 9 * Math.sin(k * 40) * sino(k); p.x += 5 * Math.sin(k * 40) * sino(k) }) }
  diz(texto, ms = 1500 + texto.length * 38) {
    const lugar = this.svg.closest('.trilho,section,header,footer'); if (!lugar) return espera(ms); lugar.querySelector('.balao')?.remove()
    const b = document.createElement('div'), a = lugar.getBoundingClientRect(), c = this.centro(); b.className = 'balao'; b.setAttribute('aria-hidden', 'true'); b.textContent = texto; lugar.append(b)
    const L = b.offsetWidth, A = b.offsetHeight, W = document.documentElement.clientWidth, poe = c => { const x = c.x - a.left, e = Math.min(Math.max(10, x - L / 2), W - L - 10); b.style.left = e + 'px'; b.style.top = c.y - lugar.getBoundingClientRect().top - c.r * 1.3 - A - 14 + 'px'; b.style.setProperty('--p', Math.max(20, Math.min(L - 20, x - e)) + 'px') }; poe(c)
    if (lugar.matches('.trilho')) { const y0 = c.y - a.top, segue = () => b.isConnected ? poe({ ...this.centro(), y: y0 + lugar.getBoundingClientRect().top }) : aoQuadro.delete(segue); aoQuadro.add(segue) }
    voz(this.tipo, texto); this.falaAte = performance.now() + Math.min(ms, texto.length * 48); return espera(ms).then(() => b.remove())
  }
}
// o que cada um faz quando ninguém pede nada
const MANIAS = {
  cruz: [b => b.gira(.25, 420), b => b.gira(-1, 900), b => b.coceira(), b => b.concorda(), b => b.ato(1500, (k, p) => { p.tedio = .7 * sino(k); p.dx = Math.sin(k * 9) }), b => b.pulo(26, 460)],
  fenda: [b => b.pulo(70), b => b.gira(2, 900), b => b.ri(), b => b.danca(1800), b => b.cabeca ? b.gira(-3, 1000) : b.desrosqueia(), b => b.ato(1300, (k, p) => { p.zonzo = sino(k); p.fala = .5 * sino(k) }), b => b.pulo(40, 420).then(() => b.pulo(80, 560))]
}
const quadro = t => {
  requestAnimationFrame(quadro); if (parado) return
  vento += (scrollY - rolou - vento) * .18; rolou = scrollY
  for (const b of elenco) if (b.visivel) b.olha(t)
  for (const b of elenco) {
    if (b.visivel || b.atos.length) b.desenha(b.pose(t))
    if (b.visivel && b.solo && t > b.prox) { b.prox = t + entre(3200, 7500); if (!b.ocupado && !b.base.dorme) sorteia(MANIAS[b.tipo])(b) }
  }
  for (const f of aoQuadro) f(t)
}
requestAnimationFrame(quadro)
for (const e of ['pointermove', 'pointerdown']) addEventListener(e, ev => Object.assign(ponteiro, { x: ev.clientX, y: ev.clientY, t: performance.now() }), { passive: true })
const aoParar = []
const mudaParado = v => { parado = v; document.documentElement.classList.toggle('parado', v); for (const b of elenco) { b.atos.splice(0).forEach(a => a.r()); b.olho = { x: 0, y: 0 }; b.desenha(b.pose(0)) } [...aoParar].forEach(f => f(v)) }   // cópia: quem anda sai da lista ao parar

// coisinhas que voam: pipoca, porcas, confete
const soltar = (lugar, x, y, n, desenho, { vx = 5, sobe = 11, g = .42, vida = 1500 } = {}) => {
  if (parado) return
  const l = Array.from({ length: n }, () => { const e = document.createElement('i'); e.className = 'voa'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = desenho(); lugar.append(e); return { e, x, y, vx: entre(-vx, vx), vy: -entre(sobe * .55, sobe), r: entre(0, 360), vr: entre(-14, 14) } }), t0 = performance.now(); let antes = t0
  const f = t => { const d = Math.min(3, (t - antes) / 16.7); antes = t; for (const o of l) { o.x += o.vx * d; o.y += o.vy * d; o.vy += g * d; o.r += o.vr * d; o.e.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.r}deg)`; o.e.style.opacity = Math.min(1, (vida - (t - t0)) / 250) } if (t - t0 > vida) { aoQuadro.delete(f); l.forEach(o => o.e.remove()) } }
  aoQuadro.add(f)
}
const PIPOCA = () => `<svg viewBox="0 0 24 24" width="${entre(18, 30) | 0}"><g fill="#efc46a"><circle cx="8" cy="10" r="6"/><circle cx="16" cy="9" r="6"/><circle cx="12" cy="17" r="6"/></g><g fill="#fff8e6"><circle cx="8" cy="8.500" r="5"/><circle cx="16" cy="7.500" r="5"/><circle cx="12" cy="15" r="5"/></g></svg>`
const PORCA = (t = 30, cor = '#a9b8d8') => `<svg viewBox="0 0 40 40" width="${t}"><path d="M11 3H29L38 20L29 37H11L2 20Z" fill="${cor}" stroke="${TI}" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="20" r="8" fill="${TI}"/></svg>`

const sorte = n => { const v = Math.sin(n * 127.1 + 31.7) * 43758.5453; return v - Math.floor(v) }
const pingos = Array.from({ length: 19 }, (_, i) => [-50 + i * 106 + 30 * sorte(i), 70 + 90 * sorte(i + 20), [210, 40, 150, -10, 120, 70, 190, 0][i % 8] * (.6 + .5 * sorte(i + 40))])
// geleia descendo de cima: base = altura da parte cheia; cu = comprimento dos pingos
const geleia = (base, cu) => { let s = '', p = `M-60-60H1980V${base - 30}`
  for (let i = pingos.length - 1; i >= 0; i--) { const [x, w, h] = pingos[i], r = w / 2, y = base + Math.max(h * cu, r - 8); p += `L${x + w} ${base - 14}V${y - r}A${r} ${r} 0 0 1 ${x} ${y - r}V${base - 14}`; if (h * cu > 30) s += `<rect x="${x + w * .18}" y="${base - 20}" width="${w * .12}" height="${Math.max(0, y - r - base + 4)}" rx="6" fill="#ff8cc6" opacity=".75"/><circle cx="${x + w * .27}" cy="${y - r * .8}" r="${w * .07}" fill="#fff"/>` }
  return `<path d="${p}L-60 ${base - 14}Z" fill="#8c0b50" transform="translate(0 10)" opacity=".35"/><path d="${p}L-60 ${base - 14}Z" fill="${GE}"/>${s}` }
