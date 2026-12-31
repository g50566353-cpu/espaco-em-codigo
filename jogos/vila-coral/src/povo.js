// O povo da cidade: moradores que usam os corpos do pacote com outra pele, outro cabelo e outra roupa, cada um com o seu nome.
import * as THREE from 'three';

const rgb = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const PELE = ['#f7caa2', '#e6ae7c', '#cb8653', '#995739', '#6c3927'];
/** Nome do material de cada parte, por corpo: pele, cabelo (e sobrancelha), blusa, calça e chapéu ou enfeite. */
const CORPO = {
  8: { p: 'F7CAA2', c: 'silver', b: 'purple', k: 'plum', e: 'pink' }, 9: { p: '995739', c: 'night', b: 'honey', k: 'brown', e: 'teal' }, 10: { p: 'E6AE7C', c: 'clay', b: 'sun', k: 'cobalt', e: 'pink' }, 11: { p: '6C3927', c: 'night', b: 'mint', k: 'navy', e: 'orange' },
  16: { p: '995739', c: 'silver', b: 'ice', k: 'slate', e: 'navy' }, 17: { p: 'CB8653', c: 'night', b: 'rose', k: 'wine', e: 'red' }, 18: { p: 'F7CAA2', c: 'honey', b: 'aqua', k: 'milk', e: 'sand' }, 19: { p: '6C3927', c: 'night', b: 'orange', k: 'purple', e: 'sun' },
  22: { p: 'E6AE7C', c: 'snow', b: 'pine', k: 'wood', e: 'honey' }, 23: { p: '995739', c: 'silver', b: 'lilac', k: 'purple', e: 'gold' }, 24: { p: 'CB8653', c: 'brown', b: 'lime', k: 'ink', e: 'teal' }, 25: { p: '6C3927', c: 'night', b: 'ruby', k: 'plum', e: 'rose' },
  26: { p: 'F7CAA2', c: 'night', b: 'navy', k: 'navy', e: 'red' }, 27: { p: 'CB8653', c: 'cocoa', b: 'ruby', k: 'ruby', e: 'gold' }, 28: { p: 'E6AE7C', c: 'honey', b: 'purple', k: 'slate', e: 'orange' }, 29: { p: '995739', c: 'night', b: 'rose', k: 'purple', e: 'sun' }, 31: { p: 'E6AE7C', c: 'night', b: 'milk', k: 'pine', e: 'ruby' },
};
// Corpo, nome, pele (0 clara a 4 escura), cabelo, blusa, calça e enfeite.
const GENTE = [
  [9, 'Joel', 1, '#5a2f14', '#2f7fd6', '#3b4252', '#ffd23c'], [27, 'Clara', 0, '#c9762b', '#1fa39a', '#1fa39a', '#ffffff'], [25, 'Tati', 2, '#3a1c0e', '#ffb020', '#2b3a67', '#ff6b5e'], [24, 'Rui', 0, '#1d1a1a', '#ff6b4a', '#2a3340', '#ffd23c'],
  [17, 'Nair', 4, '#1a1214', '#58b368', '#3d2b56', '#ffd23c'], [28, 'Kiko', 3, '#17120f', '#e4483b', '#2b3a67', '#2fa8d8'], [31, 'Lúcia', 3, '#2a140c', '#ffd27a', '#7a3b8f', '#1f9d8f'], [26, 'Saulo', 3, '#1a1512', '#5c6b7a', '#5c6b7a', '#ffc53c'],
  [16, 'Olavo', 0, '#8a8f98', '#ffe08a', '#6b4a2f', '#2e7d4f'], [8, 'Irene', 3, '#d9dde3', '#e4637c', '#4a2f5c', '#ffe08a'], [18, 'Hugo', 2, '#2b1a12', '#ff8a3c', '#e9dfc8', '#3a6ea5'], [19, 'Dandara', 3, '#241310', '#2fb5a5', '#ffffff', '#ff7fa8'],
  [22, 'Seu Lauro', 3, '#eceff3', '#3f6fb5', '#4b4f58', '#c9d3e0'], [23, 'Dona Zilá', 0, '#c4c8d0', '#f29b6b', '#8a4f7d', '#ffffff'], [10, 'Duda', 3, '#1f1410', '#57c7e8', '#7a3b8f', '#ffd23c'], [11, 'Pedrinho', 0, '#a8642a', '#ff7a5c', '#2f5d50', '#2b4a8f'],
  [29, 'Lelê', 0, '#8a4a1f', '#7fd08a', '#e4637c', '#ff8a3c'], [9, 'Murilo', 4, '#16100e', '#7a4fb8', '#d9c9a3', '#ffffff'], [27, 'Helena', 4, '#1a0f0c', '#ffc53c', '#ffc53c', '#ffffff'], [25, 'Bruna', 0, '#e0a040', '#3f8fe0', '#1f2b3a', '#ffffff'],
  [24, 'Téo', 4, '#141010', '#ffd23c', '#3a4a3a', '#e4483b'], [17, 'Alice', 0, '#a5501f', '#ff9f43', '#2b5d8f', '#ffffff'], [28, 'Ravi', 2, '#4a2412', '#3fb27f', '#8a6a45', '#ffd23c'], [31, 'Noemi', 0, '#d08a3a', '#c9b6f2', '#2b3a67', '#ff6b5e'],
  [26, 'Caetano', 2, '#4a2a18', '#8a5a3a', '#8a5a3a', '#2fa8d8'], [18, 'Vicente', 4, '#120e0c', '#e8515a', '#c9d3e0', '#ffe08a'], [19, 'Marina', 1, '#7a3a18', '#ffd76b', '#2b8f8a', '#ffffff'], [16, 'Tadeu', 2, '#4a4038', '#b8e0a8', '#2f3a4a', '#a83232'],
  [8, 'Teresa', 1, '#8a5a34', '#5fb7d8', '#2f4a6b', '#ffd23c'], [22, 'Seu Nilo', 1, '#9a9ea6', '#b5483a', '#33415a', '#e9dfc8'], [10, 'Isa', 1, '#3a1c10', '#ff8fb8', '#ffffff', '#6fd0c0'], [11, 'Biel', 2, '#2a1810', '#5a8fe8', '#8a6a45', '#ffd23c'],
  [9, 'Fábio', 0, '#c98a3a', '#e4637c', '#2f3a4a', '#ffffff'],
  [27, 'Sônia', 3, '#2a1610', '#6c7fd8', '#6c7fd8', '#ffd23c'],
  [25, 'Rita', 3, '#241310', '#a3d65c', '#2f3a4a', '#ff8a3c'],
  [24, 'Breno', 1, '#3a1c10', '#5fb7d8', '#8a6a45', '#7a3b8f'],
  [17, 'Lena', 2, '#6b3a1c', '#7f8fe8', '#2f5d50', '#ffffff'],
  [28, 'Fred', 0, '#c9762b', '#ffd23c', '#2f5d50', '#e4483b'],
  [31, 'Cora', 1, '#7a2f14', '#8fd8c0', '#33415a', '#ffc53c'],
  [26, 'Dário', 0, '#8a8f98', '#2f5d50', '#2f5d50', '#ffd23c'],
  [16, 'Nestor', 4, '#c9ccd2', '#ff9f7a', '#33415a', '#3f6fb5'],
  [8, 'Vilma', 0, '#b06a34', '#58b368', '#5a3a2a', '#ffffff'],
  [18, 'Igor', 0, '#7a3a18', '#a3d65c', '#3f6fb5', '#ff8a3c'],
  [19, 'Jussara', 2, '#3a1c10', '#e4637c', '#2b3a67', '#ffe08a'],
  [22, 'Seu Tião', 4, '#dfe2e8', '#d98a2b', '#4a3a2c', '#fff0c8'],
  [23, 'Dona Lurdes', 1, '#aeb3bd', '#7fc4e8', '#5a3a6b', '#ff7fa8'],
  [10, 'Lara', 4, '#17100e', '#ff9f43', '#2f8f8a', '#ffffff'],
  [11, 'Nando', 1, '#5a2f14', '#e4483b', '#33415a', '#ffd23c'],
  [29, 'Bel', 1, '#5a2a14', '#9fb8ff', '#ff8a3c', '#ffffff'],
  [9, 'Edu', 2, '#241510', '#3fb27f', '#33415a', '#ffd23c'],
  [27, 'Paula', 1, '#1f1512', '#ff7a5c', '#ff7a5c', '#ffffff'],
  [25, 'Lívia', 1, '#8a4a1f', '#ff8fb8', '#5a4fb8', '#ffe08a'],
  [24, 'Caíque', 3, '#1a1210', '#b48cff', '#2f3a4a', '#3fb27f'],
  [17, 'Rosane', 3, '#241310', '#ffd76b', '#8a3a4f', '#2f7fd6'],
  [28, 'Juca', 4, '#120e0c', '#58b368', '#c9d3e0', '#ffd23c'],
  [31, 'Mirela', 4, '#150e0c', '#ff9fb0', '#5a3a8f', '#ffd23c'],
  [26, 'Renato', 4, '#17120f', '#8f3b46', '#8f3b46', '#c9d3e0'],
  [18, 'Gael', 1, '#1d1512', '#ffd23c', '#8a5a3a', '#ffffff'],
  [19, 'Yasmin', 0, '#a5501f', '#8f7fe8', '#2f8f6a', '#ffd23c'],
  [16, 'Ademir', 1, '#33302e', '#cfe0ff', '#5a4638', '#2f3a4a'],
  [29, 'Manu', 2, '#2a140e', '#ffe07a', '#3f8fe0', '#ff6b8f'], [23, 'Dona Cida', 2, '#e6e8ee', '#5fa8a0', '#3a3f5c', '#ffd23c'],
];
/** { id, n (corpo), nome, troca (cores) }. */
export const POVO = GENTE.map(([n, nome, pele, cabelo, blusa, calca, enfeite], i) => { const c = CORPO[n], t = { [c.e]: rgb(enfeite), [c.c]: rgb(cabelo), [c.k]: rgb(calca), [c.b]: rgb(blusa), [c.p]: rgb(PELE[pele]) }; return { id: 'povo' + i, n, nome, troca: t }; });
