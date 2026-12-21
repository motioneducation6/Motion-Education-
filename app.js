(function () {
  'use strict';

  const P = window.Planner;
  const $ = id => document.getElementById(id);
  const key = 'postlane.workspace.v1';
  const today = () => P.dateKey(new Date());
  const uid = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), v => v.toString(16).padStart(8,'0')).join('');
  const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;')
    .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
  const options = (list, selected) => list.map(s => `<option ${selected===s?'selected':''}>${esc(s)}</option>`).join('');
  const titles = {planner:'Content planner', ideas:'Idea bank', sets:'Hashtag sets'};
  const names = {posts:'post', ideas:'idea', sets:'hashtag set'};
  const icons = {
    calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 4h1m3 0h1m3 0h1m-9 3h1m3 0h1',
    bulb:'M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7z',
    hash:'M5 9h16M3 15h16M10 3 6 21M18 3l-4 18',
    table:'M3 4h18v16H3zM3 10h18M3 15h18M10 10v10',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.25C12.5 12.4 12 13 12 14m0 3h.01',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
    left:'m15 6-6 6 6 6', right:'m9 6 6 6-6 6', down:'m6 9 6 6 6-6',
    plus:'M12 5v14M5 12h14', close:'m6 6 12 12M6 18 18 6',
    download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    upload:'M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5',
    columns:'M3 4h18v16H3zM9 4v16m6-16v16',
    list:'M8 6h13M8 12h13M8 18h13M3 6h.4M3 12h.4M3 18h.4',
    sliders:'M4 7h5m4 0h7M4 17h10m4 0h2M9 5h4v4H9zm5 10h4v4h-4z',
    trash:'M3 6h18m-16 0 1 15h12l1-15m-11 0 1-3h6l1 3m-6 4v7m4-7v7',
    copy:'M9 9h11v12H9zM5 16H3V3h12v2',
    check:'m6 12 4 4 8-9M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
    drag:'M9 5h.1m6 0h.1M9 12h.1m6 0h.1M9 19h.1m6 0h.1',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
    edit:'m15 5 4 4M4 20l4-1L21 6l-4-4L4 15z'
  };
  const icon = (name,size=17) => `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='drag'?3.6:1.8}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
  const logos = {
    Instagram:'<rect width="24" height="24" rx="7" fill="#E53C7D"/><g stroke="#FFF" stroke-width="2" fill="none"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/></g><circle cx="17" cy="7" r="1.2" fill="white"/>',
    LinkedIn:'<rect width="24" height="24" fill="#0A66C2" rx="4"/><path fill="#fff" d="M5 9h3v10H5zm5 0h3v1.5c2-3 6.6-2.2 6.6 2.3V19h-3.2v-5c0-3.6-3.2-3.6-3.2 0v5H10z"/><circle cx="6.5" cy="5.8" r="1.8" fill="white"/>',
    YouTube:'<rect y="3" width="24" height="18" rx="5" fill="#F21B28"/><path d="M10 8v8l7-4z" fill="white"/>',
    Facebook:'<circle cx="12" cy="12" r="12" fill="#176FFC"/><path d="M10 24v-9H7v-4h3V9q0-6 7-5v4q-3-.5-3 2v1h3l-1 4h-2v9z" fill="white"/>',
    X:'<path d="M4 3h5l12 18h-5zM20 3l-7 8M4 21l7-8" fill="none" stroke="black" stroke-width="2"/>'
  };
  const logo = name => `<svg width="19" height="19" role="img" aria-label="${name}" viewBox="0 0 24 24">${logos[name]}</svg>`;
  document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));

  let start = P.monday(today());
  let page = 'planner', stage = '', dragged = '', raw = null, locked = false;
  let mode = matchMedia('(max-width: 920px)').matches ? 'list' : 'week';
  let data = P.examples(start);
  let toastTimer;

  function notify(message) {
    clearTimeout(toastTimer);
    const bar = $('toast');
    // Keep feedback in the top layer while a native dialog is open.
    ($('dialog').open ? $('dialog') : document.body).append(bar);
    bar.textContent = message;
    bar.hidden = false;
    toastTimer = setTimeout(() => bar.hidden = true, 2800);
  }

  function warn(text) {
    $('warning').textContent = text;
    $('warning').hidden = !text;
  }

  try {
    raw = localStorage.getItem(key);
    if (raw !== null) data = P.validate(JSON.parse(raw));
  } catch {
    locked = true;
    warn('Storage unavailable or unreadable. Changes stay in this tab only. Save a JSON backup before closing.');
  }

  function persist(next) {
    const encoded = JSON.stringify(next);
    if (!locked) {
      try {
        if (localStorage.getItem(key) !== raw) {
          notify('Another tab changed this plan. Reload to see the latest version.');
          return false;
        }
        localStorage.setItem(key, encoded);
        raw = encoded;
      } catch {
        locked = true;
        warn('Could not save to this browser. Save a JSON backup before closing.');
      }
    }
    data = next;
    return true;
  }

  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) warn('Another tab changed your workspace. Reload before editing.');
  });

  function fmt(day, parts) {
    return P.localDate(day).toLocaleDateString('en-US',parts);
  }
  function rangeTitle() {
    const end = P.shift(start,6);
    const a = fmt(start,{month:'short', day:'numeric', year:start.slice(0,4)!==end.slice(0,4)?'numeric':undefined});
    const b = (start.slice(0,7)===end.slice(0,7)) ? Number(end.slice(-2))+', '+end.slice(0,4)
      : fmt(end,{month:'short',day:'numeric',year:'numeric'});
    return a+' – '+b;
  }
  const timeLabel = t => ((+t.slice(0,2)%12)||12)+t.slice(2)+(+t.slice(0,2)<12?' AM':' PM');
  const kind = () => page === 'planner' ? 'posts' : page;
  const current = () => start === P.monday(today()) ? today() : start;
  const findItem = id => data[kind()].find(x => x.id===id);
  const badge = p => `<span class="badge s${P.stages.indexOf(p.stage)}"><i></i>${p.stage}</span>`;
  const category = p => `<span class="category">${logo(p.platform)}${p.format}</span>`;

  function card(p) {
    return `<button class="card" draggable="true" data-edit="${p.id}" title="Edit • ${esc(p.title)}">
      <span class="cardtop">${category(p)}${icon('drag',15)}</span>
      ${p.cover!=='None'?`<span class="cover">${postArt(p.cover)}</span>`:''}
      <strong>${esc(p.title)}</strong>
      ${p.cover==='None' && p.body?`<span class="excerpt">${esc(p.body)}</span>`:''}
      <span class="cardfoot">${badge(p)}<time>${timeLabel(p.time)}</time></span>
    </button>`;
  }

  function column(day, posts) {
    const isToday = day===today();
    const weekday = fmt(day,{weekday:'short'});
    const add = `data-add="${day}" aria-label="New post for ${weekday} ${Number(day.slice(-2))}"`;
    return `<section class="day ${isToday?'active':''}" data-day="${day}">
      <div class="dayhead"><h2>${weekday} <span>${Number(day.slice(-2))}</span></h2>
      <button class="iconbtn" ${add}>${icon('plus',16)}</button></div>
      ${posts.map(card).join('') || `<button class="emptyday" ${add}>${icon('plus',16)} Add post</button>`}
    </section>`;
  }

  function row(p) {
    return `<button class="row" data-edit="${p.id}">
      <span class="rowdate">${fmt(p.day,{weekday:'short',month:'short',day:'numeric'})}<time>${timeLabel(p.time)}</time></span>
      ${category(p)}<strong>${esc(p.title)}</strong>${badge(p)}${icon('right')}</button>`;
  }

  function note(item,i) {
    const isIdea = page==='ideas';
    return `<article class="note n${i%4}"><button data-edit="${item.id}" class="notebody">
      <span class="noteicon">${icon(isIdea?'bulb':'hash')}</span>${icon('edit',16)}
      <strong>${esc(item.title)}</strong><span class="desc">${esc(item.body)}</span></button>
      <button class="btn small" data-use="${item.id}">${icon(isIdea?'calendar':'copy',15)}${isIdea?'Plan post':'Copy hashtags'}</button></article>`;
  }

  function render() {
    const planner = page==='planner';
    const q = $('search').value;
    $('heading').textContent = titles[page];
    $('createLabel').textContent = 'New '+names[kind()];
    $('search').placeholder = 'Search '+(page==='sets'?'hashtag sets':kind())+'…';
    $('search').setAttribute('aria-label',$('search').placeholder);
    document.querySelectorAll('nav a').forEach(a => {
      if (a.dataset.page===page) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    const sample = P.kinds.some(k => data[k].some(item => item.sample));
    $('sampleBtn').hidden = $('clearMenu').hidden = !sample;
    $('saved').innerHTML = locked ? 'Session only' : icon('check',15)+' Local to this browser';
    $('planning').hidden = !planner;
    $('legend').hidden = !planner;
    const content = $('content');
    if (!planner) {
      const items = data[page].filter(x=>P.matches(x,q));
      content.className = 'notes';
      content.innerHTML = items.length ? items.map(note).join('') :
        `<div class="empty">${q?'No matches. Try another search.':'Add your first '+names[page]+' to get started.'}</div>`;
      return;
    }
    $('range').innerHTML = esc(rangeTitle())+icon('down',15);
    $('range').setAttribute('aria-label','Jump to date, '+rangeTitle());
    for (const view of ['week','list']) $(view).setAttribute('aria-pressed',String(mode===view));
    const platform = $('platform').value;
    const days = Array.from({length:7},(_,i)=>P.shift(start,i));
    const results = data.posts.filter(p=>days.includes(p.day) && (!platform || platform===p.platform) && P.matches(p,q)).sort(P.byTime);
    const shown = results.filter(p=>!stage || p.stage===stage);
    const filters = !!(stage || platform || q);
    content.className = mode;
    const empty = filters ? 'No matching posts this week. <button class="textbtn" data-action="reset">Clear filters</button>'
      : 'No posts this week. <button class="textbtn" data-add="'+current()+'">Add a post</button>';
    if (mode==='week') {
      content.innerHTML = days.map(day=>column(day,shown.filter(p=>p.day===day))).join('');
    } else {
      content.innerHTML = shown.map(row).join('') || '<div class="empty">'+empty+'</div>';
    }
    $('legend').innerHTML = `<div class="stats"><button class="count" data-stage="" aria-pressed="${stage===''}">All ${results.length}</button>`+
      P.stages.map((s,i)=>`<button aria-pressed="${s===stage}" class="s${i}" data-stage="${s}"><i></i>${s} ${results.filter(p=>p.stage===s).length}</button>`).join('')+
      '</div>'+(filters?'<button class="textbtn" data-action="reset">Clear filters</button>':
        mode==='week'?'<span class="hint">'+icon('drag',15)+' Drag posts to reschedule</span>':'');
  }

  function resetFilters() {
    $('platform').value = stage = $('search').value = '';
  }

  function changePage() {
    // Preserve an open editing session when the user navigates using browser history.
    if (modal.open && dirty) {
      history.replaceState(null, '', '#'+page);
      return;
    }
    if (modal.open) close();
    const next = location.hash.slice(1);
    page = Object.hasOwn(titles,next) ? next : 'planner';
    resetFilters();
    render();
  }

  $('platform').innerHTML = '<option value="">All platforms</option>'+options(Object.keys(P.formats));
  $('platform').onchange = $('search').oninput = render;
  $('week').onclick = $('list').onclick = e => { mode=e.currentTarget.id; render(); };
  $('prev').onclick = () => move(-7);
  $('next').onclick = () => move(7);
  $('today').onclick = () => { start=P.monday(today()); render(); };
  function move(n) {
    const next = P.shift(start,n);
    if (P.validDay(next) && P.validDay(P.shift(next,6))) { start=next; render(); }
  }

  let dirty = false;
  const modal = $('dialog');
  function close() {
    document.body.append($('toast'));
    dirty = false;
    modal.close();
  }
  function requestClose() {
    if (!dirty || confirm('Discard unsaved changes?')) close();
  }
  modal.oncancel = e => { e.preventDefault(); requestClose(); };
  function show(title,body,submitLabel,submit,extra='',tone='primary') {
    if (modal.open) close();
    modal.innerHTML = `<form id="editor">
      <div class="dialoghead"><h2 id="dialogTitle">${esc(title)}</h2>
      <button class="iconbtn" type="button" id="dismiss" aria-label="Close">${icon('close',21)}</button></div>
      <div class="fields">${body}</div>
      <div class="dialogfoot">${extra}<div class="spacer"></div>
      ${submitLabel==='Got it'?'':'<button class="btn" type="button" id="cancel">Cancel</button>'}
      <button class="btn ${tone}" type="submit">${esc(submitLabel)}</button></div>
    </form>`;
    $('dismiss').onclick = requestClose;
    if ($('cancel')) $('cancel').onclick = requestClose;
    $('editor').onsubmit = e => { e.preventDefault(); submit(); };
    modal.showModal();
    modal.scrollTop=0;
  }
  $('range').onclick = () => show('Jump to a week',
    `<label>Choose any date<input type="date" id="jump" min="1001-01-01" max="9998-12-31" required value="${current()}"></label>`,
    'Show week',() => {start=P.monday($('jump').value); close(); render();});
  $('help').onclick = () => show('Quick guide',`
    <p><b>Plan your week</b><br>Choose a day or use New post. Click a card to edit or duplicate it. Drag it to change the date, or use the editor on mobile.</p>
    <p><b>Reuse your work</b><br>Choose Plan post on an idea to copy it into a draft. Add a hashtag set from the caption editor. The original idea stays in your bank.</p>
    <p><b>Keep a backup</b><br>Data → Save JSON backup stores everything in a file. Restore it when you change browser or device. CSV includes all posts, even those outside the visible week.</p>
    <p>Dates and times use your device’s local calendar. Postlane never posts to your accounts. Copy the caption, publish it yourself, then mark it Posted.</p>`,
    'Got it',close);

  async function copyText(text) {
    if (!text.trim()) return notify('Add some text first.');
    try {
      await navigator.clipboard.writeText(text);
      notify('Copied to clipboard');
    } catch {
      // Some browsers restrict clipboard access for files opened from disk.
      const el = document.createElement('textarea');
      el.value=text;
      el.style.position='fixed';
      el.style.opacity='0';
      (modal.open ? modal : document.body).append(el);
      el.select();
      let ok=false;
      try { ok = document.execCommand('copy'); } catch { /* use manual copy */ }
      el.remove();
      if (!ok) prompt('Select and copy the text below',text);
      else notify('Copied to clipboard');
    }
  }

  function edit(type, original, day=current(), source=null) {
    const post = type==='posts', isSet=type==='sets';
    const item = original || source || {};
    const name = names[type];
    const platform = item.platform || $('platform').value || 'Instagram';
    const fields = `
      <label>${isSet?'Set name':'Title'}<input required autofocus id="title" maxlength="140"
        placeholder="${isSet?'e.g. Campus life':'Give your '+name+' a title'}" value="${esc(item.title||'')}"></label>
      ${post?`<div class="pair">
        <label>Platform<select id="channel">${options(Object.keys(P.formats),platform)}</select></label>
        <label>Format<select id="format">${options(P.formats[platform],item.format)}</select></label>
      </div>`:''}
      <label>${isSet?'Hashtags':post?'Caption':'Notes'}<textarea id="body" rows="${post?4:6}" maxlength="10000" ${isSet?'required':''}
        placeholder="${isSet?'Separate tags with a space or comma':post?'Write your caption…':'What is the hook?'}">${esc(item.body||'')}</textarea></label>
      <div class="assist"><span id="counter"></span>
        ${post&&data.sets.length?`<select id="addTags" aria-label="Insert hashtag set"><option value="">+ Hashtags</option>${data.sets.map(set=>`<option value="${set.id}">${esc(set.title)}</option>`).join('')}</select>`:''}
        <button class="textbtn" id="copy" type="button">${icon('copy',14)} Copy</button>
      </div>
      ${post?`<div class="trio">
        <label>Date<input required id="date" type="date" min="1001-01-01" max="9998-12-31" value="${original?.day || day}"></label>
        <label>Time<input required id="time" type="time" value="${item.time||'10:00'}"></label>
        <label>Status<select id="status">${options(P.stages,original?.stage||'Draft')}</select></label>
      </div>
      <fieldset><legend>Card cover</legend><div class="covers">${P.covers.map(c=>`
        <label title="${c}"><input type="radio" aria-label="${c}" name="cover" value="${c}" ${(item.cover||'None')===c?'checked':''}>
        <span>${postArt(c)||'None'}</span></label>`).join('')}</div></fieldset>`:''}`;

    const extra = original ? `<button type="button" id="delete" class="iconbtn" aria-label="Delete ${name}" title="Delete ${name}">${icon('trash',19)}</button>` +
      (post?'<button type="button" class="iconbtn" id="duplicate" title="Duplicate as draft" aria-label="Duplicate as draft">'+icon('copy',19)+'</button>':'') : '';

    function values() {
      const result = {id:original?.id || uid(), title:$('title').value.trim(), body:$('body').value};
      if (isSet) result.body = P.hashtags(result.body);
      if (post) Object.assign(result,{day:$('date').value,time:$('time').value,platform:$('channel').value,
        format:$('format').value,stage:$('status').value,cover:$('editor').elements.cover.value});
      return result;
    }
    show((original?'Edit ':'New ')+name, fields, original?'Save changes':'Save '+name, () => {
      const result = values();
      if (!result.title) { $('title').focus(); return notify('Enter a title.'); }
      if (isSet && !result.body) return notify('Enter at least one hashtag.');
      if (result.body.length>10000) return notify('Shorten the text to 10,000 characters.');
      const items = original ? data[type].map(x=>x.id===original.id?result:x) : [result,...data[type]];
      if (!persist({...data,[type]:items})) return;
      close();
      if (post) {
        start=P.monday(result.day);
        if (page!=='planner') location.hash='planner';
        page='planner';
      }
      resetFilters();
      render();
      notify((locked?'In this tab only · ':'')+(original?'Changes saved':'Added to '+titles[page].toLowerCase()));
    },extra);
    $('editor').oninput = () => dirty=true;
    function count() {
      const text=$('body').value;
      $('counter').textContent = isSet ? (P.hashtags(text).match(/#/g)||[]).length+' unique tags'
        : Array.from(text).length+' characters';
    }
    count();
    $('body').oninput=count;
    $('copy').onclick = () => copyText(isSet?P.hashtags($('body').value):$('body').value);
    if (post) {
      $('channel').onchange = () => $('format').innerHTML=options(P.formats[$('channel').value]);
      if ($('addTags')) $('addTags').onchange=e=>{
        const set=data.sets.find(s=>s.id===e.target.value);
        e.target.value='';
        if (!set) return;
        const text=$('body').value.trimEnd();
        const existing=new Set((text.match(/#[\p{L}\p{M}\p{N}_]+/gu)||[]).map(s=>s.toLowerCase()));
        const tags=set.body.split(' ').filter(s=>!existing.has(s.toLowerCase())).join(' ');
        if (!tags) return notify('These hashtags are already in your caption.');
        const next=(text?text+'\n\n':'')+tags;
        if (next.length>10000) return notify('Shorten the caption first.');
        $('body').value=next;
        $('body').scrollTop=$('body').scrollHeight;
        dirty=true;
        count();
      };
    }
    if (original) {
      $('delete').onclick=()=>{
        if (!confirm('Delete “'+original.title+'”?')) return;
        if (!persist({...data,[type]:data[type].filter(item=>item.id!==original.id)})) return;
        close(); render(); notify('Deleted');
      };
      if (post) $('duplicate').onclick=()=>{
        const draft=values();
        draft.title=(draft.title+' (copy)').slice(0,140);
        edit('posts',null,draft.day||current(),draft);
        dirty=true;
        notify('New draft. The original stays unchanged.');
      };
    }
  }

  function download(filename, text, type) {
    const url=URL.createObjectURL(new Blob([text],{type}));
    const link=document.createElement('a');
    link.download=filename;
    link.href=url;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function backup() {
    download('postlane-backup-'+today()+'.json', JSON.stringify(data,null,2),'application/json');
  }
  function clearSamples() {
    show('Remove sample content?', '<p>This removes the original example posts, ideas and hashtag sets. Your own entries and any samples you edited will stay.</p>',
      'Remove samples',()=>{
        if (persist(P.withoutSamples(data))) { close(); render(); notify('Sample content removed'); }
      },'','danger');
  }
  $('file').onchange=async e=>{
    const file=e.target.files[0];
    e.target.value='';
    if (!file) return;
    let next;
    try {
      if (file.size>16000000) throw new Error();
      next=P.validate(JSON.parse(await file.text()));
    } catch {
      return notify('Choose a valid Postlane JSON backup under 16 MB.');
    }
    show('Replace this workspace?',`<p>This file contains <b>${next.posts.length} posts, ${next.ideas.length} ideas and ${next.sets.length} hashtag sets</b>.</p>
      <p>Restoring replaces everything here. <button type="button" id="safeCopy" class="textbtn">Save a backup first</button></p>`,
      'Restore',()=>{
        if (!persist(next)) return;
        close(); resetFilters();
        const first = [...data.posts].sort(P.byTime)[0];
        if (first) start=P.monday(first.day);
        render(); notify(locked?'Restored in this tab only':'Backup restored');
      },'','danger');
    $('safeCopy').onclick=backup;
  };

  function menu(open) {
    $('dataMenu').hidden=!open;
    $('dataBtn').setAttribute('aria-expanded',String(open));
  }
  $('dataBtn').onclick=()=>menu($('dataMenu').hidden);
  $('create').onclick=()=>edit(kind());
  document.addEventListener('click', e=>{
    if (!e.target.closest('#dataBtn')) menu(false);
    const button=e.target.closest('button');
    if (!button || modal.open) return;
    const d=button.dataset;
    if (d.edit) edit(kind(),findItem(d.edit));
    if (d.add) edit('posts',null,d.add);
    if (d.use) {
      const item=findItem(d.use);
      if (page==='ideas') edit('posts',null,current(),item);
      else copyText(item.body);
    }
    if (d.stage!==undefined) { stage=stage===d.stage?'':d.stage; render(); }
    if (d.action==='reset') { resetFilters(); render(); }
    if (d.action==='clear') clearSamples();
    if (d.action==='backup') backup();
    if (d.action==='csv') download('postlane-posts-'+today()+'.csv', P.csv(data.posts),'text/csv;charset=utf-8');
    if (d.action==='import') $('file').click();
  });

  document.addEventListener('keydown', e=>{
    if (e.key==='Escape' && !$('dataMenu').hidden) {menu(false); $('dataBtn').focus();}
    if (modal.open && (e.ctrlKey||e.metaKey) && e.key==='Enter') {
      if ($('title')) { e.preventDefault(); $('editor').requestSubmit(); }
    }
  });

  const board=$('content');
  function clearDrop() {
    board.querySelectorAll('.target,.dragging').forEach(el=>el.classList.remove('target','dragging'));
    dragged='';
  }
  board.ondragstart=e=>{
    const el=e.target.closest('.card');
    if (!el) return;
    dragged=el.dataset.edit;
    e.dataTransfer.setData('text/plain',dragged);
    e.dataTransfer.effectAllowed='move';
    el.classList.add('dragging');
  };
  board.ondragover=e=>{
    const day=e.target.closest('.day');
    if (!dragged || !day) return;
    e.preventDefault();
    e.dataTransfer.dropEffect='move';
    board.querySelectorAll('.target').forEach(el=>el.classList.remove('target'));
    day.classList.add('target');
  };
  board.ondragend=clearDrop;
  board.ondrop=e=>{
    e.preventDefault();
    const day=e.target.closest('.day')?.dataset.day;
    const item=data.posts.find(p=>p.id===dragged);
    clearDrop();
    if (!item || !day || item.day===day) return;
    const posts=data.posts.map(p=>p===item?{...item,day,sample:false}:p);
    if (persist({...data,posts})) {render(); notify('Moved to '+fmt(day,{weekday:'long',month:'short',day:'numeric'}));}
  };

  window.addEventListener('hashchange',changePage);
  changePage();
})();
