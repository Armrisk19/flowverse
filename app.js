const $ = (s, p=document) => p.querySelector(s);
const $$ = (s, p=document) => [...p.querySelectorAll(s)];
const store = {
  points: Number(localStorage.getItem('flow_points') || 1280),
  streak: Number(localStorage.getItem('flow_streak') || 7),
  liked: new Set(JSON.parse(localStorage.getItem('flow_likes') || '[]')),
  following: new Set(JSON.parse(localStorage.getItem('flow_following') || '["Maya V","Juno Beats"]')),
  view: 'home', recording:false, recorder:null, chunks:[], seconds:0, timer:null
};
const posts = [
  {id:'p1',user:'Maya V',initials:'MV',meta:'Atlanta · 8m',title:'MIDNIGHT SIGNAL',subtitle:'Open verse · 24 seconds left',caption:'Who can finish this hook? Best verse gets 5,000 FLOW Points. #OpenVerse #RnB',media:'',likes:248,comments:61,shares:34},
  {id:'p2',user:'Juno Beats',initials:'JB',meta:'Phoenix · 21m',title:'NEON RUNNER',subtitle:'Beat challenge · 138 BPM',caption:'Made this completely on my phone. Tap remix and show me what you hear. #ProducerChallenge',media:'alt',likes:721,comments:93,shares:118},
  {id:'p3',user:'Flow Control',initials:'FC',meta:'Creator Spotlight · 1h',title:'NO CEILING',subtitle:'New release · Visualizer',caption:'Create. Challenge. Share. Earn. Welcome to the next music network. #FLOWVERSE',media:'third',likes:1198,comments:214,shares:302}
];
const challenges=[
  {name:'Finish the Hook',desc:'Add a 20-second verse',reward:'5,000 points',players:'412 joined'},
  {name:'One-Take Friday',desc:'No edits. One take.',reward:'2,500 points',players:'1.2K joined'},
  {name:'XCN Creator Quest',desc:'Create an Onyx anthem',reward:'Sponsored XCN pool',players:'188 joined'}
];
const features=[
  ['🎙️','Studio','Record vocals, upload beats, apply presets and publish.'],['✂️','ClipForge','Turn songs into vertical lyric clips and visualizers.'],['⚔️','Open Battles','Challenge artists and let the community vote.'],['🤝','Collab Match','Find creators by genre, skill, timezone and vibe.'],['🫧','Circles','Private groups for artists, fans, teams and local scenes.'],['📡','Live Rooms','Audio rooms, listening parties and live feedback.'],['🧠','Creator Copilot','Hooks, captions, release plans and improvement tips.'],['🛡️','Trust Layer','Originality labels, reporting, moderation and anti-spam.']
];
function persist(){localStorage.setItem('flow_points',store.points);localStorage.setItem('flow_likes',JSON.stringify([...store.liked]));localStorage.setItem('flow_following',JSON.stringify([...store.following]));}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}
function setView(view){store.view=view;$$('.nav-item').forEach(x=>x.classList.toggle('active',x.dataset.view===view));render();scrollTo({top:0,behavior:'smooth'})}
function wave(){return `<div class="wave">${Array.from({length:24},(_,i)=>`<i style="height:${28+(i*19)%95}px;animation-delay:${(i%7)*.09}s"></i>`).join('')}</div>`}
function postCard(p){const liked=store.liked.has(p.id);return `<article class="card"><div class="post-head"><div class="avatar">${p.initials}</div><div class="grow"><div class="name">${p.user} <span class="verified">◆</span></div><div class="meta">${p.meta}</div></div><button class="more" data-report="${p.id}">•••</button></div><div class="media ${p.media}">${wave()}<div class="media-copy"><div class="eyebrow">FLOWVERSE ORIGINAL</div><h3>${p.title}</h3><p>${p.subtitle}</p></div><button class="play" data-play="${p.id}">▶</button></div><div class="post-body"><div class="post-actions"><button class="action ${liked?'liked':''}" data-like="${p.id}">${liked?'♥':'♡'} ${p.likes+(liked?1:0)}</button><button class="action" data-comment="${p.id}">◌ ${p.comments}</button><button class="action" data-share="${p.id}">↗ ${p.shares}</button><button class="action" data-remix="${p.id}">＋ Remix</button></div><div class="caption"><strong>${p.user}</strong> ${p.caption.replace(/#\w+/g,m=>`<span class="tag">${m}</span>`)}</div></div></article>`}
function home(){return `<section class="screen"><div class="hero"><div class="eyebrow">THE CREATOR ECONOMY, EVOLVED</div><h1>Make something people can’t stop sharing.</h1><p>Record music, start challenges, generate viral clips, grow a real community and earn rewards from one profile.</p><div class="row gap wrap"><button class="primary" data-view="create">Create now</button><button class="ghost" data-action="install">Install app</button></div></div><div class="section-head"><h2>Live circles</h2><button data-view="discover">Explore</button></div><div class="stories">${['Your Story','Rap Lab','R&B Nights','Beat Club','XCN Creators','AZ Scene'].map((x,i)=>`<div class="story" data-circle="${x}"><div class="story-ring"><div class="story-inner">${i?x.split(' ').map(a=>a[0]).join('').slice(0,2):'＋'}</div></div><small>${x}</small></div>`).join('')}</div><div class="section-head"><h2>Trending challenges</h2><button data-view="discover">See all</button></div><div class="challenge-strip">${challenges.map(c=>`<div class="challenge"><div class="eyebrow">LIVE CHALLENGE</div><strong>${c.name}</strong><div class="meta">${c.desc} · ${c.players}</div><p class="reward">✧ ${c.reward}</p><button class="primary" data-action="join">Join challenge</button></div>`).join('')}</div><div class="section-head"><h2>For you</h2><button data-action="feed">Tune feed</button></div>${posts.map(postCard).join('')}</section>`}
function discover(){return `<section class="screen"><div class="searchbar"><input class="field" id="discoverSearch" placeholder="Search creators, songs, beats, circles…"><button class="primary" data-action="search">Search</button></div><div class="row gap wrap">${['For You','Music','Challenges','Creators','Local','XCN','Live'].map((x,i)=>`<button class="pill ${i===0?'active':''}">${x}</button>`).join('')}</div><div class="section-head"><h2>What makes FLOWVERSE different</h2></div><div class="grid">${features.map(f=>`<div class="feature"><div class="feature-icon">${f[0]}</div><h3>${f[1]}</h3><p>${f[2]}</p></div>`).join('')}</div><div class="section-head"><h2>Rising creators</h2></div>${['Kira Sol','Aries FM','Nova Saint','Rio Waves'].map((n,i)=>`<div class="task"><div class="avatar">${n.split(' ').map(x=>x[0]).join('')}</div><div class="grow"><strong>${n}</strong><div class="meta">${['Melodic rap · Atlanta','Producer · Miami','R&B · New York','Singer · Los Angeles'][i]}</div></div><button class="pill" data-follow="${n}">${store.following.has(n)?'Following':'Follow'}</button></div>`).join('')}</section>`}
function create(){return `<section class="screen"><div class="section-head"><div><div class="eyebrow">CREATE HUB</div><h2>What are we making?</h2></div></div><div class="grid"><button class="feature" data-create="record"><div class="feature-icon">🎙️</div><h3>Record</h3><p>Capture vocals or a freestyle from your phone.</p></button><button class="feature" data-create="upload"><div class="feature-icon">⬆️</div><h3>Upload</h3><p>Publish audio, video, a beat or artwork.</p></button><button class="feature" data-create="clip"><div class="feature-icon">✂️</div><h3>ClipForge</h3><p>Create a lyric clip, teaser or visualizer.</p></button><button class="feature" data-create="challenge"><div class="feature-icon">⚔️</div><h3>Challenge</h3><p>Launch an open verse, remix or battle.</p></button></div><div class="section-head"><h2>Quick post</h2></div><div class="card composer"><textarea id="quickPost" placeholder="Share an update, lyric, idea or question…"></textarea><div class="row gap wrap" style="margin-top:10px"><button class="pill">🖼 Photo</button><button class="pill">🎵 Audio</button><button class="pill">📊 Poll</button><button class="primary" data-action="post" style="margin-left:auto">Post</button></div></div><div class="section-head"><h2>Free creator tools</h2></div>${[['Hook Generator','Turn a concept into three original hook directions.'],['Release Planner','Build a 7-day launch schedule around your song.'],['Caption Lab','Write platform-specific captions without copying spam.'],['Collab Finder','Match with creators whose skills complement yours.']].map(x=>`<div class="task"><div class="task-icon">✦</div><div class="grow"><strong>${x[0]}</strong><div class="meta">${x[1]}</div></div><button class="pill" data-tool="${x[0]}">Open</button></div>`).join('')}</section>`}
function rewards(){const tasks=[['Daily check-in','Return each day to grow your streak','+50',true],['Post an original','Publish audio, video or a creator update','+100',false],['Join an open verse','Create a real response to a challenge','+150',false],['Invite an active creator','Reward unlocks after meaningful activity','+500',false],['Complete Onyx basics','Learn how XCN and wallets work','+250',false]];return `<section class="screen"><div class="reward-card"><div class="eyebrow">FLOW POINTS</div><div class="balance">${store.points.toLocaleString()} ✧</div><p>Level 8 · Signal Creator</p><div class="progress"><span style="width:64%"></span></div><div class="meta" style="margin-top:8px">720 points until Level 9</div></div><div class="stats"><div class="stat"><strong>${store.streak}</strong><small>day streak</small></div><div class="stat"><strong>14</strong><small>badges</small></div><div class="stat"><strong>#382</strong><small>weekly rank</small></div></div><div class="section-head"><h2>Today’s missions</h2><button data-action="rules">Reward rules</button></div>${tasks.map((t,i)=>`<div class="task"><div class="task-icon">${t[3]?'✓':'✧'}</div><div class="grow"><strong>${t[0]}</strong><div class="meta">${t[1]}</div></div><button class="pill" ${t[3]?'disabled':''} data-task="${i}">${t[3]?'Done':t[2]}</button></div>`).join('')}<div class="section-head"><h2>Reward integrity</h2></div><div class="card" style="padding:18px"><strong>Real contribution earns more.</strong><p class="bio">FLOWVERSE scores originality, completion, legitimate engagement and community value. Repetitive posting and referral spam do not increase ranking. Sponsored XCN prizes are shown separately with clear eligibility and pool rules.</p></div></section>`}
function profile(){return `<section class="screen"><div class="profile-cover"><div class="profile-avatar">FC</div></div><div class="profile-info"><div class="row"><div class="grow"><h1>Flow Control <span class="verified">◆</span></h1><div class="meta">@flowcontrol · Artist · Founder</div></div><button class="ghost" data-action="edit">Edit profile</button></div><p class="bio">Building the future of creator-owned social music. Create → Challenge → Share → Earn.</p><div class="row gap wrap"><span class="pill">📍 Arizona</span><span class="pill">🎵 Melodic Rap</span><span class="pill">◈ XCN Creator</span></div><div class="stats"><div class="stat"><strong>18.4K</strong><small>followers</small></div><div class="stat"><strong>432</strong><small>following</small></div><div class="stat"><strong>1.7M</strong><small>plays</small></div></div><div class="tabs"><button class="pill active">Posts</button><button class="pill">Music</button><button class="pill">Challenges</button><button class="pill">Clips</button><button class="pill">Collectibles</button></div><div class="mini-grid">${Array.from({length:9},(_,i)=>`<div class="mini-media" style="filter:hue-rotate(${i*28}deg)"></div>`).join('')}</div></div></section>`}
function messages(){return `<section class="screen"><div class="section-head"><h2>Messages</h2><button data-action="new-message">New</button></div>${[['Maya V','Your open verse is crazy 🔥','2m',1],['Juno Beats','I sent the stems.','18m',1],['Rap Lab Circle','Nova: room starts in 10','1h',1],['Kira Sol','Let’s drop it Friday.','3h',0]].map(m=>`<div class="message ${m[3]?'unread':''}"><div class="avatar">${m[0].split(' ').map(x=>x[0]).join('').slice(0,2)}</div><div class="grow"><div class="row"><strong class="grow">${m[0]}</strong><span class="meta">${m[2]}</span></div><div class="meta">${m[1]}</div></div>${m[3]?'<span class="online"></span>':''}</div>`).join('')}</section>`}
function render(){const views={home,discover,create,rewards,profile,messages};$('#app').innerHTML=(views[store.view]||home)();bind()}
function modal(title,body){$('#modalRoot').innerHTML=`<div class="modal-backdrop"><div class="modal"><button class="close" data-close>×</button><h2>${title}</h2>${body}</div></div>`;bind()}
function openStudio(){modal('Mobile Studio',`<div class="studio"><div class="recorder"><button class="record-btn" id="recordBtn" aria-label="Record"></button><div class="timer" id="timer">00:00</div><div class="meta">Tap to start recording</div></div><audio id="playback" controls style="width:100%;margin-top:14px;display:none"></audio><div class="control"><label><span>Beat volume</span><span>72%</span></label><input type="range" value="72"></div><div class="control"><label><span>Vocal presence</span><span>64%</span></label><input type="range" value="64"></div><div class="row gap wrap"><button class="pill">Clean</button><button class="pill active">Flow Air</button><button class="pill">Warm</button><button class="pill">Wide</button></div><button class="primary" style="width:100%;margin-top:18px" data-action="save-draft">Save draft</button></div>`)}
function openClip(){modal('ClipForge Lite',`<p class="bio">Turn your song into a share-ready vertical visualizer using free browser rendering.</p><label class="meta">Clip title</label><input class="field" value="MIDNIGHT SIGNAL" style="margin:7px 0 13px"><label class="meta">Style</label><div class="row gap wrap" style="margin:8px 0 18px"><button class="pill active">Waveform</button><button class="pill">Lyrics</button><button class="pill">Cover motion</button></div><div class="media alt" style="height:310px;border-radius:20px">${wave()}<div class="media-copy"><div class="eyebrow">NEW RELEASE</div><h3>MIDNIGHT SIGNAL</h3><p>@flowcontrol</p></div></div><button class="primary" style="width:100%;margin-top:14px" data-action="render-clip">Generate preview</button>`)}
function openChallenge(){modal('Launch a Challenge',`<input class="field" placeholder="Challenge name" value="Finish My Hook"><textarea class="field" style="height:95px;margin-top:10px" placeholder="Instructions">Add your best 20-second verse. Keep it original.</textarea><div class="row gap" style="margin-top:10px"><select class="field"><option>Open Verse</option><option>Remix</option><option>Beat Battle</option><option>One Take</option></select><input class="field" placeholder="Deadline" type="date"></div><input class="field" style="margin-top:10px" placeholder="Reward" value="5,000 FLOW Points"><button class="primary" style="width:100%;margin-top:14px" data-action="publish-challenge">Publish challenge</button>`)}
async function toggleRecord(){const btn=$('#recordBtn');if(!store.recording){try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});store.chunks=[];store.recorder=new MediaRecorder(stream);store.recorder.ondataavailable=e=>store.chunks.push(e.data);store.recorder.onstop=()=>{const blob=new Blob(store.chunks,{type:store.recorder.mimeType});const audio=$('#playback');audio.src=URL.createObjectURL(blob);audio.style.display='block';stream.getTracks().forEach(t=>t.stop())};store.recorder.start();store.recording=true;store.seconds=0;btn.classList.add('recording');store.timer=setInterval(()=>{store.seconds++;const m=String(Math.floor(store.seconds/60)).padStart(2,'0'),s=String(store.seconds%60).padStart(2,'0');$('#timer').textContent=`${m}:${s}`},1000)}catch(e){toast('Microphone permission is needed to record.')}}else{store.recorder.stop();store.recording=false;clearInterval(store.timer);btn.classList.remove('recording');toast('Recording ready to review')}}
function bind(){
  $$('[data-view]').forEach(b => b.onclick = () => setView(b.dataset.view));
  $$('[data-like]').forEach(b => b.onclick = () => {
    const id=b.dataset.like;
    store.liked.has(id) ? store.liked.delete(id) : store.liked.add(id);
    persist(); render();
  });
  $$('[data-follow]').forEach(b => b.onclick = () => {
    const n=b.dataset.follow;
    store.following.has(n) ? store.following.delete(n) : store.following.add(n);
    persist(); render();
  });
  $$('[data-share]').forEach(b => b.onclick = async () => {
    const data={title:'FLOWVERSE',text:'Check out this creator challenge on FLOWVERSE',url:location.href};
    try {
      if(navigator.share) await navigator.share(data);
      else await navigator.clipboard.writeText(location.href);
      toast('Share link ready');
    } catch(e) {}
  });
  $$('[data-remix]').forEach(b => b.onclick=openStudio);
  $$('[data-play]').forEach(b => b.onclick=()=>toast('Preview playing'));
  $$('[data-report]').forEach(b => b.onclick=()=>modal('Post options','<button class="ghost" style="width:100%" data-action="not-interested">Not interested</button><button class="ghost" style="width:100%;margin-top:8px" data-action="report">Report or block</button>'));
  $$('[data-circle]').forEach(b => b.onclick=()=>toast(`${b.dataset.circle} room opened`));
  $$('[data-create]').forEach(b => b.onclick=()=>{
    const actions={
      record:openStudio,
      clip:openClip,
      challenge:openChallenge,
      upload:()=>modal('Upload creation','<input class="field" type="file" accept="audio/*,video/*,image/*"><p class="meta">Audio, video and artwork are supported in this prototype.</p><button class="primary" style="width:100%" data-action="upload-file">Continue</button>')
    };
    actions[b.dataset.create]?.();
  });
  $$('[data-tool]').forEach(b => b.onclick=()=>modal(b.dataset.tool,`<p class="bio">This creator tool is included in the free product roadmap and connected to your drafts, profile and analytics.</p><textarea class="field" style="height:120px" placeholder="Describe what you are creating…"></textarea><button class="primary" style="width:100%;margin-top:12px" data-action="generate">Generate ideas</button>`));
  $$('[data-task]').forEach(b => b.onclick=()=>{
    store.points += Number(b.textContent.replace(/\D/g,''));
    persist(); toast('Mission reward added'); render();
  });
  $$('[data-action]').forEach(b => b.onclick=async()=>{
    const a=b.dataset.action;
    if(a==='join') { store.points+=25; persist(); toast('Challenge joined · +25 welcome points'); }
    if(a==='post') {
      const q=$('#quickPost');
      if(q && q.value.trim()) { store.points+=100; persist(); q.value=''; toast('Posted · +100 points'); }
    }
    if(a==='install') {
      if(window.deferredPrompt) window.deferredPrompt.prompt();
      else modal('Install FLOWVERSE','<p class="bio"><strong>iPhone:</strong> Open in Safari, tap Share, then Add to Home Screen.</p><p class="bio"><strong>Android:</strong> Open the browser menu and tap Install App or Add to Home Screen.</p>');
    }
    const messages={
      'save-draft':'Draft saved locally','render-clip':'Preview generated','publish-challenge':'Challenge published',
      'upload-file':'Upload prepared','generate':'Creator ideas generated','not-interested':'Feed preference updated',
      'report':'Safety tools opened','new-message':'New message composer opened','edit':'Profile editor opened',
      'rules':'Transparent reward rules opened','feed':'Feed controls opened','search':'Search completed'
    };
    if(messages[a]) toast(messages[a]);
    if(['publish-challenge','upload-file'].includes(a)) $('#modalRoot').innerHTML='';
  });
  $$('[data-close]').forEach(b => b.onclick=()=>$('#modalRoot').innerHTML='');
  const rb=$('#recordBtn'); if(rb) rb.onclick=toggleRecord;
  const sb=$('#searchBtn'); if(sb) sb.onclick=()=>setView('discover');
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.deferredPrompt=e});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
