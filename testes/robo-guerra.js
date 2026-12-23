// torneio de estratégias: node testes/robo-guerra.js contra,acaso,bola 1   (dificuldade 0, 1 ou 2; servidor na porta 8123)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,500)));await p.addInitScript(()=>{globalThis.MANUAL=1;globalThis.SEMTELA=1});await p.goto('http://localhost:8123/guerra.html');await p.waitForFunction(()=>globalThis.guerra);
for(const n of process.argv[2].split(','))console.log(await p.evaluate(([n,dif])=>{const g=guerra,ks=Object.keys(g.CL);g.setDif(+dif);const M=Object.fromEntries(ks.map(k=>[k,g.custo(g.analisar(g.CL[k].molde,true))]));
const vence=c=>ks.find(k=>g.CL[k].vence===c);let r=[];const ini=performance.now();
for(let s=0;s<3;s++){g.novoJogo();g.semear(1000+s*77);let t=0,pt=0,pg='';while(t<30*1500&&performance.now()-ini<30000){g.passo(1/30);t++;if(g.e.modo==='fim'){if(g.e.vida<=0||g.e.pag>=9)break;pg+=((t-pt)/30|0)+',';pt=t;g.pegar(g.escolhas[0])}
if(t%66===0){let k=n;if(n==='contra'){const i=g.e.tropa.filter(u=>u.lado<0).sort((a,b)=>a.x-b.x)[0];k=i?vence(i.cl):'lanca'}if(n==='acaso')k=ks[Math.random()*5|0];if(g.e.tinta>=M[k])g.desenhar(g.CL[k].molde)}
if(t%30===0&&(n==='contra'||n==='acaso'))for(let i=0;i<6;i++)g.golpe(i)}
r.push(`${g.e.vida>0&&g.e.modo==='fim'?'VENCEU':'parou p'+(g.e.pag+1)} [${pg}${(t-pt)/30|0}] v${g.e.vida|0}`)}return n+': '+r.join(' | ')},[n,process.argv[3]||1]));await b.close()})()
