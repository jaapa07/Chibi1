// robô: joga do início ao fim só com desenho, andar e pular
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1000,height:600}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,600)));
await p.addInitScript(()=>{globalThis.MANUAL=1;globalThis.SEMTELA=1});await p.goto('http://localhost:8123/');await p.waitForFunction(()=>globalThis.molengo,{timeout:60000});
console.log(await p.evaluate(()=>{const g=molengo,P=g.P,T=6.2832,log=[];g.comecar(true);
const el=(a,c,n=30)=>Array.from({length:n+1},(_,i)=>[a*Math.cos(i/n*T),c*Math.sin(i/n*T)]);
const Q=(n=1)=>{for(let i=0;i<n;i++)g.quadro(1/60)};
let mortes=0;
const anda=(ate,o={})=>{let t=0;g.teclas.d=1;let mm=0;while(P.x<ate&&t<(o.t||900)){if(o.pula&&t%30===0)g.pular();Q();t++;if(P.morto>0&&!mm){mortes++;mm=1}if(P.morto<=0)mm=0;if(o.ate&&o.ate())break}g.teclas.d=0;log.push(`${o.n||''} x=${P.x.toFixed(1)} y=${P.y.toFixed(1)} t=${t} mortes=${mortes}`)};
const D=(f,n)=>{const r=g.desenhar(f);if(!r)log.push('NAO COUBE '+n+' em '+P.x.toFixed(1));Q(4)};
anda(16,{n:'muro sem desenhar',pula:1,t:200});
D(el(.5,2),'torre');anda(17,{n:'muro',pula:1});D(el(1,.25),'panqueca');anda(32,{n:'tunel'});
D(el(1.9,.3),'asa');anda(44,{n:'pregos'});anda(46.5);D(g.FORMAS.coracao,'cor');log.push('portas '+g.E.portas+' ev '+g.E.ev);D(el(.6,.75),'f');anda(54,{n:'porta1'});
D(el(1.9,.4),'barco');anda(66,{n:'barco'});anda(66.5,{t:60});D(el(.5,.5),'bola');Q(120);anda(73,{n:'por baixo'});D(el(1.9,.4),'barco');Q(120);log.push('boiou y='+P.y.toFixed(2));anda(84,{n:'sai da lagoa',pula:1});
anda(87);D(g.FORMAS.estrela,'est');log.push('portas '+g.E.portas+' ev '+g.E.ev);D(el(.4,.5),'peq');anda(96,{n:'racha',pula:1,t:500,ate:()=>P.y<-3});
anda(113,{n:'caverna'});D(el(.75,.75),'bola');log.push('redondo '+P.c.redondo);anda(130,{n:'tijolo'});D(el(2.1,.35),'asa');anda(152.5,{n:'sopro',t:1500});
D(el(.3,.9),'fino');anda(160,{n:'fresta'});anda(171.5);D(g.FORMAS.lua,'lua');log.push('portas '+g.E.portas+' ev '+g.E.ev);D(el(1.4,.2),'baixo');log.push('h='+P.c.h.toFixed(2));anda(192,{n:'contra+pregos',t:1500});
D(el(.75,.75),'bola');anda(215,{n:'ponte'});Q(120);anda(218);D(g.FORMAS.gato,'gato');log.push('portas '+g.E.portas+' ev '+g.E.ev);D(el(.5,2),'torre');anda(240,{n:'subida',pula:1,t:1200});anda(252,{n:'festa',ate:()=>g.modo==='festa'});
log.push('modo '+g.modo+' herois '+g.E.herois+' botoes '+g.E.botoes.length+' tempo '+g.E.tempo.toFixed(0));Q(60);
// moldes: traço tremido e formas erradas
let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647;const trem=(f,a)=>{const n=f.length,fx=rnd()*6,sx=1+(rnd()-.5)*.35,ro=(rnd()-.5)*.25;const den=[];for(let i=0;i<n-1;i++)for(let k=0;k<4;k++)den.push([0,1].map(c=>f[i][c]+(f[i+1][c]-f[i][c])*k/4));return den.map((p,i)=>{const w=a*Math.sin(i*.35+fx),v=a*Math.cos(i*.27+fx*2);const x=(p[0]+w)*sx,y=p[1]+v;return[x*Math.cos(ro)-y*Math.sin(ro),x*Math.sin(ro)+y*Math.cos(ro)]})};
const giro={coracao:4,estrela:7,lua:5,gato:4},min={coracao:.8,estrela:.68,lua:.72,gato:.77};
const testes={...g.FORMAS,quadrado:[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]],triangulo:[[-1,-1],[1,-1],[0,1],[-1,-1]],triInv:[[-1,1],[1,1],[0,-1],[-1,1]]};
for(const a of Object.keys(g.alvos)){let l=a+': ';for(const f of Object.keys(testes)){let ok=0,sm=0;for(let k=0;k<8;k++){const n=g.semelhanca(g.analisar(trem(testes[f],.12),true),g.alvos[a],giro[a]).nota;sm+=n/8;ok+=n>=min[a]}l+=`${f} ${sm.toFixed(2)}(${ok}) `}log.push(l)}
return log.join('\n')}));
await b.close()})()
