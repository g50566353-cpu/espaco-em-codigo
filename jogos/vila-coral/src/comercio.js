// Lojas e casas à venda: o que existe, onde fica, quanto custa e as placas da rua.
import * as THREE from 'three';
import { modelo, U } from 'jogo/modelos.js';
import { lugares } from 'jogo/povoa.js';
import { alturaChao, empurrar, solido } from 'jogo/mapa.js';

const rgb = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const comida = (n, nome, preco, seg, e = 1.2) => ({ id: 'c' + n, tipo: 'comida', n, nome, preco, seg, e, h: 0.85 });
const roupa = (parte, nome, cor, preco) => ({ id: parte + ':' + cor, tipo: 'roupa', parte, nome, cor, preco, n: 1, e: 1, h: 0.12 });
const movel = (n, nome, preco, e = 1) => ({ id: 'm' + n, tipo: 'movel', n, nome, preco, e, h: 0.1 });
const pet = (n, nome, preco) => ({ id: 'p' + n, tipo: 'pet', n, nome, preco, e: 1.15, h: 0.55 });
const carro = (t, n, nome, preco) => ({ id: 'v' + t, tipo: 'carro', carro: t, n, nome, preco, e: 1, h: 0.08 });
const tinta = (nome, cor) => ({ id: 't:' + cor, tipo: 'tinta', nome: 'Pintura ' + nome, cor, preco: 25, h: 0.7 });

/** Partes da roupa: o nome da cor no modelo do personagem de camisa azul. */
export const PARTES = { camiseta: ['Camiseta • azul', 'Camisetas'], calca: ['Calça • marinho', 'Calças'], tenis: ['Sapatos • grafite', 'Tênis'] };
export const ROUPAS = [roupa('camiseta', 'Camiseta vermelha', '#e5383b', 20), roupa('camiseta', 'Camiseta amarela', '#ffc21a', 20), roupa('camiseta', 'Camiseta verde', '#2fa84f', 20), roupa('camiseta', 'Camiseta coral', '#ff7a5c', 25), roupa('camiseta', 'Camiseta roxa', '#8a4fd0', 25), roupa('camiseta', 'Camiseta branca', '#f4f1e8', 25), roupa('calca', 'Calça jeans', '#3f6fb0', 30), roupa('calca', 'Calça bege', '#c9a873', 30), roupa('calca', 'Calça preta', '#20232b', 30), roupa('tenis', 'Tênis vermelho', '#d92f35', 35), roupa('tenis', 'Tênis branco', '#f2f2ee', 35), roupa('tenis', 'Tênis verde-água', '#22b8a8', 35)];
export const MOVEIS = [movel(99, 'Sofá', 60), movel(128, 'Poltrona', 40), movel(129, 'Mesa de centro', 25), movel(100, 'Mesa de jantar', 50), movel(106, 'Pia', 45), movel(103, 'Estante', 35), movel(117, 'Luminária', 20), movel(109, 'Vaso de planta', 15)];
export const ELETROS = [movel(133, 'Televisão', 90), movel(131, 'Computador', 120), movel(104, 'Geladeira', 80), movel(105, 'Fogão', 70), movel(139, 'Relógio de parede', 20), movel(116, 'Abajur', 15)];
export const PETS = [pet(180, 'Cachorro', 100), pet(181, 'Gato', 100), pet(182, 'Coelho', 80), pet(207, 'Tartaruga', 80), pet(194, 'Porquinho', 140), pet(183, 'Capivara', 200)];
export const CARROS = [carro('moto', 86, 'Moto', 120), carro('caminhonete', 82, 'Caminhonete', 150), carro('van', 85, 'Van', 220), carro('esportivo', 81, 'Esportivo', 350), carro('viatura', 89, 'Viatura', 400), { ...carro('helicoptero', 92, 'Helicóptero', 800), e: 0.5, h: 0.5 }];
export const MONTARIAS = [{ ...carro('cavalo', 192, 'Cavalo', 80), vivo: true }, { ...carro('elefante', 190, 'Elefante', 450), vivo: true }];
export const TINTAS = [tinta('vermelha', '#e8383c'), tinta('azul', '#2f6fd6'), tinta('amarela', '#ffc21a'), tinta('verde', '#2fa35a'), tinta('roxa', '#8a4fd0'), tinta('branca', '#f2f0e6')];
/** Miniaturas das casas na imobiliária: todas com perto de 1,5 m de frente. */
const MAQUETE = { 32: 0.24, 33: 0.21, 34: 0.21, 35: 0.2, 36: 0.135, 37: 0.24 };
const TURBO = { id: 'turbo', tipo: 'turbo', n: 159, nome: 'Motor turbo', preco: 200, e: 1, h: 0.7 };

export const LOJAS = {
  mercado: { nome: 'Mercado Coral', cor: '#2f9e4f', n: 20, ola: 'Bem-vindo ao mercado! Comida boa dá energia: você corre mais e pula mais alto.', filas: [[comida(151, 'Maçã', 4, 40, 1.5), comida(152, 'Banana', 4, 40), comida(157, 'Pão', 6, 60), comida(158, 'Leite', 7, 70, 1.5)], [comida(156, 'Suco', 8, 80, 1.4), comida(155, 'Refrigerante', 8, 80, 1.5)]] },
  restaurante: { nome: 'Restaurante', cor: '#d8352f', n: 13, ola: 'Mesa para um? Nossa comida sustenta: a energia dura bastante.', filas: [[comida(153, 'Hambúrguer', 15, 180, 1.4), comida(154, 'Pizza', 18, 240, 0.9), comida(156, 'Suco', 8, 80, 1.4)]] },
  roupas: { nome: 'Moda Coral', cor: '#e2559b', n: 25, ola: 'Olha que cores! As roupas são do tamanho do personagem de camisa azul.', filas: [ROUPAS.slice(0, 6), ROUPAS.slice(6)] },
  moveis: { nome: 'Casa Bonita', cor: '#c9772b', n: 12, ola: 'Comprou aqui, nós entregamos e montamos em todas as suas casas.', filas: [MOVEIS.slice(0, 4), MOVEIS.slice(4)] },
  eletros: { nome: 'Vila Eletro', cor: '#2f6fd6', n: 11, ola: 'Tudo ligado e testado! A entrega nas suas casas é grátis.', filas: [ELETROS.slice(0, 3), ELETROS.slice(3)] },
  pets: { nome: 'Amigo Pet', cor: '#8a4fd0', n: 24, ola: 'Estes amigos procuram uma casa. Quem você adotar passeia com você pela ilha.', filas: [PETS.slice(0, 3), PETS.slice(3)] },
  carros: { nome: 'Auto Coral', cor: '#1d3f8f', n: 26, ola: 'Pode chegar perto e olhar com calma! Carro comprado aqui fica na sua garagem, e você chama pela mochila. A pintura vale para o popular, a caminhonete e o esportivo. O turbo, para todos.', filas: [CARROS, [...TINTAS, TURBO]] },
  imobiliaria: { nome: 'Lar Coral', cor: '#0f8f86', n: 27, ola: 'Aqui estão as maquetes de todas as casas à venda na cidade. Escolha a sua! Cada casa rende aluguel todo dia.', filas: [] },
  haras: { nome: 'Haras Coral', cor: '#8a5a2b', n: 22, ola: 'Nossos bichos adoram passear. Quem você levar daqui vem quando você chamar pela mochila.', filas: [MONTARIAS] },
};
/** Todas as lojas da cidade: { tipo, loja, l }. Os prédios já existem no mapa; aqui cada um ganha um ramo. */
export function lojas() {
  const ramos = ['roupas', 'moveis', 'pets', 'eletros'], o = []; let k = 0;
  for (const [nome, l] of Object.entries(lugares)) { if (Array.isArray(l)) continue; const tipo = l.n === 43 ? 'mercado' : l.n === 44 ? 'restaurante' : l.n === 46 ? 'carros' : l.n === 42 ? ramos[k++ % 4] : null; if (tipo) o.push({ tipo, loja: LOJAS[tipo], l, nome }); }
  // A imobiliária ocupa a loja mais perto da praça; as outras continuam com o ramo que já tinham.
  const perto = o.filter((q) => q.l.n === 42).sort((a, b) => Math.hypot(a.l.x, a.l.z - 114) - Math.hypot(b.l.x, b.l.z - 114))[0]; perto.tipo = 'imobiliaria'; perto.loja = LOJAS.imobiliaria;
  o.push({ tipo: 'haras', loja: LOJAS.haras, l: lugares.haras, nome: 'haras' }); return o;
}
const VENDA = [[4, 'Casa da Esquina', 200], [21, 'Casa do Centro', 220], [47, 'Casa da Praça', 240], [20, 'Casa Amarela', 300], [15, 'Casa do Hospital', 320], [28, 'Casa do Parque', 340], [17, 'Sobrado do Centro', 480], [43, 'Sobrado do Bairro', 500], [50, 'Casa da Orla', 650], [62, 'Casa do Mar', 700], [27, 'Mansão do Jardim', 1400], [29, 'Mansão Real', 1600]];
/** Casas à venda: { id, nome, preco, l, n, porte }. O id é a posição da casa na cidade e vai para o progresso salvo. */
export const casas = () => VENDA.map(([id, nome, preco]) => { const l = lugares.casas[id]; return { id, nome, preco, l, n: l.n, porte: l.n === 36 ? 2 : l.n === 33 || l.n === 35 ? 1 : 0 }; });
/** As casas como produtos da imobiliária. */
export const maquetes = (CS) => CS.map((c) => ({ id: 'casa' + c.id, tipo: 'casa', casa: c, n: c.n, nome: c.nome, preco: c.preco, e: MAQUETE[c.n] || 0.2, h: 0.72 }));
export const aluguel = (c) => Math.max(5, Math.round(c.preco * 0.03));

/* ---------- texto em textura ---------- */
export const FONTE = 'ui-rounded,"Nunito","Arial Rounded MT Bold",system-ui,sans-serif';
export function arredonda(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
/** Escreve reduzindo a letra até caber. */
export function cabe(g, t, x, y, larg, tam, peso = 900) { do g.font = `${peso} ${tam}px ${FONTE}`; while (g.measureText(t).width > larg && (tam -= 2) > 8); g.fillText(t, x, y); }
export function escrita(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; pinta(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

/** Letreiros das lojas e placas das casas. Devolve { muda(casa, minha) } para trocar a placa depois da compra. */
export function placas(cena, LJ, CS) {
  // Altura e avanço do letreiro em cada prédio, medidos na fachada: por cima do toldo, na frente do enfeite redondo.
  const FACHADA = { 42: [4.4, 0.78, 3.42, 3.95], 43: [6, 0.8, 3.42, 5.84], 44: [4.6, 0.8, 3.46, 4.34], 46: [6.4, 0.86, 4.0, 4.86], 52: [4.6, 0.7, 3.5, 4.05] }, haste = new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.9 }), mats = {};
  for (const { tipo, loja, l } of LJ) {
    const [w, h, y, z] = FACHADA[l.n], m = (mats[tipo] ||= [new THREE.MeshStandardMaterial({ color: loja.cor, roughness: 0.7 }), new THREE.MeshStandardMaterial({ roughness: 0.7, map: escrita(1024, Math.round((1024 * h) / w), (g, W, H) => { g.fillStyle = loja.cor; g.fillRect(0, 0, W, H); g.strokeStyle = '#fff'; g.lineWidth = 10; arredonda(g, 14, 14, W - 28, H - 28, 34); g.stroke(); g.fillStyle = '#fff'; cabe(g, loja.nome, W / 2, H / 2 + 6, W - 110, H * 0.66); }) })]);
    const p = predio(l), b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), m[0]), fr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m[1]); fr.position.z = 0.066; b.add(fr); b.position.set(p.x + Math.sin(l.a) * z, p.y + y, p.z + Math.cos(l.a) * z); b.rotation.y = l.a; b.castShadow = true; cena.add(b);
  }
  const feitas = new Map();
  for (const c of CS) {
    const { l } = c, s = Math.cos(l.a) >= 0 ? 1 : -1; let q = null; for (const [dx, dz] of [0.35, 0.9, 0].flatMap((z) => [2.7, -2.7, 3.3, -3.3, 2.2, -2.2, 3.9, -3.9, 4.6, -4.6, 5.3, -5.3].map((x) => [x, z]))) { const x = l.x + dx, z = l.z - s * dz, o = { x, z }, y = alturaChao(x, z); if (!empurrar(o, 0.75, y, y + 2, 0)) { q = { x, z, y }; break; } } if (!q) throw new Error('sem lugar para a placa da ' + c.nome);
    const g = new THREE.Group(), pe = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.1), haste), t = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.86, 0.08), haste), fr = new THREE.Mesh(new THREE.PlaneGeometry(1.44, 0.8)); fr.position.z = 0.046; t.add(fr); pe.position.set(0, 0.75, -0.095); t.position.y = 1.52; pe.castShadow = t.castShadow = true; g.add(pe, t); g.position.set(q.x, q.y, q.z); g.rotation.y = l.a; cena.add(g); solido({ x: q.x, z: q.z, r: 0.14, y0: q.y - 1, y1: q.y + 2 }); feitas.set(c.id, fr); c.placa = q;
  }
  return { muda(c, minha) { const t = feitas.get(c.id), v = t.material; v.map?.dispose(); v.dispose(); const m = new THREE.MeshStandardMaterial({ roughness: 0.8, map: escrita(512, 294, (g, W, H) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); g.fillStyle = minha ? '#2f9e4f' : '#ff5b4d'; g.fillRect(0, 0, W, 118); g.fillStyle = '#fff'; cabe(g, minha ? 'Sua casa' : 'À venda', W / 2, 62, W - 50, 80); g.fillStyle = '#123a57'; if (minha) cabe(g, c.nome, W / 2, 206, W - 50, 64); else { cabe(g, `${c.preco}`, W / 2, 186, W - 60, 108); cabe(g, 'moedas', W / 2, 260, W - 60, 42, 800); } }) }); t.material = m; } };
}
/** Centro do prédio que tem a porta em l. */
export function predio(l) { const m = modelo(l.n), frente = (m.mn[2] + m.tam[2]) * U * 1.4, s = Math.cos(l.a) >= 0 ? 1 : -1; return { x: l.x, z: l.z - s * (0.5 + frente), y: alturaChao(l.x, l.z) + 0.02 }; }
/** Troca de cores do personagem de camisa azul conforme a roupa escolhida. */
export function trocaRoupa(veste) { const o = {}; let tem = false; for (const p in PARTES) if (veste[p]) { o[PARTES[p][0]] = rgb(veste[p]); tem = true; } return tem ? o : null; }
export const corRGB = rgb;
