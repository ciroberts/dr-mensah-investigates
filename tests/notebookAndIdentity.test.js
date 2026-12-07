import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCaseNotebook } from '../src/cases/001-Scandbury/collabNotes.js';
import { paginateNotebook } from '../src/notes/investigationNotebook.js';
import { visibleIntake } from '../src/cases/001-Scandbury/caseIdentity.js';
import { photographMatrix } from '../src/scenes/photographProjection.js';

test('legacy case reference is presented as 576 without modifying the saved original',()=>{
 const original={id:'case-001-intake-original',caseReference:'001',title:'Original',paragraphs:['Unchanged']};
 const display=visibleIntake(original);assert.equal(display.caseReference,'576');assert.equal(original.caseReference,'001');assert.equal(display.paragraphs,original.paragraphs);
 const other={id:'other',caseReference:'888'};assert.equal(visibleIntake(other),other);
});
test('completed interaction becomes an attributed summary, not quoted dialogue or an assumed role',()=>{
 const record={id:'case-001-entrance-intercom:completed:0:v1',outcome:'entry',summary:'Spoke to the butler.',transcript:[{speaker:'Butler',text:'Secret exact transcript sentence.'},{speaker:'Investigator',choiceId:'identify',text:'Original reply'}]};
 const snapshot=structuredClone(record);const pages=buildCaseNotebook([record]);const arrival=pages.find(p=>p.areaId==='arrival');assert.equal(arrival.locationLabel,'Scandbury Mansion');assert.equal(arrival.entries[0].createdBy,'Investigator');assert.match(arrival.entries[0].content.join(' '),/Permission to enter/);assert.doesNotMatch(JSON.stringify(pages),/Secret exact|butler|Original reply/);assert.deepEqual(record,snapshot);
});
test('logical location/area groups have bounded continuations and stable page IDs as notes append',()=>{
 const entries=Array.from({length:20},(_,i)=>({id:`note-${i}`,locationId:'mansion',locationLabel:'Mansion',areaId:i<15?'arrival':'grounds',areaLabel:i<15?'Arrival':'Grounds',content:['Observation.']}));
 const before=paginateNotebook(entries);assert.ok(before.every(p=>p.entries.length<=6));assert.ok(before.some(p=>p.continuation===2));const after=paginateNotebook([...entries,{...entries[19],id:'next'}]);assert.deepEqual(after.slice(0,-1).map(p=>p.id),before.slice(0,-1).map(p=>p.id));assert.equal(before.flatMap(p=>p.entries).length,20);
});
test('duplicate and deferred legacy records do not invent an entry grant or duplicate notes',()=>{
 const record={id:'old',outcome:'deferred',transcript:[]};const pages=buildCaseNotebook([record,record]);const entries=pages.flatMap(p=>p.entries).filter(e=>e.id==='old');assert.equal(entries.length,1);assert.doesNotMatch(entries[0].content.join(' '),/Permission to enter.*granted/);
});
test('projective photo maps all four corners exactly on wide and portrait cover planes',()=>{
 const corners=[[28.05,17.32],[42.1,13.5],[43.48,30.18],[29.49,32.73]];
 for(const [w,h] of [[1672,941],[1500,844]]){
  const m=photographMatrix(corners,w,h);assert.ok(m.every(Number.isFinite));
  for(const [i,[x,y]] of [[0,[0,0]],[1,[1000,0]],[2,[1000,2000/3]],[3,[0,2000/3]]]){
   const denominator=m[3]*x+m[7]*y+m[15];const actual=[(m[0]*x+m[4]*y+m[12])/denominator,(m[1]*x+m[5]*y+m[13])/denominator];
   assert.ok(Math.abs(actual[0]-corners[i][0]*w/100)<1e-7);assert.ok(Math.abs(actual[1]-corners[i][1]*h/100)<1e-7);
  }
 }
});
