const $=id=>document.getElementById(id);
const providers={'chatgpt.com':['ChatGPT','#prompt-textarea'],'claude.ai':['Claude','div[contenteditable="true"]'],'gemini.google.com':['Gemini','rich-textarea [contenteditable="true"]']};
let tab,provider,round,queue;
async function init(){
 [tab]=await chrome.tabs.query({active:true,currentWindow:true});
 try{provider=providers[new URL(tab.url).hostname]}catch{}
 if(!provider){$('status').textContent='请在已正常登录的 AI 网页打开扩展。';return}
 ({queue={},round}=await chrome.storage.local.get(['queue','round']));
 $('status').textContent=provider[0]+' · '+(queue[provider[0]]?'第 '+round+' 轮待发送':'暂无同步包');
}
$('fill').onclick=async()=>{try{
 if(!provider||!queue?.[provider[0]])throw Error('没有待发送内容');
 const [r]=await chrome.scripting.executeScript({target:{tabId:tab.id},args:[provider[1],queue[provider[0]],provider[0]],func:(selector,text,name)=>{
 const visible=x=>x.getClientRects().length&&getComputedStyle(x).visibility==='visible'&&!x.closest('[inert],[aria-hidden="true"]')&&!x.disabled&&!x.readOnly;
 const selectors=[selector,...(name==='Gemini'?['rich-textarea .ql-editor[contenteditable="true"]','.ql-editor[contenteditable="true"]','[role="textbox"][contenteditable="true"]','textarea[placeholder]']:[])];
 const candidates=[...new Set(selectors.flatMap(sel=>[...document.querySelectorAll(sel)]))].filter(visible);
 const focused=candidates.filter(x=>x===document.activeElement||x.contains(document.activeElement));
 let box=focused.length===1?focused[0]:null;
 if(!box){for(const sel of selectors){const nodes=candidates.filter(x=>x.matches(sel));if(nodes.length===1){box=nodes[0];break}if(nodes.length>1)break}}
 if(!box)return '无法唯一定位输入框（候选 '+candidates.length+' 个），请先点击聊天输入框，再打开扩展重试，或复制提示词手动粘贴';if((box.value||box.textContent||'').trim())return '输入框已有内容，请先处理';
 box.focus();if(box instanceof HTMLTextAreaElement||box instanceof HTMLInputElement){Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box),'value').set.call(box,text);box.dispatchEvent(new Event('input',{bubbles:true}));}else{document.execCommand('insertText',false,text);}
 return (box.value||box.textContent||'').includes(text.trim().slice(0,80))?'已填入，请检查内容并手动发送':'未确认填入成功，请使用复制提示词按钮';
 }});$('status').textContent=r.result;
 }catch(e){$('status').textContent=e.message}};
$('capture').onclick=async()=>{try{if(!provider)throw Error('请打开 AI 网页');const [r]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>window.getSelection().toString()});$('reply').value=r.result||'';if(!r.result)$('status').textContent='请选中回复文字后再试';}catch(e){$('status').textContent=e.message}};
$('save').onclick=async()=>{try{if(!provider||!queue?.[provider[0]]||!$('reply').value.trim())throw Error('缺少同步包或回复');const {replies=[]}=await chrome.storage.local.get('replies');replies.push({id:crypto.randomUUID(),ai:provider[0],round,text:$('reply').value.trim()});await chrome.storage.local.set({replies});$('status').textContent='已保存，回会议室点击收取回复';$('reply').value='';}catch(e){$('status').textContent=e.message}};
$('copyPrompt').onclick=async()=>{try{if(!provider||!queue?.[provider[0]])throw Error('没有待发送内容');await navigator.clipboard.writeText(queue[provider[0]]);$('status').textContent='已复制本轮提示词，请粘贴到聊天框';}catch(e){$('status').textContent=e.message}};
init().catch(e=>$('status').textContent=e.message);