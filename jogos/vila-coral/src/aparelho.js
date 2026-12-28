/**
 * Pergunta onde a pessoa vai jogar, antes de montar a cidade: a resposta decide os comandos e o peso da cena.
 * O jogo sugere o aparelho que reconheceu. Um endereço com ?aparelho=celular, tablet ou computador pula a pergunta.
 */
const TIPOS = ['celular', 'tablet', 'computador'], tela = document.querySelector('#aparelho');

export function reconhece() {
  const mac = /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1;   // o iPad se apresenta como Mac
  if (!mac && !(matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches)) return 'computador';
  return Math.min(screen.width, screen.height) >= 600 ? 'tablet' : 'celular';
}

function pergunta() {
  const sugerido = reconhece(); tela.hidden = false;
  return new Promise((pronto) => {
    for (const b of tela.querySelectorAll('button')) {
      if (b.dataset.tipo === sugerido) { b.classList.add('este'); b.querySelector('small').textContent = 'Parece ser este'; b.focus({ preventScroll: true }); }
      b.addEventListener('click', () => pronto(b.dataset.tipo), { once: true });
    }
  });
}

/** Quando é o próprio jogo que recarrega a página, a resposta vale mais uma vez e a pergunta não volta. */
const VEZ = 'vila-coral-aparelho';
export function recarrega() { try { sessionStorage.setItem(VEZ, APARELHO); } catch { /* sem armazenamento */ } location.reload(); }
function lembrado() { try { const v = sessionStorage.getItem(VEZ); sessionStorage.removeItem(VEZ); return v; } catch { return null; } }

const pedido = new URLSearchParams(location.search).get('aparelho') || lembrado();
export let APARELHO = 'computador';
/** Pergunta o aparelho, ou usa o que veio no endereço. O pacote de modelos já vai baixando enquanto a pessoa responde. */
export async function escolhe() { APARELHO = TIPOS.includes(pedido) ? pedido : await pergunta(); tela.hidden = true; document.body.classList.add(APARELHO); return APARELHO; }
