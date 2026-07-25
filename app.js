const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

const store = {
  points: Number(localStorage.getItem('flow_points') || 1280),
  streak: Number(localStorage.getItem('flow_streak') || 7),
  liked: new Set(JSON.parse(localStorage.getItem('flow_likes') || '[]')),
  saved: new Set(JSON.parse(localStorage.getItem('flow_saved') || '[]')),
  following: new Set(JSON.parse(localStorage.getItem('flow_following') || '["Maya V","Juno Beats"]')),
  claimed: new Set(JSON.parse(localStorage.getItem('flow_claimed') || '[]')),
  customPosts: JSON.parse(localStorage.getItem('flow_custom_posts') || '[]'),
  feedMode: localStorage.getItem('flow_feed_mode') || 'for-you',
  view: 'home',
  recording: false,
  recorder: null,
  chunks: [],
  seconds: 0,
  timer: null
};

const posts = [
  {id:'p1',user:'Maya V',initials:'MV',meta:'Atlanta · 8m',title:'MIDNIGHT SIGNAL',subtitle:'Open verse · 24 seconds left',caption:'Who can finish this hook? Best verse gets 5,000 FLOW Points. #OpenVerse #RnB',media:'',likes:248,comments:61,shares:34,type:'Open verse'},
  {id:'p2',user:'Juno Beats',initials:'JB',meta:'Phoenix · 21m',title:'NEON RUNNER',subtitle:'Beat challenge · 138 BPM',caption:'Made this completely on my phone. Tap remix and show me what you hear. #ProducerChallenge #PhoneMade',media:'alt',likes:721,comments:93,shares:118,type:'Beat challenge'},
  {id:'p3',user:'Flow Control',initials:'FC',meta:'Creator Spotlight · 1h',title:'NO CEILING',subtitle:'New release · Visualizer',caption:'Create. Challenge. Share. Earn. Welcome to the next music network. #FLOWVERSE',media:'third',likes:1198,comments:214,shares:302,type:'New release'}
];

const challenges = [
  {name:'Finish the Hook',desc:'Add a 20-second verse',reward:'5,000 points',players:'412 joined'},
  {name:'One-Take Friday',desc:'No edits. One take.',reward:'2,500 points',players:'1.2K joined'},
  {name:'XCN Creator Quest',desc:'Create an Onyx anthem',reward:'Sponsored XCN pool',players:'188 joined'}
];

const features = [
  ['🎙','Studio','Record vocals, upload beats, use presets and publish from your phone.'],
  ['✦','ClipForge','Turn songs into lyric clips and vertical visualizers.'],
  ['⚔','Open Battles','Launch challenges and let the community respond and vote.'],
  ['◎','Collab Match','Find creators by genre, role, timezone and creative goals.'],
  ['◌','Circles','Build private groups for artists, fans, teams and local scenes.'],
  ['◉','Live Rooms','Run listening parties, feedback sessions and creator talks.'],
  ['◇','Creator Copilot','Get help with hooks, captions, release plans and ideas.'],
  ['✓','Trust Layer','Originality labels, moderation, reporting and anti-spam tools.']
];

function persist(){
  localStorage.setItem('flow_points', store.points);
  localStorage.setItem('flow_streak', store.streak);
  localStorage.setItem('flow_likes', JSON.stringify([...store.liked]));
  localStorage.setItem('flow_saved', JSON.stringify([...store.saved]));
  localStorage.setItem('flow_following', JSON.stringify([...store.following]));
  localStorage.setItem('flow_claimed', JSON.stringify([...store.claimed]));
  localStorage.setItem('flow_custom_posts', JSON.stringify(store.customPosts));
  localStorage.setItem('flow_feed_mode', store.feedMode);
}

function escapeHTML(value=''){
  return value.replace(/[&<>'"]/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[character]));
}

function toast(message){
  const element = $('#toast');
  element.textContent = message;
  element.classList.add('show');
  clearTimeout(window.flowToastTimer);
  window.flowToastTimer = setTimeout(() => element.classList.remove('show'), 2200);
}

function setView(view){
  store.view = view;
  $$('.nav-item,.side-item').forEach(item => item.classList.toggle('active', item.dataset.view === view));
  render();
  window.scrollTo({top:0, behavior:'smooth'});
}

function wave(){
  return `<div class="wave" aria-hidden="true">${Array.from({length:24},(_,index)=>`<i style="height:${28+(index*19)%95}px;animation-delay:${(index%7)*.09}s"></i>`).join('')}</div>`;
}

function postCard(post){
  const liked = store.liked.has(post.id);
  const saved = store.saved.has(post.id);
  const custom = Boolean(post.custom);
  return `<article class="card">
    <div class="post-head">
      <div class="avatar">${post.initials}</div>
      <div class="grow"><div class="name">${escapeHTML(post.user)} <span class="verified">◆</span></div><div class="meta">${escapeHTML(post.meta)}</div></div>
      <button class="more" data-report="${post.id}" aria-label="Post options">•••</button>
    </div>
    ${custom ? `<div class="post-body"><div class="eyebrow">CREATOR UPDATE</div><div class="caption custom-caption">${escapeHTML(post.caption)}</div></div>` : `<div class="media ${post.media}">${wave()}<div class="media-copy"><div class="eyebrow">FLOWVERSE ORIGINAL</div><h3>${escapeHTML(post.title)}</h3><p>${escapeHTML(post.subtitle)}</p></div><button class="play" data-play="${post.id}" aria-label="Play ${escapeHTML(post.title)}">▶</button></div>`}
    <div class="post-body">
      <div class="post-actions">
        <button class="action ${liked?'liked':''}" data-like="${post.id}">${liked?'♥':'♡'} ${post.likes+(liked?1:0)}</button>
        <button class="action" data-comment="${post.id}">◌ ${post.comments}</button>
        <button class="action" data-share="${post.id}">↗ ${post.shares}</button>
        ${custom ? '' : `<button class="action" data-remix="${post.id}">＋ Remix</button>`}
        <button class="action ${saved?'liked':''}" data-save="${post.id}" aria-label="Save post">${saved?'◆':'◇'}</button>
      </div>
      ${custom ? '' : `<div class="caption"><strong>${escapeHTML(post.user)}</strong> ${post.caption.replace(/#\w+/g,match=>`<span class="tag">${match}</span>`)}</div>`}
      <div class="engagement-note"><span>◉</span><span>Original content · Community activity verified</span></div>
    </div>
  </article>`;
}

function home(){
  const visiblePosts = store.feedMode === 'following'
    ? [...store.customPosts, ...posts].filter(post => post.user === 'Flow Control' || store.following.has(post.user))
    : [...store.customPosts, ...posts];

  return `<section class="screen">
    <div class="hero">
      <div class="hero-layout">
        <div class="hero-copy">
          <div class="eyebrow">WELCOME TO YOUR CREATOR UNIVERSE</div>
          <h1>Create the sound. Start the wave. Own your world.</h1>
          <p>Record music, launch challenges, create shareable clips, meet collaborators and grow one connected creator identity.</p>
          <div class="row gap wrap"><button class="primary hero-primary" data-view="create">Start creating</button><button class="ghost" data-action="how-it-works">Take the tour</button></div>
          <div class="hero-trust"><span>Free to begin</span><span>No download</span><span>Mobile ready</span></div>
        </div>
        <button class="hero-portal" data-view="create" aria-label="Open the FLOWVERSE create hub">
          <span class="portal-ring portal-ring-one"></span>
          <span class="portal-ring portal-ring-two"></span>
          <span class="portal-core"></span>
          <span class="fv-logo fv-logo-hero" aria-hidden="true">
            <span class="fv-ring"></span>
            <span class="fv-letter fv-f">F</span>
            <span class="fv-letter fv-v">V</span>
            <span class="fv-spark spark-one"></span>
            <span class="fv-spark spark-two"></span>
            <span class="fv-spark spark-three"></span>
          </span>
          <small>ENTER CREATE MODE</small>
        </button>
      </div>
      <div class="hero-stats"><div><strong>24/7</strong><small>Creator activity</small></div><div><strong>One identity</strong><small>Music, clips and community</small></div><div><strong>Free tools</strong><small>Built for mobile creators</small></div></div>
    </div>

    <div class="creator-status-panel">
      <div class="status-live"><span></span> CREATOR UNIVERSE LIVE</div>
      <div class="status-copy"><strong>Your next move</strong><small>Record a 20-second idea or join a challenge.</small></div>
      <button class="pill active" data-create="record">Record now</button>
    </div>

    <div class="searchbar home-search"><input class="field" id="homeSearch" placeholder="Search creators, songs, beats or circles…"><button class="primary" data-action="home-search">Explore</button></div>

    <div class="section-head"><div><h2>Quick start</h2><div class="section-sub">Jump directly into the most useful tools.</div></div><button data-view="create">Open create hub</button></div>
    <div class="grid quick-grid">
      <button class="feature compact" data-create="record"><div class="feature-icon">🎙</div><h3>Record</h3><p>Capture vocals fast.</p></button>
      <button class="feature compact" data-create="clip"><div class="feature-icon">✦</div><h3>Make clip</h3><p>Turn audio into video.</p></button>
      <button class="feature compact" data-create="challenge"><div class="feature-icon">⚔</div><h3>Challenge</h3><p>Launch an open verse.</p></button>
      <button class="feature compact" data-view="discover"><div class="feature-icon">◎</div><h3>Find people</h3><p>Meet collaborators.</p></button>
    </div>

    <div class="section-head"><h2>Live circles</h2><button data-view="discover">Explore</button></div>
    <div class="stories">${['Your Story','Rap Lab','R&B Nights','Beat Club','XCN Creators','AZ Scene'].map((name,index)=>`<button class="story" data-circle="${name}"><div class="story-ring"><div class="story-inner">${index?name.split(' ').map(part=>part[0]).join('').slice(0,2):'＋'}</div></div><small>${name}</small></button>`).join('')}</div>

    <div class="section-head"><div><h2>Trending challenges</h2><div class="section-sub">Join something active and make it your own.</div></div><button data-view="discover">See all</button></div>
    <div class="challenge-strip">${challenges.map(challenge=>`<div class="challenge"><div class="eyebrow">LIVE CHALLENGE</div><strong>${challenge.name}</strong><div class="meta">${challenge.desc} · ${challenge.players}</div><p class="reward">✧ ${challenge.reward}</p><button class="primary" data-action="join">Join challenge</button></div>`).join('')}</div>

    <div class="feed-controls"><div class="feed-tabs"><button class="feed-tab ${store.feedMode==='for-you'?'active':''}" data-feed-mode="for-you">For you</button><button class="feed-tab ${store.feedMode==='following'?'active':''}" data-feed-mode="following">Following</button></div><button class="ghost" data-action="feed">Tune feed</button></div>
    ${visiblePosts.length ? visiblePosts.map(postCard).join('') : `<div class="side-card"><strong>Your following feed is getting started.</strong><p class="bio">Follow creators in Discover to fill this feed with music, challenges and updates.</p><button class="primary" data-view="discover">Find creators</button></div>`}
  </section>`;
}

function discover(){
  return `<section class="screen">
    <div class="searchbar"><input class="field" id="discoverSearch" placeholder="Search creators, music, beats, circles…"><button class="primary" data-action="search">Search</button></div>
    <div class="row gap wrap">${['For You','Music','Challenges','Creators','Local','XCN','Live'].map((label,index)=>`<button class="pill ${index===0?'active':''}" data-filter="${label}">${label}</button>`).join('')}</div>

    <div class="section-head"><div><h2>Made for creator momentum</h2><div class="section-sub">Everything connects instead of living in separate apps.</div></div></div>
    <div class="grid">${features.map(feature=>`<button class="feature" data-feature="${feature[1]}"><div class="feature-icon">${feature[0]}</div><h3>${feature[1]}</h3><p>${feature[2]}</p></button>`).join('')}</div>

    <div class="section-head"><div><h2>Rising creators</h2><div class="section-sub">Fresh talent with strong community activity.</div></div></div>
    ${['Kira Sol','Aries FM','Nova Saint','Rio Waves'].map((name,index)=>`<div class="task"><div class="avatar">${name.split(' ').map(part=>part[0]).join('')}</div><div class="grow"><strong>${name}</strong><div class="meta">${['Melodic rap · Atlanta','Producer · Miami','R&B · New York','Singer · Los Angeles'][index]}</div></div><button class="pill ${store.following.has(name)?'active':''}" data-follow="${name}">${store.following.has(name)?'Following':'Follow'}</button></div>`).join('')}

    <div class="section-head"><div><h2>Collab radar</h2><div class="section-sub">Creators who are ready to work right now.</div></div></div>
    <div class="card composer"><div class="row gap"><div class="avatar">NS</div><div class="grow"><strong>Nova Saint needs a hook writer</strong><div class="meta">R&B · Remote · Demo ready</div></div><button class="primary" data-action="connect">Connect</button></div></div>
  </section>`;
}

function createView(){
  return `<section class="screen">
    <div class="section-head"><div><div class="eyebrow">CREATE HUB</div><h2>What are we making?</h2><div class="section-sub">Start simple. You can add more before publishing.</div></div></div>
    <div class="grid">
      <button class="feature" data-create="record"><div class="feature-icon">🎙</div><h3>Record</h3><p>Capture vocals or a freestyle from your phone.</p></button>
      <button class="feature" data-create="upload"><div class="feature-icon">↑</div><h3>Upload</h3><p>Publish audio, video, a beat or artwork.</p></button>
      <button class="feature" data-create="clip"><div class="feature-icon">✦</div><h3>ClipForge</h3><p>Create a lyric clip, teaser or visualizer.</p></button>
      <button class="feature" data-create="challenge"><div class="feature-icon">⚔</div><h3>Challenge</h3><p>Launch an open verse, remix or battle.</p></button>
    </div>

    <div class="section-head"><div><h2>Quick post</h2><div class="section-sub">Share progress, a lyric, question or idea.</div></div></div>
    <div class="card composer"><textarea id="quickPost" maxlength="500" placeholder="What are you creating today?"></textarea><div class="row gap wrap" style="margin-top:10px"><button class="pill" data-action="attach-photo">▧ Photo</button><button class="pill" data-action="attach-audio">♫ Audio</button><button class="pill" data-action="attach-poll">▤ Poll</button><span class="meta" id="postCount">0/500</span><button class="primary" data-action="post" style="margin-left:auto">Post update</button></div></div>

    <div class="section-head"><div><h2>Free creator tools</h2><div class="section-sub">Helpful tools without paid APIs in the first version.</div></div></div>
    ${[
      ['Hook Generator','Turn a concept into three original hook directions.','◇'],
      ['Release Planner','Build a practical 7-day launch schedule.','▤'],
      ['Caption Lab','Create platform-ready captions and hashtags.','✎'],
      ['Collab Finder','Match with creators whose skills complement yours.','◎']
    ].map(tool=>`<div class="task"><div class="task-icon">${tool[2]}</div><div class="grow"><strong>${tool[0]}</strong><div class="meta">${tool[1]}</div></div><button class="pill" data-tool="${tool[0]}">Open</button></div>`).join('')}
  </section>`;
}

function rewards(){
  const tasks = [
    ['daily','Daily check-in','Return each day to grow your streak','50'],
    ['post','Post an original','Publish audio, video or a creator update','100'],
    ['verse','Join an open verse','Create a meaningful response to a challenge','150'],
    ['invite','Invite an active creator','Reward unlocks after meaningful activity','500'],
    ['onyx','Complete Onyx basics','Learn how XCN and wallets work','250']
  ];
  return `<section class="screen">
    <div class="reward-card"><div class="eyebrow">YOUR CREATOR LEVEL</div><div class="balance">${store.points.toLocaleString()}</div><div class="meta">FLOW Points · Level 4 · ${store.streak}-day streak</div><div class="progress"><span style="width:${Math.min(100,(store.points%2000)/20)}%"></span></div><div class="row gap wrap" style="margin-top:14px"><button class="primary" data-action="rules">How rewards work</button><button class="ghost" data-action="wallet">Connect wallet</button></div></div>
    <div class="section-head"><div><h2>Today’s missions</h2><div class="section-sub">Points unlock visibility, tools and sponsored opportunities.</div></div></div>
    ${tasks.map(([id,name,description,amount])=>{const claimed=store.claimed.has(id);return `<div class="task"><div class="task-icon">${claimed?'✓':'✧'}</div><div class="grow"><strong>${name}</strong><div class="meta">${description}</div></div><button class="pill ${claimed?'active':''}" data-task="${id}" data-points="${amount}" ${claimed?'disabled':''}>${claimed?'Claimed':'+'+amount}</button></div>`}).join('')}
    <div class="card" style="padding:18px"><strong>Real contribution earns more.</strong><p class="bio">FLOWVERSE rewards originality, completion, legitimate engagement and community value. Sponsored XCN prizes appear separately with clear eligibility and pool rules.</p></div>
  </section>`;
}

function profile(){
  return `<section class="screen">
    <div class="profile-cover">
      <div class="profile-cosmos" aria-hidden="true"></div>
      <div class="profile-logo profile-logo-animated" aria-label="FLOWVERSE FV logo">
        <span class="fv-logo fv-logo-profile" aria-hidden="true">
          <span class="fv-ring"></span>
          <span class="fv-letter fv-f">F</span>
          <span class="fv-letter fv-v">V</span>
          <span class="fv-spark spark-one"></span>
          <span class="fv-spark spark-two"></span>
          <span class="fv-spark spark-three"></span>
        </span>
      </div>
      <div class="profile-avatar">FC</div>
    </div>
    <div class="profile-info">
      <div class="row"><div class="grow"><h1>Flow Control <span class="verified">◆</span></h1><div class="meta">@flowcontrol · Artist · Founder</div></div><button class="ghost" data-action="edit">Edit profile</button></div>
      <p class="bio">Building the future of creator-owned social music. Create → Challenge → Share → Grow.</p>
      <div class="row gap wrap"><span class="pill">Arizona</span><span class="pill">Melodic Rap</span><span class="pill">XCN Creator</span></div>
      <div class="stats"><div class="stat"><strong>18.4K</strong><small>Followers</small></div><div class="stat"><strong>432</strong><small>Following</small></div><div class="stat"><strong>1.7M</strong><small>Plays</small></div></div>
      <div class="tabs"><button class="pill active">Posts</button><button class="pill">Music</button><button class="pill">Challenges</button><button class="pill">Clips</button><button class="pill">Saved</button></div>
      <div class="mini-grid">${Array.from({length:9},(_,index)=>`<button class="mini-media" data-action="open-profile-post" style="filter:brightness(${.84+index*.018})"></button>`).join('')}</div>
    </div>
  </section>`;
}

function messages(){
  return `<section class="screen">
    <div class="section-head"><div><h2>Messages</h2><div class="section-sub">Conversations, teams and collaboration requests.</div></div><button data-action="new-message">New message</button></div>
    <div class="searchbar" style="position:relative;top:auto"><input class="field" placeholder="Search messages…"></div>
    ${[
      ['Maya V','Your open verse is crazy 🔥','2m',1],
      ['Juno Beats','I sent the stems.','18m',1],
      ['Rap Lab Circle','Nova: room starts in 10','1h',1],
      ['Kira Sol','Let’s drop it Friday.','3h',0]
    ].map(message=>`<button class="message ${message[3]?'unread':''}" data-chat="${message[0]}"><div class="avatar">${message[0].split(' ').map(part=>part[0]).join('').slice(0,2)}</div><div class="grow"><div class="row"><strong class="grow">${message[0]}</strong><span class="meta">${message[2]}</span></div><div class="meta">${message[1]}</div></div>${message[3]?'<span class="online"></span>':''}</button>`).join('')}
  </section>`;
}

function render(){
  const views = {home, discover, create:createView, rewards, profile, messages};
  $('#app').innerHTML = (views[store.view] || home)();
  $$('.nav-item,.side-item').forEach(item => item.classList.toggle('active', item.dataset.view === store.view));
  bind();
}

function modal(title, body){
  $('#modalRoot').innerHTML = `<div class="modal-backdrop" data-backdrop><div class="modal" role="dialog" aria-modal="true" aria-label="${escapeHTML(title)}"><button class="close" data-close aria-label="Close">×</button><h2>${title}</h2>${body}</div></div>`;
  bind();
}

function openStudio(){
  modal('Mobile Studio', `<p class="bio">Record a take, review it and save it as a local draft.</p><div class="studio"><div class="recorder"><button class="record-btn" id="recordBtn" aria-label="Start or stop recording"></button><div class="timer" id="timer">00:00</div><div class="meta" id="recordStatus">Tap to start recording</div></div><audio id="playback" controls style="width:100%;margin-top:14px;display:none"></audio><div class="control"><label><span>Beat volume</span><span>72%</span></label><input type="range" value="72"></div><div class="control"><label><span>Vocal presence</span><span>64%</span></label><input type="range" value="64"></div><div class="row gap wrap"><button class="pill">Clean</button><button class="pill active">Flow Air</button><button class="pill">Warm</button><button class="pill">Wide</button></div><button class="primary full" style="margin-top:18px" data-action="save-draft">Save draft</button></div>`);
}

function openClip(){
  modal('ClipForge Lite', `<p class="bio">Turn a song into a share-ready vertical visualizer using free browser rendering.</p><label class="meta">Clip title</label><input class="field" value="MIDNIGHT SIGNAL" style="margin:7px 0 13px"><label class="meta">Style</label><div class="row gap wrap" style="margin:8px 0 18px"><button class="pill active">Waveform</button><button class="pill">Lyrics</button><button class="pill">Cover motion</button></div><div class="media alt" style="height:310px;border-radius:20px">${wave()}<div class="media-copy"><div class="eyebrow">NEW RELEASE</div><h3>MIDNIGHT SIGNAL</h3><p>@flowcontrol</p></div></div><button class="primary full" style="margin-top:14px" data-action="render-clip">Generate preview</button>`);
}

function openChallenge(){
  modal('Launch a Challenge', `<p class="bio">Give creators a clear prompt, deadline and transparent reward.</p><input class="field" placeholder="Challenge name" value="Finish My Hook"><textarea class="field" style="height:95px;margin-top:10px" placeholder="Instructions">Add your best 20-second verse. Keep it original.</textarea><div class="row gap" style="margin-top:10px"><select class="field"><option>Open Verse</option><option>Remix</option><option>Beat Battle</option><option>One Take</option></select><input class="field" type="date"></div><input class="field" style="margin-top:10px" placeholder="Reward" value="5,000 FLOW Points"><button class="primary full" style="margin-top:14px" data-action="publish-challenge">Publish challenge</button>`);
}

function openOnboarding(){
  modal('Welcome to FLOWVERSE', `<p class="bio">Everything is organized around one simple creator loop.</p><div class="onboarding-steps"><div class="onboard-step"><span>🎙</span><strong>Create</strong><small>Record, upload or share an idea.</small></div><div class="onboard-step"><span>⚔</span><strong>Connect</strong><small>Join challenges and collaborations.</small></div><div class="onboard-step"><span>✧</span><strong>Grow</strong><small>Build your profile and unlock rewards.</small></div></div><div class="modal-actions"><button class="primary full" data-action="finish-onboarding">Start exploring</button><button class="ghost full" data-action="open-create">Create now</button></div>`);
}

function openComments(postId){
  const post = [...posts,...store.customPosts].find(item => item.id === postId) || posts[0];
  modal('Comments', `<div class="task"><div class="avatar">MV</div><div class="grow"><strong>Maya V</strong><div class="meta">This needs a verse from you 🔥</div></div></div><div class="task"><div class="avatar">JB</div><div class="grow"><strong>Juno Beats</strong><div class="meta">The energy is different.</div></div></div><textarea class="field" id="commentText" style="height:85px" placeholder="Add to the conversation…"></textarea><button class="primary full" style="margin-top:10px" data-action="send-comment" data-post-id="${post.id}">Post comment</button>`);
}

function openCreatorTool(name){
  const outputs = {
    'Hook Generator':'Three hook directions: confident comeback, late-night reflection, and melodic victory anthem.',
    'Release Planner':'Day 1 teaser · Day 2 story · Day 3 open verse · Day 4 live preview · Day 5 release · Day 6 remix push · Day 7 recap.',
    'Caption Lab':'Built this from the phone up. Add your verse and make the next version yours. #FLOWVERSE #OpenVerse',
    'Collab Finder':'Top match: Nova Saint — R&B vocalist, remote-ready, active this week.'
  };
  modal(name, `<p class="bio">Describe what you are creating. This prototype generates a useful sample locally without a paid API.</p><textarea class="field" id="toolPrompt" style="height:110px" placeholder="Example: melodic rap song about rebuilding after setbacks"></textarea><button class="primary full" style="margin-top:12px" data-generate-tool="${name}">Generate ideas</button><div id="toolResult"></div>`);
  window.flowToolOutput = outputs[name];
}

async function toggleRecord(){
  const button = $('#recordBtn');
  const status = $('#recordStatus');
  if(!store.recording){
    if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder){
      toast('Recording is not supported in this browser.');
      return;
    }
    try{
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      store.chunks = [];
      store.recorder = new MediaRecorder(stream);
      store.recorder.ondataavailable = event => store.chunks.push(event.data);
      store.recorder.onstop = () => {
        const blob = new Blob(store.chunks, {type:store.recorder.mimeType});
        const audio = $('#playback');
        if(audio){audio.src = URL.createObjectURL(blob);audio.style.display='block';}
        stream.getTracks().forEach(track => track.stop());
      };
      store.recorder.start();
      store.recording = true;
      store.seconds = 0;
      button.classList.add('recording');
      if(status) status.textContent = 'Recording… tap again to stop';
      store.timer = setInterval(() => {
        store.seconds += 1;
        const minutes = String(Math.floor(store.seconds/60)).padStart(2,'0');
        const seconds = String(store.seconds%60).padStart(2,'0');
        const timer = $('#timer');
        if(timer) timer.textContent = `${minutes}:${seconds}`;
      },1000);
    }catch(error){
      toast('Microphone permission is needed to record.');
    }
  }else{
    store.recorder.stop();
    store.recording = false;
    clearInterval(store.timer);
    button.classList.remove('recording');
    if(status) status.textContent = 'Recording ready to review';
    toast('Recording ready');
  }
}

function bind(){
  $$('[data-view]').forEach(button => button.onclick = () => {
    if(button.classList.contains('brand') || button.classList.contains('hero-portal')){
      button.classList.remove('cosmic-burst');
      void button.offsetWidth;
      button.classList.add('cosmic-burst');
      window.setTimeout(() => button.classList.remove('cosmic-burst'), 900);
    }
    setView(button.dataset.view);
  });

  $$('[data-like]').forEach(button => button.onclick = () => {
    const id = button.dataset.like;
    store.liked.has(id) ? store.liked.delete(id) : store.liked.add(id);
    persist(); render();
  });

  $$('[data-save]').forEach(button => button.onclick = () => {
    const id = button.dataset.save;
    store.saved.has(id) ? store.saved.delete(id) : store.saved.add(id);
    persist(); render(); toast(store.saved.has(id) ? 'Saved to your profile' : 'Removed from saved');
  });

  $$('[data-comment]').forEach(button => button.onclick = () => openComments(button.dataset.comment));

  $$('[data-follow]').forEach(button => button.onclick = () => {
    const name = button.dataset.follow;
    store.following.has(name) ? store.following.delete(name) : store.following.add(name);
    persist(); render();
  });

  $$('[data-feed-mode]').forEach(button => button.onclick = () => {
    store.feedMode = button.dataset.feedMode;
    persist(); render();
  });

  $$('[data-share]').forEach(button => button.onclick = async () => {
    const data = {title:'FLOWVERSE', text:'Check out this creator post on FLOWVERSE', url:location.href};
    try{
      if(navigator.share) await navigator.share(data);
      else if(navigator.clipboard) await navigator.clipboard.writeText(location.href);
      toast('Share link ready');
    }catch(error){}
  });

  $$('[data-remix]').forEach(button => button.onclick = openStudio);
  $$('[data-play]').forEach(button => button.onclick = () => toast('Preview playing'));
  $$('[data-report]').forEach(button => button.onclick = () => modal('Post options', '<button class="ghost full" data-action="not-interested">Show me less like this</button><button class="ghost full" style="margin-top:8px" data-action="report">Report or block</button>'));
  $$('[data-circle]').forEach(button => button.onclick = () => toast(`${button.dataset.circle} opened`));
  $$('[data-chat]').forEach(button => button.onclick = () => modal(button.dataset.chat, '<div class="task"><div class="avatar">FC</div><div class="grow"><div class="meta">Conversation preview</div><strong>Ready to build something?</strong></div></div><textarea class="field" placeholder="Write a message…"></textarea><button class="primary full" style="margin-top:10px" data-action="send-message">Send</button>'));

  $$('[data-create]').forEach(button => button.onclick = () => {
    const actions = {
      record: openStudio,
      clip: openClip,
      challenge: openChallenge,
      upload: () => modal('Upload creation', '<p class="bio">Choose audio, video, artwork or a beat.</p><input class="field" type="file" accept="audio/*,video/*,image/*"><button class="primary full" style="margin-top:12px" data-action="upload-file">Continue</button>')
    };
    actions[button.dataset.create]?.();
  });

  $$('[data-tool]').forEach(button => button.onclick = () => openCreatorTool(button.dataset.tool));
  $$('[data-feature]').forEach(button => button.onclick = () => modal(button.dataset.feature, `<p class="bio">${escapeHTML(button.querySelector('p').textContent)}</p><button class="primary full" data-action="feature-open">Explore this feature</button>`));
  $$('[data-filter]').forEach(button => button.onclick = () => {$$('[data-filter]').forEach(item=>item.classList.remove('active'));button.classList.add('active');toast(`${button.dataset.filter} discovery selected`)});
  $$('[data-task]').forEach(button => button.onclick = () => {
    if(store.claimed.has(button.dataset.task)) return;
    store.claimed.add(button.dataset.task);
    store.points += Number(button.dataset.points || 0);
    persist(); toast('Mission reward added'); render();
  });

  $$('[data-generate-tool]').forEach(button => button.onclick = () => {
    const result = $('#toolResult');
    if(result) result.innerHTML = `<div class="side-card" style="margin-top:13px"><strong>Starter result</strong><p class="bio">${escapeHTML(window.flowToolOutput || 'Your creator ideas are ready.')}</p></div>`;
  });

  $$('[data-action]').forEach(button => button.onclick = async () => {
    const action = button.dataset.action;
    if(action === 'join'){store.points += 25;persist();toast('Challenge joined · +25 points');}
    if(action === 'post'){
      const input = $('#quickPost');
      if(!input?.value.trim()){toast('Write something before posting');return;}
      store.customPosts.unshift({id:`custom-${Date.now()}`,user:'Flow Control',initials:'FC',meta:'Just now',caption:input.value.trim(),likes:0,comments:0,shares:0,custom:true});
      store.points += 100;persist();toast('Posted · +100 points');setView('home');return;
    }
    if(action === 'home-search'){
      const value = $('#homeSearch')?.value.trim();setView('discover');setTimeout(()=>{const field=$('#discoverSearch');if(field){field.value=value||'';field.focus()}},20);return;
    }
    if(action === 'search'){
      const query = $('#discoverSearch')?.value.trim();toast(query ? `Showing matches for “${query}”` : 'Type something to search');
    }
    if(action === 'install'){
      if(window.deferredPrompt){window.deferredPrompt.prompt();}
      else modal('Install FLOWVERSE','<p class="bio"><strong>iPhone:</strong> Open in Safari, tap Share, then Add to Home Screen.</p><p class="bio"><strong>Android:</strong> Open the browser menu and tap Install App or Add to Home Screen.</p>');
    }
    if(action === 'how-it-works') openOnboarding();
    if(action === 'finish-onboarding'){localStorage.setItem('flow_onboarded','1');$('#modalRoot').innerHTML='';toast('Welcome to FLOWVERSE');}
    if(action === 'open-create'){localStorage.setItem('flow_onboarded','1');$('#modalRoot').innerHTML='';setView('create');}
    if(action === 'notifications') modal('Notifications','<div class="task"><div class="task-icon">♥</div><div class="grow"><strong>Maya V liked your clip</strong><div class="meta">4 minutes ago</div></div></div><div class="task"><div class="task-icon">⚔</div><div class="grow"><strong>Your challenge has 12 new entries</strong><div class="meta">28 minutes ago</div></div></div>');
    if(action === 'send-comment'){const comment=$('#commentText');if(comment?.value.trim()){toast('Comment posted');$('#modalRoot').innerHTML='';}else toast('Write a comment first');}
    if(action === 'new-message') modal('New message','<input class="field" placeholder="Search a creator"><textarea class="field" style="height:95px;margin-top:10px" placeholder="Write your message…"></textarea><button class="primary full" style="margin-top:10px" data-action="send-message">Send message</button>');
    if(action === 'edit') modal('Edit profile','<label class="meta">Display name</label><input class="field" value="Flow Control" style="margin:7px 0 10px"><label class="meta">Bio</label><textarea class="field" style="height:95px">Building the future of creator-owned social music.</textarea><button class="primary full" style="margin-top:12px" data-action="save-profile">Save profile</button>');
    if(action === 'rules') modal('How rewards work','<p class="bio">FLOW Points reward verified creator activity and unlock platform benefits. Sponsored XCN campaigns appear separately with clear rules, dates and reward pools.</p>');
    if(action === 'wallet') modal('Connect a wallet','<p class="bio">Wallet connection will remain optional. The social platform works without crypto.</p><button class="primary full" data-action="wallet-demo">Connect wallet</button>');
    if(action === 'feed') modal('Tune your feed','<p class="bio">Choose what you want to see more often.</p><div class="row gap wrap"><button class="pill active">Open verses</button><button class="pill">New releases</button><button class="pill">Producers</button><button class="pill">Local creators</button></div><button class="primary full" style="margin-top:14px" data-action="save-feed">Save preferences</button>');
    if(action === 'connect') toast('Collaboration request sent');
    if(action === 'save-draft') toast('Draft saved locally');
    if(action === 'render-clip') toast('Clip preview generated');
    if(action === 'publish-challenge'){toast('Challenge published');$('#modalRoot').innerHTML='';}
    if(action === 'upload-file'){toast('Upload prepared');$('#modalRoot').innerHTML='';}
    if(action === 'not-interested'){toast('Feed preference updated');$('#modalRoot').innerHTML='';}
    if(action === 'report'){toast('Safety tools opened');}
    if(action === 'send-message'){toast('Message sent');$('#modalRoot').innerHTML='';}
    if(action === 'save-profile'){toast('Profile updated');$('#modalRoot').innerHTML='';}
    if(action === 'save-feed'){toast('Feed preferences saved');$('#modalRoot').innerHTML='';}
    if(action === 'feature-open') toast('Feature added to your roadmap');
    if(action === 'open-profile-post') toast('Profile post opened');
    if(['attach-photo','attach-audio','attach-poll'].includes(action)) toast(`${action.replace('attach-','')} attachment selected`);
    if(action === 'trend') setView('discover');
  });

  $$('[data-close]').forEach(button => button.onclick = () => $('#modalRoot').innerHTML = '');
  const backdrop = $('[data-backdrop]');
  if(backdrop) backdrop.onclick = event => {if(event.target === backdrop) $('#modalRoot').innerHTML='';};

  const recordButton = $('#recordBtn');
  if(recordButton) recordButton.onclick = toggleRecord;

  const postInput = $('#quickPost');
  if(postInput) postInput.oninput = () => {const count=$('#postCount');if(count) count.textContent=`${postInput.value.length}/500`;};
}

window.addEventListener('beforeinstallprompt', event => {event.preventDefault();window.deferredPrompt = event;});
window.addEventListener('keydown', event => {
  if(event.key === '/' && !['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)){
    event.preventDefault();setView('discover');setTimeout(()=>$('#discoverSearch')?.focus(),20);
  }
  if(event.key === 'Escape') $('#modalRoot').innerHTML='';
});

if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
if(!localStorage.getItem('flow_onboarded')) setTimeout(openOnboarding, 350);
