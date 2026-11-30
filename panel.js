import {makeManager} from './core.js?v=1.0.0-dbu.4';
import {AWARDS,awardAssetUrl} from './awards.js?v=1.0.0-dbu.4';

const $=id=>document.getElementById(id);
const board=window.miro?.board;
if(!board) {
  document.body.textContent='Diese App muss in Miro geöffnet werden.';
  throw new Error('Miro Web SDK unavailable');
}
const manager=makeManager(board);
const levelCount=10;
let busy=false;
let toastTimer;
manager.setUsageHandler?.(usage=>{
  $('usage-last').textContent=usage.lastAction.toLocaleString('de-DE');
  $('usage-total').textContent=usage.sessionTotal.toLocaleString('de-DE');
});
// The panel must still render if a browser temporarily has an older core.js
// in its cache. Warn instead of stopping execution before the award gallery.
const coreCompatible=manager.version==='1.0.0-dbu.4';
manager.setStatusHandler?.(message=>{
  if(busy)$('busy-text').textContent=message;
});

function toast(text,error=false) {
  const el=$('message');
  el.textContent=text;
  el.className='message visible'+(error?' error':'');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.className='message',error?15000:6000);
}

function preview() {
  const parent=$('level-preview');
  parent.replaceChildren();
  for(let i=0;i<10;i++) {
    const el=document.createElement('span');
    el.className='circle compact';
    el.setAttribute('aria-hidden','true');
    parent.append(el);
  }
  const buttons=$('level-buttons');
  buttons.replaceChildren();
  buttons.className='level-buttons many';
  for(let i=1;i<=10;i++) {
    const button=document.createElement('button');
    button.className='level-button';
    button.textContent=String(i);
    button.title=`Level ${i} auf ausgewählte Karten anwenden`;
    button.setAttribute('aria-label',`Level ${i} zuweisen`);
    button.addEventListener('click',()=>run(`Level ${i} setzen`,async(progress)=>{
      const res=await manager.setSelectedLevel(i,progress);
      toast(`Level ${i}: ${res.updated} von ${res.total} Karten aktualisiert.`);
    }));
    buttons.append(button);
  }
  const clear=document.createElement('button');
  clear.id='reset-levels';
  clear.className='level-button level-reset';
  clear.textContent='↺';
  clear.title='Level zurücksetzen: Alle Felder in Seefahrer-Blau, Awards bleiben erhalten';
  clear.setAttribute('aria-label','Alle ausgewählten Karten auf Level 0 zurücksetzen');
  clear.addEventListener('click',()=>run('Level zurücksetzen',async(progress)=>{
    const res=await manager.resetSelectedLevels(progress);
    toast(`${res.updated} von ${res.total} Karten auf Level 0 gesetzt · alle Felder in Seefahrer-Blau.`);
  }));
  buttons.append(clear);
}

async function run(label,fn) {
  if(busy)return;
  busy=true;
  $('busy').hidden=false;
  $('busy-text').textContent=label;
  for(const button of document.querySelectorAll('button')) button.disabled=true;
  manager.beginAction?.();
  try {
    const result=await fn((done,total)=>{
      $('busy-text').textContent=`${label} ${done}/${total}`;
      if(Number.isFinite(total))$('selected-count').textContent=String(total);
    });
    return result;
  } catch(e) {
    console.error('DBU Card Manager',e);
    toast(e?.message||'Ein Fehler ist aufgetreten. Bitte erneut versuchen.',true);
  } finally {
    manager.endAction?.();
    busy=false;
    $('busy').hidden=true;
    for(const button of document.querySelectorAll('button')) button.disabled=false;
  }
}

function awardGallery() {
  const list=$('award-list');
  list.replaceChildren();
  for(const [moduleName,label] of [
    ['board','VON TEILNEHMERBOARD'],
    ...[...new Set(AWARDS.filter(a=>a.module!=='board').map(a=>a.module))]
      .map(day=>[day,day.replace('tag-','TAG ')]),
  ]) {
    const section=document.createElement('section');
    section.className='award-module'+(moduleName==='board'?' award-board':'');
    const heading=document.createElement('div');
    heading.className='award-module-title';
    heading.textContent=label;
    const grid=document.createElement('div');
    grid.className='award-grid';
    for(const award of AWARDS.filter(a=>a.module===moduleName)) {
      const tile=document.createElement('article');
      tile.className='award';
      const icon=document.createElement('img');
      icon.src=awardAssetUrl(award);
      icon.alt=award.name;
      const title=document.createElement('strong');
      title.textContent=award.name;
      const actions=document.createElement('div');
      actions.className='actions';
      const add=document.createElement('button');
      add.textContent='+ Award';
      add.title='Zu ausgewählten Karten hinzufügen';
      add.addEventListener('click',()=>run(`${award.name} hinzufügen`,async(progress)=>{
        const res=await manager.changeAward(award.id,false,progress);
        const skipped=res.skippedLimit?` · ${res.skippedLimit} Karten bereits bei 4 Awards.`:'';
        toast(`${res.changed} von ${res.total} Karten aktualisiert.${skipped}`);
      }));
      const remove=document.createElement('button');
      remove.className='remove';
      remove.textContent='−';
      remove.title='Award von ausgewählten Karten entfernen';
      remove.addEventListener('click',()=>run(`${award.name} entfernen`,async(progress)=>{
        const res=await manager.changeAward(award.id,true,progress);
        toast(`${res.changed} von ${res.total} Karten aktualisiert.`);
      }));
      actions.append(add,remove);
      tile.append(icon,title,actions);
      grid.append(tile);
    }
    section.append(heading,grid);
    list.append(section);
  }
}

$('check-selection').addEventListener('click',()=>run('Auswahl prüfen',async()=>{
  const cards=await manager.selectedCards();
  $('selected-count').textContent=String(cards.length);
  toast(`${cards.length} Avatar-Karte(n) ausgewählt.`);
}));

$('initialize').addEventListener('click',()=>run('Karten vorbereiten',async(progress)=>{
  const selected=await manager.selectedCards();
  if(!selected.length) throw new Error('Bitte Avatar-Karten auswählen.');
  const res=await manager.initializeSelected(levelCount,progress,false,selected);
  toast(`${res.updated} Karten vorbereitet · ${res.unchanged} bereits fertig.`);
}));

$('reset-cards').addEventListener('click',()=>run('Full Reset',async(progress)=>{
  const cards=await manager.selectedCards({allowNew:true});
  if(!cards.length)throw new Error('Bitte Avatar-Karten auswählen.');
  if(!window.confirm(`${cards.length} Karte(n) vollständig zurücksetzen? Alle Manager-Level, Awards und Manager-Daten werden entfernt. Nur die originalen SVG-Avatare bleiben erhalten.`))return;
  const res=await manager.resetSelected(levelCount,progress,cards);
  toast(`${res.reset} Karten vollständig zurückgesetzt · nur SVG-Avatare bleiben.`);
}));

$('check-repair').addEventListener('click',()=>run('Karten prüfen & reparieren',async(progress)=>{
  const res=await manager.checkAndRepairSelected(progress);
  toast(`${res.total} geprüft · ${res.updated} repariert · ${res.healthy} bereits in Ordnung · ${res.awardsRepaired} Awards korrigiert.`);
}));

$('fix-layers').addEventListener('click',()=>run('Karten-Ebenen korrigieren',async(progress)=>{
  const res=await manager.layersSelected(progress);
  toast(`${res.updated} Karte(n) inklusive Kreise und Awards nach vorne geholt.`);
}));

$('rearrange-awards').addEventListener('click',()=>run('Awards anordnen',async(progress)=>{
  const res=await manager.rearrangeSelectedAwards(progress);
  toast(`${res.updated} von ${res.total} Karten vertikal angeordnet.`);
}));

$('reset-awards').addEventListener('click',()=>run('Awards entfernen',async(progress)=>{
  const cards=await manager.selectedCards({allowNew:true});
  if(!cards.length)throw new Error('Bitte Avatar-Karten auswählen.');
  if(!window.confirm(`Alle Awards von ${cards.length} ausgewählten Karte(n) entfernen? Die Level-Felder bleiben erhalten.`))return;
  const res=await manager.resetSelectedAwards(progress,cards);
  toast(`${res.removed} Awards von ${res.updated} Karten entfernt · Level bleiben erhalten.`);
}));

preview();
awardGallery();
window.__dbuPanelReady=true;
if(!coreCompatible)toast('Miro hat alte App-Dateien geladen. Bitte Board mit Strg+Shift+R neu laden.',true);
