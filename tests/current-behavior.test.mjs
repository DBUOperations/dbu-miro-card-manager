import test from 'node:test';
import assert from 'node:assert/strict';
import {makeManager} from '../core.js';
import {AWARDS,ALL_AWARDS} from '../awards.js';
import {MockBoard,duplicateAvatar} from './mock-sdk.mjs';

const CARD='dbu_cm_card_v1';
const makeAvatar=(b,x=1000,y=800)=>b.add('image',{title:'User Avatar',width:170,height:295,x,y,url:'https://example.invalid/card.svg'});
const meta=async img=>img.getMetadata(CARD);
const shapes=async (b,img)=>Promise.all((await meta(img)).badgeIds.map(id=>b.getById(id)));

test('thirteen active awards: board plus Tag 1, Tag 2 and Tag 3, legacy IDs remain recognized',()=>{
  assert.equal(AWARDS.length,13);
  assert.equal(ALL_AWARDS.length,33);
  assert.equal(AWARDS.filter(a=>a.module==='board').length,1);
  assert.equal(AWARDS.filter(a=>a.module==='tag-1').length,4);
  assert.equal(AWARDS.filter(a=>a.module==='tag-2').length,4);
  assert.equal(AWARDS.filter(a=>a.module==='tag-3').length,4);
  assert.equal(new Set(ALL_AWARDS.map(a=>a.id)).size,33);
  assert.deepEqual(AWARDS.map(a=>a.name),['READY PLAYER','IMPULS','KI-ENTDECKER:IN','PROMPT','FEEDBACK-PROFI','FUTURE SCOUT','TOOL PILOT','PROJEKT STARTER','FEEDBACK PROFI','ART EXPLORER','LOGO LEGEND','BRAND BUILDER','VIBE CODER']);
});

test('fixed 10 empty rounded rectangles, colors change without text',async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  b.select([img]);await m.initializeSelected(3);
  const initial=await shapes(b,img);
  assert.equal(initial.length,10);
  assert.ok(initial.every(x=>x.shape==='round_rectangle' && !x.content.replace(/<[^>]*>/g,'').trim()));
  b.select([await b.getById(img.groupId)]);
  await m.setSelectedLevel(7);
  const after=await shapes(b,img);
  assert.deepEqual(after.map(s=>s.style.fillColor),Array.from({length:10},(_,i)=>i<7?'#FEF400':'#214A6A'));
  assert.ok(after.every(x=>x.content==='<p></p>'));
  await m.resetSelectedLevels();
  assert.ok((await shapes(b,img)).every(s=>s.style.fillColor==='#214A6A'));
});

test('different day awards remain distinct and remove independently',async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  b.select([img]);await m.initializeSelected(10);
  await m.changeAward('tag-1-prompt');await m.changeAward('tag-1-feedback-profi');
  assert.deepEqual((await meta(img)).awards.map(a=>a.id),['tag-1-prompt','tag-1-feedback-profi']);
  await m.changeAward('tag-1-prompt',true);
  assert.deepEqual((await meta(img)).awards.map(a=>a.id),['tag-1-feedback-profi']);
});

test('prepared group in frame: color, add award, remove award, reset all keep frame owner',async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  b.select([img]);await m.initializeSelected(10);
  const f=b.add('frame',{x:1000,y:800,width:900,height:850});
  await f.add(await b.getById(img.groupId));
  assert.equal((await b.getById(img.id)).parentId,f.id);
  b.select([await b.getById(img.groupId)]);
  await m.setSelectedLevel(6);
  assert.equal((await b.getById(img.id)).parentId,f.id);
  assert.equal((await meta(img)).level,6);
  await m.changeAward('tag-1-ki-entdeckerin');
  assert.equal((await b.getById(img.id)).parentId,f.id);
  assert.equal((await meta(img)).awards.length,1);
  assert.equal(b.frameDetachCount,1);
  assert.equal(b.frameAttachCount,2);
  await m.changeAward('tag-1-ki-entdeckerin',true);
  assert.equal((await b.getById(img.id)).parentId,f.id);
  assert.equal((await meta(img)).awards.length,0);
  await m.resetSelected();
  assert.equal((await b.getById(img.id)).parentId,f.id);
  assert.equal(await meta(img),null);
  assert.equal((await b.get({type:'shape'})).length,0);
});

test('brand new image already in frame can be prepared then updated without changing its frame',async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  const f=b.add('frame',{x:1000,y:800,width:900,height:850});
  await f.add(img);
  b.select([img]);await m.initializeSelected(10);
  assert.equal((await b.getById(img.id)).parentId,f.id);
  assert.equal((await meta(img)).badgeIds.length,10);
  await m.changeAward('ready-player');
  assert.equal((await b.getById(img.id)).parentId,f.id);
  assert.equal((await meta(img)).awards[0].id,'ready-player');
});

test('copied card in frame changes independently without changing original',async()=>{
  const b=new MockBoard(),m=makeManager(b),original=makeAvatar(b);
  b.select([original]);await m.initializeSelected(10);
  const copy=await duplicateAvatar(b,original,300);
  const frame=b.add('frame',{x:1400,y:800,width:1000,height:850});
  await frame.add(copy.group);
  b.select([copy.group]);await m.setSelectedLevel(9);
  assert.equal((await b.getById(copy.image.id)).parentId,frame.id);
  assert.equal((await meta(copy.image)).level,9);
  assert.equal((await meta(original)).level,0);
  await m.changeAward('ready-player');
  assert.equal((await meta(original)).awards.length,0);
});

test('legacy six numbered slots upgrade to ten blank slots without dropping old award or changing level',async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  b.select([img]);await m.initializeSelected(10);
  await m.setSelectedLevel(4);
  const entry=await meta(img);
  const originalBadges=[...entry.badgeIds];
  // Emulate the exact 1.9.3 six-slot state, retaining its card and award data.
  for(let i=0;i<6;i++){
    const s=await b.getById(originalBadges[i]);
    s.content=`<p>${i+1}</p>`;
    s.shape='circle';
  }
  for(const id of originalBadges.slice(6))await b.remove(await b.getById(id));
  const group=await b.getById(img.groupId);
  group.ids=group.ids.filter(id=>!originalBadges.slice(6).includes(id));
  await img.setMetadata(CARD,{...entry,badgeIds:entry.badgeIds.slice(0,6),count:6});
  b.select([group]);
  const result=await m.initializeSelected(10);
  assert.equal(result.updated,1);
  const upgraded=await meta(img);
  assert.equal(upgraded.count,10);assert.equal(upgraded.level,4);
  const cells=await shapes(b,img);
  assert.ok(cells.every(s=>s.shape==='round_rectangle'&&s.content==='<p></p>'));
  assert.equal(cells.length,10);
  assert.equal((await b.get({type:'shape'})).length,10);
});

test('in-frame Reset Levels and Repair preserve frame without structural detach for healthy cards',async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  b.select([img]);await m.initializeSelected(10);
  const frame=b.add('frame',{x:1000,y:800,width:1000,height:850});
  await frame.add(await b.getById(img.groupId));
  b.select([await b.getById(img.groupId)]);
  await m.setSelectedLevel(8);
  const before=b.frameDetachCount;
  await m.resetSelectedLevels();
  assert.equal(b.frameDetachCount,before);
  assert.equal((await b.getById(img.id)).parentId,frame.id);
  await m.checkAndRepairSelected();
  assert.equal((await b.getById(img.id)).parentId,frame.id);
});

test('selecting containing Frame finds only the avatar groups inside it',async()=>{
  const b=new MockBoard(),m=makeManager(b);
  const first=makeAvatar(b,980,800),second=makeAvatar(b,1230,800);
  b.select([first,second]);await m.initializeSelected(10);
  const f=b.add('frame',{x:1120,y:800,width:750,height:850});
  await f.add(await b.getById(first.groupId));
  await f.add(await b.getById(second.groupId));
  b.select([f]);
  const found=await m.selectedCards();
  assert.deepEqual(found.map(x=>x.image.id).sort(),[first.id,second.id].sort());
});

test('in-frame award reset leaves the ten colored fields and restores group into frame',async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  b.select([img]);await m.initializeSelected(10);
  await m.setSelectedLevel(5);
  await m.changeAward('tag-1-impuls');
  await m.changeAward('tag-1-prompt');
  const frame=b.add('frame',{x:1000,y:800,width:1000,height:850});
  await frame.add(await b.getById((await b.getById(img.id)).groupId));
  b.select([await b.getById((await b.getById(img.id)).groupId)]);
  const result=await m.resetSelectedAwards();
  assert.equal(result.removed,2);
  assert.equal((await b.getById(img.id)).parentId,frame.id);
  const current=await meta(img);
  assert.deepEqual(current.awards,[]);
  assert.equal(current.level,5);
  assert.equal((await shapes(b,img)).filter(s=>s.style.fillColor==='#FEF400').length,5);
});


test('level slots align exactly with 10px avatar image gutters; awards shift +5px right', async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  b.select([img]);await m.initializeSelected(10);
  const badges=await shapes(b,img);
  const left=badges[0].x-badges[0].width/2;
  const right=badges.at(-1).x+badges.at(-1).width/2;
  const almost=(a,c)=>assert.ok(Math.abs(a-c)<0.001,`expected ${a} to equal ${c}`);
  almost(left,img.x-img.width/2+10);
  almost(right,img.x+img.width/2-10);
  assert.ok(badges.every(s=>s.content==='<p></p>'));
  await m.changeAward('ready-player');
  const entry=await meta(img);
  const icon=await b.getById(entry.awards[0].itemId);
  almost(icon.x,img.x+img.width*.37+5);
});

test('Repair migrates previous badge spacing and award x-position inside frame without losing level or awards',async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  b.select([img]);await m.initializeSelected(10);
  await m.setSelectedLevel(5);
  await m.changeAward('ready-player');
  const frame=b.add('frame',{x:1000,y:800,width:1000,height:900});
  await frame.add(await b.getById((await b.getById(img.id)).groupId));
  const before=await b.getById(img.id);
  b.select([await b.getById(before.groupId)]);
  const previous=await meta(before);
  // Simulate positions and widths from v1.10.0 before the 10px alignment change.
  const oldWidth=Math.min(170*.105,(170*.94-9*170*.012)/10);
  const oldGap=170*.012;
  const left=before.x-(10*oldWidth+9*oldGap)/2+oldWidth/2;
  for(let i=0;i<10;i++){
    const shape=await b.getById(previous.badgeIds[i]);
    shape.x=left+i*(oldWidth+oldGap);
    shape.width=oldWidth;
  }
  const oldIcon=await b.getById(previous.awards[0].itemId);
  oldIcon.x-=5;
  const oldIconId=oldIcon.id;
  const result=await m.checkAndRepairSelected();
  assert.equal(result.updated,1);
  const live=await b.getById(img.id);
  const updated=await meta(live);
  assert.equal(updated.level,5);
  assert.deepEqual(updated.awards.map(a=>a.id),['ready-player']);
  assert.equal(updated.awards[0].itemId,oldIconId);
  assert.equal((await b.getById(img.id)).parentId,frame.id);
  const current=await shapes(b,live);
  assert.ok(Math.abs(current[0].x-current[0].width/2-(live.x-live.width/2+10))<0.001);
  assert.ok(Math.abs(current.at(-1).x+current.at(-1).width/2-(live.x+live.width/2-10))<0.001);
  assert.equal(current.filter(x=>x.style.fillColor==='#FEF400').length,5);
  const icon=await b.getById(oldIconId);
  assert.ok(Math.abs(icon.x-(live.x+live.width*.37+5))<0.001);
});

test('legacy award stays recognized, levels remain usable, repair restores it, reset removes it',async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  b.select([img]);await m.initializeSelected(10);await m.changeAward('tag-1-prompt');
  const current=await meta(img), entry=current.awards[0], icon=await b.getById(entry.itemId);
  const old=ALL_AWARDS.find(a=>a.id==='m03-faktencheck');
  icon.title=`Award: ${old.name}`;
  await icon.setMetadata('dbu_cm_award_v1',{cardId:img.id,id:old.id});
  entry.id=old.id;await img.setMetadata(CARD,current);
  b.select([await b.getById((await b.getById(img.id)).groupId)]);await m.setSelectedLevel(4);
  assert.equal((await meta(img)).level,4);
  assert.equal((await meta(img)).awards[0].id,old.id);
  await assert.rejects(()=>m.changeAward(old.id),/Unbekannter Award/);
  b.items.delete(entry.itemId);await m.checkAndRepairSelected();
  const repaired=(await meta(img)).awards[0];assert.equal(repaired.id,old.id);
  assert.notEqual(repaired.itemId,entry.itemId);
  await m.resetSelectedAwards();assert.deepEqual((await meta(img)).awards,[]);
  assert.equal((await meta(img)).level,4);
});

test('Tag 2 awards coexist with Tag 1, independently remove, repair, and preserve level',async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  b.select([img]);await m.initializeSelected(10);await m.setSelectedLevel(7);
  await m.changeAward('tag-1-feedback-profi');
  for(const id of ['tag-2-feedback-profi','tag-2-future-scout','tag-2-tool-pilot']) assert.equal((await m.changeAward(id)).changed,1);
  assert.equal((await m.changeAward('tag-2-projekt-starter')).skippedLimit,1);
  assert.equal((await m.changeAward('tag-2-feedback-profi')).changed,0);
  await m.changeAward('tag-1-feedback-profi',true);
  assert.equal((await m.changeAward('tag-2-projekt-starter')).changed,1);
  const current=await meta(img);
  assert.deepEqual(current.awards.map(a=>a.id),['tag-2-feedback-profi','tag-2-future-scout','tag-2-tool-pilot','tag-2-projekt-starter']);
  b.items.delete(current.awards[0].itemId);
  b.select([await b.getById((await b.getById(img.id)).groupId)]);
  await m.checkAndRepairSelected();
  const repaired=await meta(img);
  assert.equal(repaired.level,7);
  assert.deepEqual(new Set(repaired.awards.map(a=>a.id)),new Set(current.awards.map(a=>a.id)));
  assert.notEqual(repaired.awards.find(a=>a.id==='tag-2-feedback-profi').itemId,current.awards[0].itemId);
  await m.changeAward('tag-2-feedback-profi',true);
  assert.equal((await meta(img)).awards.length,3);
});


test('Tag 3: all four awards work independently, mixed-day repair preserves previous awards and level',async()=>{
  const b=new MockBoard(),m=makeManager(b),img=makeAvatar(b);
  b.select([img]);await m.initializeSelected(10);await m.setSelectedLevel(8);
  await m.changeAward('tag-1-prompt');await m.changeAward('tag-2-tool-pilot');
  const ids=['tag-3-art-explorer','tag-3-logo-legend','tag-3-brand-builder','tag-3-vibe-coder'];
  for(const id of ids){
    assert.equal((await m.changeAward(id)).changed,1);
    assert.equal((await m.changeAward(id)).changed,0);
    assert.equal((await m.changeAward(id,true)).changed,1);
  }
  await m.changeAward(ids[0]);await m.changeAward(ids[1]);
  assert.equal((await m.changeAward(ids[2])).skippedLimit,1);
  const before=await meta(img);
  b.items.delete(before.awards.find(a=>a.id===ids[0]).itemId);
  b.select([await b.getById((await b.getById(img.id)).groupId)]);
  await m.checkAndRepairSelected();
  const after=await meta(img);
  assert.equal(after.level,8);
  assert.deepEqual(new Set(after.awards.map(a=>a.id)),new Set(['tag-1-prompt','tag-2-tool-pilot',ids[0],ids[1]]));
  assert.notEqual(after.awards.find(a=>a.id===ids[0]).itemId,before.awards.find(a=>a.id===ids[0]).itemId);
});
