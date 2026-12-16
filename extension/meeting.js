// Only the local meeting page can publish a user-approved prompt.
window.addEventListener('message',async e=>{
 if(e.source!==window||e.origin!==location.origin||e.data?.type!=='ROUND_TABLE_QUEUE')return;
 const {prompts,round}=e.data;
 if(!prompts||!Number.isInteger(round))return;
 const allowed=['ChatGPT','Claude','Gemini'];
 const queue=Object.fromEntries(Object.entries(prompts).filter(([k,v])=>allowed.includes(k)&&typeof v==='string'&&v.length<500000));
 await chrome.storage.local.set({queue,round});
 window.postMessage({type:'ROUND_TABLE_QUEUED',round},location.origin);
});
window.addEventListener('message',async e=>{
 if(e.source!==window||e.origin!==location.origin||e.data?.type!=='ROUND_TABLE_READ')return;
 const {replies=[]}=await chrome.storage.local.get('replies');
 window.postMessage({type:'ROUND_TABLE_REPLIES',replies},location.origin);
});