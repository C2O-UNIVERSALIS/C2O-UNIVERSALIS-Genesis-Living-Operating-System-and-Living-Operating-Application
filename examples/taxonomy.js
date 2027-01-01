/* Kyle Alexander Steen — founder and original research author. AI-assisted unsigned draft. */
(function(root){
'use strict';
const norm=x=>String(x??'').trim().toLowerCase();
function validate(data){
 const fail=msg=>{throw new Error('Taxonomy: '+msg)};
 if(data.schema!=='terra-candidate-taxonomy-v1')fail('schema');
 const family=data.families.map(x=>x.name),role=data.responsibilities;
 if(family.length!==12||new Set(family).size!==12||role.length!==6||new Set(role).size!==6)fail('axes');
 if(!family.includes('Maturgies')||!data.families.find(x=>x.name==='Maturgies').description.includes('HOLD'))fail('unresolved family');
 const validTypes=new Set(['historical','philosophical','fiction','scientific','technological','analogy','demonstrated','unknown','simulated']);
 const ids=new Set();
 for(const r of data.records){
   if(ids.has(r.id)||!r.id||!r.term||!r.context||!r.meaning||!validTypes.has(r.type))fail('record');
   ids.add(r.id);
   if(!Array.isArray(r.families)||!Array.isArray(r.responsibilities)||new Set(r.families).size!==r.families.length||new Set(r.responsibilities).size!==r.responsibilities.length||r.families.some(x=>!family.includes(x))||r.responsibilities.some(x=>!role.includes(x)))fail('relations');
   if(r.families.includes('Maturgies'))fail('unqualified family');
   if(r.type==='unknown'||r.disposition==='HOLD'){if(r.disposition!=='HOLD'||r.type!=='unknown'||r.families.length||r.responsibilities.length)fail('unknown must remain held');}
   else if(r.disposition!=='CLASSIFIED'||!r.families.length||!r.responsibilities.length)fail('classification');
 }
 return data;
}
function select(data,{query='',family='',responsibility='',type='',disposition=''}={}){
 const q=norm(query);
 return data.records.filter(r=>(!family||r.families.includes(family))&&(!responsibility||r.responsibilities.includes(responsibility))&&(!type||r.type===type)&&(!disposition||r.disposition===disposition)&&(!q||norm([r.term,r.context,r.meaning,...r.families,...r.responsibilities].join(' ')).includes(q)));
}
function matrix(data,records=data.records){return data.families.map(f=>({family:f.name,cells:data.responsibilities.map(r=>({responsibility:r,count:records.filter(x=>x.families.includes(f.name)&&x.responsibilities.includes(r)).length}))}));}
function mount(doc,data){
 validate(data);
 const el=id=>doc.getElementById(id),make=(tag,text)=>{let n=doc.createElement(tag);n.textContent=text;return n};
 const option=(select,value,label=value)=>{let o=make('option',label);o.value=value;select.append(o)};
 el('edition').textContent=data.edition;
 for(const f of data.families){option(el('family'),f.name);const n=make('li',f.name+' — '+f.description);el('families').append(n);}
 for(const r of data.responsibilities)option(el('responsibility'),r);
 for(const t of [...new Set(data.records.map(x=>x.type))])option(el('type'),t);
 option(el('disposition'),'CLASSIFIED','Classified');option(el('disposition'),'HOLD','Held / unresolved');
 function render(){
   const filters=Object.fromEntries(['query','family','responsibility','type','disposition'].map(k=>[k,el(k).value]));
   const rows=select(data,filters);el('count').textContent=rows.length+' of '+data.records.length+' example contexts';
   el('records').replaceChildren();if(!rows.length)el('records').append(make('p','No matching examples. Change the filters.'));
   for(const r of rows){let a=make('article','');a.append(make('h3',r.term),make('small',r.context+' · '+r.type+' · '+r.disposition),make('p',r.meaning),make('p','Families: '+(r.families.join(', ')||'Unresolved')),make('p','Responsibilities: '+(r.responsibilities.join(', ')||'Unresolved')));el('records').append(a);}
   el('matrix').replaceChildren();for(const row of matrix(data,rows)){let tr=make('tr',''),th=make('th',row.family);th.scope='row';tr.append(th,...row.cells.map(c=>make('td',String(c.count))));el('matrix').append(tr);}
 }
 for(const k of ['query','family','responsibility','type','disposition'])el(k)[k==='query'?'oninput':'onchange']=render;
 el('reset').onclick=()=>{for(const k of ['query','family','responsibility','type','disposition'])el(k).value='';render();};
 render();
}
const api={validate,select,matrix,mount};if(typeof module==='object'&&module.exports)module.exports=api;else root.terraTaxonomy=api;
})(globalThis);
