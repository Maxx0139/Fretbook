const DEF={goal:20,survey:true,timer:true,tips:true};
let S={in:false,profile:{},songs:[],log:{},posts:[],set:{...DEF}};
const $=i=>document.getElementById(i),v=i=>$(i).value.trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()-n);return d.toLocaleDateString('en-CA')};
const url=f=>new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(f)});
let cur=localStorage.cur,open=null,q='',survey=false,history_=false,msg='';
const song=()=>S.songs.find(s=>s.id===cur);
const opts=(a,x)=>'<option value="">Not set</option>'+a.map(o=>`<option ${o===x?'selected':''}>${o}</option>`).join('');
const LEVEL=['Beginner','Intermediate','Advanced','Professional'],GTR=['Acoustic','Electric','Classical','Bass'],GOAL=['Improve technique','Learn new songs','Read sheet music','Perform live','Write music'],STYLE=['Fingerstyle','Strumming','Lead','Rhythm','Jazz','Metal'];
const sel=(id,l,a,x)=>`<label>${l}<select id="${id}">${opts(a,x)}</select></label>`;
const songRow=s=>`<div class="row"><span>${esc(s.name)} <span class="mute">${s.learned?'Learned':'Learning'}</span></span><button class="alt" data-a="play" data-i="${s.id}">Practice</button></div>`;
const list=a=>a.map(songRow).join('')||'<p class="mute">No songs yet. Add sheet music to start.</p>';
const upload='<label class="btn">Add sheet music<input type="file" id="up" accept="application/pdf,image/*" multiple hidden></label>';
const found=()=>list(S.songs.filter(s=>s.name.toLowerCase().includes(q.toLowerCase())));
const postList=a=>a.map(p=>`<section><h2>${esc(p.title)}</h2>${p.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')} <span class="mute">${p.replies.length} replies</span> <button class="alt" data-a="view" data-i="${p.id}">Open discussion</button></section>`).join('')||'<p class="mute">No discussions here yet.</p>';
const posts=()=>postList(S.posts.filter(p=>p.title.toLowerCase().includes(q.toLowerCase())));
const V={
home:()=>`<h1>Keep every song, and every practice, in one book.</h1><div class="strings"></div><p>Upload your sheet music, practice with a journal beside it, see your time add up, and ask other players for help.</p><a class="btn" href="#signup">Sign up</a> <a class="btn alt" href="#login">Log in</a>`,
signup:()=>auth('Sign up','signup'),login:()=>auth('Log in','login'),
onboarding:()=>{const radio=(n,a)=>a.map(o=>`<label><input type="radio" name="${n}" value="${o}">${o}</label>`).join('');return `<h1>Set up your profile</h1><section><h2>How experienced are you?</h2>${radio('level',LEVEL)}</section><section><h2>What do you want to do?</h2>${GOAL.map(o=>`<label><input type="checkbox" name="goal" value="${o}">${o}</label>`).join('')}</section><section><h2>What do you play?</h2>${radio('guitar',GTR)}</section><button data-a="onboard">Save and continue</button> <a class="btn alt" href="#dashboard">Skip</a>`},
dashboard:()=>{const last=S.songs.find(s=>s.id===S.cur),week=[0,1,2,3,4,5,6].reduce((t,n)=>t+(S.log[day(n)]||0),0),today=(S.log[day()]||0)/60;return `<h1>Dashboard</h1><div class="grid"><section><h2>Last played</h2>${last?`<p>${esc(last.name)}</p><button data-a="play" data-i="${last.id}">Resume practice</button>`:'<p class="mute">Your last song will show here.</p>'}</section><section><h2>Today</h2><p>${today<S.set.goal?Math.ceil(S.set.goal-today)+' minutes to go':'Goal reached'}</p><progress max="${S.set.goal}" value="${today}"></progress><p class="mute">${Math.round(week/60)} min in the last 7 days. ${S.songs.filter(s=>!s.learned).length} songs in progress.</p></section></div><div class="grid"><section><h2>Recently played</h2>${list(S.songs.filter(s=>s.at).sort((a,b)=>b.at-a.at).slice(0,4))}</section><section><h2>Search your library</h2><input id="q" placeholder="Song name" value="${esc(q)}"><div id="res">${found()}</div></section></div><section><h2>New sheet music</h2>${upload}</section>`},
songs:()=>`<h1>Songs</h1><p>${upload}</p><input id="q" placeholder="Search songs" value="${esc(q)}"><section id="res">${found()}</section>`,
play:()=>{const s=song();if(!s)return V.songs();return `<h1>${esc(s.name)}</h1><div class="play"><section class="sheet" id="sheet">Loading sheet music…</section><div><section>${S.set.timer?'<h2 id="clock">0:00</h2>':''}<button data-a="finish">Finish session</button> <button class="alt" data-a="learned">${s.learned?'Move back to learning':'Mark as learned'}</button></section>${survey?`<section><h2>Reflect on this session (optional)</h2><label>Challenges<textarea id="s1"></textarea></label><label>Improvements<textarea id="s2"></textarea></label><label>Practice next<textarea id="s3"></textarea></label><button data-a="reflect">Save reflection</button> <a class="btn alt" href="#dashboard">Skip</a></section>`:''}<section><h2>Journal</h2><textarea id="note" rows="6" placeholder="Notes on this session">${esc(localStorage['draft:'+s.id])}</textarea><button data-a="note">Save note</button> <span class="mute" role="status">${msg}</span><p><button class="alt" data-a="hist">${history_?'Hide':'View all'} journal pages (${s.notes.length})</button></p>${history_?s.notes.map(n=>`<p class="mute">${n.d}</p><p style="white-space:pre-wrap">${esc(n.t)}</p>`).join(''):''}</section></div></div>${S.set.tips?'<details><summary>How does this page work?</summary><p>Read your sheet music on the left. The timer counts while this page is visible. Write notes and press Save note. Press Finish session when you are done.</p></details>':''}`},
community:()=>{const p=S.posts.find(p=>p.id===open);if(p)return `<button class="alt" data-a="back">Back to discussions</button><section><h1>${esc(p.title)}</h1>${p.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}<p>${esc(p.body)}</p><div id="clip"></div></section><h2>Replies</h2>${p.replies.map(r=>`<section><span class="mute">${esc(r.by)}</span><p>${esc(r.t)}</p></section>`).join('')}<textarea id="reply" aria-label="Your reply"></textarea><button data-a="reply">Post reply</button>`;return `<h1>Community</h1><input id="q" placeholder="Search posts by name" value="${esc(q)}"><div id="res">${posts()}</div><section><h2>Start a discussion</h2><input id="pt" placeholder="Title"><textarea id="pb" placeholder="Question or description"></textarea><input id="pg" placeholder="Tags, separated by commas"><label>Audio or video clip (optional)<input type="file" id="pf" accept="audio/*,video/*"></label><button data-a="post">Publish post</button> <span class="mute">${msg}</span></section>`},
profile:()=>{const p=S.profile;return `<h1>Profile</h1><section><label>Biography<textarea id="bio">${esc(p.bio)}</textarea></label>${sel('level','Experience level',LEVEL,p.level)}${sel('guitar','Guitar type',GTR,p.guitar)}${sel('style','Playing style',STYLE,p.style)}${sel('goal','Learning goal',GOAL,p.goal)}<button data-a="profile">Save profile</button> <span class="mute">${msg}</span></section><h2>Your posts</h2>${postList(S.posts.filter(p=>p.mine))}`},
preferences:()=>{const c=(k,l)=>`<label class="row"><span>${l}</span><input type="checkbox" data-k="${k}" ${S.set[k]?'checked':''}></label>`;return `<h1>Settings</h1><section>${c('dark','Dark mode')}${c('survey','Reflection survey after sessions')}${c('timer','Show practice timer')}${c('tips','Show “How does this page work?”')}${c('left','Put sidebar on the left')}<label>Daily practice goal (minutes)<input type="number" min="5" max="600" data-k="goal" value="${S.set.goal}"></label><button class="alt" data-a="logout">Log out</button></section>`}};
function auth(t,a){return `<h1>${t}</h1><section style="max-width:400px"><p class="mute">Passwords need at least 8 characters.</p><label>Email<input id="em" type="email"></label><label>Password<input id="pw" type="password"></label><button data-a="${a}">${t}</button> <span class="mute" role="alert">${msg}</span></section><a href="#${a==='login'?'signup':'login'}" style="color:var(--main)">${a==='login'?'Create an account':'I already have an account'}</a>`}
const route=()=>{let r=location.hash.slice(1);if(!V[r])r='home';if(!S.in&&!['signup','login'].includes(r))r='home';return r};
function render(){const r=route(),s=S.set;if(s.dark!==undefined)document.documentElement.dataset.theme=s.dark?'dark':'light';
$('shell').className=s.left?'left':'';
const nav=S.in&&r!=='onboarding'?'<nav>'+[['dashboard','Dashboard'],['songs','Songs'],['community','Community'],['profile','Profile'],['preferences','Settings']].map(([h,l])=>`<a href="#${h}" class="${h===r?'on':''}">${l}</a>`).join('')+'</nav>':'';
$('shell').innerHTML=nav+'<main>'+V[r]()+'</main>';
if(r==='play'&&song())sheet(cur);
if(r==='community'&&open)clip(open)}
async function sheet(id){const f=await get(`/songs/${id}/file`),el=$('sheet');if(!el||cur!==id)return;if(!f){el.textContent='This file isn’t in this browser. Add it again from Songs.';return}
try{if(f.type.startsWith('image/')){el.innerHTML=`<img alt="Sheet music" src="${await url(f)}">`;return}
const d=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;el.textContent='';
for(let i=1;i<=d.numPages;i++){const p=await d.getPage(i),vp=p.getViewport({scale:1.6}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;el.append(c);await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise}}catch(e){el.textContent='Couldn’t open this file. Try another PDF or image.'}}
async function clip(id){const f=await get(`/posts/${id}/clip`),el=$('clip');if(!f||!el)return;const t=f.type.startsWith('video')?'video':'audio';el.innerHTML=`<${t} class="media" controls src="${await url(f)}"></${t}>`}
const go=h=>{if(location.hash==='#'+h)render();else location.hash=h};
let secs=0;
const toast=m=>{const d=document.createElement('div');d.textContent=m;d.setAttribute('role','alert');d.style.cssText='position:fixed;bottom:20px;left:20px;background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:6px';document.body.append(d);setTimeout(()=>d.remove(),4000)};
async function load(){if(!localStorage.token)return;const me=await api('/me');Object.assign(S,me,{in:true,cur,set:{...DEF,...me.set},posts:await api('/posts')})}
const refresh=async()=>{await load();render()};
const addNote=text=>api(`/songs/${cur}/notes`,{method:'POST',body:{text,date:new Date().toLocaleString()}});
async function enter(kind,next){const r=await api('/auth/'+kind,{method:'POST',body:{email:v('em'),password:$('pw').value}});localStorage.token=r.token;await load();go(next)}
const A={
signup:()=>enter('signup','onboarding'),login:()=>enter('login','dashboard'),
async onboard(){const g=n=>[...document.querySelectorAll(`[name=${n}]:checked`)].map(e=>e.value);Object.assign(S.profile,{level:g('level')[0],goal:g('goal')[0],goals:g('goal'),guitar:g('guitar')[0]});await api('/profile',{method:'PUT',body:S.profile});go('dashboard')},
async play(i){cur=S.cur=localStorage.cur=i;song().at=Date.now();secs=0;survey=history_=false;go('play');await api('/songs/'+i,{method:'PATCH',body:{at:song().at}})},
async note(){const t=v('note');if(!t)return;await addNote(t);delete localStorage['draft:'+cur];msg='Saved';await refresh()},
hist(){history_=!history_;render()},
async learned(){await api('/songs/'+cur,{method:'PATCH',body:{learned:!song().learned}});await refresh()},
finish(){flush();if(S.set.survey){survey=true;render()}else go('dashboard')},
async reflect(){const t=[['Challenges','s1'],['Improvements','s2'],['Next','s3']].filter(x=>v(x[1])).map(x=>x[0]+': '+v(x[1])).join('\n');if(t){await addNote(t);await load()}survey=false;go('dashboard')},
async post(){const f=new FormData();f.append('title',v('pt'));f.append('body',v('pb'));f.append('tags',v('pg'));if($('pf').files[0])f.append('clip',$('pf').files[0]);await api('/posts',{method:'POST',body:f});msg='Published';await refresh()},
view(i){open=i;q='';go('community')},back(){open=null;render()},
async reply(){const text=v('reply');if(!text)return;await api(`/posts/${open}/replies`,{method:'POST',body:{text}});await refresh()},
async profile(){for(const k of['bio','level','guitar','style','goal'])S.profile[k]=v(k);await api('/profile',{method:'PUT',body:S.profile});msg='Saved';render()},
logout(){localStorage.clear();location.hash='';location.reload()}};
addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)Promise.resolve(A[b.dataset.a](b.dataset.i)).catch(x=>toast(x.message))});
addEventListener('input',e=>{const t=e.target;if(t.id==='q'){q=t.value;$('res').innerHTML=route()==='community'?posts():found()}if(t.id==='note')localStorage['draft:'+cur]=t.value});
addEventListener('change',async e=>{const t=e.target,k=t.dataset.k;try{if(k){S.set[k]=t.type==='checkbox'?t.checked:Math.min(600,Math.max(5,+t.value||20));render();await api('/settings',{method:'PUT',body:S.set})}
if(t.id==='up'){for(const file of t.files){const f=new FormData();f.append('name',file.name.replace(/\.\w+$/,''));f.append('file',file);await api('/songs',{method:'POST',body:f})}await refresh()}}catch(x){toast(x.message)}});
addEventListener('hashchange',()=>{msg='';q='';if(route()!=='community')open=null;render()});
let unsent=0;
function flush(){if(!unsent)return;const seconds=unsent;unsent=0;api('/practice',{method:'POST',body:{day:day(),seconds}}).catch(()=>unsent+=seconds)}
addEventListener('hashchange',flush);
setInterval(()=>{if(route()!=='play'||!song()||survey||document.hidden)return;secs++;S.log[day()]=(S.log[day()]||0)+1;if(++unsent>=10)flush();const c=$('clock');if(c)c.textContent=Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')},1000);
load().catch(()=>localStorage.removeItem('token')).finally(render);
