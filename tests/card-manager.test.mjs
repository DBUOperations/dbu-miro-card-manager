import test from 'node:test';
import assert from 'node:assert/strict';
import {makeManager} from '../core.js';
import {AWARDS} from '../awards.js';
import {MockBoard} from './mock-sdk.mjs';

test('20 DBU avatars: prepare ten slots, set manual levels, add and remove current awards',async()=>{
  const board=new MockBoard(),manager=makeManager(board);
  const images=Array.from({length:20},(_,i)=>board.add('image',{width:170,height:295,x:i*230,y:0,title:`Avatar ${i}`}));
  board.select(images);
  assert.deepEqual(await manager.initializeSelected(10),{updated:20,unchanged:0,total:20});
  assert.equal((await board.get({type:'shape'})).length,200);
  assert.equal((await board.get({type:'group'})).length,20);
  assert.equal((await manager.initializeSelected(10)).updated,0);
  board.select(images.slice(0,2).map(x=>board.items.get(x.groupId)));
  assert.equal((await manager.setSelectedLevel(5)).updated,2);
  assert.equal((await images[0].getMetadata('dbu_cm_card_v1')).level,5);
  assert.equal((await images[2].getMetadata('dbu_cm_card_v1')).level,0);
  const award=AWARDS[0].id;
  assert.equal((await manager.changeAward(award)).changed,2);
  assert.equal((await manager.changeAward(award)).changed,0);
  assert.equal((await manager.changeAward(award,true)).changed,2);
  assert.equal((await images[0].getMetadata('dbu_cm_card_v1')).badgeIds.length,10);
  assert.equal((await board.get({type:'group'})).length,20);
});

test('protect unrelated manual groups',async()=>{
  const board=new MockBoard(),manager=makeManager(board);
  const a=board.add('image',{width:170,height:295,x:0,y:0});
  const b=board.add('image',{width:170,height:295,x:300,y:0});
  const group=await board.group({items:[a,b]});board.select([group]);
  await assert.rejects(()=>manager.initializeSelected(10),/zusammen gruppiert/);
  assert.equal((await board.get({type:'group'})).length,1);
  assert.equal((await board.get({type:'shape'})).length,0);
});
