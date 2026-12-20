const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const source=html.match(/<script>([\s\S]+)<\/script>/)[1];
function harness(){
  const elements=new Map(), files=[];
  const node=()=>({textContent:'',value:'',checked:false,handlers:{},
    addEventListener(type,fn){this.handlers[type]=fn;},
    replaceChildren(...children){this.children=children;},
    append(child){(this.children??=[]).push(child);}, focus(){},click(){},remove(){}});
  const el=id=>{if(!elements.has(id))elements.set(id,node());return elements.get(id);};
  const ctx=vm.createContext({document:{getElementById:el,createElement:node,body:node(),documentElement:{},querySelectorAll:()=>[]},
    URL:{createObjectURL(b){files.push(b);return 'blob:local';},revokeObjectURL(){}},
    Blob,setTimeout(){}});
  vm.runInContext(source,ctx);
  const fire=(id,event='click',payload)=>el(id).handlers[event](payload);
  return {ctx,el,fire,files};
}
test('example, preview, review, three downloads, then invalidate review after edit',async()=>{
  const {fire,el,files}=harness();
  fire('sample');fire('render');fire('json');assert.equal(files.length,0);
  el('approved').checked=true;fire('approved','change');
  for(const id of ['json','page','brief'])fire(id);
  assert.equal(files.length,3);
  assert.equal(JSON.parse(await files[0].text()).plan.name,'Taller La Ceiba');
  assert.match(await files[1].text(),/<h1>Taller La Ceiba<\/h1>/);
  assert.match(await files[2].text(),/sin editar ni publicar/);
  fire('offer','input');fire('page');assert.equal(files.length,3);assert.equal(el('page').disabled,true);
});
test('CLI.LLC importer allows only narrative fields and never copies provider metadata',async()=>{
  const {fire,el,files}=harness();
  const value={preparation_brand:'CLI.LLC',business:{primary_activity:'Ajuste de bicicletas',first_sale:'Hablar con Ana'},provider:{referral_url:'https://example.invalid/affiliate'},private_records:{owner:'private-fixture'}};
  await fire('infile','change',{target:{files:[{size:300,text:async()=>JSON.stringify(value)}]}});
  assert.equal(el('offer').value,'Ajuste de bicicletas');
  assert.equal(el('name').value,'');
  el('name').value='Mi taller';fire('render');el('approved').checked=true;fire('json');
  const saved=await files[0].text();assert.doesNotMatch(saved,/affiliate|private-fixture/);
  await fire('infile','change',{target:{files:[{size:400,text:async()=>saved}]}});
  assert.equal(el('name').value,'Mi taller');assert.equal(el('approved').checked,false);
});
test('broken/oversized import keeps editing; stale asynchronous import cannot replace newer input',async()=>{
  const {fire,el}=harness();fire('sample');
  await fire('infile','change',{target:{files:[{size:5,text:async()=>'null'}]}});
  assert.equal(el('name').value,'Taller La Ceiba');
  await fire('infile','change',{target:{files:[{size:131073,text:async()=>assert.fail()}]}});
  let done;
  const pending=fire('infile','change',{target:{files:[{size:100,text:()=>new Promise(r=>done=r)}]}});
  el('name').value='Más reciente';fire('name','input');
  done('{"schema":"freepc.blueprint.v1","plan":{"name":"Antiguo"}}');await pending;
  assert.equal(el('name').value,'Más reciente');
});
test('page treats contributed markup as text and retains restrictive CSP',()=>{
  const {ctx}=harness();
  const p=ctx.makePage({name:'<img src=external>',offer:'Dos & más',next:'Continuá'});
  assert.doesNotMatch(p,/<img|<script/);assert.match(p,/&lt;img/);assert.match(p,/Dos &amp; más/);
  assert.match(p,/default-src 'none'/);assert.match(html,/connect-src 'none'/);
});

test('switches to English, preserving draft, review and literal edited text',async()=>{
  const {fire,el,files,ctx}=harness();fire('sample');fire('render');
  el('approved').checked=true;fire('approved','change');
  el('locale').value='en';fire('locale','change');
  assert.equal(ctx.document.documentElement.lang,'en');
  assert.equal(el('name').value,'Taller La Ceiba');
  assert.equal(el('page').disabled,false);
  fire('page');assert.match(await files[0].text(),/<html lang="en">/);
  assert.match(await files[0].text(),/Local draft/);
  assert.match(await files[0].text(),/Reparamos bicicletas/);
  fire('brief');assert.match(await files[1].text(),/without editing or publishing/);
  el('locale').value='es-419';fire('locale','change');
  assert.equal(ctx.document.documentElement.lang,'es-419');
});
