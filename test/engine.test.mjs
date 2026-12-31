import test from 'node:test';
import assert from 'node:assert/strict';
import {compare,indexHistory,validate,receipt,availability} from '../public/engine.mjs';
import {samplePlans,games} from '../public/fixture.mjs';
const change = (i,name) => samplePlans[0].map((x,j)=>i===j?name:x);

test('all 20 picks across both teams retain source game, team and role',()=>{
  const idx=indexHistory();
  assert.equal(idx.size,20);
  assert.deepEqual(idx.get('Iris Bolt'),[{game:2,team:'Forge',role:'MID',source:'synthetic/series-a/game-2'}]);
});
test('prior picks block with evidence but prior bans do not carry forward',()=>{
  assert.equal(availability('Iris Bolt').type,'prior-pick');
  assert.equal(availability('Hearthrift').type,'available');
  assert.equal(availability('Silk Bell').type,'current-ban');
});
test('both default plans legal and the decision flips with coach priorities',()=>{
  assert.deepEqual(validate(samplePlans[0]),[]);
  assert.deepEqual(validate(samplePlans[1]),[]);
  assert.equal(compare(samplePlans,[5,5,0]).recommendation,'A');
  assert.equal(compare(samplePlans,[0,0,5]).recommendation,'B');
});
test('invalid alternative suppresses comparison and cannot produce receipt',()=>{
  const plans=[change(2,'Iris Bolt'),samplePlans[1]];
  assert.equal(compare(plans,[4,3,2]).recommendation,'blocked');
  assert.throws(()=>receipt(plans,[4,3,2]),/legal/);
});
test('current bans, missing picks, unknown champions, duplicates and invalid roles rejected',()=>{
  assert.equal(validate(change(2,'Silk Bell'))[0].type,'current-ban');
  assert.equal(validate(change(2,''))[0].type,'empty');
  assert.equal(validate(change(2,'constructor'))[0].type,'unknown');
  assert.deepEqual(validate(change(2,'Gale Harbor')).map(x=>x.type),['role','duplicate']);
});
test('invalid weights fail and matching plans are ties',()=>{
  assert.throws(()=>compare(samplePlans,[0,0,0]),/at least/);
  assert.throws(()=>compare(samplePlans,[1,6,0]),/0 to 5/);
  assert.equal(compare([samplePlans[0],samplePlans[0]],[2,3,1]).recommendation,'tie');
});
test('receipt is reproducible with raw scores and history',()=>{
  const a=receipt(samplePlans,[4,3,2]);
  assert.deepEqual(a,receipt(samplePlans,[4,3,2]));
  assert.deepEqual(a.history,games);
  assert.equal(a.excluded.length,20);
  const A=a.coachInputs[0].reduce((sum,p)=>sum+p.scores.reduce((points,s,i)=>points+s*a.weights[i],0),0);
  assert.equal(A,a.comparison.results[0].score);
});

import {verifyReceipt} from '../public/engine.mjs';
const exported=()=>JSON.parse(JSON.stringify(receipt(samplePlans,[5,5,0])));
const check=data=>verifyReceipt(JSON.stringify(data));

test('export round trips against local fixture',()=>{
  const data=exported();
  assert.deepEqual(check(data),{comparison:data.comparison,mismatches:[]});
});
test('tampered totals, score and winner cannot change recomputation',()=>{
  const data=exported();
  data.comparison.results[1].totals[0]++;
  data.comparison.results[1].score=999;
  data.comparison.recommendation='B';
  const result=check(data);
  assert.deepEqual(result.comparison,exported().comparison);
  assert.deepEqual(result.mismatches,['receipt.comparison.results.1.totals.0',
    'receipt.comparison.results.1.score','receipt.comparison.recommendation']);
});
test('illegal imported pick blocks recommendation even with erased history',()=>{
  const data=exported();
  data.plans[0][2]='Iris Bolt';
  data.history=[];
  const result=check(data);
  assert.equal(result.comparison.recommendation,'blocked');
  assert.match(result.mismatches[0],/prior-pick/);
});
test('malformed JSON and invalid receipt fields fail verification',()=>{
  assert.throws(()=>verifyReceipt('{'),/Malformed JSON/);
  assert.throws(()=>check({...exported(),weights:[0,0,0]}),/weights/);
  assert.deepEqual(check({...exported(),comparison:null}).mismatches,['receipt.comparison']);
});
