import fs from 'node:fs';
const html=fs.readFileSync(process.argv[2],'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
// syntax check both
for(const s of scripts){ new Function(s); }
const pure=scripts[0]+"\n;return {MODS,ALL,expand,norm,gradeOne,gradeFill,answerOf};";
const L=new Function(pure)();
let bad=0, n=0;
for(const it of L.ALL){
  n++;
  if(it.kind==='mc'){
    if(it.opts.length!==4||new Set(it.opts).size!==4){console.log('MC opts',it.id);bad++}
    continue;
  }
  const blanks=it.kind==='fill'?it.text.split('___').length-1:1;
  if(blanks!==it.specs.length){console.log('blank mismatch',it.id,it.text);bad++}
  // every variant accepted, first variant accepted
  it.specs.forEach((sp,i)=>{
    for(const v of L.expand(sp)){ if(!L.gradeOne(sp,v).ok){console.log('variant fails',it.id,sp,v);bad++} }
  });
  // wrong answer rejected
  if(L.gradeOne(it.specs[0],'zzz').ok){bad++;console.log('accepts junk',it.id)}
}
// contractions / punctuation
const t=(sp,v)=>L.gradeOne(sp,v).ok;
console.log('haven\'t',t('have not seen',"haven't seen"), "Has?",t('Has the author written three books',"has the author written three books?"), 'a.m.',t('We have taken the bus and [have ]arrived at school at 8 am',"we have taken the bus and arrived at school at 8 a.m."));
console.log('near than',L.gradeOne('colder than','colder').near);
console.log('items',n,'bad',bad, 'mods',L.MODS.map(m=>m.id+':'+m.items.length).join(' '));
