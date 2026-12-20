/* Kyle Alexander Steen — original research author; AI-assisted draft. */
const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),t=require('./taxonomy.js'),data=require('./taxonomy-data.js');
t.validate(data);a.equal(data.families.length,12);a.equal(data.responsibilities.length,6);a.equal(t.select(data).length,data.records.length);
const unknown=t.select(data,{disposition:'HOLD'});a(unknown.length>0);a(unknown.every(r=>r.families.length===0&&r.responsibilities.length===0));
a.equal(t.select(data,{family:'Maturgies'}).length,0);a.equal(t.select(data,{query:'not-a-real-test-query'}).length,0);
for(const r of data.records){for(const f of r.families)a(t.select(data,{family:f}).some(x=>x.id===r.id));for(const role of r.responsibilities)a(t.select(data,{responsibility:role}).some(x=>x.id===r.id));}
const m=t.matrix(data);a.equal(m.length,12);a(m.every(r=>r.cells.length===6));a.equal(m.flatMap(r=>r.cells).reduce((n,c)=>n+c.count,0),data.records.reduce((n,r)=>n+r.families.length*r.responsibilities.length,0));
const bad=structuredClone(data);bad.records.find(x=>x.disposition==='HOLD').families=['Maturgies'];a.throws(()=>t.validate(bad));
const els={},make=()=>({children:[],textContent:'',value:'',append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x}});
const document={getElementById:id=>els[id]??=make(),createElement:make};t.mount(document,data);a.equal(els.records.children.length,data.records.length);
els.disposition.value='HOLD';els.disposition.onchange();a.equal(els.records.children.length,unknown.length);els.reset.onclick();a.equal(els.records.children.length,data.records.length);
els.family.value='Maturgies';els.family.onchange();a.match(els.records.children[0].textContent,/No matching/);a.equal(els.matrix.children.length,12);
for(const f of ['taxonomy-data.js','taxonomy.js'])a(fs.existsSync(__dirname+'/'+f));a.match(fs.readFileSync(__dirname+'/taxonomy.html','utf8'),/terraTaxonomy\.mount\(document,terraTaxonomyData\)/);
console.log(data.edition+': '+data.records.length+' contexts; validation, relational filters, HOLD, matrix, reset and mock rendering passed');
