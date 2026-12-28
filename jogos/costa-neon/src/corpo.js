// Corpo articulado das pessoas: peças em instâncias, roupas, cabelos e todas as poses (andar, lutar, mirar, falar…).
import * as THREE from 'three';
import { Malha, V } from 'jogo/malha.js';
import { sorteia, limitar } from 'jogo/base.js';
import { ARMAS, malhaArma } from 'jogo/armas_modelo.js';

export const MAX_GENTE = 72;
const TEC = [0.82, 0, 0], PELE = [0.49, 0, 0], COURO = [0.42, 0.05, 0], MET = [0.25, 0.9, 0], CAB = [0.5, 0, 0];
/** Anel de seção arredondada; e < 1 deixa mais quadrado, zf achata as costas. */
const anel = (y, a, b, z = 0, e = 1, n = 14) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.28319, s = Math.sin(t), c = Math.cos(t); return V(Math.sign(s) * Math.abs(s) ** e * a, y, z + Math.sign(c) * Math.abs(c) ** e * b); });
// Os anéis têm de subir: listados de cima para baixo, as faces sairiam do avesso.
const membro = (m, ys, hex, mat, n = 14) => m.casco((ys[0][0] > ys[ys.length - 1][0] ? [...ys].reverse() : ys).map(([y, a, b, z, e]) => anel(y, a, b, z, e, n)), hex, mat);
const BX = { baixo: true };

function pecas() {
  const P = {}, faz = (k, fn, sua = 58) => { const m = new Malha(); fn(m); P[k] = m.suaviza(sua); };
  // Tronco com ombros, peito e cintura. A barra da camisa e a gola são peças à parte da silhueta.
  faz('torso', (m) => {
    membro(m, [[-0.05, 0.158, 0.116], [0.02, 0.15, 0.11], [0.12, 0.148, 0.106, 0.004], [0.24, 0.17, 0.118, 0.008], [0.34, 0.186, 0.122, 0.006, 0.9], [0.42, 0.188, 0.108, 0, 0.86], [0.475, 0.142, 0.088, -0.004], [0.505, 0.078, 0.07, -0.004]], 0xffffff, TEC);
    membro(m, [[0.488, 0.082, 0.078, -0.002], [0.512, 0.074, 0.07, -0.002]], 0xd8d2d8, TEC); membro(m, [[-0.062, 0.161, 0.119], [-0.045, 0.162, 0.12]], 0xdcd6dc, TEC);
  });
  faz('torsoF', (m) => {
    membro(m, [[-0.05, 0.156, 0.112], [0.03, 0.134, 0.098], [0.11, 0.124, 0.092, 0.002], [0.2, 0.142, 0.106, 0.01], [0.29, 0.158, 0.132, 0.022], [0.36, 0.164, 0.112, 0.008, 0.92], [0.43, 0.166, 0.092, -0.002, 0.88], [0.475, 0.12, 0.078, -0.004], [0.505, 0.066, 0.06, -0.004]], 0xffffff, TEC);
    membro(m, [[-0.062, 0.159, 0.115], [-0.045, 0.16, 0.116]], 0xdcd6dc, TEC);
  });
  // Jaqueta aberta por cima da camisa.
  faz('jaqueta', (m) => {
    const ys = [[-0.09, 0.176, 0.134], [0.02, 0.166, 0.126], [0.14, 0.166, 0.122, 0.002], [0.26, 0.186, 0.132, 0.006], [0.35, 0.2, 0.134, 0.004], [0.43, 0.2, 0.118, 0], [0.495, 0.11, 0.094, -0.006]];
    const an = ys.map(([y, a, b, z = 0]) => Array.from({ length: 15 }, (_, i) => { const t = 0.36 + (i / 14) * (6.28319 - 0.72); return V(Math.sin(t) * a, y, z + Math.cos(t) * b); }));
    for (let i = 0; i < an.length - 1; i++) for (let k = 0; k < 14; k++) { const A = an[i], B = an[i + 1]; m.quad(A[k], A[k + 1], B[k + 1], B[k], 0xffffff, COURO); m.quad(A[k + 1], A[k], B[k], B[k + 1], 0x8a8088, TEC); }
    for (const s of [1, -1]) { m.em(s * 0.066, 0.3, 0.128, s * 0.3, 0, s * -0.22).caixa(0, 0, 0, 0.05, 0.17, 0.014, 0xe6dfe6, COURO, BX); m.solta(); m.caixa(s * 0.115, 0.05, 0.116, 0.07, 0.012, 0.012, 0x9a929a, MET, BX); }
  });
  faz('quadril', (m) => { membro(m, [[-0.15, 0.135, 0.108], [-0.09, 0.158, 0.122], [-0.02, 0.163, 0.12], [0.02, 0.156, 0.114]], 0xffffff, TEC); membro(m, [[-0.012, 0.166, 0.122], [0.026, 0.163, 0.119]], 0x4a3438, COURO); m.caixa(0, -0.012, 0.12, 0.046, 0.036, 0.012, 0xe8d8a0, MET, BX); for (const s of [1, -1]) m.caixa(s * 0.085, -0.1, -0.12, 0.075, 0.075, 0.01, 0xd2ccd2, TEC, BX); });
  faz('saia', (m) => { membro(m, [[-0.36, 0.225, 0.2], [-0.2, 0.19, 0.16], [-0.06, 0.166, 0.128], [0.02, 0.158, 0.116]], (i, k) => (k % 2 ? 0xffffff : 0xe2dce2), TEC); }, 40);
  // Pespontos, brasão do sol da baía e gola.
  faz('costura',m=>{
    const linha=(a,b,r,cor)=>m.tubo(V(...a),V(...b),r,r,cor,TEC,6);
    for(const s of [-1,1]){
      linha([s*.112,.03,-.095],[s*.146,.35,-.094],.004,0x633d39);
      linha([s*.167,.38,-.064],[s*.056,.35,-.128],.006,0xf0d9b4);
    }
    membro(m,[[-.091,.176,.136],[-.067,.177,.137],[-.055,.175,.136]],0x2a2632,TEC);
    membro(m,[[.46,.136,.098,-.009],[.498,.108,.096,-.01],[.526,.092,.088,-.007]],0x39313a,COURO);
    for(let i=-4;i<=4;i++){
      const raio=.082*Math.sqrt(1-(i/4.45)**2),y=.232+i*.017;
      linha([-raio,y,-.137],[raio,y,-.137],.007,i>0?0xffcc65:i===0?0xf6efe1:0x409595);
    }
    for(const s of [-1,1])linha([s*.033,.213,-.148],[s*.005,.195,-.148],.005,0x232438);
  });
  faz('relogio',m=>{
    m.cilindro(0,-.218,0,.036,.037,.038,0x2c201b,COURO,12);
    m.bola(.026,-.2,.005,.013,.025,.025,0xe6c07c,MET);
    m.bola(.033,-.2,.005,.008,.019,.019,0x13253b,[.16,.3,0]);
  });
  faz('vinco',m=>{
    for(const s of [-1,1]){
      m.tubo(V(s*.08,-.07,0),V(s*.057,-.41,0),.003,.0025,0x886a50,TEC);
      m.tubo(V(s*.056,-.3,-.043),V(0,-.337,-.071),.006,.004,0x232636,TEC);
    }
  });
  // Cabeça: queixo, maçãs do rosto, nariz, orelhas e pescoço.
  faz('cabeca', (m) => {
    membro(m, [[-0.045, 0.056, 0.058, -0.012], [0.03, 0.052, 0.054, -0.008], [0.062, 0.056, 0.062, 0.0]], 0xf0e6e2, PELE);
    membro(m, [[0.038, 0.03, 0.034, 0.05], [0.05, 0.056, 0.066, 0.026], [0.082, 0.078, 0.09, 0.012, 0.95], [0.12, 0.094, 0.106, 0.006, 0.95], [0.165, 0.103, 0.114, 0.002], [0.215, 0.106, 0.122, -0.004], [0.262, 0.094, 0.11, -0.008], [0.296, 0.064, 0.078, -0.01], [0.312, 0.02, 0.026, -0.01]], 0xffffff, PELE, 16);
    m.casco([[V(-0.011, 0.176, 0.112), V(0.011, 0.176, 0.112), V(0.009, 0.176, 0.124), V(-0.009, 0.176, 0.124)], [V(-0.018, 0.128, 0.1), V(0.018, 0.128, 0.1), V(0.013, 0.13, 0.139), V(-0.013, 0.13, 0.139)], [V(-0.014, 0.12, 0.1), V(0.014, 0.12, 0.1), V(0.01, 0.122, 0.128), V(-0.01, 0.122, 0.128)]].map((a) => a.slice().reverse()).reverse(), 0xfaf0ec, PELE);
    for (const s of [1, -1]) { m.bola(s * 0.107, 0.152, -0.006, 0.013, 0.031, 0.02, 0xf2e2dc, PELE, 8, 5); }
  }, 70);
  faz('rosto', (m) => {                      // olhos, sobrancelhas e boca: só de perto
    for (const s of [1, -1]) {
      m.bola(s * 0.041, 0.172, 0.1, 0.0175, 0.0125, 0.013, 0xfdfbff, [0.15, 0, 0.05], 8, 5); m.bola(s * 0.041, 0.171, 0.1085, 0.0078, 0.0088, 0.0065, 0x3a2416, [0.1, 0, 0], 8, 4); m.bola(s * 0.041, 0.171, 0.1135, 0.0036, 0.0042, 0.0026, 0x08060a, [0.05, 0, 0], 6, 3);
      m.bola(s*.041+.002,.174,.116,.0018,.0018,.0017,0xffffee,[.1,0,.45],5,3);
      m.em(s * 0.043, 0.196, 0.111, s * 0.3, 0.1, s * -0.1).caixa(0, 0, 0, 0.042, 0.009, 0.01, 0x2a1a14, CAB, BX); m.em(s * 0.041, 0.1845, 0.113, s * 0.28).caixa(0, 0, 0, 0.038, 0.004, 0.006, 0x3a241e, PELE, BX); m.solta();
    }
    m.bola(0,.092,.102,.022,.0045,.006,0x86483f,PELE);m.bola(0,.085,.101,.019,.0048,.005,0xaf6756,PELE);
  }, 60);
  faz('barba', (m) => { membro(m, [[0.028, 0.03, 0.034, 0.053], [0.044, 0.06, 0.068, 0.028], [0.072, 0.077, 0.086, 0.014]], 0xffffff, CAB, 16); for (const s of [1, -1]) { m.em(s * 0.02, 0.1, 0.112, s * 0.22, 0, s * -0.16).caixa(0, 0, 0, 0.046, 0.011, 0.012, 0xffffff, CAB, BX); m.em(s * 0.094, 0.07, 0.03, s * 0.25, 0, s * 0.12).caixa(0, 0, 0, 0.012, 0.075, 0.06, 0xffffff, CAB, BX); } m.solta(); }, 60);
  // Cinco cabelos, um boné e um quepe.
  const calota = (m, ys, n = 16) => membro(m, ys, 0xffffff, CAB, n);
  faz('cab0', (m) => {
    for(let i=0;i<29;i++){
      const a=i*2.4, r=Math.sqrt(i/29);
      m.bola(.096*r*Math.cos(a),.306-.06*r*r+.005*Math.cos(i*9),-.018+.112*r*Math.sin(a),.026,.026,.032,i%3?0xffffff:0xc4baba,CAB,6,4);
    }
    calota(m, [[0.148, 0.104, 0.07, -0.056], [0.19, 0.112, 0.108, -0.026], [0.24, 0.114, 0.13, -0.006], [0.29, 0.096, 0.112, -0.006], [0.325, 0.05, 0.064, -0.006]]); for (let k = 0; k < 7; k++) m.em(-0.075 + k * 0.025, 0.262, 0.092 - Math.abs(k - 3) * 0.006, (k - 3) * 0.14, 0.5, (k - 3) * 0.12).casco([anel(0, 0.018, 0.024, 0, 1, 6), anel(0.04, 0.014, 0.02, 0.006, 1, 6), anel(0.062, 0.003, 0.004, 0.018, 1, 6)], 0xf2eaea, CAB); m.solta(); });
  faz('cab1', (m) => { calota(m, [[-0.1, 0.1, 0.036, -0.092], [-0.02, 0.122, 0.05, -0.082], [0.08, 0.124, 0.07, -0.064], [0.17, 0.12, 0.112, -0.028], [0.24, 0.118, 0.132, -0.008], [0.292, 0.098, 0.114, -0.008], [0.328, 0.05, 0.064, -0.01]]); for (const s of [1, -1]) m.casco([anel(-0.05, 0.016, 0.03, 0.02, 1, 6), anel(0.08, 0.02, 0.044, 0.03, 1, 6), anel(0.2, 0.018, 0.04, 0.05, 1, 6), anel(0.25, 0.006, 0.02, 0.06, 1, 6)].map((a) => a.map((q) => V(q.x + s * 0.112, q.y, q.z))), 0xf0e8e8, CAB); });
  faz('cab2', (m) => { calota(m, [[0.15, 0.104, 0.074, -0.052], [0.2, 0.112, 0.114, -0.02], [0.25, 0.11, 0.128, -0.006], [0.295, 0.09, 0.106, -0.008], [0.324, 0.044, 0.056, -0.01]]); m.bola(0, 0.3, -0.105, 0.058, 0.055, 0.055, 0xffffff, CAB, 10, 6); membro(m, [[0.262, 0.03, 0.03, -0.085], [0.28, 0.034, 0.034, -0.092]], 0xff7ab8, TEC, 8); });
  faz('cab3', (m) => { m.bola(0, 0.236, -0.03, 0.166, 0.15, 0.158, 0xffffff, [0.95, 0, 0], 16, 9, -0.72, 1); }, 40);
  faz('cab4', (m) => { calota(m, [[0.16, 0.1, 0.066, -0.05], [0.21, 0.108, 0.114, -0.018], [0.26, 0.1, 0.116, -0.008], [0.3, 0.07, 0.086, -0.01]]); for (let k = 0; k < 8; k++) { const t = -0.5 + k * 0.3; m.em(0, 0.215 + Math.sin(t + 0.75) * 0.085, -0.01 + Math.cos(t + 0.7) * 0.085, 0, Math.PI / 2 - t - 0.7).casco([anel(0, 0.02, 0.026, 0, 1, 6), anel(0.09, 0.004, 0.006, 0, 1, 6)], 0xffffff, CAB); } m.solta(); });
  faz('bone', (m) => { membro(m, [[0.2, 0.116, 0.13, -0.006], [0.25, 0.118, 0.132, -0.006], [0.3, 0.094, 0.108, -0.006], [0.332, 0.04, 0.05, -0.006]], 0xffffff, TEC, 16); m.casco([[-0.105, 0.112], [-0.08, 0.2], [0, 0.232], [0.08, 0.2], [0.105, 0.112]].map(([x, z]) => [V(x, 0.206, 0.08), V(x, 0.204, z), V(x, 0.216, z), V(x, 0.226, 0.08)]), 0xd8d2d8, TEC); m.bola(0, 0.334, -0.006, 0.012, 0.008, 0.012, 0xe0dae0, TEC, 6, 3); });
  faz('quepe', (m) => { membro(m, [[0.205, 0.113, 0.128, -0.006], [0.25, 0.113, 0.128, -0.006]], 0x11131c, COURO, 16); membro(m, [[0.25, 0.116, 0.132, -0.004], [0.29, 0.155, 0.168, -0.006], [0.315, 0.15, 0.162, -0.012], [0.33, 0.09, 0.1, -0.016]], 0x26305a, TEC, 16); m.casco([[-0.1, 0.116], [-0.07, 0.168], [0, 0.188], [0.07, 0.168], [0.1, 0.116]].map(([x, z]) => [V(x, 0.196, 0.09), V(x, 0.186, z), V(x, 0.194, z), V(x, 0.212, 0.09)]), 0x0c0d14, [0.12, 0.3, 0]); m.caixa(0, 0.246, 0.128, 0.036, 0.04, 0.012, 0xffd76a, MET, BX); });
  // Braço, antebraço e mão com dedos (aberta e fechada).
  faz('manga', (m) => { membro(m, [[0.05, 0.016, 0.022], [0.043, 0.036, 0.042], [0.024, 0.053, 0.057], [-0.01, 0.06, 0.063], [-0.08, 0.057, 0.061], [-0.17, 0.055, 0.059]], 0xffffff, TEC, 12); membro(m, [[-0.162, 0.058, 0.062], [-0.176, 0.057, 0.061]], 0xdcd6dc, TEC, 12); });
  faz('mangaExtra',m=>{
    membro(m,[[-.147,.056,.059],[-.188,.055,.06],[-.221,.049,.053],[-.236,.052,.059],[-.263,.049,.052],[-.288,.041,.045]],0xffffff,TEC,12);
    membro(m,[[-.188,.056,.061],[-.196,.056,.061]],0xd3cbc0,TEC,12);
  });
  faz('mangaL', (m) => { membro(m, [[0.02, 0.05, 0.053], [-0.12, 0.047, 0.05], [-0.235, 0.041, 0.043]], 0xffffff, TEC, 12); membro(m, [[-0.225, 0.045, 0.047], [-0.25, 0.043, 0.045]], 0xdcd6dc, TEC, 12); });
  faz('braco', (m) => { membro(m, [[-0.1, 0.045, 0.05], [-0.2, 0.043, 0.047], [-0.27, 0.041, 0.043], [-0.295, 0.034, 0.036]], 0xffffff, PELE, 12); });
  faz('antebraco', (m) => { membro(m, [[0.02, 0.036, 0.038], [-0.04, 0.043, 0.045, 0.003], [-0.12, 0.039, 0.041, 0.003], [-0.22, 0.027, 0.032], [-0.25, 0.026, 0.031]], 0xffffff, PELE, 12); });
  const dedo = (m, x, y, z, comp, dobra, r = 0.0095) => { let a = V(x, y, z), g = 0.12; for (let i = 0; i < 3; i++) { g += dobra; const b = V(a.x, a.y - Math.cos(g) * comp / 3, a.z + Math.sin(g) * comp / 3); m.tubo(a, b, r - i * 0.001, r - (i + 1) * 0.001, 0xffffff, PELE, 6); a = b; } };
  const fazMao = (d, comp) => (m) => {
    membro(m, [[0.01, 0.026, 0.031], [-0.03, 0.022, 0.042], [-0.075, 0.02, 0.046], [-0.088, 0.015, 0.042]], 0xffffff, PELE, 10);
    for (let i = 0; i < 4; i++) dedo(m.em(0, 0, 0, -Math.PI / 2), -0.033 + i * 0.022, -0.082, 0, comp - Math.abs(i - 1.4) * 0.008, d);
    m.solta(); m.tubo(V(0, -0.025, 0.036), V(-0.004, -0.058, 0.062), 0.012, 0.011, 0xffffff, PELE, 6); m.tubo(V(-0.004, -0.058, 0.062), d > 1 ? V(-0.03, -0.082, 0.045) : V(-0.006, -0.09, 0.068), 0.011, 0.009, 0xffffff, PELE, 6);
  };
  faz('mao', fazMao(0.16, 0.074), 70); faz('punho', fazMao(1.15, 0.076), 70);
  faz('maoD', (m) => { fazMao(0.16, 0.074)(m); m.espelha(); }, 70); faz('punhoD', (m) => { fazMao(1.15, 0.076)(m); m.espelha(); }, 70);
  faz('coxa', (m) => { membro(m, [[0.05, 0.074, 0.088], [-0.02, 0.086, 0.096], [-0.14, 0.083, 0.092], [-0.3, 0.068, 0.076], [-0.42, 0.06, 0.066], [-0.455, 0.056, 0.06]], 0xffffff, TEC); });
  faz('canela', (m) => { membro(m, [[0.03, 0.057, 0.061], [-0.08, 0.059, 0.066, -0.006], [-0.16, 0.057, 0.066, -0.01], [-0.28, 0.05, 0.055, -0.004], [-0.365, 0.053, 0.058]], 0xffffff, TEC); membro(m, [[-0.35, 0.055, 0.06], [-0.372, 0.055, 0.06]], 0xd8d2d8, TEC); });
  faz('perna', (m) => { membro(m, [[0.03, 0.05, 0.054], [-0.05, 0.05, 0.058, -0.004], [-0.14, 0.05, 0.062, -0.012], [-0.26, 0.036, 0.042, -0.004], [-0.35, 0.034, 0.038], [-0.4, 0.034, 0.04]], 0xffffff, PELE); });
  faz('pe', (m) => {
    membro(m, [[-0.335, 0.043, 0.05], [-0.37, 0.046, 0.066, 0.01]], 0xf0ecf0, TEC);
    const f = (z, w, h) => [V(w, -0.418, z), V(w * 0.96, -0.418 + h * 0.6, z), V(w * 0.55, -0.418 + h, z), V(-w * 0.55, -0.418 + h, z), V(-w * 0.96, -0.418 + h * 0.6, z), V(-w, -0.418, z)];
    m.casco([f(-0.075, 0.034, 0.05), f(-0.05, 0.042, 0.07), f(0.03, 0.045, 0.066), f(0.1, 0.05, 0.046), f(0.155, 0.046, 0.034), f(0.182, 0.026, 0.018)], 0xffffff, TEC);
    const g = (z, w) => [V(w, -0.436, z), V(w, -0.414, z), V(-w, -0.414, z), V(-w, -0.436, z)]; m.casco([g(-0.082, 0.036), g(-0.05, 0.047), g(0.03, 0.049), g(0.11, 0.055), g(0.162, 0.05), g(0.192, 0.028)], 0xf6f0f2, [0.7, 0, 0.03]);
    for (let k = 0; k < 4; k++) m.caixa(0, -0.353 - k * 0.0045 + 0.0, 0.026 + k * 0.022, 0.05, 0.006, 0.007, 0xffffff, TEC, BX);
  }, 48);
  faz('oculos', (m) => { for (const s of [1, -1]) { m.em(s * 0.044, 0.172, 0.12, s * 0.16).casco([anel(-0.02, 0.026, 0.004, 0, 0.8, 10), anel(0.02, 0.034, 0.004, 0, 0.8, 10)], 0x120e18, [0.04, 0.7, 0]); m.solta(); m.caixa(s * 0.103, 0.178, 0.05, 0.006, 0.01, 0.13, 0x1a141f, COURO, BX); } m.caixa(0, 0.18, 0.124, 0.03, 0.007, 0.007, 0xd8c070, MET, BX); });
  faz('mochila', (m) => { m.casco([anel(0.02, 0.12, 0.05, -0.175, 0.6), anel(0.08, 0.135, 0.075, -0.185, 0.6), anel(0.3, 0.13, 0.07, -0.18, 0.6), anel(0.4, 0.09, 0.045, -0.165, 0.7)], 0xffffff, TEC); m.casco([anel(0.07, 0.085, 0.03, -0.262, 0.6), anel(0.2, 0.085, 0.03, -0.258, 0.6)], 0xcfc8cf, TEC); for (const s of [1, -1]) m.casco([0.06, 0.2, 0.36, 0.45, 0.47].map((y, i) => { const z = [0.02, 0.124, 0.13, 0.06, -0.08][i], w = 0.018; return [V(s * 0.115 - w, y, z), V(s * 0.115 + w, y, z), V(s * 0.115 + w, y + 0.006, z + 0.012), V(s * 0.115 - w, y + 0.006, z + 0.012)]; }), 0xb8b0b8, TEC); });
  // Equipamento do policial: colete, rádio, distintivo e cinto com coldre.
  faz('colete', (m) => {
    membro(m, [[0.05, 0.162, 0.124, 0.002], [0.14, 0.162, 0.122, 0.004], [0.26, 0.182, 0.136, 0.008], [0.36, 0.186, 0.138, 0.006, 0.88], [0.42, 0.15, 0.12, 0.004, 0.88]], 0x161a28, TEC);
    for (const [x, y] of [[-0.085, 0.1], [0, 0.1], [0.085, 0.1]]) { m.caixa(x, y, 0.14, 0.066, 0.075, 0.034, 0x1f2436, TEC, BX); m.caixa(x, y + 0.055, 0.146, 0.068, 0.024, 0.034, 0x2a3148, TEC, BX); }
    m.caixa(0.082, 0.29, 0.142, 0.05, 0.1, 0.03, 0x0e0f16, COURO, BX); m.tubo(V(0.1, 0.38, 0.142), V(0.1, 0.46, 0.142), 0.005, 0.004, 0x0e0f16, COURO, 5);
    m.caixa(-0.085, 0.3, 0.14, 0.042, 0.05, 0.012, 0xffd76a, MET, BX); m.caixa(0, 0.3, -0.142, 0.21, 0.06, 0.008, 0xe8ecf8, [0.5, 0, 0.25], BX);
    membro(m, [[-0.045, 0.176, 0.134], [0.005, 0.174, 0.132]], 0x0e0f16, COURO); m.caixa(-0.19, -0.17, 0.0, 0.045, 0.15, 0.08, 0x0e0f16, COURO, BX); m.caixa(-0.196, -0.03, 0.0, 0.03, 0.05, 0.036, 0x1a1c26, MET, BX); m.caixa(0.17, -0.07, 0.05, 0.036, 0.08, 0.05, 0x14151f, COURO, BX); m.caixa(0.1, -0.055, 0.135, 0.06, 0.06, 0.03, 0x14151f, COURO, BX);
  });
  faz('blindado', (m) => { membro(m, [[0.03, 0.17, 0.13, 0.002], [0.2, 0.178, 0.134, 0.004], [0.34, 0.196, 0.142, 0.006, 0.88], [0.41, 0.16, 0.124, 0.004, 0.88]], 0x2e3a34, TEC); for (const x of [-0.07, 0.07]) m.caixa(x, 0.1, 0.143, 0.1, 0.1, 0.03, 0x3a4a42, TEC, BX); });
  faz('celular', (m) => { m.caixa(0, -0.12, 0.03, 0.012, 0.14, 0.07, 0x15121c, [0.15, 0.5, 0], BX); m.caixa(0.008, -0.114, 0.03, 0.002, 0.126, 0.06, 0x9fe8ff, [0.2, 0, 1.2], BX); });
  return P;
}
const PARES = new Set(['manga', 'mangaL', 'braco', 'antebraco', 'coxa', 'canela', 'perna', 'pe']);
const COR = { torso: 'camisa', torsoF: 'camisa', jaqueta: 'jaqueta', manga: 'manga', mangaExtra: 'manga', mangaL: 'manga', quadril: 'calca', saia: 'calca', coxa: 'coxa', canela: 'calca', perna: 'pele', cabeca: 'pele', braco: 'pele', antebraco: 'pele', mao: 'mao', punho: 'mao', maoD: 'mao', punhoD: 'mao', cab0: 'cabelo', cab1: 'cabelo', cab2: 'cabelo', cab3: 'cabelo', cab4: 'cabelo', barba: 'cabelo', bone: 'bone', pe: 'tenis', mochila: 'mochila' };

const PELES = [0xf0c19a, 0xd99a6c, 0xa86a44, 0x7a4a30, 0xf6d3b4, 0x5a3624, 0xc4855a], CABELOS = [0x2a1a14, 0x4a2c1a, 0xd9a441, 0x14100f, 0x8a3a24, 0xe86aa8, 0x6a6470, 0x35b7c4];
const CAMISAS = [0xff5a8a, 0x28c9d6, 0xffc23a, 0xf4f0f4, 0x7a5cff, 0x3fbf7a, 0xff7a3a, 0x24304f, 0x14141c, 0xb8e05a], CALCAS = [0x2f4a7a, 0xe8dcc8, 0x2a2430, 0x7a8a9a, 0xd86a8a, 0x4a5a3a, 0x8a6a4a], JAQ = [0x2a2230, 0x7a2f3a, 0x2f4a6a, 0xf0e6ea, 0xd9572f, 0x3a5a4a];
const completa = (v) => { v.manga ??= v.jaqueta ?? v.camisa; v.coxa ??= v.calca; v.mao ??= v.pele; v.branco = 0xffffff; return v; };
/** Sorteia uma pessoa: corpo, pele, cabelo e roupa. */
export const visual = () => {
  const fem = Math.random() < 0.48, q = (n) => Math.random() < n, pele = sorteia(PELES), saia = fem && q(0.35), jaqueta = q(0.24) ? sorteia(JAQ) : null;
  const v = { fem, pele, cabelo: sorteia(CABELOS), cab: fem ? sorteia([1, 1, 2, 3, 0]) : sorteia([0, 0, 3, 4, 0, 1]), camisa: sorteia(CAMISAS), calca: sorteia(CALCAS), curta: !saia && q(0.5), saia, longa: !!jaqueta || q(0.18), tenis: sorteia([0xffffff, 0x2a2430, 0xff5a5a, 0x3a8ad0, 0xf0c23a]), oculos: q(0.26), barba: !fem && q(0.3), bone: q(0.16) ? sorteia(CAMISAS) : null, mochila: q(0.14) ? sorteia(JAQ) : null };
  if (saia) v.coxa = pele; if (jaqueta) v.jaqueta = jaqueta; return completa(v);
};
export const visualPolicial = () => { const fem = Math.random() < 0.35; return completa({ fem, pele: sorteia(PELES), cabelo: sorteia(CABELOS.slice(0, 5)), cab: fem ? 2 : 0, camisa: 0x33406e, calca: 0x1c2238, tenis: 0x15151d, longa: Math.random() < 0.4, quepe: true, colete: true, oculos: Math.random() < 0.3, barba: !fem && Math.random() < 0.25 }); };
export const VISUAL_JOGADOR = completa({ fem: false, pele: 0xd99a6c, cabelo: 0x2a1a14, cab: 0, camisa: 0xffe6c2, jaqueta: 0xb53b29, longa:true, calca: 0x26374c, tenis: 0xe5daca, oculos: true, barba: true });

export class Corpos {
  constructor(cena, mat) {
    this.m = {}; this.n = {};
    const P = pecas(); for (const id of Object.keys(ARMAS)) if (id !== 'punhos') P['a_' + id] = malhaArma(id);
    for (const [k, v] of Object.entries(P)) {
      const im = new THREE.InstancedMesh(v.geo(), mat, MAX_GENTE * (k==="vinco"||k==="mangaExtra"||PARES.has(k) ? 2 : 1));
      im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(im.count * 3).fill(1), 3);
      im.castShadow = !['rosto', 'celular'].includes(k); im.receiveShadow = true; im.frustumCulled = false; im.count = 0; cena.add(im); this.m[k] = im;
    }
    this.pool = Array.from({ length: 48 }, () => new THREE.Matrix4());
  }
  /** cam = { x, z, a } para não gastar com quem está atrás ou longe. */
  desenha(lista, cam) {
    const n = this.n; for (const k in this.m) n[k] = 0;
    const cs = Math.sin(cam.a), cc = Math.cos(cam.a); let gente = 0;
    for (const p of lista) {
      if (!p.visivel || gente >= MAX_GENTE) continue;
      const dx = p.x - cam.x, dz = p.z - cam.z, d = Math.hypot(dx, dz); if (d > 150 || (d > 22 && dx * cs + dz * cc < -6)) continue;
      gente++; this.pessoa(p, d);
    }
    for (const k in this.m) { const im = this.m[k]; im.count = n[k]; if (!n[k]) continue; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
    this.gente = gente;
  }
  pessoa(p, d) {
    let livre = 0; const pool = this.pool, n = this.n, v3 = p.v;
    const poe = (k, base, x, y, z, rx, ry = 0, rz = 0, esc = 1) => {
      E.set(rx, ry, rz, 'XYZ'); T.compose(P.set(x, y, z), Q.setFromEuler(E), S.setScalar(esc)); const r = pool[livre++].multiplyMatrices(base, T);
      if (k) { const i = n[k]++; this.m[k].setMatrixAt(i, r); this.m[k].setColorAt(i, C.set(v3[COR[k]] ?? 0xffffff)); } return r;
    };
    const v = Math.min(1, p.vel / 1.5), c = limitar((p.vel - 2) / 4, 0, 1), am = (0.55 * v + 0.45 * c) * (p.chao ? 1 : 0.5), s = Math.sin(p.fase), k = Math.cos(p.fase), se = p.sentado || 0, ag = p.agacha || 0, mi = p.mira || 0, re = p.rende || 0;
    const da = p.danca ? Math.sin(p.fase * 2) : 0, resp = Math.sin(p.fase * 0.4 + p.esc * 90) * 0.02 * (1 - v), rel = p.rel || 0, cr = Math.cos(rel), sr = Math.sin(rel), dor = p.dor || 0;
    const alt = 0.91 - 0.03 * am * Math.abs(k) + (p.danca ? Math.abs(da) * 0.05 - 0.03 : 0) - ag * 0.44 - mi * 0.015;
    const nd = p.nadando || p.nado ? p.nado || 0 : 0, nada = p.nadando ? 1 : 0;
    E.set(-(p.tomba || 0) * 1.5 + nd * 1.4, p.a, p.motoIncl || (p.danca ? da * 0.12 : 0), 'YXZ');
    B.compose(P.set(p.x - Math.sin(p.a) * nd * 0.95, p.y + (se ? (p.banco ? -0.43 : -0.42) : 0) + (p.tomba || 0) * 0.12, p.z - Math.cos(p.a) * nd * 0.95), Q.setFromEuler(E), S.setScalar(p.esc));
    // Golpe: 0 → 1 → 0, com preparo rápido e volta mais lenta.
    const g = p.golpe, gt = g ? g.t / g.dur : 0, gk = g ? (gt < 0.22 ? -0.25 * (gt / 0.22) : gt < 0.42 ? -0.25 + 1.25 * ((gt - 0.22) / 0.2) : Math.max(0, 1 - (gt - 0.42) / 0.58)) : 0, lut = p.luta || 0;
    let giro = 0, incl = 0.05 + 0.2 * c * (1 - mi) - se * (p.piloto ? -.28 : .18) + resp * 0.3 - dor * 0.35 + ag * 0.5;
    if (g) { if (g.tipo === 'jab') giro = -0.45 * gk; else if (g.tipo === 'cruz') giro = 0.6 * gk; else if (g.tipo === 'chute') { giro = 0.25 * gk; incl -= 0.35 * gk; } else if (g.tipo === 'taco') giro = 1.15 - 2.2 * limitar((gt - 0.12) / 0.4, 0, 1) * (1 - 0.5 * limitar((gt - 0.6) / 0.4, 0, 1)); }
    else if (!mi) giro = -s * am * 0.09;
    if (nada) { giro = Math.sin(p.fase) * 0.22 * nd; incl = 0.02; }
    const q = poe(v3.saia ? 'saia' : 'quadril', B, 0, alt, 0, 0, s * am * 0.08);
    const t = poe(v3.fem ? 'torsoF' : 'torso', q, 0, 0.03, 0, incl, giro);
    if (v3.jaqueta != null) {poe('jaqueta', t, 0, 0, 0, 0);if(d<22)poe('costura',t,0,0,0,0);} if (v3.colete) poe('colete', t, 0, 0, 0, 0); if (v3.blindado) poe('blindado', t, 0, 0, 0, 0); if (v3.mochila != null && !se) poe('mochila', t, 0, 0, 0, 0);
    const h = poe('cabeca', t, 0, 0.53, 0.005, -0.03 - incl * 0.7 + se * 0.02 + (p.pitch || 0) * -mi * 0.6 + ag * 0.2 + (p.olhaY || 0), -giro * 0.8 + (p.olhaX || 0));
    if (nada) h.multiply(R1.makeRotationX(-0.75 * nd));
    if (d < 34) poe('rosto', h, 0, 0, 0, 0); if (v3.barba) poe('barba', h, 0, 0, 0, 0); if (v3.oculos) poe('oculos', h, 0, 0, 0, 0);
    if (v3.quepe) { if (v3.cab === 2) poe('cab2', h, 0, -0.03, -0.004, 0, 0, 0, 0.99); poe('quepe', h, 0, 0, 0, 0); } else if (v3.bone != null) { poe('bone', h, 0, 0, 0, 0); if (v3.cab === 1) poe('cab1', h, 0, -0.012, 0, 0, 0, 0, 0.985); } else poe('cab' + (v3.cab || 0), h, 0, 0, 0, 0);
    // ---- braços: l = 1 esquerda, -1 direita ----
    const ar = p.chao || se ? 0 : 1, arma = p.arma && p.arma !== 'punhos' ? ARMAS[p.arma] : null, longa = arma?.longa, sh = v3.fem ? 0.172 : 0.196;
    for (const l of [1, -1]) {
      const b = l * s; let br = -b * am * 1.05 - ar * 0.5, rz = l * (0.1 + 0.1 * ar), ab = -0.18 - 0.35 * am - 1.0 * c, ry = 0, fechada = c > 0.5;
      if (se) { if (p.banco) { br = -0.62; ab = -0.55; rz = l * 0.12; } else { br = -1.02; ab = -0.4; rz = -l * 0.06; fechada = true; } }
      if (p.danca) { br = -1.6 + l * da * 0.9; ab = -1.1; rz += l * 0.3; }
      if (p.fala) { const f = Math.sin(p.fase * 1.7 + l * 1.9) * 0.5 + 0.5; br = -0.35 - f * 0.35 * p.fala; ab = -0.9 - f * 0.8 * p.fala; rz = l * 0.16; }
      if (arma && l < 0 && !mi) { br = longa ? -0.35 - b * am * 0.3 : br * 0.7; ab = longa ? -1.15 : ab - 0.12; fechada = true; }
      if (longa && l > 0 && !mi) { br = -0.62; ab = -1.05; rz = -0.42; fechada = true; }
      if (lut && !arma && !mi) { br += (-0.95 - br) * lut; ab += (-1.95 - ab) * lut; rz += (-l * 0.12 - rz) * lut; fechada = true; }
      if (p.guarda && !arma) { br = -1.45; ab = -2.05; rz = -l * 0.32; fechada = true; }
      if (g) {
        fechada = true; const u = Math.max(0, gk), prep = Math.min(0, gk);
        if ((g.tipo === 'jab' && l > 0) || (g.tipo === 'cruz' && l < 0)) { br = -0.95 - 0.62 * u - prep * 1.2; ab = -1.95 + 1.9 * u; rz = -l * (0.12 + 0.18 * u); }
        if (g.tipo === 'taco') { br = -1.25; ab = l < 0 ? -0.35 : -0.6; rz = -l * (l < 0 ? 0.24 : 0.5); }
      }
      if (mi > 0) {
        const pi = (p.pitch || 0), rec = (p.coice || 0) * 0.25, rl = p.recarrega || 0; let A, Z, Y;
        if (longa) { if (l < 0) { A = -0.72 - pi - rec; Z = -0.85; Y = 0.14; } else { A = -1.12 - pi + rl * 0.5; Z = -0.42 - rl * 0.6; Y = -0.42 + rl * 0.2; } }
        else if (l < 0) { A = -1.5 - pi - rec - incl; Z = -0.07; Y = 0.27; } else { A = -1.38 - pi + rl * 0.5; Z = -0.32 - rl * 0.7; Y = -0.6 + rl * 0.3; }
        br += (A - br) * mi; ab += (Z - ab) * mi; rz += (Y - rz) * mi; fechada = true;
      }
      if (re) { br += (-2.55 - br) * re; ab += (-0.55 - ab) * re; rz += (l * 0.3 - rz) * re; fechada = false; }
      if (ag && !mi) { br += (-2.35 - br) * ag; ab += (-1.75 - ab) * ag; rz += (-l * 0.2 - rz) * ag; }
      if (p.celular && l < 0) { if (p.celular === 2) { br = -1.15; ab = -0.75; rz = 0.2; } else { br = -0.75; ab = -2.25; rz = -0.12; ry = 0.4; } fechada = true; }
      if (p.guardaChuva && l < 0) { br = -0.35; ab = -1.75; rz = 0.02; ry = 0; fechada = true; }
      if (p.aponta && l < 0) { br = -1.5; ab = -0.06; rz = 0.08; fechada = false; }
      // Nado: braçada alternada de crawl na horizontal; parado, os braços remam ao lado do corpo.
      if (nada) { const u = p.fase + (l > 0 ? 0 : Math.PI), cr2 = -(((u % 6.28319) + 6.28319) % 6.28319), fora = Math.max(0, Math.sin(u)); br = cr2 * nd - 0.75 * (1 - nd); ab = (-0.25 - fora * 0.9) * nd - (0.5 + 0.25 * Math.sin(p.fase * 1.3)) * (1 - nd); rz = l * (0.12 * nd + (0.85 + 0.3 * Math.sin(p.fase * 1.3)) * (1 - nd)); fechada = false; }
      const M = poe('manga', t, l * sh, 0.418, 0, br, ry, rz); poe(v3.longa?'mangaExtra':'braco', M, 0, 0, 0, 0);
      const F = poe(v3.longa ? 'mangaL' : 'antebraco', M, 0, -0.27, 0, ab), H = poe((fechada ? 'punho' : 'mao') + (l < 0 ? 'D' : ''), F, 0, -0.255, 0, 0);
      if (l < 0 && arma && !p.celular && !re) poe('a_' + p.arma, H, 0, -0.07, p.arma === 'taco' ? 0.03 : 0.045, p.arma === 'taco' ? (g?.tipo === 'taco' ? 0.9 : 0.5) : 0);
      if(l===1 && d<12 && !v3.colete)poe('relogio',F,0,0,0,0);
      if (l < 0 && p.celular && d < 60) poe('celular', H, 0, 0, 0, 0);
    }
    // ---- pernas ----
    for (const l of [1, -1]) {
      const b = l * s; let cx = se ? (p.piloto?-.96:-1.42) : b * am * 0.95 * cr - 0.12 * c - ar * (l > 0 ? 0.9 : 0.1) - ag * 1.55, jo = se ? 1.3 : (0.12 + Math.max(0, -Math.cos(p.fase + (l > 0 ? 0 : Math.PI))) * (0.75 + 0.7 * c)) * am + ar * 0.8 + 0.04 + ag * 2.2, cz = (p.piloto?l*.36:0)+b * am * 0.42 * sr + l * (0.02 + 0.1 * (lut + mi) * (1 - v)), pe = -ag * 0.6;
      if ((lut || mi) && !se && v < 0.5) { cx += l * -0.16 * Math.max(lut, mi); jo += 0.12; }
      if (g?.tipo === 'chute' && l < 0) { const u = Math.max(0, gk); cx = -1.55 * u - 0.9 * Math.min(0, gk); jo = 0.15 + 1.3 * (1 - u) * (gt < 0.42 ? 1 : 0.4); }
      if (p.pendura) { cx = 0.1; jo = 0.3; }
      if (nada) { const b2 = Math.sin(p.fase * 2.6 + (l > 0 ? 0 : Math.PI)); cx = 0.05 + b2 * 0.3 * nd - (0.45 + b2 * 0.35) * (1 - nd); jo = 0.18 + Math.max(0, b2) * 0.35 * nd + 0.75 * (1 - nd); cz = l * 0.12 * (1 - nd); pe = 1.6 * nd; }
      const X1 = poe('coxa', q, l * 0.092, -0.05, 0, cx, 0, cz), Y = poe(v3.curta || v3.saia ? 'perna' : 'canela', X1, 0, -0.42, 0, jo); if(d<15 && !v3.curta && !v3.saia)poe('vinco',X1,0,0,0,0); poe('pe', Y, 0, 0, 0, pe * 0.4);
    }
  }
}
const R1 = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), T = new THREE.Matrix4(), B = new THREE.Matrix4(), C = new THREE.Color();
