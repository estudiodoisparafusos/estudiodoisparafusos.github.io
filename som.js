// Sons feitos na hora pelo navegador, sem arquivo nenhum. Só tocam por um tempo curto depois que a pessoa mexe em algo.
let ctx = null, saida = null, ruido = null, mudo = false, toqueAte = 0; const ultimo = {}
try { mudo = localStorage.getItem('mudo') === '1' } catch { }
const montaSom = c => { const g = c.createGain(), k = c.createDynamicsCompressor(); g.gain.value = .55; k.threshold.value = -16; k.ratio.value = 6; g.connect(k); k.connect(c.destination); ctx = c; saida = g; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; ruido = b }
// chamar dentro do clique: libera os sons por ms milissegundos
const comSom = ms => { if (mudo) return; try { if (!ctx) montaSom(new (window.AudioContext || webkitAudioContext)()); if (ctx.state !== 'running') ctx.resume(); saida.gain.value = .55; toqueAte = Math.max(toqueAte, performance.now() + ms); mostraSom() } catch { } }
const silencia = corta => { toqueAte = 0; if (corta && saida) saida.gain.value = 0 }
// quanto cada som sobe para todos ficarem na mesma altura de ouvir: toque discreto, castigo forte
const FORCA = { clique: 6, pulo: 2.6, mola: 5, catraca: 3, risada: 2.8, susto: 4, nao: 2.2, danca: 2.6, metal: 3.2, pipoca: 3.2, estala: 5, botao: 6, queda: 5, piano: 3.4, briga: 4, zumbido: 2.6, bum: 3.4, gosma: 3, choque: 3, trena: 3.8, range: 4.5, achou: 2.4, festa: 2.4, erro: 2.2, bocejo: 2.8, claqui: 3.6, voz: 3.2 }; let forca = 1
const envelope = (t, d, v, a = .006) => { v *= forca; const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (d > 3) { g.gain.setValueAtTime(v, t + d * .8); g.gain.linearRampToValueAtTime(.0001, t + d) } else g.gain.exponentialRampToValueAtTime(.0008, t + d); g.connect(saida); return g }
const nota = (f0, f1, d, { em = 0, v = .3, tipo = 'sine', a, vib = 0, vf = 18 } = {}) => { const t = ctx.currentTime + em, o = ctx.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); if (vib) { const l = ctx.createOscillator(), m = ctx.createGain(); l.frequency.value = vf; m.gain.value = vib; l.connect(m); m.connect(o.frequency); l.start(t); l.stop(t + d) } o.connect(envelope(t, d, v, a)); o.start(t); o.stop(t + d + .02) }
const chiado = (d, { em = 0, f0 = 1000, f1 = f0, q = 1, v = .3, tipo = 'bandpass', a } = {}) => { const t = ctx.currentTime + em, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(); s.buffer = ruido; s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); s.connect(f); f.connect(envelope(t, d, v, a)); s.start(t, Math.random() * .5); s.stop(t + d + .02) }
const SOM = {
  clique() { nota(520, 240, .07, { v: .22, tipo: 'triangle' }) },
  pulo() { nota(170, 520, .2, { v: .24 }); nota(420, 150, .16, { em: .3, v: .16 }) },
  mola() { nota(140, 420, .5, { v: .28, tipo: 'triangle', vib: 90, vf: 15 }) },
  catraca() { for (let i = 0; i < 9; i++) chiado(.025, { em: i * .055 * (1 + i * .04), f0: 2600 + i * 90, q: 5, v: .5 }) },
  risada(tipo) { const b = tipo === 'cruz' ? 230 : 390; for (let i = 0; i < 6; i++) nota(b * (1.35 - i * .06), b * (.95 - i * .04), .1, { em: i * .13, v: .2, tipo: 'triangle' }) },
  susto() { nota(480, 1500, .16, { v: .22, tipo: 'triangle' }); nota(1500, 900, .22, { em: .16, v: .12, vib: 120, vf: 26 }) },
  nao() { nota(210, 180, .13, { v: .2, tipo: 'square' }); nota(170, 140, .18, { em: .16, v: .2, tipo: 'square' }) },
  danca() { [392, 494, 587, 494, 659, 587, 784].forEach((f, i) => nota(f, f, .16, { em: i * .14, v: .16, tipo: 'triangle' })) },
  metal() { for (const [f, v] of [[1870, .2], [2790, .13], [4210, .08]]) nota(f, f * .995, .5, { v }) },
  pipoca() { for (let i = 0; i < 16; i++) chiado(.03, { em: Math.random() * .65, f0: 700 + Math.random() * 1500, q: 3, v: .65 }) },
  estala() { nota(300, 1100, .07, { v: .28 }); chiado(.04, { f0: 1800, q: 1, v: .25 }) },
  botao() { nota(150, 60, .2, { v: .5 }); chiado(.05, { f0: 900, q: 1, v: .4 }) },
  queda() { nota(1500, 260, .62, { v: .16, vib: 14, vf: 9 }) },
  piano() { chiado(.35, { f0: 260, f1: 70, q: .6, v: .8, tipo: 'lowpass' }); for (const f of [65, 98, 139, 185, 247, 311, 392, 466, 622, 932]) nota(f, f * .995, 1.5 + Math.random() * .6, { em: Math.random() * .05, v: .1, tipo: 'triangle' }) },
  briga() { for (let i = 0; i < 9; i++) { chiado(.13, { em: i * .27 + Math.random() * .08, f0: 300 + Math.random() * 900, f1: 180, q: 1.4, v: .45 }); if (i % 3 === 0) nota(150, 85, .5, { em: i * .27, v: .2, tipo: 'sawtooth', vib: 26, vf: 27 }) } },
  zumbido(d = 6) { for (const f of [196, 211, 228]) nota(f, f * 1.05, d, { v: .06, tipo: 'sawtooth', vib: 22, vf: 5 + f / 90, a: .4 }) },
  bum() { chiado(1.1, { f0: 900, f1: 45, q: .5, v: 1, tipo: 'lowpass' }); nota(110, 32, .8, { v: .6 }) },
  gosma() { chiado(.35, { f0: 1500, f1: 200, q: 2, v: .5 }); for (let i = 0; i < 5; i++) nota(130 + Math.random() * 140, 420 + Math.random() * 200, .09, { em: .12 + i * .1, v: .18 }) },
  choque() { for (let i = 0; i < 8; i++) nota(90 + (i % 2) * 70, 60, .07, { em: i * .09, v: .16, tipo: 'sawtooth' }); chiado(.75, { f0: 4200, q: 3, v: .22 }) },
  trena() { chiado(.5, { f0: 700, f1: 3400, q: 6, v: .4 }); nota(1900, 1880, .12, { em: .5, v: .12 }) },
  range() { nota(620, 380, .3, { v: .1, tipo: 'sawtooth', vib: 60, vf: 34 }); nota(420, 640, .32, { em: .38, v: .08, tipo: 'sawtooth', vib: 50, vf: 30 }) },
  achou(n = 1) { [0, 4, 7, 12].forEach((s, i) => { const f = 440 * 2 ** ((s + n * 2) / 12); nota(f, f, .22, { em: i * .075, v: .2, tipo: 'triangle' }) }) },
  festa() { [[523, 0], [523, .13], [523, .26], [698, .39], [880, .66], [784, .82], [1047, .98]].forEach(([f, em]) => { nota(f, f, em === .98 ? .7 : .2, { em, v: .16, tipo: 'square' }); nota(f / 2, f / 2, .22, { em, v: .16, tipo: 'triangle' }) }) },
  erro() { nota(196, 185, .16, { v: .24, tipo: 'triangle' }); nota(147, 139, .26, { em: .17, v: .24, tipo: 'triangle' }) },
  bocejo() { nota(260, 420, .35, { v: .16, tipo: 'triangle', a: .08 }); nota(420, 190, .6, { em: .32, v: .16, tipo: 'triangle' }) },
  claqui(n = 0) { [[880, 1320], [1320, 1760], [1760, 1100], [500, 330]][n % 4].forEach((f, i) => nota(f, f * 1.12, .13, { em: i * .11, v: .15 })) }
}
const som = (n, ...a) => { const t = performance.now(); if (mudo || !ctx || t > toqueAte || t - (ultimo[n] ?? -1e9) < 110) return; ultimo[n] = t; forca = FORCA[n] ?? 3; try { SOM[n](...a) } catch { } }
// a voz: uma sílaba enrolada para cada pedaço da frase
const voz = (tipo, texto) => { if (mudo || !ctx || performance.now() > toqueAte) return; forca = FORCA.voz; const n = Math.min(14, Math.max(2, Math.round(texto.length / 2.6))), b = tipo === 'cruz' ? 175 : 330, pergunta = texto.endsWith('?'); for (let i = 0; i < n; i++) { const f = b * (1 + .32 * Math.sin(i * 2.1 + texto.length) + (pergunta && i > n - 3 ? .45 : 0)); nota(f, f * (i % 2 ? 1.18 : .86), .085, { em: i * .098, v: .13, tipo: tipo === 'cruz' ? 'square' : 'triangle' }) } }

/* botão de silenciar: aparece junto com o primeiro som e fica à mão */
const botaoSom = document.createElement('button'); botaoSom.type = 'button'; botaoSom.className = 'mudo'
const desenhaSom = () => { botaoSom.setAttribute('aria-label', mudo ? 'Ligar o som' : 'Desligar o som'); botaoSom.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12H10L17 6V26L10 20H4Z" fill="currentColor"/>${mudo ? '<path d="M21 12L29 20M29 12L21 20"/>' : '<path d="M21 12Q24 16 21 20M25 8Q31 16 25 24"/>'}</svg>` }
const mostraSom = () => { if (!botaoSom.isConnected) { desenhaSom(); document.body.append(botaoSom) } }
botaoSom.addEventListener('click', () => { mudo = !mudo; try { localStorage.setItem('mudo', mudo ? '1' : '0') } catch { } if (saida) saida.gain.value = mudo ? 0 : .55; desenhaSom(); if (!mudo) { comSom(400); som('clique') } })
if (mudo) mostraSom()
document.addEventListener('click', e => { if (e.target.closest('.bt:not([data-trailer]),.cenas button,.menu a')) { comSom(350); som('clique') } })
