import test from 'node:test';
import assert from 'node:assert/strict';
import {createStore} from '../app/state.js';
import {evaluateLesson} from '../app/lessons.js';
function settle(st){for(let i=0;i<700&&st.get().moving;i++)st.tick(.1);assert.equal(st.get().moving,false);}
const passed=(i,st,b,p)=>evaluateLesson(i,st.get(),b,p)[0];
test('Lesson 1 requires the correct equipment label after start',()=>{const st=createStore(),b=st.get();assert.equal(passed(0,st,b),false);st.action('identify:Detector A');assert.equal(passed(0,st,b),false);st.action('identify:Nguồn A');assert.equal(passed(0,st,b),true);});
test('Lesson 2 passes only after selected target is centered and motion ends',()=>{const st=createStore(),b=st.get();assert.equal(passed(1,st,b),false);assert.ok(st.centerTarget());assert.equal(passed(1,st,b),false);settle(st);assert.equal(passed(1,st,b),true);});
test('Lesson 3 requires both physical table motion and correct image prediction',()=>{const st=createStore(),b=st.get();assert.equal(passed(2,st,b,'left'),false);assert.ok(st.move({table:[-.02,0,0]}));settle(st);assert.equal(passed(2,st,b,'right'),false);assert.equal(passed(2,st,b,'left'),true);});
test('Lesson 4 accepts LAO20 CRA10 with B unchanged',()=>{const st=createStore(),b=st.get();assert.ok(st.move({aPrimary:20,aCran:10}));settle(st);assert.equal(passed(3,st,b),true);assert.ok(st.move({bCran:5}));settle(st);assert.equal(passed(3,st,b),false);});
test('Lesson 5 rejects isolated A acquisition and accepts a new paired capture',()=>{const st=createStore(),b=st.get();st.set({planeSelected:'A'});st.acquire();assert.equal(passed(4,st,b),false);st.set({planeSelected:'Both'});st.acquire();assert.equal(passed(4,st,b),true);st.complete(4);st.complete(4);assert.deepEqual(st.get().completed,[4]);});
test('Lesson 6 requires completed Park B translation',()=>{const st=createStore(),b=st.get();assert.equal(passed(5,st,b),false);assert.ok(st.preset('park'));assert.equal(passed(5,st,b),false);settle(st);assert.equal(passed(5,st,b),true);});
test('Lesson 7 needs an acquired roadmap that loses registration',()=>{const st=createStore(),b=st.get();st.set({contrastFrame:2.5});st.acquire();assert.ok(st.roadmap());assert.equal(passed(6,st,b),false);assert.ok(st.move({table:[.02,0,0]}));settle(st);assert.equal(passed(6,st,b),true);});
