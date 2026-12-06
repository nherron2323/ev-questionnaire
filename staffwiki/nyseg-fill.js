(async function(){
var P='EA-NYSEG:',raw='',D=null;
var note=function(t,ok){var n=document.getElementById('eaFillNote');if(!n){n=document.createElement('div');n.id='eaFillNote';n.style.cssText='position:fixed;left:10px;right:10px;bottom:10px;z-index:2147483647;padding:14px 16px;border-radius:12px;font:600 15px/1.35 -apple-system,Segoe UI,Arial,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);color:#fff';n.onclick=function(){n.remove();};document.body.appendChild(n);}n.style.background=ok?'#0f1f33':'#b42318';n.style.borderBottom='5px solid #eeb500';n.textContent=t;};
if(!/nyseg\.com/i.test(location.hostname)){alert('Open the NYSEG Upgrade / Relocate form first, then tap Fill NYSEG.');return;}
if(String(window.name).indexOf(P)===0)raw=window.name;
if(!raw){try{raw=await navigator.clipboard.readText();}catch(e){}}
if(String(raw).indexOf(P)!==0)raw=prompt('Paste the NYSEG answers from the Staff Wiki (tap Copy answers there first):')||'';
try{D=JSON.parse(String(raw).slice(String(raw).indexOf(P)+P.length));}catch(e){}
if(!D||!D.f){note('No answers found. In the Staff Wiki tap "Copy answers for Fill NYSEG", then tap Fill NYSEG again.',0);return;}
try{window.name=P+JSON.stringify(D);}catch(e){}
var wait=function(ms){return new Promise(function(r){setTimeout(r,ms);});};
var vis=function(e){return !!(e&&e.offsetParent);};
var norm=function(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');};
var setV=function(el,v){var pr=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;var s=Object.getOwnPropertyDescriptor(pr,'value').set;el.focus();s.call(el,v);el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));el.blur();};
var pick=function(list,want){var w=norm(want);return list.find(function(i){return norm(i.innerText)===w;})||list.find(function(i){return norm(i.innerText).indexOf(w)===0;})||list.find(function(i){var t=norm(i.innerText);return t&&w.indexOf(t)===0;});};
var esc=function(b){b.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));};
Array.prototype.forEach.call(document.querySelectorAll('button[role=combobox][aria-expanded=true]'),esc);
var done=0,miss=[];
for(var pass=0;pass<3;pass++){
for(var k=0;k<D.f.length;k++){
var ref=D.f[k][0],val=D.f[k][1];if(val==null||val==='')continue;
var box=Array.prototype.find.call(document.querySelectorAll('[data-field-reference="'+ref+'"]'),vis);if(!box)continue;
var btn=box.querySelector('button[role=combobox]');
if(btn){if(norm(btn.innerText)===norm(val)||(btn.dataset.eaDone===String(val)&&!/choose/i.test(btn.innerText)))continue;btn.click();await wait(350);
var mu=document.getElementById(btn.getAttribute('aria-controls')||'-');
var it=pick(Array.prototype.filter.call(mu?mu.querySelectorAll('.dropdown-item'):[],function(i){return !/choose an option/i.test(i.innerText);}),val);
if(it){it.click();btn.dataset.eaDone=String(val);done++;await wait(450);}else{esc(btn);await wait(150);if(pass===2)miss.push(ref);}continue;}
var rad=box.querySelectorAll('input[type=radio]');
if(rad.length){var r=Array.prototype.find.call(rad,function(x){var l=x.closest('label')||x.parentElement;return norm(l.innerText)===norm(val);});if(r&&!r.checked){r.click();done++;await wait(250);}continue;}
var ins=[];Array.prototype.forEach.call(document.querySelectorAll('[data-field-reference="'+ref+'"]'),function(b){if(vis(b))Array.prototype.forEach.call(b.querySelectorAll('input:not([type=hidden]),textarea'),function(el){if(vis(el)&&ins.indexOf(el)<0)ins.push(el);});});
for(var j=0;j<ins.length;j++){if(norm(ins[j].value)!==norm(val)){setV(ins[j],String(val));done++;await wait(120);}}
}
await wait(300);
}
note('Filled '+done+' field'+(done===1?'':'s')+' on this page. Check them'+(miss.length?' (pick these yourself: '+miss.join(', ')+')':'')+', then tap NYSEG’s Next and tap Fill NYSEG again on the next page. On the last page tick “I’m not a robot” yourself and press Submit. Tap this note to close.',1);
})();
