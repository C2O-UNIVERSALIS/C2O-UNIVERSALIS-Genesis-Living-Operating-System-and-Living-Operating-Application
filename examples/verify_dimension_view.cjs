/* Kyle Alexander Steen — original project author; AI-assisted test. */
'use strict';
const a=require('node:assert/strict'),fs=require('node:fs'),model=require('./dimension-model.js'),view=require('./dimension-view.js'),interaction=require('./dimension-interaction.js'),avatar=require('./dimension-avatar.js');
const m=model.createDemo(),s=m.source(),x=m.create(1,2),y=m.create(4,4);
a.deepEqual([s.width,s.height],[2,3]);a.notEqual(x,y);a.equal(m.view(x).originId,m.view(y).originId);a.equal(m.view(x).mesh.volume,6);a.equal(m.view(y).mesh.volume,24);
a.deepEqual(m.view(x).mesh.vertices.slice(0,4),m.view(y).mesh.vertices.slice(0,4));a.equal(m.view(x).mesh.vertices.length,8);a.equal(m.view(x).mesh.faces.length,6);
const snap=m.view(x);snap.mesh.vertices[0][0]=99;a.equal(m.view(x).mesh.vertices[0][0],0);a.equal(m.create(0,1),null);a.equal(m.create(1,0),null);a.equal(m.create(NaN,1),null);
m.tick();a.ok(m.view(x));m.tick();a.equal(m.view(x),null);a.ok(m.view(y));a.equal(m.records().find(r=>r.id===x).status,'expired');a.deepEqual(m.source(),s);const z=m.recreate(x);a.notEqual(z,x);a.equal(m.view(z).originId,s.id);a.equal(m.view(z).mesh.volume,6);a.equal(m.recreate('unknown'),null);
for(let i=m.records().length;i<16;i++)a.ok(m.create(1,1));a.equal(m.create(1,1),null);
const ctx={clearRect(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},fillText(){},arc(){}};
function element(){return {value:'',textContent:'',children:[],events:{},disabled:false,attrs:{},append(o){this.children.push(o);},replaceChildren(){this.children=[];},addEventListener(n,cb){this.events[n]=cb;},setAttribute(k,v){this.attrs[k]=v;},getContext(){return ctx;},width:640,height:420};}
const els=Object.fromEntries(['avatar-id','avatar-surface','avatar-position','surface-map','transfer','reflect','plane-x-minus','plane-x-plus','plane-y-minus','plane-y-plus','depth','life','create','step','restore','reset','history','clock','origin','dimensions','volume','state','notice','solid','enter','return','inspect','nav-state','location','checkpoint','move-x-minus','move-x-plus','move-y-minus','move-y-plus','move-z-minus','move-z-plus'].map(i=>[i,element()]));els.depth.value='1';els.life.value='3';
const vm=view.mount({getElementById:id=>els[id],createElement:()=>element()},model,interaction,avatar);a.equal(vm.snapshot().records.length,1);a.match(els.volume.textContent,/6 cubic/);a.match(els.solid.attrs['aria-label'],/prism/);
els.depth.value='4';els.life.value='1';els.create.events.click();a.match(els.volume.textContent,/24 cubic/);a.equal(vm.snapshot().records.length,2);els.step.events.click();a.match(els.state.textContent,/Expired/);a.equal(els.volume.textContent,'—');a.match(els.solid.attrs['aria-label'],/No active/);
els.restore.events.click();a.match(els.state.textContent,/Active/);a.match(els.volume.textContent,/24 cubic/);a.equal(vm.snapshot().records.length,3);
els.history.value=vm.snapshot().records[0].id;els.history.events.change();a.match(els.volume.textContent,/6 cubic/);
els.depth.value='0';els.create.events.click();a.match(els.notice.textContent,/whole number/);a.equal(vm.snapshot().records.length,3);
els.reset.events.click();a.equal(vm.snapshot().now,0);a.equal(vm.snapshot().records.length,0);a.equal(els.volume.textContent,'—');a.equal(els.history.disabled,true);
// Integrated interaction tests on top of all preceding GEN-002 checks.
const origin=model.createDemo().source();
els.create.events.click();const first=vm.snapshot().selected;
a.equal(vm.snapshot().navigation.context.page,'surface');a.equal(els.enter.disabled,false);
els.enter.events.click();a.match(els["nav-state"].textContent,/Inside/);a.equal(els.history.disabled,true);a.equal(els.create.disabled,true);a.equal(els.return.disabled,false);a.match(els.solid.attrs['aria-label'],/Cursor/);
els.create.events.click();a.equal(vm.snapshot().records.length,1);els['move-x-minus'].events.click();a.match(els.notice.textContent,/refused/);a.deepEqual(vm.snapshot().navigation.context.position,[0,0,0]);
els.inspect.events.click();a.match(els.notice.textContent,/Move to marker/);
for(const id of ['move-x-plus','move-y-plus','move-z-plus'])els[id].events.click();
a.deepEqual(vm.snapshot().navigation.context.position,[1,1,1]);els.inspect.events.click();a.match(els.notice.textContent,/Marker inspected/);a.equal(vm.snapshot().navigation.context.inspections,1);
els['move-z-plus'].events.click();a.match(els.notice.textContent,/refused/);a.deepEqual(vm.snapshot().navigation.context.position,[1,1,1]);
els.return.events.click();a.equal(vm.snapshot().navigation.context.page,'surface');a.match(els.checkpoint.textContent,/Saved at \(1, 1, 1\)/);els.enter.events.click();a.deepEqual(vm.snapshot().navigation.context.position,[1,1,1]);a.equal(vm.snapshot().navigation.context.inspections,1);
for(let i=0;i<3;i++)els.step.events.click();a.equal(vm.snapshot().navigation.context.page,'surface');a.equal(vm.snapshot().navigation.lastReturn.reason,'expired');a.equal(els.enter.disabled,true);a.match(els.notice.textContent,/Returned to original surface/);
els.restore.events.click();a.notEqual(vm.snapshot().selected,first);els.enter.events.click();a.deepEqual(vm.snapshot().navigation.context.position,[0,0,0]);a.equal(vm.snapshot().navigation.context.inspections,0);els.reset.events.click();a.equal(vm.snapshot().navigation.context.page,'surface');a.equal(vm.snapshot().records.length,0);
const local=model.createDemo(),s0=local.source(),id=local.create(2,2),nav=interaction.interaction(local,{edition:s0.edition,page:'surface',selection:s0.id,cursor:[1,2]}),other=s0.edition==='public'?'private':'public';
a.equal(nav.enter(id,other,true),false);a.equal(nav.enter(id,s0.edition,false),false);a.equal(nav.enter(id,s0.edition,true),true);a.equal(nav.step(1,0,0,other,true),false);a.equal(nav.interact('modify-source',s0.edition,true),null);local.tick();local.tick();a.equal(nav.step(1,0,0,s0.edition,true),false);a.equal(nav.state().context.page,'surface');a.deepEqual(local.source(),s0);

// GEN-004: reuse existing interaction checks above; verify integrated avatar controls.
const initial=vm.snapshot().avatar.identity;
a.equal(vm.snapshot().avatar.surface,'garden');els['plane-x-plus'].events.click();a.deepEqual(vm.snapshot().avatar.position,[1,0]);els.reflect.events.click();a.deepEqual(vm.snapshot().avatar.position,[1,0]);els['plane-y-minus'].events.click();a.match(els.notice.textContent,/refused/);
els.create.events.click();const gardenView=vm.snapshot().selected;els.transfer.events.click();a.equal(vm.snapshot().avatar.surface,'studio');a.deepEqual(vm.snapshot().avatar.identity,initial);a.equal(vm.snapshot().records.length,0);a.match(els['surface-map'].attrs['aria-label'],/studio surface/);
els['plane-y-plus'].events.click();els.reflect.events.click();a.deepEqual(vm.snapshot().avatar.position,[2,1]);els.reflect.events.click();a.deepEqual(vm.snapshot().avatar.position,[0,1]);
els.create.events.click();els.enter.events.click();a.equal(vm.snapshot().avatar.dimension,3);a.equal(els.transfer.disabled,true);a.equal(els.reflect.disabled,true);els.transfer.events.click();a.equal(vm.snapshot().avatar.surface,'studio');els['move-x-plus'].events.click();els.return.events.click();a.deepEqual(vm.snapshot().avatar.position,[0,1]);
els.transfer.events.click();a.deepEqual(vm.snapshot().avatar.position,[1,0]);a.equal(vm.snapshot().selected,gardenView);a.equal(vm.snapshot().records.length,1);els.transfer.events.click();a.deepEqual(vm.snapshot().avatar.position,[0,1]);els.enter.events.click();a.deepEqual(vm.snapshot().avatar.position,[1,0,0]);for(let j=0;j<3;j++)els.step.events.click();a.equal(vm.snapshot().avatar.dimension,2);a.deepEqual(vm.snapshot().avatar.position,[0,1]);a.deepEqual(vm.snapshot().avatar.identity,initial);els.reset.events.click();a.equal(vm.snapshot().avatar.surface,'garden');a.deepEqual(vm.snapshot().avatar.position,[0,0]);els.transfer.events.click();a.equal(vm.snapshot().records.length,0);a.deepEqual(vm.snapshot().avatar.position,[0,0]);

const h=fs.readFileSync(__dirname+'/dimension-view.html','utf8');a.match(h,/terraDimensionView\.mount\(document,terraDimensionModel,terraDimensionInteraction,terraDimensionAvatar\)/);for(const id of Object.keys(els))a.match(h,new RegExp('id="'+id+'"'));
console.log('dimension + interaction prototype: GEN-002 checks retained; bounded entry, movement, marker, return, checkpoint, expiry, reset, two-surface avatar, reflection, scoped history and mock canvas passed');
