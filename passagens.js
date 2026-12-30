// As passagens: cenas que atravessam a emenda entre uma parte e outra. Só acontecem com a emenda à vista.
const PASSAGENS = {}
const trilhoEntre = (antes, chao) => { const p = document.createElement('div'); p.className = 'passagem'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = '<div class="trilho"></div>'; antes.before(p); const t = p.firstChild; t.chao = 0; const mede = () => { t.chao = 230 + (innerWidth < 700 ? chao[0] : chao[1]) }; mede(); addEventListener('resize', mede); return t }
const largura = () => document.documentElement.clientWidth, tam = () => largura() < 700 ? .78 : 1
// peça de cenário ou personagem: põe(x, y) usa o ponto de apoio no chão, no meio da peça
const peca = (t, html, L, A) => { const e = nasce(t, html); e.classList.add('ator'); const o = { e, svg: e, x: -999, y: 0, giro: 0, poe(x, y = 0, giro = 0, k = 1) { Object.assign(o, { x, y, giro }); const z = tam(); e.style.width = L * z + 'px'; e.style.transform = `translate(${x - L * z / 2}px,${t.chao + y - A * z}px) rotate(${giro}deg) scale(${k})` }, centro() { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * .45, r: r.height * .42, larg: r.width } }, some() { e.style.width = L * tam() + 'px'; e.style.transform = 'translate(-999px,0)' } }; o.some(); return o }
const figura = (t, tipo, L = 92) => { const o = peca(t, '<svg viewBox="40 0 240 306"></svg>', L, L * 306 / 240 - 1); const b = new Boneco(o.e, tipo, { solo: false }); b.poe = (x, y, g) => { o.poe(x, y, g); b.x = x; b.y = y ?? 0 }; b.some = o.some; b.e = o.e
  o.e.addEventListener('pointerdown', () => { comSom(3500); b.assusta(700); b.diz(tipo === 'cruz' ? sorteia(['Estou no meio de uma cena!', 'Agora não, estou trabalhando.']) : sorteia(['Faz cócega!', 'Quer carona?']), 1500) }); return b }
// anda de k = 0 a 1; para na hora se os personagens forem parados
const trajeto = (ms, f) => new Promise(r => { const t0 = performance.now(), g = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)); f(k, t - t0); if (k >= 1) { aoQuadro.delete(g); r() } }; aoQuadro.add(g); aoParar.push(function fim() { aoQuadro.delete(g); r(); aoParar.splice(aoParar.indexOf(fim), 1) }) })
const passos = (b, ms, lado = 1, vel = 2.6) => b.ato(ms, (k, p) => { const w = k * ms / 1000 * Math.PI * vel; p.y -= 20 * Math.abs(Math.sin(w)); p.rot += 6 * Math.sin(w) + 5 * lado; p.sq += .06 * Math.cos(2 * w); p.dx = lado })
const passa = px => 700 + Math.abs(px) * 3.6 * (largura() < 700 ? 1.5 : 1)
const TRILHOS = { ingresso: trilhoEntre($('main'), [58, 80]), cerebro: trilhoEntre($('#quem'), [46, 66]), ima: trilhoEntre($('#testar'), [50, 66]), pipoca: trilhoEntre($('.rodape'), [20, 22]) }

/* topo → Sessão: a Cruz puxa o ingresso, a Fenda vai de carona */
PASSAGENS.ingresso = (() => { let c, f, ing, corda; return async t => {
  const roda = x => `<g class="roda" style="transform-origin:${x}px 74px"><path transform="translate(${x} 74)" d="M-8-14H8L16 0L8 14H-8L-16 0Z" fill="#a9b8d8" stroke="${TI}" stroke-width="3"/><circle cx="${x}" cy="74" r="6" fill="${TI}"/></g>`
  if (!c) { corda = nasce(t, '<svg class="corda"><path fill="none" stroke="#ffd23c" stroke-width="5" stroke-linecap="round"/></svg>'); ing = peca(t, `<svg viewBox="0 0 210 90"><path d="M8 2H202Q208 2 208 8V22A11 11 0 0 0 208 44V58Q208 64 202 64H8Q2 64 2 58V44A11 11 0 0 0 2 22V8Q2 2 8 2Z" fill="#fbefdf"/><path d="M154 8V60" stroke="#8f1d29" stroke-width="3" stroke-dasharray="5 6"/><text x="80" y="43" text-anchor="middle" font-family="Fraunces,serif" font-weight="700" font-size="30" fill="#8f1d29">Sessão</text><text x="181" y="43" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="800" font-size="24" fill="#8f1d29">2</text>${roda(46)}${roda(164)}</svg>`, 210, 90); f = figura(t, 'fenda'); c = figura(t, 'cruz') }
  const W = largura(), z = tam(), d = 205 * z, topoIng = -64 * z * 1.4, meioX = W * .5 + 60 * z; let carona = true
  const poe = x => { c.poe(x); ing.poe(x - d, 0, .8 * Math.sin(x / 9)); if (carona) f.poe(x - d - 14 * z, topoIng); $$('.roda', ing.e).forEach(r => { r.style.transform = `rotate(${x * 3.5}deg)` }); const a = x - d + 102 * z, y = t.chao - 58 * z; corda.firstChild.setAttribute('d', `M${a} ${y}Q${(a + x) / 2} ${y + 16} ${x - 12 * z} ${t.chao - 30 * z}`) }
  const vai = async (a, b) => { const ms = passa(b - a); passos(c, ms); await trajeto(ms, k => poe(a + (b - a) * k)) }
  corda.style.display = ''; f.alvo = c; await vai(-70, meioX); f.pulo(26, 460)
  await f.diz(sorteia(['Mais rápido!', 'Já chegou?', 'Buzina aí!']), 1300); c.alvo = f; c.brava(1500); await c.diz(sorteia(['Desce e empurra.', 'Você pesa mais que o filme.', 'Custa ajudar?']), 1600)
  // o puxão: o ingresso dispara e a Fenda fica no ar
  c.alvo = null; const x0 = f.x; c.ato(420, (k, p) => { p.rot -= 16 * sino(k); p.sq += .12 * sino(k) }); await trajeto(420, () => { }); carona = false; f.assusta(900); const fuga = vai(meioX, W + d + 130)
  await trajeto(420, () => f.poe(x0, topoIng)); await trajeto(240, k => f.poe(x0, topoIng * (1 - k * k))); f.ato(420, (k, p) => { p.sq += .4 * Math.exp(-5 * k) * Math.cos(k * 16) }); som('mola'); await f.diz('Ei! Minha carona!', 1100)
  const ms = passa(W + 80 - x0) * .6; passos(f, ms, 1, 4); await Promise.all([fuga, trajeto(ms, k => f.poe(x0 + (W + 80 - x0) * k))]); for (const o of [c, f, ing]) o.some(); corda.style.display = 'none'
} })()

/* JellyBrain → quem faz: o cérebro foge, e volta maior */
PASSAGENS.cerebro = (() => { let c, m, rede; return async t => {
  if (!c) { m = peca(t, '<img src="img/jb-cerebro.webp" alt="">', 92, 74); rede = peca(t, `<svg viewBox="0 0 120 120"><path d="M20 112L66 48" stroke="#cb7a12" stroke-width="8" stroke-linecap="round"/><path d="M58 40Q112 74 116 20Q104-4 76 6Q48 16 58 40Z" fill="#ffffffb3" stroke="${TI}" stroke-width="5"/><path d="M68 14L108 44M88 6L114 26M62 32L92 54M104 6L70 50" stroke="${TI}" stroke-width="2"/></svg>`, 92, 92); c = figura(t, 'cruz') }
  const W = largura(), z = tam(), ms1 = passa(W) * .92, folga = 150 * z, a = -90, b = W + folga + 90; let pingo = 0
  c.alvo = m.e; m.e.style.transformOrigin = '50% 50%'; passos(c, ms1, 1, 3.4); setTimeout(() => !parado && c.diz(sorteia(['Volta aqui, cérebro!', 'Alguém segura esse cérebro!']), 1500), ms1 * .42)
  await trajeto(ms1, (k, s) => { const x = a + (b - a) * k, q = Math.abs(Math.sin(s / 210)); m.poe(x, -34 * z * q, s / 2.4 % 360); c.poe(x - folga); rede.poe(x - folga + 48 * z, -26 * z, 14 * Math.sin(s / 120)); if (Math.floor(s / 420) !== pingo && x > 0 && x < W) { pingo = Math.floor(s / 420); som('gosma'); soltar(t, x, t.chao - 8, 3, () => `<svg viewBox="0 0 20 20" width="${entre(8, 17) | 0}"><circle cx="10" cy="10" r="10" fill="${GE}"/></svg>`, { vx: 2.5, sobe: 6, vida: 800 }) } })
  rede.some(); await espera(650); if (parado) return
  // a volta: agora quem corre é a Cruz
  const ms2 = passa(W) * .8, a2 = W + 80, b2 = -folga * 1.4 - 130, G = 1.6; let bate = 0; m.e.style.transformOrigin = '50% 100%'; passos(c, ms2, -1, 5); c.ato(ms2, (k, p) => { p.susto = 1 }); setTimeout(() => !parado && c.diz(sorteia(['Cresceu! Cresceu!', 'Quem deu geleia pra ele?']), 1500), ms2 * .36)
  await trajeto(ms2, (k, s) => { const x = a2 + (b2 - a2) * k, q = Math.abs(Math.sin(s / 260)); c.poe(x); m.poe(x + folga * 1.25, -30 * z * q, 7 * Math.sin(s / 260), G); if (Math.floor(s / (260 * Math.PI)) !== bate) { bate = Math.floor(s / (260 * Math.PI)); som('bum'); amassa($('#t-quem'), .97) } })
  c.some(); m.some()
} })()

/* quem faz → lista: a Cruz caça parafuso solto com um ímã */
PASSAGENS.ima = (() => { let c, f, car; return async t => {
  if (!c) { car = peca(t, `<div class="carrinho"><svg viewBox="0 0 170 150"><path d="M2 60L34 118" stroke="#a9b8d8" stroke-width="8" stroke-linecap="round"/><path d="M26 112H158V126H26Z" fill="#a9b8d8"/><circle cx="50" cy="134" r="14" fill="${TI}" stroke="#a9b8d8" stroke-width="5"/><circle cx="136" cy="134" r="14" fill="${TI}" stroke="#a9b8d8" stroke-width="5"/><path d="M54 40V66A40 40 0 0 0 134 66V40H108V64A14 14 0 0 1 80 64V40Z" fill="#e3263a"/><path d="M54 20H80V46H54ZM108 20H134V46H108Z" fill="#fff"/></svg><div class="grude"></div></div>`, 170, 150); f = figura(t, 'fenda', 86); c = figura(t, 'cruz') }
  const W = largura(), z = tam(), atras = 104 * z, boca = [24 * z, -112 * z], g = $('.grude', car.e), para = Math.min(W * .56, W - 100 * z); let grudou = false; g.innerHTML = ''; const cola = giro => f.poe(car.x + boca[0] + 6 * z, boca[1] + 66 * z, giro)
  const poe = x => { car.poe(x); c.poe(x - atras); if (grudou) cola(-62) }, vai = async (a, b) => { const ms = passa(b - a); passos(c, ms); await trajeto(ms, k => poe(a + (b - a) * k)) }
  const porca = async i => { const cor = sorteia(['#a9b8d8', '#ffd23c', '#ff6a1a']), e = nasce(t, `<i class="voa">${PORCA(24 * z, cor)}</i>`), x0 = entre(.05, .95) * W, y0 = entre(20, 90); await trajeto(560, k => { const q = k * k; e.style.transform = `translate(${x0 + (car.x + boca[0] - x0) * q}px,${y0 + (t.chao + boca[1] - y0) * q}px) rotate(${q * 700}deg)` }); e.remove(); som('metal'); nasce(g, `<i style="left:${[4, 58, 24, 74, 46, 12, 66][i]}%;top:${[2, 6, 22, 24, -8, 34, 40][i]}%;rotate:${i * 50}deg">${PORCA(24 * z, cor)}</i>`); car.e.animate([{ translate: '0 0' }, { translate: '5px 0' }, { translate: '0 0' }], 120) }
  const chuva = (async () => { for (let i = 0; i < 7; i++) { await espera(420 + i * 130); if (parado) return; await porca(i) } })()
  await vai(-120, para); await c.diz(sorteia(['Caça ao parafuso solto!', 'Se estiver solto, vem.']), 1500); await chuva; if (parado) return
  // vem um maior do que o esperado
  f.alvo = c; f.ato(1500, (k, p) => { p.susto = 1; p.dx = -1 }); f.diz('Eu não estou solta! Eu não...', 1100); const x0 = W + 60
  await trajeto(1150, k => { const q = k * k; f.poe(x0 + (car.x + boca[0] - x0) * q, -26 * z * sino(k) + (boca[1] + 66 * z) * q, -62 * q) }); grudou = true; som('metal'); som('bum'); car.e.animate([{ translate: '0 0' }, { translate: '-14px 0' }, { translate: '9px 0' }, { translate: '0 0' }], 320); c.assusta(700); await espera(500)
  c.concorda(); await c.diz('Achei um.', 1200); await f.diz('Fui achada.', 1100); await vai(para, W + 260); for (const o of [c, f, car]) o.some()
} })()

/* lista → rodapé: o Claqui passa na ponta dos pés */
PASSAGENS.pipoca = (() => { let l; return async t => {
  if (!l) { l = peca(t, '<img class="claqui-anda" src="img/claqui-segurando_pipoca.webp" alt="">', 132, 132); l.tipo = 'fenda'; l.e.style.transformOrigin = '50% 100%'; l.e.addEventListener('pointerdown', () => { comSom(2500); som('claqui', 1); l.diz('Shhh!', 900) }) } l.diz = Boneco.prototype.diz
  if (soneca.vai) return; const W = largura(), alvo = Math.min(W - 80, meio(soneca).x + meio(soneca).larg * .5 + 90 * tam()); let pe = 0
  const vai = (a, b, vel = 1) => { const ms = passa(b - a) * 1.25 / vel, u = 330 / vel; return trajeto(ms, (k, s) => { const w = s / u * Math.PI, q = Math.abs(Math.sin(w)); l.poe(a + (b - a) * k, -13 * q, 5 * Math.sin(w)); const n = Math.floor(s / u); if (n !== pe && n % 3 === 0) { som('estala'); soltar(t, l.x, t.chao - 60 * tam(), 1, PIPOCA, { vx: 2, sobe: 5, vida: 900 }) } pe = n }) }
  await vai(W + 90, alvo); if (parado) return; l.poe(alvo); await l.diz('Shhh! Estão dormindo.', 1700); if (soneca.vai) { await vai(alvo, W + 90, 2); return l.some() }
  await df.diz(sorteia(['Zzz... aperta o vermelho...', 'Zzz... foi a Cruz...']), 1900); await l.diz('Crunch.', 800); som('estala'); await vai(alvo, W + 90, 1.3); l.some()
} })()

/* quem chama as cenas: uma por vez, na primeira chegada e depois de tempos em tempos */
let emCena = false
const encena = async n => { if (emCena || parado) return; emCena = true; try { await PASSAGENS[n](TRILHOS[n]) } finally { emCena = false } }
for (const n in TRILHOS) (async () => { const p = TRILHOS[n].parentNode, vista = () => { const y = p.getBoundingClientRect().top; return y > innerHeight * .16 && y < innerHeight * .93 }; let folga = 700
  for (; ;) { await espera(folga); folga = 700; if (parado || emCena || document.hidden || !vista()) continue; await espera(350); if (!vista()) continue; await encena(n); folga = entre(9000, 15000) } })()
