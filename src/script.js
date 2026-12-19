const normalize=value=>value.trim().toLowerCase().replace(/\s+/g,' ');
const help=[
 'whoami    — o mně',
 'ls        — otevřít projekty',
 'ls -la    — soubory projektu',
 'cat about.txt — krátké představení',
 'skills    — technologie portfolia',
 'github    — profil na GitHubu',
 'source    — zdrojový kód',
 'history   — posledních 20 příkazů',
 'theme light / dark / contrast / system — barvy',
 'neofetch  — informace o webu',
 'uptime    — čas od otevření stránky',
 'help / man — nápověda',
 'clear     — vymazat výstup'
].join('\n');
const commands=['whoami','ls','ls ./projekty','ls -la','cat about.txt','skills','github','source','history','theme light','theme dark','theme contrast','theme system','neofetch','uptime','help','man','clear','sudo'];
const interpret=(value,history=[],seconds=0)=>{
 const cmd=normalize(value);
 switch(cmd){
 case 'whoami':return ['Student informatiky','about'];
 case 'ls':case 'ls ./projekty':return ['portfolio/','projects'];
 case 'ls -la':return ['portfolio/\n  index.php\n  style.min.css\n  script.min.js\n  portfolio.test.cjs'];
 case 'cat about.txt':return ['Jsem Samuel Lehar. Studuju informatiku a na tomto webu zkouším programování s pomocí AI.'];
 case 'skills':return ['Na webu používám PHP 8.5, HTML, CSS a JavaScript. Kód spravuju v Gitu a testuju v Node.js.'];
 case 'history':return [history.length?history.map((item,i)=>(i+1)+'  '+item).join('\n'):'Historie je prázdná.'];
 case 'source':case 'github':return [cmd==='source'?'Zdrojový kód portfolia':'Profil na GitHubu'];
 case 'uptime':return ['Od otevření stránky uplynulo '+Math.floor(seconds/60)+' min '+seconds%60+' s.'];
 case 'neofetch':return ['student@localhost\nWeb     Samuel Lehar\nServer  PHP 8.5\nStyl    GitHub Dark\nKód     JavaScript bez frameworku'];
 case 'sudo':return ['Přístup odepřen. I tady si musíš kafe uvařit sám.'];
 case 'clear':return [''];
 case 'man':case 'help':return [help];
 default:
  if(commands.includes(cmd)&&cmd.startsWith('theme '))return ['Barevný režim nastaven na '+cmd.slice(6)+'.'];
  return ['Neznámý příkaz. Pro nápovědu napiš help.',null,true];
 }
};
const complete=value=>{
 const prefix=value.toLowerCase().replace(/^\s+/,'').replace(/\s+/g,' ');
 if(!prefix||commands.includes(prefix))return null;
 const matches=commands.filter(option=>option.startsWith(prefix));
 if(prefix==='l')return 'ls';
 if(prefix==='ls ')return 'ls ./projekty';
 if(prefix==='c')return 'clear';
 if(prefix==='h')return 'help';
 return matches.length===1?matches[0]:null;
};
const remember=(items,cmd)=>[...items,cmd].slice(-20);

function terminal(document,requestAnimationFrame){
const input=document.querySelector('#cmd');
const started=Date.now();
let history=[],cursor=0,draft='';
const monitor=document.querySelector('.machine');
const destination=document.querySelector('#destination');
monitor.addEventListener('click',()=>{
 input.focus({preventScroll:true});
});
const run=value=>{
 const cmd=normalize(value);
 const [message,target,error]=interpret(value,history,Math.floor((Date.now()-started)/1000));
 if(!error)history=remember(history,cmd);
 cursor=history.length;
 draft='';
 monitor.setAttribute('data-screen',error?'warning':cmd==='whoami'?'heart':cmd.startsWith('ls')?'folder':cmd==='clear'?'prompt':'lines');
 destination.hidden=cmd!=='source'&&cmd!=='github';
 if(!destination.hidden){
  destination.href='https://github.com/justtrying1236'+(cmd==='source'?'/personal_portfolio':'');
  destination.textContent=cmd==='source'?'Otevřít repozitář ↗':'Otevřít GitHub ↗';
 }
 if(!error&&cmd.startsWith('theme '))document.querySelector('#theme').value=cmd.slice(6);
 const output=document.querySelector('output');
 input.setAttribute('aria-invalid',error?'true':'false');
 input.setAttribute('aria-describedby',error?'hint result':'hint');
 const turn=String(Number(output.dataset.turn||0)+1);
 output.dataset.turn=turn;
 output.textContent='';
 if(message) requestAnimationFrame(()=>{if(output.dataset.turn===turn)output.textContent=message;});
 if(!error) input.value='';
 if(target==='projects') document.querySelector('#projects details').open=true;
 if(target) {
   const section=document.getElementById(target);
   section.focus({preventScroll:true});
   section.scrollIntoView();
 }
 else {input.focus();if(error)input.select();}
};
const resetError=()=>{
 input.removeAttribute('aria-invalid');
 input.setAttribute('aria-describedby','hint');
};
input.addEventListener('input',resetError);
input.addEventListener('keydown',event=>{
 if(!event.isComposing&&!event.ctrlKey&&!event.altKey&&!event.metaKey&&!event.shiftKey&&!event.defaultPrevented&&history.length&&['ArrowUp','ArrowDown'].includes(event.key)){
  event.preventDefault();
  if(cursor===history.length)draft=input.value;
  cursor=Math.min(history.length,Math.max(0,cursor+(event.key==='ArrowUp'?-1:1)));
  input.value=history[cursor]??draft;
  resetError();
  return;
 }
 if(event.key!=='Tab'||event.shiftKey||event.ctrlKey||event.altKey||event.metaKey||event.isComposing||event.defaultPrevented)return;
 if(input.selectionStart!==input.value.length||input.selectionEnd!==input.value.length)return;
 const suggestion=complete(input.value);
 if(!suggestion)return;
 event.preventDefault();
 input.value=suggestion;
 resetError();
 const output=document.querySelector('output');
 output.dataset.turn=String(Number(output.dataset.turn||0)+1);
 output.textContent='Doplněno na '+suggestion+'. Spusť příkaz klávesou Enter.';
});
document.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();
 run(input.value);
});
document.querySelectorAll('.row button').forEach(button=>button.addEventListener('click',()=>run(button.textContent)));

return run;
}
function menu(document,window){

 const toggle=document.getElementById('toggle');
 const nav=document.getElementById('navigation');
 const header=document.getElementById('top');
 const mobile=window.matchMedia('(max-width:760px)');
 const opened=()=>toggle.getAttribute('aria-expanded')==='true';
 const show=value=>toggle.setAttribute('aria-expanded',String(value));
 const close=()=>show(false);
 toggle.addEventListener('click',()=>show(!opened()));
 header.addEventListener('click',event=>{if(event.target.closest('a'))close();});
 header.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&opened()){
   event.preventDefault();
   close();
   toggle.focus();
  }
 });
 document.addEventListener('click',event=>{if(opened()&&!header.contains(event.target))close();});
 document.addEventListener('focusin',event=>{if(opened()&&!header.contains(event.target))close();});
 mobile.addEventListener('change',()=>{
  if(mobile.matches&&nav.contains(document.activeElement))toggle.focus();
  if(!mobile.matches&&document.activeElement===toggle)nav.querySelector('a').focus();
  close();
 });
 toggle.classList.add('ready');

}
function footer(document,window){

document.querySelectorAll('footer details').forEach(panel=>{
 panel.addEventListener('toggle',()=>{
  if(!panel.open)return;
  const bounds=panel.getBoundingClientRect();
  if(bounds.bottom>window.innerHeight&&bounds.top>0){
   panel.scrollIntoView({block:bounds.height>window.innerHeight?'start':'nearest'});
  }
 });
 panel.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||!panel.open)return;
  event.preventDefault();
  panel.open=false;
  panel.querySelector('summary').focus();
 });
});

}
if(typeof module!=='undefined' && module.exports){
 module.exports={interpret,complete,terminal,menu,footer};
}else{
 terminal(document,cb=>window.requestAnimationFrame(cb));
 menu(document,window);
 footer(document,window);
}
