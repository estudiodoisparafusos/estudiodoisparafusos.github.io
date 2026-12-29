// O menu que acompanha a página: muda de cor com cada parte e rosqueia um parafuso conforme a leitura anda.
const barra = $('#barra'), rosca = $('#rosca'), abreMenu = $('#abre-menu'), ligas = [...$$('.menu a'), $('.bt', barra)]
$('#logo').innerHTML = cabeca(32, 31, 30, 'cruz', 0) + cabeca(100, 31, 30, 'fenda', -14)
$$('.furo', barra).forEach((f, i) => { f.innerHTML = `<svg viewBox="0 0 64 64">${cabeca(32, 31, 31, i % 2 ? 'fenda' : 'cruz', 20)}</svg>` })
$('svg', rosca).innerHTML = `<path d="M11 3H29L38 20L29 37H11L2 20Z" fill="#ffd23c" stroke="${TI}" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="20" r="8" fill="${TI}"/>`
const CORES = { topo: '#1b46d1', sessao: '#74141f', jellybrain: '#2a1055', quem: '#1b46d1', testar: '#0b1a5c' }, partes = Object.keys(CORES).map(i => document.getElementById(i)); let pedido = 0
const mede = () => { pedido = 0; const total = document.documentElement.scrollHeight - innerHeight, k = Math.min(1, Math.max(0, scrollY / total)), L = barra.clientWidth, topos = partes.map(p => p.getBoundingClientRect().top)
  barra.classList.toggle('anda', scrollY > 24); barra.style.setProperty('--cor', CORES[partes[Math.max(0, topos.findLastIndex(y => y <= 76))].id])
  rosca.style.setProperty('--k', k * 100 + '%'); const x = Math.min(L - 34, Math.max(0, k * L - 17)); $('svg', rosca).style.transform = `translateX(${x}px) rotate(${parado ? 0 : x * 3.4}deg)`
  const aqui = topos.findLastIndex(y => y <= innerHeight * .45); ligas.forEach((a, i) => { a.classList.toggle('passou', i < aqui); i === aqui - 1 ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current') }) }
const agenda = () => { pedido ||= requestAnimationFrame(mede) }; addEventListener('scroll', agenda, { passive: true }); addEventListener('resize', agenda); mede()
const menuAberto = v => { barra.classList.toggle('aberta', v); abreMenu.setAttribute('aria-expanded', v); $('path', abreMenu).setAttribute('d', v ? 'M5 5L19 19M19 5L5 19' : 'M3 6H21M3 12H21M3 18H21') }
abreMenu.addEventListener('click', () => { comSom(300); som('clique'); menuAberto(abreMenu.getAttribute('aria-expanded') !== 'true') })
ligas.forEach(a => a.addEventListener('click', () => menuAberto(false))); document.addEventListener('keydown', e => { if (e.key === 'Escape' && barra.classList.contains('aberta')) { menuAberto(false); abreMenu.focus() } }); document.addEventListener('pointerdown', e => { if (!barra.contains(e.target)) menuAberto(false) })
