/* Shared behavior for all pages. No frameworks or API keys required. */
(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const store = { get(key) { try { return localStorage.getItem(key); } catch { return null; } }, set(key,val) { try { localStorage.setItem(key,val); return true; } catch { return false; } } };
  const savedTheme = store.get('theme');
  if (savedTheme === 'light') document.body.classList.add('light-mode');
  const themeBtn = $('#themeToggle');
  const updateTheme = () => { if (themeBtn) themeBtn.textContent = document.body.classList.contains('light-mode') ? '🌙 Dark' : '☀️ Light'; };
  updateTheme();
  themeBtn?.addEventListener('click', () => { const light = document.body.classList.toggle('light-mode'); store.set('theme',light?'light':'dark'); updateTheme(); });
  const menuBtn=$('#menuToggle'), nav=$('#siteNav');
  menuBtn?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',String(open));});
  if ($('#year')) $('#year').textContent=new Date().getFullYear();
  const searchJournal=$('#journalSearch');
  searchJournal?.addEventListener('input',()=>{let visible=0; $$('.journal-card').forEach(card=>{const show=card.textContent.toLowerCase().includes(searchJournal.value.toLowerCase().trim());card.hidden=!show;if(show)visible++;});$('#journalEmpty').hidden=visible!==0;});
  let filter='All'; const projectSearch=$('#projectSearch');
  function updateProjects(){let visible=0;$$('.project-card').forEach(card=>{const showCategory=filter==='All'||card.dataset.category===filter;const showText=card.textContent.toLowerCase().includes((projectSearch?.value||'').toLowerCase().trim());card.hidden=!(showCategory&&showText);if(!card.hidden)visible++;});if($('#projectEmpty'))$('#projectEmpty').hidden=visible!==0;}
  $$('.filter').forEach(btn=>btn.addEventListener('click',()=>{filter=btn.dataset.filter;$$('.filter').forEach(b=>{const active=b===btn;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});updateProjects();}));
  projectSearch?.addEventListener('input',updateProjects);
  $$('.details-btn').forEach(btn=>btn.addEventListener('click',()=>{const detail=btn.closest('.project-card').querySelector('.project-details');detail.hidden=!detail.hidden;btn.setAttribute('aria-expanded',String(!detail.hidden));btn.textContent=detail.hidden?'Details ↓':'Close ↑';}));
  $$('.copy-btn').forEach(btn=>btn.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(btn.dataset.project);btn.textContent='Copied ✓';setTimeout(()=>btn.textContent='Copy name',1400);}catch{btn.textContent='Copy unavailable';}}));
  const messages=['You pressed it. The robot is now awake. 🤖','WARNING: Too much engineering detected! ⚠️','The gears are spinning faster!','Purdue application mode activated! 🚂','Achievement unlocked: Professional Button Presser.','Okay... that is enough clicking.'];
  let clicks=0; $('#labButton')?.addEventListener('click',()=>{clicks++;$('#secretMessage').textContent=messages[(clicks-1)%messages.length];document.body.classList.toggle('robot-mode');$('#labButton').textContent=clicks>=5?'YOU REALLY LIKE BUTTONS':'PRESS AGAIN?';});
  // Structured localStorage instead of saving user-written HTML (avoids script injection).
  const form=$('#aiForm');
  if (!form) return;
  const key='ani-ai-log-v2';
  let entries=[];
  try{const saved=JSON.parse(store.get(key)||'[]');if(Array.isArray(saved))entries=saved;}catch{}
  // Read older logs safely without injecting their saved markup into the page.
  if (!entries.length && store.get('aiEntries')) $('#logStatus').textContent='Previous-format logs may be in this browser. Export/back them up before clearing browser storage.';
  const safeText=(tag,text,className)=>{const el=document.createElement(tag);el.textContent=text??'';if(className)el.className=className;return el;};
  function addField(parent,label,value){if(!value)return;const p=safeText('p','', 'entry-field');p.append(safeText('strong',label+': '),document.createTextNode(value));parent.append(p);}
  const search=$('#entrySearch');
  function render(){const container=$('#entries');container.replaceChildren();const needle=(search?.value||'').toLowerCase().trim();const shown=entries.filter(e=>Object.values(e).join(' ').toLowerCase().includes(needle));$('#entryCount').textContent=String(entries.length);$('#entryEmpty').hidden=shown.length>0;$('#entryEmpty').textContent=entries.length?'No entries match your search.':'No entries yet. Add your first one above!';for(const entry of shown){const article=safeText('article','','entry-card');const header=safeText('div','','entry-header');header.append(safeText('small',entry.date||'No date'));const remove=safeText('button','Delete','delete-btn');remove.type='button';remove.setAttribute('aria-label','Delete entry '+entry.goal);remove.addEventListener('click',()=>{if(!confirm('Delete this AI log entry?'))return;entries=entries.filter(e=>e.id!==entry.id);store.set(key,JSON.stringify(entries));render();});header.append(remove);article.append(header,safeText('h3',entry.goal));addField(article,'AI prompt',entry.prompt);addField(article,'AI recommendation',entry.recommendation);addField(article,'What I did',entry.action);addField(article,'Was AI correct',entry.correct);addField(article,'What I learned',entry.learned);container.append(article);}}
  const date=$('#logDate');date.value=new Date().toLocaleDateString('en-CA');
  form.addEventListener('submit',event=>{event.preventDefault();const val=id=>$('#'+id).value.trim();const goal=val('goal');if(!goal){$('#logStatus').textContent='Please enter a goal.';return;}entries.unshift({id:typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random(),date:val('logDate'),goal,prompt:val('prompt'),recommendation:val('recommendation'),action:val('action'),correct:val('correct'),learned:val('learned')});const ok=store.set(key,JSON.stringify(entries));$('#logStatus').textContent=ok?'Entry saved in this browser.':'Entry added, but browser storage is unavailable. Export entries to keep a copy.';form.reset();date.value=new Date().toLocaleDateString('en-CA');render();});
  search?.addEventListener('input',render);
  $('#exportEntries')?.addEventListener('click',()=>{const blob=new Blob([JSON.stringify(entries,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ani-ai-log.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  render();
})();
