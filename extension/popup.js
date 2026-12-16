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
 const [r]=await chrome.scripting.executeScript({target:{tabId:tab.id},args:[provider[1],queue[provider[0]]],func:(selector,text)=>{
 const nodes=[...document.querySelectorAll(selector)].filter(x=>x.getClientRects().length);
 if(nodes.length!==1)return '无法唯一定位输入框，请手动粘贴';
 const box=nodes[0];if((box.value||box.textContent||'').trim())return '输入框已有内容，请先处理';
 box.focus();if(box instanceof HTMLTextAreaElement||box instanceof HTMLInputElement){Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box),'value').set.call(box,text);box.dispatchEvent(new Event('input',{bubbles:true}));}else{document.execCommand('insertText',false,text);}
 return '已尝试填入，请检查内容并手动发送';
 }});$('status').textContent=r.result;
 }catch(e){$('status').textContent=e.message}};
$('capture').onclick=async()=>{try{if(!provider)throw Error('请打开 AI 网页');const [r]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>window.getSelection().toString()});$('reply').value=r.result||'';if(!r.result)$('status').textContent='请选中回复文字后再试';}catch(e){$('status').textContent=e.message}};
$('save').onclick=async()=>{try{if(!provider||!queue?.[provider[0]]||!$('reply').value.trim())throw Error('缺少同步包或回复');const {replies=[]}=await chrome.storage.local.get('replies');replies.push({id:crypto.randomUUID(),ai:provider[0],round,text:$('reply').value.trim()});await chrome.storage.local.set({replies});$('status').textContent='已保存，回会议室点击收取回复';$('reply').value='';}catch(e){$('status').textContent=e.message}};
init().catch(e=>$('status').textContent=e.message);