(() => {
  const $ = selector => document.querySelector(selector);
  const lab = $('#lab');
  const panels = [...lab.querySelectorAll('article')];
  const nav = [...lab.querySelectorAll('.lab-nav a')];
  function showPanel(hash, scroll) {
    const selected = panels.find(panel => '#' + panel.id === hash) || panels[0];
    panels.forEach(panel => panel.hidden = panel !== selected);
    nav.forEach(link => {
      if (link.hash === '#' + selected.id) link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    });
    if (scroll) lab.scrollIntoView({block:'start', behavior:'instant'});
  }
  lab.hidden = false;
  document.querySelectorAll('[data-lab]').forEach(link => link.hidden = false);
  function followHash() {
    if (nav.some(link => link.hash === location.hash)) showPanel(location.hash, true);
  }
  // A direct fragment link should leave the experiment selector in view.
  function alignDemos() {
    const offset = $('.bench').getBoundingClientRect().top - lab.getBoundingClientRect().top;
    lab.style.setProperty('--panel-offset', offset + 'px');
  }
  alignDemos();
  new ResizeObserver(alignDemos).observe($('.lab-nav'));
  showPanel(location.hash, false);
  window.addEventListener('hashchange',followHash);
  document.querySelectorAll('a[href^="#lab-"]').forEach(link => {
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null,'',link.hash);
      showPanel(link.hash, true);
      nav.find(item => item.hash === link.hash).focus({preventScroll:true});
    };
  });
  followHash();

  // Each guest renders its own strokes immediately and receives the other guest's points later.
  const views = [...lab.querySelectorAll('canvas')];
  const pens = views.map(() => ({x:420,y:210,active:null}));
  const strokes = [];
  let frame = 0;
  function draw() {
    frame = 0;
    let waiting = false;
    const now = performance.now();
    views.forEach((canvas,id) => {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0,0,840,420);
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.lineWidth = 6;
      for (const stroke of strokes) {
        ctx.strokeStyle = stroke.owner ? '#a64729' : '#215c44';
        ctx.beginPath();
        for (const point of stroke.points) {
          if (stroke.owner !== id && point.at > now) {waiting = true; break;}
          ctx.lineTo(point.x,point.y);
          ctx.lineTo(point.x+.01,point.y);
        }
        ctx.stroke();
      }
      if (document.activeElement === canvas && canvas.matches(':focus-visible')) {
        ctx.beginPath();
        ctx.arc(pens[id].x,pens[id].y,10,0,Math.PI*2);
        ctx.strokeStyle = '#181b19';
        ctx.stroke();
      }
    });
    $('#sync').textContent = waiting ? 'Sending…' : 'In sync';
    if (waiting) schedule();
  }
  function schedule() {
    $('#clear').disabled = $('#undo').disabled = !strokes.length;
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function begin(id) {
    const stroke = {owner:id,points:[],delay:Number($('#latency').value)};
    strokes.push(stroke);
    pens[id].active = stroke;
    if (strokes.length > 150) strokes.shift();
    return stroke;
  }
  function point(pen) {
    pen.active?.points.push({x:pen.x,y:pen.y,at:performance.now()+pen.active.delay});
    schedule();
  }
  views.forEach((canvas,id) => {
    const pen = pens[id];
    function move(event) {
      const box = canvas.getBoundingClientRect();
      pen.x = (event.clientX-box.left)*840/box.width;
      pen.y = (event.clientY-box.top)*420/box.height;
      point(pen);
    }
    canvas.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      begin(id);
      move(event);
    };
    canvas.onpointermove = event => { if (canvas.hasPointerCapture(event.pointerId)) move(event); };
    canvas.onlostpointercapture = () => {pen.active = null;};
    canvas.onfocus = schedule;
    canvas.onblur = () => {pen.active = null; schedule();};
    canvas.onkeydown = event => {
      if (event.key === ' ') {
        event.preventDefault();
        if (event.repeat) return;
        if (pen.active) pen.active = null;
        else {begin(id);point(pen);}
        canvas.setAttribute('aria-description',pen.active ? 'Drawing' : 'Pen lifted');
      } else if (event.key.startsWith('Arrow')) {
        event.preventDefault();
        const step = event.shiftKey ? 40 : 12;
        pen.x = Math.max(0,Math.min(840,pen.x+step*((event.key==='ArrowRight')-(event.key==='ArrowLeft'))));
        pen.y = Math.max(0,Math.min(420,pen.y+step*((event.key==='ArrowDown')-(event.key==='ArrowUp'))));
        point(pen);
      }
    };
  });
  $('#latency').oninput = () => $('#ms').textContent = $('#latency').value+' ms';
  $('#shape').onclick = () => {
    const id = strokes.length%2;
    const stroke = begin(id);
    const n = strokes.length-1;
    for(let i=0;i<=6;i++){
      const angle=i*Math.PI/3;
      stroke.points.push({x:180+n%4*155+85*Math.cos(angle),y:135+Math.floor(n/4)%2*150+85*Math.sin(angle),at:performance.now()+stroke.delay});
    }
    pens[id].active = null;
    schedule();
  };
  function remove(all) {
    if (all) strokes.length=0;
    else strokes.pop();
    pens.forEach(pen=>pen.active=null);
    schedule();
  }
  $('#clear').onclick=()=>remove(true);
  $('#undo').onclick=()=>remove(false);
  // Seed the board with a connected pair of shapes.
  for(const [owner,path] of [[0,[[115,140],[330,140],[330,280],[115,280],[115,140]]],[1,[[515,210],[620,110],[725,210],[620,310],[515,210]]],[0,[[330,210],[506,210],[482,190],[506,210],[482,230]]]]){
    strokes.push({owner,points:path.map(([x,y])=>({x,y,at:0}))});
  }
  draw();

  const stages = ['Submit findings','Confirm evidence','Record repair','Verify repair','Approve'];
  const steps = [...lab.querySelectorAll('.pipeline li')];
  let stage, failed;
  function inspection(message) {
    steps.forEach((step,i)=>{
      step.classList.toggle('done',i<stage);
      if (i===stage) step.setAttribute('aria-current','step');
      else step.removeAttribute('aria-current');
    });
    $('#advance').disabled = stage===stages.length;
    $('#drop').disabled = failed || stage===stages.length;
    $('#advance').textContent = failed ? 'Retry save' : stages[stage] || 'Approved ✓';
    $('#lab-camp [role=status]').textContent=message;
  }
  function resetInspection() {
    stage=0;
    failed=false;
    inspection('Inspection 014 · A damaged light needs repair.');
  }
  $('#advance').onclick=()=>{
    stage++;
    const retry=failed;
    failed=false;
    inspection((retry?'Retry saved once. ':'')+['','Findings saved. Review the photo evidence.','Evidence confirmed. Maintenance can now repair the light.','Repair logged. A reviewer must verify the work.','Repair verified. Ready for approval.','Inspection 014 approved. One record, five completed stages.'][stage]);
  };
  $('#drop').onclick=()=>{
    failed=true;
    inspection('Save failed before commit. The record and stage are unchanged. Retry the same action.');
  };
  $('#lab-camp [data-reset]').onclick=resetInspection;
  resetInspection();

  // Small, inspectable recommendation example with hand-labelled genres.
  const films = [
    ['Arrival','Sci-fi','Drama'],['Toy Story','Animation','Comedy'],['Heat','Crime','Drama'],
    ['Inception','Sci-fi','Thriller'],['Ratatouille','Animation','Comedy'],['The Departed','Crime','Thriller'],
    ['Interstellar','Sci-fi','Drama'],['Coco','Animation','Drama'],['Knives Out','Crime','Comedy'],
    ['Alien','Sci-fi','Thriller'],['The Prestige','Drama','Thriller'],['Fargo','Crime','Comedy']
  ];
  const picks = new Set();
  function button(parent,text,action) {
    const el=document.createElement('button');
    el.textContent=text;
    el.onclick=action;
    parent.append(el);
    return el;
  }
  function rank() {
    const genres=[...picks].flatMap(i=>films[i].slice(1));
    [...$('#films').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(picks.has(i))));
    const list=$('#ranking');
    list.replaceChildren();
    if (!genres.length) {list.textContent='Choose a film to start.';return;}
    films.map(([name,...tags],i)=>({name,i,score:genres.filter(g=>tags.includes(g)).length,tags}))
      .filter(f=>!picks.has(f.i)&&f.score)
      .sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name)).slice(0,3).forEach(f=>{
        const li=document.createElement('li');
        const bar=document.createElement('meter');
        bar.max=genres.length;
        bar.value=f.score;
        bar.setAttribute('aria-label',f.name+' similarity');
        li.append(f.name+' · '+f.tags.filter(g=>genres.includes(g)).join(', ')+' ('+f.score+')',bar);
        list.append(li);
      });
  }
  films.slice(0,6).forEach(([name],i)=>button($('#films'),name,()=>{
    if(picks.has(i)) picks.delete(i); else picks.add(i);
    rank();
  }));
  function resetFilms(){picks.clear();picks.add(0);rank();}
  $('#lab-movies [data-reset]').onclick=resetFilms;
  resetFilms();

  const roles=['Viewer','Editor','Admin'];
  const actions=['GET','POST','PUT','DELETE'];
  let grants,role;
  function permissions() {
    [...$('#roles').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===role)));
    $('#grants').replaceChildren();
    actions.forEach((method,i)=>{
      const row=document.createElement('label');
      const grant=document.createElement('input');
      const response=document.createElement('output');
      grant.type='checkbox';
      grant.checked=grants[role][i];
      function update() {
        grants[role][i]=grant.checked;
        response.textContent=grant.checked?'200 OK':'403 Forbidden';
      }
      grant.onchange=update;
      update();
      row.append(grant,method+' /api/Taxes',response);
      $('#grants').append(row);
    });
  }
  roles.forEach((r,i)=>button($('#roles'),r,()=>{role=i;permissions();}));
  function resetRoles(){role=0;grants=roles.map((_,i)=>actions.map((_,j)=>j<[1,3,4][i]));permissions();}
  $('#lab-auth [data-reset]').onclick=resetRoles;
  resetRoles();

  const bugs=[
    ['The last card crashes the feed. Which loop stays inside the array?', 'for (let i = 0; i <= cards.length; i++) render(cards[i])', ['i < cards.length','i <= cards.length + 1','i !== 0'],0,'JavaScript','The last valid index is one less than the array length.'],
    ['An inspector retries after losing the confirmation. How do you avoid a duplicate?', 'retry({ key: newKey(), findings })',['Wait five seconds','Reuse the original submission key','Generate two keys'],1,'MongoDB','The server can recognise a retry using the original key and a unique index.'],
    ['Undo overwrites a newer edit from another guest. What should you check?', 'undo = () => replaceShape(previous)', ['The board title','The oldest timestamp','Whether the current shape still matches my edit'],2,'WebSockets','A state check protects a collaborator’s newer change.'],
    ['A slower search replaces newer results. Which response belongs on screen?', 'fetchResults(query).then(setResults)', ['Only the latest request’s result','Whichever finishes last','The longest response'],0,'React','A request ID lets the UI ignore stale responses.']
  ];
  let level,points,missed;
  const challenge=$('#challenge'), feedback=$('#lab-debug [role=status]');
  function score() {
    $('#score').textContent=points+' / 400 pts · '+(level?bugs.slice(0,level).map(b=>b[4]).join(' + ')+' unlocked':'4 skills to unlock');
  }
  function round() {
    score();
    missed=0;
    challenge.replaceChildren();
    feedback.textContent='';
    $('#next').hidden=true;
    const [question,code,options,answer,skill,reason]=bugs[level];
    const title=document.createElement('h4'),snippet=document.createElement('pre');
    title.textContent=(level+1)+' / 4  ·  '+question;
    snippet.textContent=code;
    challenge.append(title,snippet);
    options.forEach((text,i)=>button(challenge,text,()=>{
      if(i!==answer){
        missed++;
        challenge.querySelectorAll('button')[i].disabled=true;
        feedback.textContent='Test failed. Try another fix. Each retry costs 20 points.';
        return;
      }
      challenge.querySelectorAll('button').forEach((b,j)=>{b.disabled=true;b.classList.toggle('correct',i===j);});
      points+=100-missed*20;
      level++;
      score();
      feedback.textContent=skill+' unlocked. '+reason+(level===bugs.length?' All four tests passed!':'');
      $('#next').textContent=level===bugs.length?'Play again':'Next bug →';
      $('#next').hidden=false;
      $('#next').focus({preventScroll:true});
    }));
  }
  function restart(){level=points=0;round();}
  $('#next').onclick=()=>{if(level===bugs.length)restart();else round();challenge.querySelector('button').focus({preventScroll:true});};
  $('#lab-debug [data-reset]').onclick=restart;
  restart();
})();
