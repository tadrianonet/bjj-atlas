const $=id=>document.getElementById(id), q=$('query'),reg=$('region'),mon=$('month'),modeEl=$('mode'),cat=$('tier'),dir=$('directory'),fav=$('saved'),list=$('results'),more=$('more')
const paths={search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',arrow:'M3 12h18m-8-8 8 8-8 8',share:'M10 14l4-4M8 10l-3 3a4.24 4.24 0 0 0 6 6l3-3M10 8l3-3a4.24 4.24 0 0 1 6 6l-3 3',heart:'M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z',open:'M6 18 18 6M6 6h12v12'}
const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.i))
const names=new Intl.DisplayNames('pt-BR',{type:'region'}),country=p=>p==='WW'?'Global':/^[A-Z]{2}$/.test(p)?names.of(p):p,flag=p=>/^[A-Z]{2}$/.test(p)&&p!=='WW'?String.fromCodePoint(...[...p].map(c=>127397+c.charCodeAt(0))):'◎'
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),date=s=>s.split('-').reverse().join('/'),area=e=>sources.find(x=>x.pais===e.pais)?.regiao||'Outras regiões'
let data=events.filter(e=>(e.fim||e.data)>=new Date().toISOString().slice(0,10)),limit=12,book=false,only=false,likes=new Set()
try{likes=new Set(JSON.parse(localStorage.atlas||'[]'))}catch{}
for(let r of [...new Set([...sources,...data].map(area))].sort())reg.add(new Option(r,r))
for(let m of new Set(data.map(e=>e.data.slice(0,7))))mon.add(new Option(new Date(m+'-01T12:00').toLocaleString('pt-BR',{month:'long',year:'numeric'}),m))
const params=new URLSearchParams(location.search),fields=[q,reg,mon,modeEl,cat]
fields.forEach(el=>{el.value=params.get(el.id)||'';el.oninput=()=>render()});book=params.has('fontes')
function node(tag,text,parent){let n=document.createElement(tag);n.textContent=text;parent.append(n);return n}
function render(append=false){
 if(!append)limit=12
 let url=new URL(location.href);url.search='';fields.forEach(el=>{if(el.value)url.searchParams.set(el.id,el.value)});if(book)url.searchParams.set('fontes','1')
 try{history.replaceState(null,'',url)}catch{}
 let term=norm(q.value),exact=[...sources,...data].some(a=>norm(country(a.pais))===term),match=e=>(!reg.value||area(e)===reg.value)&&(!term||norm(country(e.pais))===term||(!exact&&norm([country(e.pais),e.cidade,e.nome,e.origem,e.pais].join(' ')).includes(term)))
 let rows=(book?sources:data).filter(match).filter(e=>book||(!only||likes.has(e.nome+e.data))&&e.data.startsWith(mon.value)&&(!modeEl.value||[modeEl.value,'Ambos'].includes(e.modo))&&(!cat.value||/kids|idade 04 a 15/i.test(e.nome)===(cat.value==='Kids')))
 list.replaceChildren();$('heading').textContent=book?'Federações e fontes':only?'Meus favoritos':'Próximos campeonatos';$('count').textContent=rows.length
 for(let el of [fav,mon,modeEl,cat])el.hidden=book
 dir.textContent=book?'Ver agenda':'Federações';fav.classList.toggle('on',only)
 $('note').textContent=book?'Diretório de referência de 27/12/2026. A rede JJIF inclui outras modalidades. Verifique se há competições abertas de BJJ.':'Últimas coletas · '+Object.entries(syncDates).map(([k,v])=>k+' '+date(v)).join(' · ')+' · CentralBJJ em 27/12/2026. * Data sujeita a ajuste. Confirme datas, categorias e inscrições na fonte. Favoritos ficam neste navegador.'
 if(!rows.length){node('p',only?'Nenhum favorito encontrado. Use o coração para salvar eventos.':'Nenhum resultado para estes filtros. Tente outro país ou consulte as fontes locais.',list);if(!book)node('button','Consultar federações →',list).onclick=()=>dir.click()}
 for(let e of rows.slice(0,limit)){
 let a=node('article','',list)
 if(!book){let time=node('time','',a);node('strong',e.data.slice(8),time);time.append(new Date(e.data+'T12:00').toLocaleString('pt-BR',{month:'short'}).slice(0,3).toUpperCase())}
 let d=node('div','',a),link=node('a',e.nome,d);link.href=e.url;link.target='_blank';link.rel='noopener noreferrer'
 node('p',flag(e.pais)+' '+(book?country(e.pais)+' · '+e.tipo:e.cidade+', '+country(e.pais)+' · '+date(e.data)+(e.provisorio?'*':'')+(e.fim&&e.fim!==e.data?' a '+date(e.fim):'')),d)
 if(!book){let tags=node('div','',a);tags.className='tags';node('span',e.origem,tags);node('span',e.modo==='Ambos'?'Gi + No-Gi':e.modo==='?'?'A confirmar':e.modo,tags)
 let btn=node('button','',a),key=e.nome+e.data;btn.innerHTML=icon('heart');btn.classList.toggle('on',likes.has(key));btn.setAttribute('aria-label','Favoritar '+e.nome);btn.setAttribute('aria-pressed',likes.has(key));btn.onclick=()=>{likes.has(key)?likes.delete(key):likes.add(key);try{localStorage.atlas=JSON.stringify([...likes])}catch{}render(true)}}
 let go=node('a','',a);go.href=e.url;go.target='_blank';go.rel='noopener noreferrer';go.innerHTML=icon('open');go.title='Abrir fonte'
 }
 more.hidden=rows.length<=limit
}
function scrollList(){$('agenda').scrollIntoView()}
function selectCountry(p){fields.forEach(el=>el.value='');q.value=p;only=false;book=false;render();scrollList()}
$('reset').onclick=()=>{fields.forEach(el=>el.value='');only=false;render()}
dir.onclick=()=>{book=!book;only=false;render();scrollList()}
document.querySelector('nav a').onclick=()=>{book=false;only=false;render()}
fav.onclick=()=>{only=!only;render()};more.onclick=()=>{limit+=20;render(true)}
$('form').onsubmit=e=>{e.preventDefault();render();scrollList()}
document.querySelectorAll('.quick button').forEach(b=>b.onclick=()=>selectCountry(b.textContent))
$('share').onclick=async()=>{let u=location.href.split('#')[0]+'#agenda';try{if(navigator.share)return await navigator.share({title:'BJJ Atlas',url:u});await navigator.clipboard.writeText(u);$('share').textContent='Link copiado!';setTimeout(()=>$('share').innerHTML=icon('share')+'<span>Compartilhar</span>',2000)}catch(e){if(e.name!=='AbortError')prompt('Copie o link',u)}}
render()
