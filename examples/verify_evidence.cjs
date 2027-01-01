// Kyle Alexander Steen — original founder and author; AI-assisted unsigned draft.
const fs=require('node:fs'),a=require('node:assert/strict'),vm=require('node:vm');
const nodes={},get=id=>nodes[id]??={selectedIndex:0,children:[],add(x){this.children.push(x)},textContent:''};
const html=fs.readFileSync(__dirname+'/terra-demo.html','utf8'),script=html.split('<script>')[1].split('</script>')[0];
vm.runInNewContext(script,{document:{getElementById:get},Option:class{}});
const expected=['not independently verified','Prediction and observation','Reported correction','Withdrawn observation','Late historical record','one missing component'];
for(const [i,phrase] of expected.entries()){get('record').selectedIndex=i;get('record').onchange();a(get('evidence').textContent.includes(phrase));}
a.equal(get('subject').children.length,20);a.match(html,/none authorizes a decision or action/);a.match(html,/does not establish that the claim is true/);console.log('Six fictional public evidence states and 20 existing educational topics verified in mock UI');
