/* ---------- vídeos: tocam uma vez, quando aparecem ---------- */
const toca = v => { v.currentTime = 0; return v.play().catch(() => { }) }
$('.feito .cara').innerHTML = carinha(); $('#cortina').innerHTML = geleia(1080, 1.6)

/* Sessão */
const tela = $('#tela'), ROTULO = { roleta: 'a roleta de filmes girando', match: 'a votação em segredo', nota: 'as notas do casal', acervo: 'a cinemateca do casal' }
const opcoes = $$('.cenas button'), pausa = $('#pausa'); let atual = opcoes[0], pausado = false, foneVisto = false, troca1 = 0
const cena = (b, anda = !parado) => { clearTimeout(troca1); atual = b; const i = opcoes.indexOf(b); opcoes.forEach((x, k) => { x.setAttribute('aria-pressed', x === b); x.classList.toggle('vista', k < i); x.firstChild.style.setProperty('--k', '0%') }); const n = b.dataset.cena
  tela.poster = `midia/${n}.jpg`; tela.src = `midia/${n}.mp4`; tela.setAttribute('aria-label', 'Tela do Sessão com ' + ROTULO[n]); if (anda) toca(tela) }
// passa sozinho, como stories: a barrinha enche com o vídeo e a próxima tela entra
const proxima = () => opcoes[(opcoes.indexOf(atual) + 1) % opcoes.length]
const segue = () => { if (parado || pausado || !foneVisto || document.hidden) return; const b = proxima(); cena(b); reageCena(b.dataset.cena) }
tela.addEventListener('ended', () => { clearTimeout(troca1); troca1 = setTimeout(segue, 1100) })
aoQuadro.add(() => { if (foneVisto && tela.duration) atual.firstChild.style.setProperty('--k', tela.currentTime / tela.duration * 100 + '%') })
opcoes.forEach(b => b.addEventListener('click', () => { cena(b, true); reageCena(b.dataset.cena, true) }))
$('.fone').addEventListener('click', () => { const b = proxima(); cena(b, true); reageCena(b.dataset.cena, true) })
const desenhaPausa = () => { pausa.setAttribute('aria-label', pausado ? 'Continuar as telas' : 'Pausar as telas'); pausa.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${pausado ? 'M6 3L21 12L6 21Z' : 'M5 3H10V21H5ZM14 3H19V21H14Z'}"/></svg>` }; desenhaPausa()
const continua = () => { if (tela.ended) segue(); else if (tela.getAttribute('src')) tela.play().catch(() => { }); else cena(atual) }
pausa.addEventListener('click', () => { pausado = !pausado; desenhaPausa(); clearTimeout(troca1); pausado ? tela.pause() : continua() })
new IntersectionObserver(([e]) => { foneVisto = e.isIntersecting; if (parado || pausado) return; foneVisto ? continua() : (clearTimeout(troca1), tela.pause()) }, { threshold: .35 }).observe($('.fone'))
document.addEventListener('visibilitychange', () => { if (!document.hidden && foneVisto && !parado && !pausado) continua() })
aoParar.push(v => { if (v) { clearTimeout(troca1); tela.pause() } else if (foneVisto && !pausado) continua() })

/* JellyBrain: o botão que não é para apertar */
const jogo = $('#jogo'), cortina = $('#cortina'), nao = $('#nao'), aviso = $('#aviso')
const CASTIGOS = [['piano', 'Eu avisei.'], ['onca', 'De novo?'], ['enxame', 'Está gostando, né?'], ['meteoro', 'O Seu Osvaldo não merecia.'], ['geleia', 'Tá bom. Aperta.']]; let ap = 0, caindo = false
aoVer($('.tv'), () => { if (!parado) { jogo.src = 'midia/jogo.mp4'; toca(jogo) } })
nao.addEventListener('click', async () => {
  if (caindo) return; caindo = true; comSom(16000); som('botao'); const [n, t] = CASTIGOS[ap++ % CASTIGOS.length]; nao.classList.add('afundou'); aviso.textContent = t; $('.balao', jelly)?.remove()
  if (!parado) await cortina.animate([{ translate: '0 -101%' }, { translate: '0 0' }], { duration: 380, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }).finished
  jogo.src = `midia/${n}.mp4`; jogo.setAttribute('aria-label', 'Castigo no JellyBrain: ' + { piano: 'piano na cabeça', onca: 'olha a onça', enxame: 'enxame de abelhas', meteoro: 'meteoro', geleia: 'geleia na tela' }[n])
  const pronto = new Promise(r => jogo.addEventListener('playing', r, { once: true })); toca(jogo); await Promise.race([pronto, espera(4000)])
  if (!parado) await cortina.animate([{ translate: '0 0' }, { translate: '0 101%' }], { duration: 420, easing: 'cubic-bezier(.4,0,.8,.5)' }).finished
  cortina.getAnimations().forEach(a => a.cancel()); nao.classList.remove('afundou'); await castigo(n); silencia(); caindo = false
})

/* ---------- trailers ---------- */
const cine = $('#cine'), trailer = $('#trailer')
$$('[data-trailer]').forEach(b => b.addEventListener('click', () => { const n = b.dataset.trailer, pe = matchMedia('(orientation:portrait) and (max-width:900px)').matches; cine.classList.toggle('pe', pe); cine.setAttribute('aria-label', { sessao: 'Trailer do Sessão', jellybrain: 'Trailer do JellyBrain', estudio: 'Apresentação da Dois Parafusos' }[n]); trailer.src = `midia/trailer-${n}${pe ? '-em-pe' : ''}.mp4`; silencia(true); cine.showModal(); trailer.play().catch(() => { }) }))
$('#fecha').addEventListener('click', () => cine.close())
cine.addEventListener('click', e => { if (e.target === cine) cine.close() })
cine.addEventListener('close', () => { trailer.pause(); trailer.removeAttribute('src'); trailer.load() })

/* ---------- lista de testadores ---------- */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, form = $('#lista'), feito = $('#feito'), quer = $$('[name=quer]')
const dica = () => { $('#d-email').hidden = !quer.some(c => c.checked) }
quer.forEach(c => c.addEventListener('change', dica))
$$('[data-quer]').forEach(a => a.addEventListener('click', () => { quer.find(c => c.value === a.dataset.quer).checked = true; dica(); erra('quer', '') }))
const alvo = { quer: quer[0], nome: $('#nome'), email: $('#email'), aceite: $('#aceite') }
function erra(k, t) { $('#e-' + k).textContent = t; if (alvo[k]) t ? alvo[k].setAttribute('aria-invalid', 'true') : alvo[k].removeAttribute('aria-invalid'); return !!t }
for (const k in alvo) form.addEventListener('input', e => { if (e.target === alvo[k] || (k === 'quer' && quer.includes(e.target))) erra(k, '') })
form.addEventListener('submit', async e => {
  e.preventDefault(); erra('geral', ''); const d = { quer: quer.filter(c => c.checked).map(c => c.value), nome: alvo.nome.value.trim(), email: alvo.email.value.trim().toLowerCase(), aceite: alvo.aceite.checked, site: form.elements.site.value }
  const ruins = [erra('quer', d.quer.length ? '' : 'Marque pelo menos um.') && 'quer', erra('nome', d.nome ? '' : 'Escreva um nome ou apelido.') && 'nome', erra('email', EMAIL.test(d.email) ? '' : 'Confira o e-mail. Ele precisa ser como nome@exemplo.com.') && 'email', erra('aceite', d.aceite ? '' : 'Marque aqui para a gente poder mandar o convite.') && 'aceite'].filter(Boolean)
  if (ruins.length) { papelDiz.erro(); return alvo[ruins[0]].focus() }
  const url = window.CONFIG?.lista, emCasa = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname); if (!url && !emCasa) return erra('geral', 'Este site ainda é um rascunho. A lista não está ligada, então nada foi guardado.')
  const b = $('#enviar'); b.disabled = true; b.textContent = 'Enviando'; papelDiz.envia()
  try {
    // text/plain evita a consulta prévia do navegador, que o Google não responde
    if (!url) await espera(1200); else { const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d), signal: AbortSignal.timeout(20000) }), j = await r.json(); if (!j.ok) throw new Error(j.erro || 'recusado') }
    $('#feito-txt').textContent = url ? `Quando o teste abrir, o convite chega em ${d.email}.` : 'Demonstração: nada foi guardado, porque a lista ainda não está ligada.'; $('#feito-par').hidden = !d.quer.includes('sessao'); form.hidden = true; feito.hidden = false; carimba(); feito.focus({ preventScroll: true }); innerWidth < 900 ? $('.ficha').scrollIntoView() : feito.scrollIntoView({ block: 'center' }); papelDiz.foi()
  } catch { papelDiz.falhou(); erra('geral', 'Não conseguimos guardar agora. Seus dados continuam aqui: confira a internet e toque em “Entrar na lista” de novo.') } finally { b.disabled = false; b.textContent = 'Entrar na lista' }
})
$('#outro').addEventListener('click', () => { alvo.nome.value = alvo.email.value = ''; alvo.aceite.checked = false; feito.hidden = true; form.hidden = false; recomeca(); alvo.nome.focus() })
