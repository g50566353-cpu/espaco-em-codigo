// A sonda desenha só as massas dos prédios, o céu e a rua. Um único cubo
// serve para o verniz e os vidros da frota, sem renderizar a cidade seis vezes.
import * as T from 'three';
import { Malha,V } from 'jogo/malha.js';
import { predios, lojas, alturaChao, VIAS, Z, palmeiras } from 'jogo/mapa.js';
import { materialGeral, GLSL_CEU_SOLTO, FASE } from 'jogo/materiais.js';

export function reflexos(renderer){
  const rt=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const camera=new T.CubeCamera(.2,420,rt),vista=new T.Scene(),g=new Malha();
  for(const p of predios)g.caixa(p.x,p.base,p.z,p.lx,p.alt,p.lz,p.cor);
  for(const p of lojas)g.caixa(p.x,0,p.z,16,5.4,16,p.cor);
  for(const p of palmeiras){
    g.caixa(p.x,0,p.z,.4,8,.4,0x694936);
    g.cilindro(p.x,7.8,p.z,2.8,.7,1.6,0x265c39,undefined,5,false);
  }
  g.chapa(-250,-.15,0,1900,1200,0x484450);
  const malha=new T.Mesh(g.geo(),new T.ShaderMaterial({
    vertexColors:true,uniforms:{fogColor:{value:FASE}},
    vertexShader:`varying vec3 w,n,tinta;void main(){
      w=position;n=normal;tinta=color;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
    }`,
    fragmentShader:`varying vec3 w,n,tinta;uniform vec3 fogColor;void main(){
      vec2 p=fract(vec2((w.x+w.z)*.30,w.y*.31));
      float l=step(.17,p.x)*step(.3,p.y)*step(.5,w.y);
      vec3 c=mix(tinta,vec3(.064,.085,.134),l*.79);
      gl_FragColor=vec4((c*(.31+.66*max(n.x,0.)+.25*fogColor.r)+.015)*(1.-.72*fogColor.g)+vec3(.55,.42,.24)*l*step(.62,fract(sin(dot(floor(vec2((w.x+w.z)*.30,w.y*.31)),vec2(12.9,78.2)))*43758.5))*fogColor.g*.6,1.);
    }`
  }));vista.add(malha);
  vista.add(new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 d; void main(){d=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
    uniforms:{fogColor:{value:FASE}},fragmentShader:GLSL_CEU_SOLTO+' varying vec3 d;void main(){gl_FragColor=vec4(corCeu(normalize(d)),1.);}'
  })));
  const material=materialGeral({envMapIntensity:1.08}),base=material.onBeforeCompile;
  material.onBeforeCompile=s=>{
    base(s);
    s.uniforms.cidadeLocal={value:rt.texture};
    s.fragmentShader='uniform samplerCube cidadeLocal;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      if(vMat.x<.32 && vMat.z<.1){
        vec3 olho=normalize(vViewPosition);
        vec3 reflexo=inverseTransformDirection(reflect(-olho,normal),viewMatrix);
        float borda=pow(1.-clamp(dot(olho,normal),0.,1.),4.);
        vec3 entorno=textureCube(cidadeLocal,reflexo,0.55).rgb;
        float verniz=(.16+.58*borda)*(1.-smoothstep(42.,95.,length(vViewPosition)));
        outgoingLight=mix(outgoingLight,entorno*1.48,verniz);
      }
      #include <opaque_fragment>`);
  };
  material.customProgramCacheKey=()=>'pintura-local';
  let ultima=-100;
  return {material,atualiza(p,t,baixo){
    const delta=camera.position.distanceToSquared(new T.Vector3(p.x,p.y+1.25,p.z));
    if(ultima>=0 && (delta<(baixo?225:50) || t-ultima<(baixo?.7:.23)))return;
    camera.position.set(p.x,p.y+1.25,p.z);camera.update(renderer,vista);ultima=t;
  }};
}

// Contato suave no chão, inclusive quando a qualidade automática reduz as sombras.
export function contatos(cena) {
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v; void main(){
      v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec2 v; void main(){
      float a=1.-smoothstep(.04,1.,dot(v,v)); gl_FragColor=vec4(.012,.009,.021,a*.58);
    }`});
  const sombras=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat,164);
  sombras.frustumCulled=false;sombras.renderOrder=1;cena.add(sombras);
  const o=new T.Object3D();
  return m=>{
    sombras.count=0;
    function coloca(p,w,l){
      if(sombras.count>=164||Math.abs(m.foco.x-p.x)>74||Math.abs(m.foco.z-p.z)>74)return;
      const h=alturaChao(p.x,p.z);
      if(p.y-h>.67 || h<-.4 || p.e?.nautico)return;
      o.position.set(p.x,h+.038,p.z);o.rotation.y=p.a;o.scale.set(w,1,l);
      o.updateMatrix();sombras.setMatrixAt(sombras.count++,o.matrix);
    }
    for(const c of m.frota.lista)coloca(c,c.e.W*1.43,c.e.L*1.2);
    for(const p of m.pessoas.lista)if(p.visivel&&!p.sentado)coloca(p,1.06,.86);
    sombras.instanceMatrix.needsUpdate=true;
  };
}

export function viasDetalhadas(cena){
  const blocos=new Map(),mat=materialGeral({cidade:true}),aco=[.42,.6,0];
  function setor(x,z){
    const i=Math.floor(x/130),j=Math.floor(z/130),k=i*100+j;
    if(!blocos.has(k))blocos.set(k,{x:i*130+65,z:j*130+65,g:new Malha()});
    return blocos.get(k).g;
  }
  // Bocas de lobo e poços de visita.
  for(const x of VIAS)for(const z of Z.slice(0,-1)){
    const g=setor(x,z);
    g.cilindro(x+1.2,.01,z+23,.41,.41,.021,0x232536,aco,18);
    g.cilindro(x+1.2,.031,z+23,.35,.35,.01,0x555360,aco,18);
    for(let i=-2;i<=2;i++)g.chapa(x+1.2,.044,z+23+i*.095,.45,.032,0x1f1e26);
    for(const s of [-1,1]){
      g.caixa(x+9.53*s,.013,z+20,.76,.012,1.45,0x60585b,aco);
      for(let i=-5;i<=5;i++)g.chapa(x+9.53*s,.03,z+20+i*.117,.64,.069,0x121020);
    }
  }
  // Rede aérea e isoladores nos bairros de baixa altura.
  for(const x of [-630,-450,-270,90,270])for(let z=-480;z<490;z+=45){
    const g=setor(x,z),px=x-12.7;
    g.cilindro(px,0,z,.18,.113,8.8,0x908073,undefined,8);
    g.caixa(px,8.15,z,2.25,.127,.14,0x685650);
    for(const s of [-1,0,1]){
      const a=px+s*.91;
      g.cilindro(a,8.25,z,.09,.09,.23,0x3a474b,aco,6);
      if(z>=280)continue;
      const ponto=i=>V(a,8.49-Math.sin(i*Math.PI/10)*(.83+s*.12),z+4.5*i);
      for(let k=0;k<10;k++)g.tubo(ponto(k),ponto(k+1),.026,.026,0x211d2c,undefined,4);
    }
  }
  // Varandas recuadas, venezianas e floreiras.
  for(const p of predios){
    if(p.semColisor || p.tipo!=='medio'||p.fixa ||p.x<-640)continue;
    const g=setor(p.x,p.z),s=(p.z+900)%90>45?1:-1;
    const z=p.z+s*(p.lz/2+.58);
    for(let y=4.15;y<p.alt-1.9;y+=3.55)for(const x of [p.x-5.8,p.x+5.8]){
      g.caixa(x,y,z,5.6,.18,1.35,0xe6d1bd,undefined,{baixo:true});
      g.caixa(x,y+.18,z+.57*s,5.4,.82,.067,0x4d6777,[.24,.46,0]);
      g.caixa(x,y+1,z+.57*s,5.55,.065,.12,0x242633,aco);
      for(const k of [-1,0,1])g.caixa(x+k*2.68,y+.15,z+.61*s,.065,.94,.08,0x342e31,aco);
      g.caixa(x-1.9,y+.74,z+.86*s,1.2,.29,.34,0x995538);
      for(const a of [-.36,0,.36])g.bola(x-1.9+a,y+1.08,z+.86*s,.29,.22,.23,0x4d843f,undefined,6,3);
    }
  }
  for(const b of blocos.values()){
    b.obj=new T.Mesh(b.g.geo(),mat);b.g=null;b.obj.receiveShadow=b.obj.castShadow=true;cena.add(b.obj);
  }
  return p=>{for(const b of blocos.values())b.obj.visible=Math.abs(p.x-b.x)<184&&Math.abs(p.z-b.z)<184;};
}
