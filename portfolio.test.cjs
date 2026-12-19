const {test,describe}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {interpret, complete, terminal, menu, footer}=require('./script.min.js');
const html=fs.readFileSync(path.join(__dirname,'index.php'),'utf8');
test('externí zdroje a bezpečnostní politika',()=>{
 assert.match(html, /<link rel="stylesheet" href="style\.min\.css">/);
 assert.match(html, /<script src="script\.min\.js" defer><\/script>/);
 assert.doesNotMatch(html, /<style| style=|<script>|unsafe-inline/);
 assert.match(html, /script-src 'self'; style-src 'self'/);
 assert.match(fs.readFileSync(path.join(__dirname,'style.min.css'),'utf8'), /\.pixel-shadow/);
});
describe('terminál',()=>{
 const error=['Neznámý příkaz. Pro nápovědu napiš help.',null,true];
 const cases=[
 ['whoami',['Student informatiky','about']],['  WhOaMi  ',['Student informatiky','about']],
 ['ls',['portfolio/','projects']],['ls ./projekty',['portfolio/','projects']],
 [' LS\t  ./PROJEKTY ',['portfolio/','projects']],['clear',['']],['CLEAR ',['']],
 ['',error],['   ',error],['<img>',error],['lsx',error],['a'.repeat(80),error],['ls ./jiné',error],['help clear',error],['constructor',error]
 ];
 for(const [input,expected] of cases)test(JSON.stringify(input),()=>assert.deepEqual(interpret(input),expected));
 test('help a man popisují příkazy',()=>{
  const text=interpret('Help')[0];
  assert.equal(interpret('man')[0],text);
  for(const name of ['whoami','ls','help','clear','theme','history','source','github','neofetch','uptime','skills','cat about.txt'])assert(text.includes(name));
 });
 test('výsledky nejsou sdílené',()=>{const r=interpret('ls');r[0]='x';assert.deepEqual(interpret('ls'),['portfolio/','projects'])});
 function setup(){
  let focus;const frames=[],els={},handlers={};
  const get=id=>els[id]??={dataset:{},focus(){focus=id},select(){this.selected=true},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},scrollIntoView(){assert.equal(focus,id)},addEventListener(k,f){handlers[id+k]=f}};
  const buttons=['whoami','ls','help','clear'].map(textContent=>Object.assign(get(textContent),{textContent}));
  const run=terminal({querySelector:get,querySelectorAll:()=>buttons,getElementById:get},cb=>frames.push(cb));
  return {get,run,handlers,focus:()=>focus,flush:()=>frames.splice(0).forEach(f=>f()),input:get('#cmd'),out:get('output'),details:get('#projects details')};
 }
 for(const [name,target] of [['ls','projects'],['whoami','about'],['help','#cmd'],['clear','#cmd']])test('tlačítko '+name,()=>{
  const t=setup();t.handlers[name+'click']();t.flush();assert.equal(t.focus(),target);assert.equal(t.out.textContent,interpret(name)[0]);assert.equal(!!t.details.open,name==='ls');
 });
 test('chybný vstup lze opravit',()=>{const t=setup();t.input.value='x';t.run('x');t.flush();assert.equal(t.input.value,'x');assert(t.input.selected);assert.equal(t.input['aria-invalid'],'true');assert.equal(t.input['aria-describedby'],'hint result');t.handlers['#cmdinput']();assert.equal(t.input['aria-invalid'],undefined);assert.equal(t.input['aria-describedby'],'hint')});
 test('odeslání zabrání načtení nové stránky',()=>{const t=setup();let prevented=false;t.input.value='ls';t.handlers.formsubmit({preventDefault(){prevented=true}});assert(prevented);assert.equal(t.input.value,'');assert(t.details.open)});
 test('historie má limit a ignoruje neplatný vstup',()=>{
  const t=setup();t.run('whoami');for(let i=0;i<20;i++)t.run('skills');
  t.run('neplatný vstup');t.run('history');t.flush();
  assert.equal(t.out.textContent.split('\n').length,20);assert(!t.out.textContent.includes('whoami'));assert(!t.out.textContent.includes('neplatný'));
 });
 test('šipky vrací rozepsaný příkaz',()=>{
  const t=setup();t.run('ls');t.input.value='roz';
  const press=key=>t.handlers['#cmdkeydown']({key,preventDefault(){}});
  press('ArrowUp');assert.equal(t.input.value,'ls');press('ArrowDown');assert.equal(t.input.value,'roz');
 });
 test('monitor a motivy',()=>{
  const t=setup();t.handlers['.machineclick']();assert.equal(t.focus(),'#cmd');
  t.run('whoami');assert.equal(t.get('.machine')['data-screen'],'heart');
  t.run('ls -la');assert.equal(t.get('.machine')['data-screen'],'folder');
  for(const mode of ['light','dark','system','contrast']){t.run('theme '+mode);assert.equal(t.get('#theme').value,mode)}
  t.run('theme xyz');assert.equal(t.get('#theme').value,'contrast');
 });
 test('externí odkazy a čas',()=>{
  const t=setup();t.run('source');assert.equal(t.get('#destination').href,'https://github.com/justtrying1236/personal_portfolio');
  t.run('github');assert.equal(t.get('#destination').href,'https://github.com/justtrying1236');
  t.run('clear');assert(t.get('#destination').hidden);assert.match(interpret('uptime',[],125)[0],/2 min 5 s/);
 });
 test('clear zruší čekající zprávu',()=>{const t=setup();t.run('help');t.run('clear');t.flush();assert.equal(t.out.textContent,'')});
 test('poslední příkaz má přednost',()=>{const t=setup();t.run('x');t.run('whoami');t.flush();assert.equal(t.out.textContent,'Student informatiky');assert.equal(t.input['aria-invalid'],'false')});
 test('opakovaná chyba se znovu vypíše',()=>{const t=setup();for(let i=0;i<2;i++){t.run('x');assert.equal(t.out.textContent,'');t.flush();assert.equal(t.out.textContent,error[0])}});
});
describe('menu',()=>{
 function setup(){
  const handlers={},attrs={'aria-expanded':'false'};
  const element=id=>({addEventListener:(type,fn)=>handlers[id+type]=fn,focus(){doc.activeElement=this}});
  const link=element('link'),toggle={...element('toggle'),classList:{add:k=>assert.equal(k,'ready')},getAttribute:k=>attrs[k],setAttribute:(k,v)=>attrs[k]=v};
  const navigation={contains:e=>e===link,querySelector:()=>link};
  const top={...element('top'),contains:e=>e===link||e===toggle};
  const doc={...element('doc'),getElementById:id=>({toggle,navigation,top})[id]};
  const mobile={...element('media'),matches:true};
  menu(doc,{matchMedia:q=>{assert.equal(q,'(max-width:760px)');return mobile}});
  return {handlers,doc,toggle,link,mobile,state:()=>attrs['aria-expanded'],click:handlers.toggleclick};
 }
 test('výchozí stav a vazba',()=>{assert.match(html,/id="toggle" aria-expanded="false" aria-controls="navigation"/);assert.match(html,/<nav id="navigation"/)});
 test('otevření a zavření',()=>{const t=setup();t.click();assert.equal(t.state(),'true');t.click();assert.equal(t.state(),'false')});
 test('Escape vrací fokus',()=>{const t=setup();t.click();t.handlers.topkeydown({key:'Escape',preventDefault(){}});assert.equal(t.state(),'false');assert.equal(t.doc.activeElement,t.toggle)});
 test('volba odkazu',()=>{const t=setup();t.click();t.handlers.topclick({target:{closest:()=>t.link}});assert.equal(t.state(),'false')});
 for(const type of ['docclick','docfocusin'])test(type,()=>{const t=setup();t.click();t.handlers[type]({target:t.link});assert.equal(t.state(),'true');t.handlers[type]({target:{}});assert.equal(t.state(),'false')});
 test('přepnutí rozložení',()=>{const t=setup();t.click();t.toggle.focus();t.mobile.matches=false;t.handlers.mediachange();assert.equal(t.state(),'false');assert.equal(t.doc.activeElement,t.link);t.mobile.matches=true;t.handlers.mediachange();assert.equal(t.doc.activeElement,t.toggle)});
});
describe('doplňování',()=>{
 for(const [v,r] of [['wh','whoami'],['H','help'],['c','clear'],['l','ls'],['ls ','ls ./projekty'],['ls ./p','ls ./projekty'],['ls',null],['',null],[' ',null],['xx',null],['WHOAMI',null],['ls ./projekty',null]])test(JSON.stringify(v),()=>assert.equal(complete(v),r));
 function setup(){
  const handlers={},attrs={},output={dataset:{}},input={value:'wh',selectionStart:2,selectionEnd:2,addEventListener:(k,f)=>handlers[k]=f,setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k]};
  terminal({querySelector:k=>k==='#cmd'?input:k==='output'?output:{addEventListener(){}},querySelectorAll:()=>[]});
  const press=options=>{let prevented=false;handlers.keydown({key:'Tab',preventDefault(){prevented=true},...options});return prevented};
  return {input,press,output,attrs};
 }
 test('další Tab uvolní fokus a doplnění nespustí příkaz',()=>{
  const t=setup();assert(t.press());assert.equal(t.input.value,'whoami');assert.match(t.output.textContent,/whoami/);assert.equal(t.attrs['aria-describedby'],'hint');t.input.selectionStart=t.input.selectionEnd=6;assert(!t.press())
 });
 test('modifikátory a psaní zůstávají volné',()=>{const t=setup();for(const k of ['shiftKey','altKey','ctrlKey','metaKey','isComposing','defaultPrevented'])assert(!t.press({[k]:true}));assert(!t.press({key:'Enter'}));t.input.selectionStart=0;assert(!t.press());assert.equal(t.input.value,'wh')});
 test('prohlášení v patičce',()=>assert.match(html,/<footer>\s*<details id="accessibility"><summary>Prohlášení o přístupnosti/));
});
describe('patička',()=>{
 function setup(){
  const panels=['accessibility','privacy'].map(id=>({
   id,open:false,events:{},addEventListener(k,f){this.events[k]=f},
   getBoundingClientRect(){return this.rect},scrollIntoView(arg){this.scroll=arg.block},
   querySelector(k){assert.equal(k,'summary');return {focus:()=>this.focused=true}}
  }));
  footer({querySelectorAll:k=>{assert.equal(k,'footer details');return panels}},{innerHeight:640});
  return panels;
 }
 test('obě sekce používají nativní rozbalování',()=>{
  for(const p of setup())assert(html.includes('<details id="'+p.id+'"><summary>'));
 });
 for(const [name,top,height,expected] of [['viditelná',100,230,undefined],['částečně pod okrajem',500,300,'nearest'],['delší než obrazovka',490,920,'start'],['již posunutá',-80,910,undefined]])test(name,()=>{
  for(const p of setup()){p.rect={top,height,bottom:top+height};p.open=true;p.events.toggle();assert.equal(p.scroll,expected)}
 });
 test('zavření neposouvá stránku skriptem',()=>{for(const p of setup()){p.events.toggle();assert.equal(p.scroll,undefined)}});
 test('Escape zavře jen danou sekci a vrátí fokus',()=>{
  for(const i of [0,1]){const panels=setup();panels.forEach(p=>p.open=true);const p=panels[i];p.events.keydown({key:'Escape',preventDefault(){}});assert(!p.open);assert(p.focused);assert(panels[1-i].open)}
 });
 test('Enter, mezerník a Tab zachovají nativní chování',()=>{for(const p of setup()){p.open=true;for(const key of ['Enter',' ','Tab'])p.events.keydown({key});assert(p.open)}});
});
test('spuštění skriptu v prostředí bez CommonJS',()=>{
 const listeners=new Set();
 const element=name=>({
  addEventListener(type){listeners.add(name+':'+type)},
  classList:{add(className){listeners.add(name+':'+className)}}
 });
 const document={
  ...element('document'),
  getElementById:element,querySelector:element,
  querySelectorAll:selector=>[element(selector)]
 };
 const window={matchMedia:()=>element('media')};
 require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname,'script.min.js'),'utf8'),{document,window});
 for(const name of ['#cmd:keydown','form:submit','toggle:ready','footer details:toggle']){
  assert(listeners.has(name),name);
 }
});

test('metadata sdílení a velikost obrázku',()=>{
 assert.match(html, /<meta name="author" content="Samuel Lehar">/);
 assert.match(html, /<link rel="canonical"/);
 assert.match(html, /<script type="application\/ld\+json">/);
 for(const key of ['title','description','image','image:alt']){
  assert(html.includes('property="og:'+key+'"'));
  assert(html.includes('name="twitter:'+key+'"'));
 }
 const png=fs.readFileSync(path.join(__dirname,'samuel-lehar.png'));
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
});
test('ikony prohlížeče a plochy',()=>{
 for(const file of ['favicon.svg','favicon.ico','apple-touch-icon.png']){
  assert(html.includes('href="'+file+'"'));
  assert(fs.statSync(path.join(__dirname,file)).size>0);
 }
 const ico=fs.readFileSync(path.join(__dirname,'favicon.ico'));
 assert.equal(ico.readUInt16LE(4),3);
 assert.deepEqual([ico[6],ico[22],ico[38]],[16,32,48]);
 const png=fs.readFileSync(path.join(__dirname,'apple-touch-icon.png'));
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[180,180]);
});
for(const code of [400,401,403,404,410,429,500,502,503,504])test('Chybová stránka '+code,()=>{
 const conf=fs.readFileSync(path.join(__dirname,'.htaccess'),'utf8');
 assert(conf.split('\n').includes('ErrorDocument '+code+' /'+code+'.html'));
 const page=fs.readFileSync(path.join(__dirname,code+'.html'),'utf8');
 assert(page.includes('<strong>'+code+'</strong>'));
 assert(page.includes('href="/"'));
 assert(page.includes('content="noindex"'));
});
