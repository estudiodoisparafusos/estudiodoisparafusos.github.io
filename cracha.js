// O crachá se monta enquanto a pessoa preenche, e cada resposta certa aperta um parafuso da ficha.
const cracha = $('#cracha'), foto = $('#foto'), carimbo = $('#carimbo'); let meu, tipoMeu = 'cruz'
const veste = () => { const q = quer.filter(c => c.checked).map(c => c.value); meu.usa('oculos', q.includes('sessao')); meu.usa('gel', q.includes('jellybrain')); foto.className = 'foto' + (q.length ? ' f-' + (q.length > 1 ? 'dois' : q[0]) : ''); $('#c-testa').textContent = 'Testa: ' + (q.length > 1 ? 'Sessão e JellyBrain' : q[0] === 'sessao' ? 'Sessão' : q[0] ? 'JellyBrain' : 'falta escolher') }
const nasceMeu = () => { if (meu) elenco.splice(elenco.indexOf(meu), 1); const velho = $('svg', foto), n = velho.cloneNode(false); velho.replaceWith(n); meu = new Boneco(n, tipoMeu); veste() }; nasceMeu(); $('#prego').innerHTML = cabeca(32, 31, 31, 'fenda', -24)
const escreve = () => { const n = $('#c-nome'); n.textContent = alvo.nome.value.trim() || 'Seu nome aqui'; n.style.fontSize = ''; const cabe = n.clientWidth / n.scrollWidth; if (cabe < 1) n.style.fontSize = Math.max(13, 28 * cabe - .5) + 'px' }
$('#troca').addEventListener('click', () => { comSom(1500); tipoMeu = tipoMeu === 'cruz' ? 'fenda' : 'cruz'; nasceMeu(); som('estala'); meu.gira(2, 700); meu.pulo(20, 420); giro.v += 3 })
quer.forEach(c => c.addEventListener('change', () => { comSom(1200); veste(); som(c.value === 'sessao' ? 'pipoca' : 'gosma'); meu.pulo(22, 420) })); alvo.nome.addEventListener('input', escreve)

/* os quatro parafusos da ficha */
const PRONTO = { quer: () => quer.some(c => c.checked), nome: () => !!alvo.nome.value.trim(), email: () => EMAIL.test(alvo.email.value.trim()), aceite: () => alvo.aceite.checked }, faltam = $('#faltam')
$$('.aperto').forEach((s, i) => { s.innerHTML = cabeca(32, 31, 30, i % 3 ? 'fenda' : 'cruz', 20) })
const aperta = () => { let n = 0; $$('.aperto').forEach(s => { const ok = PRONTO[s.dataset.aperto](); if (ok && !s.classList.contains('justo') && document.activeElement) { comSom(900); som('catraca'); giro.v += 1.2 } s.classList.toggle('justo', ok); n += !ok }); faltam.textContent = n === 4 ? 'Aperte os quatro parafusos da ficha para entrar.' : n ? `${n === 1 ? 'Falta um parafuso' : `Faltam ${['', '', 'dois', 'três'][n]} parafusos`}.` : 'Tudo apertado. Pode entrar!' }
for (const e of ['input', 'change']) form.addEventListener(e, aperta)
$$('[data-quer]').forEach(a => a.addEventListener('click', () => { veste(); aperta() }))

/* o crachá pendurado balança com o vento da rolagem e com a mão */
const giro = { a: 0, v: 0 }; let pega = null, vistoCracha = false
new IntersectionObserver(([e]) => { vistoCracha = e.isIntersecting }).observe(cracha)
aoQuadro.add(t => { if (!vistoCracha) return; if (pega === null) { giro.v += -giro.a * .018 + vento * .004 + .004 * Math.sin(t / 900); giro.v *= .97; giro.a += giro.v } else { giro.v = (pega - giro.a) * .3; giro.a += giro.v } const max = innerWidth < 900 ? 7 : 26; if (Math.abs(giro.a) > max) { giro.a = Math.sign(giro.a) * max; giro.v *= -.35 } cracha.style.transform = `rotate(${giro.a.toFixed(2)}deg)` })
const angulo = e => { const r = cracha.parentNode.getBoundingClientRect(); return Math.atan2(r.left + r.width / 2 - e.clientX, Math.max(80, e.clientY - r.top)) * 57.3 }; let a0 = 0
cracha.addEventListener('pointerdown', e => { if (parado) return; cracha.setPointerCapture(e.pointerId); a0 = angulo(e) - giro.a; pega = giro.a; comSom(1500); meu.assusta(700) })
cracha.addEventListener('pointermove', e => { if (pega !== null) pega = angulo(e) - a0 }); for (const n of ['pointerup', 'pointercancel']) cracha.addEventListener(n, () => { if (pega !== null) { pega = null; som('range') } })
aoParar.push(() => { giro.a = giro.v = 0; cracha.style.transform = '' })

/* carimbo e imagem para guardar */
const carimba = () => { if (innerWidth < 900) feito.prepend($('#prego'), cracha); carimbo.classList.add('bateu'); setTimeout(() => { som('botao'); giro.v += 5; meu.danca(2600) }, 300) }
const recomeca = () => { carimbo.classList.remove('bateu'); $('.cracha-lugar').prepend($('#prego'), cracha); escreve(); aperta() }
const salvar = $('#salvar')
salvar.addEventListener('click', async () => {
  const W = 1080, H = 1350, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; const U = '800 {}px Unbounded, sans-serif', letra = (t, f, y, cor, max) => { x.font = f; let s = +f.match(/(\d+)px/)[1]; while (x.measureText(t).width > max && s > 20) x.font = f.replace(/\d+px/, (s -= 2) + 'px'); x.fillStyle = cor; x.textAlign = 'center'; x.fillText(t, W / 2, y) }, caixa = (a, b, l, h, r, cor) => { x.beginPath(); x.roundRect(a, b, l, h, r); x.fillStyle = cor; x.fill() }
  caixa(0, 0, W, H, 0, AZ); x.beginPath(); x.arc(W * .7, H * .5, 560, 0, 7); x.fillStyle = '#2857e4'; x.fill(); caixa(W / 2 - 50, -10, 100, 180, 0, '#ff6a1a'); caixa(170, 146, 740, 1020, 60, '#0b1a5c'); caixa(170, 120, 740, 1020, 60, '#fff'); caixa(W / 2 - 100, 156, 200, 38, 19, AZ); caixa(W / 2 - 50, 110, 100, 66, 14, '#a9b8d8')
  letra('Dois Parafusos', U.replace('{}', 42), 262, AZ, 640); const q = quer.filter(i => i.checked).map(i => i.value), LI = ['#5a2bc4', '#2a70e2', '#1f9560', '#cb921b', '#d65a1c', '#aa2059']; x.save(); x.beginPath(); x.roundRect(220, 300, 640, 480, 38); x.clip(); if (q.includes('jellybrain')) for (let i = 0; i < 8; i++) { x.fillStyle = LI[i % 6]; x.fillRect(220 + i * 80, 300, 80, 480) } if (q.includes('sessao')) { if (q.length > 1) { x.beginPath(); x.moveTo(220, 300); x.lineTo(580, 300); x.lineTo(500, 780); x.lineTo(220, 780); x.clip() } for (const [r, cor] of [[900, '#8f1d29'], [260, '#b22a31'], [170, '#d23a3f']]) { x.beginPath(); x.arc(540, 540, r, 0, 7); x.fillStyle = cor; x.fill() } } x.restore()
  const s = foto.querySelector('svg').cloneNode(true); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', 720); s.setAttribute('height', 918); const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)); await i.decode(); x.save(); x.beginPath(); x.roundRect(220, 300, 640, 480, 38); x.clip(); x.drawImage(i, 540 - 190, 322, 380, 484); x.restore()
  letra($('#c-nome').textContent, U.replace('{}', 78), 890, TI, 640); letra($('#c-testa').textContent, '700 42px Figtree, sans-serif', 966, '#3b4669', 640); x.save(); x.translate(690, 1056); x.rotate(-.1); x.lineWidth = 13; x.strokeStyle = GE; x.beginPath(); x.roundRect(-170, -56, 340, 112, 26); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.font = U.replace('{}', 58); x.fillStyle = GE; x.textAlign = 'center'; x.fillText('Na lista', 0, 21); x.restore(); letra('Dois amigos, dois parafusos a menos.', '700 40px Figtree, sans-serif', 1262, '#fff', 900)
  const b = await new Promise(r => c.toBlob(r, 'image/png')), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'meu-cracha-dois-parafusos.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); salvar.dataset.kb = Math.round(b.size / 1024)
})
escreve(); $$('.aperto').forEach(s => s.classList.toggle('justo', PRONTO[s.dataset.aperto]()))
