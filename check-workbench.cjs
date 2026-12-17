const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2],'utf8');
const nodes={};const fake=()=>({value:'',append(...xs){if(xs[0]?.value&&!this.value)this.value=xs[0].value},replaceChildren(){this.value=''},setAttribute(){},select(){},click(){}});
const ctx={document:{getElementById:id=>nodes[id]??=fake(),createElement:fake,createTextNode:x=>x},localStorage:{getItem(){return null},setItem(){}},assert,confirm:()=>true};
vm.createContext(ctx);
vm.runInContext(html.match(/<script>([\s\S]*)<\/script>/)[1]+`
;const s=empty();
assert(!advance(s));s.topic='test';assert(advance(s));s.card='card';assert(advance(s));
assert(!advance(s));s.packet='FACT';s.gaps='GAPS';assert(advance(s));s.packet='CHANGED';
s.replies[3]={Gemini:'SECRET_G',Muse:'SECRET_M',Dots:'SECRET_D'};
const r1=prompt(s,3,'Dots');assert(r1.includes('FACT'));assert(!/SECRET|CHANGED/.test(r1));assert(advance(s));
const r2=prompt(s,4,'Dots');assert(r2.includes('SECRET_G')&&r2.includes('SECRET_M'));assert(!r2.includes('SECRET_D'));
s.replies[4]={Gemini:'SECOND_G',Muse:'SECOND_M',Dots:'SECOND_D'};assert(advance(s));assert(advance(s,true));
assert.equal(prompt(s,6,'Claude'),'');s.summaries={3:'SUMMARY_A',4:'SUMMARY_B'};const final=prompt(s,6,'Claude');assert(final.includes('GAPS')&&final.includes('SUMMARY_A')&&final.includes('已跳过'));assert(!/SECRET|SECOND|FACT/.test(final));
s.review='FINAL';assert(advance(s));assert(markdown(s).includes('FINAL'));assert(markdown(s).includes('SECRET_G'));
`,ctx);
console.log('PASS: intake, lock, blind round, cross-review, skip, review, export');