const $=s=>document.querySelector(s),M={cafe:'Café da manhã',almoco:'Almoço',lanche:'Lanche',jantar:'Jantar'};
const pad=n=>String(n).padStart(2,'0'),fd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,today=()=>fd(new Date());
const pd=s=>{const[a,b,c]=s.split('-');return new Date(a,b-1,c)},add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return fd(d)};
const r=(n,d=0)=>(+n).toLocaleString('pt-BR',{maximumFractionDigits:d}),num=v=>parseFloat(String(v).replace(',','.'))||0;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;setTimeout(()=>t.hidden=true,2200)};
const guess=()=>{const h=new Date().getHours();return h<10?'cafe':h<15?'almoco':h<18?'lanche':'jantar'};
const mealOpts=s=>Object.entries(M).map(([k,v])=>`<option value=${k} ${k==s?'selected':''}>${v}</option>`).join('');
const fld=(id,l,v,t='text',x='')=>`<label>${l}<input id=${id} type=${t} value="${esc(v??'')}" ${x}></label>`;
let tab='home',cur=today(),hdate=cur,q='',S={foods:[],entries:[],prof:{name:'',photo:'',goals:{k:2000,p:150,f:60,c:200}}};

// ---- cálculos (precisão interna total; arredondamento só na exibição)
const tot=d=>S.entries.filter(e=>e.date===d).reduce((a,e)=>{for(const k of'kpfc')a[k]+=e[k]*e.g;return a},{k:0,p:0,f:0,c:0});
const done=d=>{const t=tot(d),g=S.prof.goals;return t.k>0&&t.k<=g.k&&t.p>=g.p&&t.f>=g.f&&t.c>=g.c};
function streaks(){const ds=[...new Set(S.entries.map(e=>e.date))].filter(done).sort();let best=0,run=0,prev=null;
 for(const d of ds){run=prev&&add(prev,1)===d?run+1:1;best=Math.max(best,run);prev=d}
 let s=today(),n=0;if(!done(s))s=add(s,-1);while(done(s)){n++;s=add(s,-1)}return{cur:n,best,total:ds.length}}

// ---- views
const bar=(l,v,g,u)=>`<div class=bar><div class=bl><span>${l}</span><span>${r(v)} / ${r(g)} ${u}</span></div><i><b style="width:${g?Math.min(100,v/g*100):0}%"></b></i></div>`;
function day(d){const t=tot(d),g=S.prof.goals,rest=g.k-t.k;
 let h=`<section class=card><div class=big>${r(t.k)}<small> / ${r(g.k)} kcal</small></div><div class=sub>${rest>=0?r(rest)+' kcal restantes':r(-rest)+' kcal acima da meta'}</div>${bar('Proteínas',t.p,g.p,'g')}${bar('Gorduras',t.f,g.f,'g')}${bar('Carboidratos',t.c,g.c,'g')}</section>`;
 for(const m in M){const L=S.entries.filter(e=>e.date===d&&e.meal===m);
  h+=`<section class=card><div class=hd><h3>${M[m]}</h3>${L.length?`<button class=lnk data-act=dup data-d=${d} data-m=${m}>Duplicar</button>`:''}</div>`+(L.map(e=>`<div class=it data-act=edit data-id=${e.id}><div><b>${esc(e.name)}</b><span>${r(e.g,1)} g · P ${r(e.p*e.g,1)} · G ${r(e.f*e.g,1)} · C ${r(e.c*e.g,1)}</span></div><em>${r(e.k*e.g)} kcal</em></div>`).join('')||'<p class=mut>Nada registrado</p>')+'</section>'}
 return h}
const foodList=()=>S.foods.filter(f=>f.name.toLowerCase().includes(q.toLowerCase())).sort((a,b)=>a.name.localeCompare(b.name)).map(f=>`<div class=it data-act=editfood data-id=${f.id}><div><b>${esc(f.name)}</b><span>por g: ${r(f.k,3)} kcal · P ${r(f.p,3)} · G ${r(f.f,3)} · C ${r(f.c,3)}</span></div><button class=lnk data-act=logfood data-id=${f.id}>Registrar</button></div>`).join('')||'<p class=mut>Nenhum alimento cadastrado.</p>';
function render(){
 document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 const p=S.prof,s=streaks();let h='';
 if(tab==='home')h=`<div class=top><div class=av>${p.photo?`<img src="${p.photo}">`:'☺'}</div><div><h1>${p.name?'Olá, '+esc(p.name):'Hoje'}</h1><span class=mut>${pd(cur).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'})}</span></div><div class=chip>🔥 <b>${s.cur}</b></div></div>${day(cur)}<button class=fab data-act=add>+</button>`;
 if(tab==='food')h=`<h1 style="margin-bottom:12px">Alimentação</h1><input id=qs placeholder="Pesquisar alimento" value="${esc(q)}" style="margin:0 0 12px"><button class=pri data-act=addfood style="width:100%;margin-bottom:12px">Novo alimento</button><section class=card id=fl>${foodList()}</section>`;
 if(tab==='hist'){let c='';for(let i=34;i>=0;i--){const d=add(cur,-i);c+=`<i class="${done(d)?'ok':''}">${+d.slice(8)}</i>`}
  h=`<h1 style="margin-bottom:12px">Histórico</h1><section class=card><div class=stats><div><b>${s.cur}</b><span class=mut>Ofensiva atual</span></div><div><b>${s.best}</b><span class=mut>Maior ofensiva</span></div><div><b>${s.total}</b><span class=mut>Metas cumpridas</span></div></div><div class=cal>${c}</div></section>${fld('hd','Data',hdate,'date',`max=""`)}${day(hdate)}<button class=fab data-act=add>+</button>`}
 if(tab==='cfg'){const g=p.goals;h=`<h1 style="margin-bottom:12px">Configurações</h1><section class=card><div class=top><div class=av>${p.photo?`<img src="${p.photo}">`:'☺'}</div><div class=row style="margin:0"><label class=ghost style="display:grid;place-items:center;margin:0;color:var(--tx)">Galeria<input id=ph type=file accept="image/*" hidden></label><label class=ghost style="display:grid;place-items:center;margin:0;color:var(--tx)">Câmera<input id=pc type=file accept="image/*" capture=user hidden></label></div></div>${fld('nm','Nome ou apelido (opcional)',p.name,'text','data-n=1')}</section><section class=card><h2>Metas diárias</h2><div class=g2>${fld('gk','Calorias (máx.)',g.k,'text','data-g=k inputmode=decimal')}${fld('gp','Proteínas (g)',g.p,'text','data-g=p inputmode=decimal')}${fld('gf','Gorduras (g)',g.f,'text','data-g=f inputmode=decimal')}${fld('gc','Carboidratos (g)',g.c,'text','data-g=c inputmode=decimal')}</div></section><section class=card><h2>Dados</h2><div class=row><button class=ghost data-act=exp>Exportar backup</button><label class=ghost style="display:grid;place-items:center;margin:0;color:var(--tx)">Restaurar<input id=rs type=file accept=".json,application/json" hidden></label></div></section>`}
 $('#app').innerHTML=h;if(tab==='hist')$('#hd').max=cur}
const refresh=async()=>{S.entries=await DB.all('entries');S.foods=await DB.all('foods');render()};

// ---- sheet
function sheet(h,ok,extra=''){const s=$('#sheet');s.innerHTML=`<div class=box>${h}<div class=row>${extra}<button class=ghost data-act=close>Cancelar</button><button class=pri data-act=ok>Salvar</button></div></div>`;s.hidden=false;s._ok=ok}
const close=()=>$('#sheet').hidden=true;
function foodForm(id){const f=S.foods.find(x=>x.id===id)||{};
 sheet(`<h2>${id?'Editar':'Novo'} alimento</h2><p class=mut style="margin-bottom:12px">Valores referentes a 1 grama.</p>${fld('fn','Nome',f.name)}<div class=g2>${fld('fk','Calorias / g',f.k,'text','inputmode=decimal')}${fld('fp','Proteínas / g',f.p,'text','inputmode=decimal')}${fld('ff','Gorduras / g',f.f,'text','inputmode=decimal')}${fld('fc','Carboidratos / g',f.c,'text','inputmode=decimal')}</div>`,async()=>{
  const n=$('#fn').value.trim();if(!n)return toast('Informe o nome'),false;
  const o={name:n,k:num($('#fk').value),p:num($('#fp').value),f:num($('#ff').value),c:num($('#fc').value)};if(id)o.id=id;
  await DB.put('foods',o);await refresh()},id?`<button class=dng data-act=delfood data-id=${id}>Excluir</button>`:'')}
function logForm(e,fid){if(!e&&!S.foods.length)return toast('Cadastre um alimento primeiro');
 const date=e?e.date:(tab==='hist'?hdate:cur);
 sheet(`<h2>${e?'Editar registro':'Registrar alimento'}</h2>${e?`<p style="margin-bottom:12px">${esc(e.name)}</p>`:`<label>Alimento<select id=fo>${S.foods.map(x=>`<option value=${x.id} ${x.id==fid?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`}<label>Refeição<select id=me>${mealOpts(e?e.meal:guess())}</select></label>${fld('gr','Quantidade (g)',e?e.g:'','text','inputmode=decimal')}${fld('dt','Data',date,'date')}`,async()=>{
  const g=num($('#gr').value);if(g<=0)return toast('Informe a quantidade'),false;
  let o;if(e)o={...e};else{const x=S.foods.find(x=>x.id==$('#fo').value);o={name:x.name,k:x.k,p:x.p,f:x.f,c:x.c}}
  Object.assign(o,{g,meal:$('#me').value,date:$('#dt').value||date});await DB.put('entries',o);await refresh()},e?`<button class=dng data-act=delentry data-id=${e.id}>Excluir</button>`:'')}
function dupForm(d,m){const L=S.entries.filter(e=>e.date===d&&e.meal===m);
 sheet(`<h2>Duplicar ${M[m]}</h2>${L.map((e,i)=>fld('dg'+i,esc(e.name)+' (g)',e.g,'text','inputmode=decimal')).join('')}<div class=g2><label>Refeição<select id=me>${mealOpts(m)}</select></label>${fld('dt','Data',cur,'date')}</div>`,async()=>{
  for(let i=0;i<L.length;i++){const g=num($('#dg'+i).value);if(g<=0)continue;const{id,...o}=L[i];await DB.put('entries',{...o,g,meal:$('#me').value,date:$('#dt').value||cur})}
  toast('Refeição duplicada');await refresh()})}

// ---- eventos
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(e.target.id==='sheet')return close();if(!b)return;
 const a=b.dataset.act,id=+b.dataset.id;
 if(a==='tab'){tab=b.dataset.t;render();scrollTo(0,0)}
 else if(a==='add')logForm();else if(a==='addfood')foodForm();else if(a==='editfood')foodForm(id);
 else if(a==='logfood')logForm(null,id);else if(a==='edit')logForm(S.entries.find(x=>x.id===id));
 else if(a==='dup')dupForm(b.dataset.d,b.dataset.m);else if(a==='close')close();
 else if(a==='ok'){if(await $('#sheet')._ok()!==false)close()}
 else if(a==='delentry'&&confirm('Excluir este registro?')){await DB.del('entries',id);close();refresh()}
 else if(a==='delfood'&&confirm('Excluir alimento? O histórico não será alterado.')){await DB.del('foods',id);close();refresh()}
 else if(a==='exp'){const s=streaks(),d={app:'controle-alimentar',versao:1,exportadoEm:new Date().toISOString(),profile:S.prof,foods:S.foods,entries:S.entries,ofensivas:{atual:s.cur,maior:s.best}};
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));l.download=`backup-alimentar-${today()}.json`;l.click()}});
document.addEventListener('change',async e=>{const t=e.target;
 if(t.id==='hd'&&t.value){hdate=t.value;render()}
 if(t.dataset.g){S.prof.goals[t.dataset.g]=num(t.value);await DB.set('profile',S.prof)}
 if(t.dataset.n){S.prof.name=t.value.trim();await DB.set('profile',S.prof)}
 if((t.id==='ph'||t.id==='pc')&&t.files[0]){const im=new Image();im.onload=async()=>{const c=document.createElement('canvas'),z=256,m=Math.min(im.width,im.height);c.width=c.height=z;c.getContext('2d').drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,z,z);S.prof.photo=c.toDataURL('image/jpeg',.8);await DB.set('profile',S.prof);render()};im.src=URL.createObjectURL(t.files[0])}
 if(t.id==='rs'&&t.files[0]){try{const d=JSON.parse(await t.files[0].text());
  const okF=x=>x&&typeof x.name==='string'&&['k','p','f','c'].every(k=>Number.isFinite(x[k])),okE=x=>okF(x)&&x.g>0&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&M[x.meal];
  if(d.app!=='controle-alimentar'||!Array.isArray(d.foods)||!Array.isArray(d.entries)||!d.profile?.goals||!d.foods.every(okF)||!d.entries.every(okE))throw 0;
  if(!confirm(`Substituir todos os dados atuais por este backup (${d.foods.length} alimentos, ${d.entries.length} registros)?`))return;
  await DB.replace(d);S.prof=d.profile;await refresh();toast('Backup restaurado')}catch{toast('Arquivo inválido. Nada foi alterado.')}t.value=''}});
document.addEventListener('input',e=>{if(e.target.id==='qs'){q=e.target.value;$('#fl').innerHTML=foodList()}});

// ---- virada de dia: compara a data local, sem rotina destrutiva
const tick=()=>{const t=today();if(t!==cur){if(hdate===cur)hdate=t;cur=t;if($('#sheet').hidden)render()}};
setInterval(tick,15000);document.addEventListener('visibilitychange',()=>!document.hidden&&tick());
(async()=>{await DB.open();const p=await DB.get('profile');if(p)S.prof=p;await refresh();
 if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js')})();
