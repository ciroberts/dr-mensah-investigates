import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyProgress, readProgress, saveProgress } from '../src/state/caseProgress.js';
import { beginConversation, advanceConversation, completeConversation, validConversation } from '../src/dialogue/conversationProgress.js';
import { intercomDialogue as d } from '../src/cases/001-Scandbury/intercomDialogue.js';
const advance = (p, choice) => advanceConversation(p, d, p.activeConversation.nodeId, choice);
const grant = () => {
 let p=beginConversation(emptyProgress(),d);p=advance(p);p=advance(p,'identify');p=advance(p);p=advance(p,'entry');return p;
};
test('starting and stepping never files premature notes or opens gate',()=>{
 const p=grant();assert.equal(p.activeConversation.nodeId,'permission');assert.equal(p.conversationNotes,undefined);assert.equal(p.flags,undefined);assert.equal(beginConversation(p,d),p);
});
test('completion grants entry once and preserves intake/unrelated progress',()=>{
 let p=grant();p={...p,documents:{original:{title:'Original'}},custom:'kept'};const done=completeConversation(p,d,'permission');
 assert.equal(done.flags.scandburyEntryGranted,true);assert.equal(done.activeConversation,null);assert.equal(done.conversationNotes.length,1);assert.equal(done.conversationNotes[0].transcript.at(-1).speaker,'Butler');assert.deepEqual(done.documents,p.documents);assert.equal(done.custom,'kept');assert.equal(completeConversation(done,d,'permission'),done);
});
test('stale clicks, invalid options and reused topic cannot advance twice',()=>{
 let p=beginConversation(emptyProgress(),d);p=advance(p);const next=advance(p,'identify');assert.equal(advanceConversation(next,d,'introduction','identify'),next);assert.equal(advance(p,'bad'),p);
 p=advance(next);p=advance(p,'ask-guidance');p=advance(p);assert.equal(p.activeConversation.nodeId,'enquiries');assert.equal(advance(p,'ask-guidance'),p);
});
test('save/load resumes exact pending reply with no duplicate transcript',()=>{
 const data=new Map();const storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)};let p=grant();saveProgress(storage,p);p=readProgress(storage);assert.equal(validConversation(p.activeConversation,d),true);assert.equal(p.activeConversation.nodeId,'permission');assert.equal(p.conversationNotes,undefined);assert.equal(completeConversation(p,d,'permission').conversationNotes.length,1);
});
test('polite departure does not grant entry and repeat call has a different opening',()=>{
 let p=beginConversation(emptyProgress(),d);p=advance(p);p=advance(p,'leave');p=completeConversation(p,d,'farewell');assert.equal(Boolean(p.flags.scandburyEntryGranted),false);p=beginConversation(p,d);assert.equal(p.activeConversation.nodeId,'returning');
});
test('repeat exchanges preserve earlier records and existing gate permission',()=>{
 let p=completeConversation(grant(),d,'permission');const original=structuredClone(p.conversationNotes[0]);p=beginConversation(p,d);p=advance(p);p=advance(p,'leave');p=completeConversation(p,d,'farewell');assert.equal(p.flags.scandburyEntryGranted,true);assert.equal(p.conversationNotes.length,2);assert.deepEqual(p.conversationNotes[0],original);assert.equal(new Set(p.events).size,2);
});
test('corrupt pending state can be replaced without trapping the investigator',()=>{
 const p={...emptyProgress(),activeConversation:{id:d.id,nodeId:'greeting',run:0}};assert.equal(validConversation(p.activeConversation,d),false);assert.equal(validConversation(beginConversation(p,d).activeConversation,d),true);
});
test('another authored conversation uses its own flags and record without Scandbury behavior',()=>{
 const other={id:'case-002-witness',title:'Witness interview',speaker:'Witness',start:'reply',repeatStarts:['reply'],nodes:{reply:{text:'Thank you.',outcome:'done'}},outcomes:{done:{flags:{witnessSpoken:true},summary:'Witness interview concluded.'}}};
 const p=completeConversation(beginConversation(emptyProgress(),other),other,'reply');assert.equal(p.flags.witnessSpoken,true);assert.equal(p.flags.scandburyEntryGranted,undefined);assert.equal(p.conversationNotes[0].summary,'Witness interview concluded.');
});
