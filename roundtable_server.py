"""Local Roundtable server for OpenAI-compatible chat completions APIs."""
import os,json,urllib.request,urllib.error,asyncio,threading
BRIDGE_LOCK=threading.Lock()
from pathlib import Path
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
MEMBERS=['Claude','Dots','Gemini','Muse','ChatGPT']
def config(name):
    prefix=name.upper()+'_'
    return tuple(os.environ.get(prefix+k,'') for k in ('URL','MODEL','KEY'))
class Handler(BaseHTTPRequestHandler):
    def send_json(self,status,data):
        b=json.dumps(data,ensure_ascii=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def do_GET(self):
        if self.path=='/api/members':return self.send_json(200,[n for n in MEMBERS if all(config(n)[:2])])
        if self.path not in ('/','/AI_Roundtable_v02.html'):return self.send_json(404,{'error':'Not found'})
        b=Path(__file__).with_name('AI_Roundtable_v02.html').read_bytes();self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def do_POST(self):
        if self.path not in ('/api/speak','/api/browser-round'):return self.send_json(404,{'error':'Not found'})
        if self.headers.get('Origin') not in ('http://127.0.0.1:8765','http://localhost:8765'):return self.send_json(403,{'error':'Invalid origin'})
        try:
            n=int(self.headers.get('Content-Length',0));assert 0<n<2000000
            data=json.loads(self.rfile.read(n))
            if self.path=='/api/browser-round':
                prompts=data.get('prompts')
                if not isinstance(prompts,dict) or not prompts or any(k not in ('ChatGPT','Claude','Gemini') or not isinstance(v,str) or not v.strip() for k,v in prompts.items()):
                    return self.send_json(400,{'error':'Invalid prompts'})
                if not BRIDGE_LOCK.acquire(blocking=False):
                    return self.send_json(409,{'error':'Browser round already running'})
                try:
                    from browser_bridge import run_round
                    results=asyncio.run(run_round(prompts))
                    return self.send_json(200,results)
                finally:
                    BRIDGE_LOCK.release()
            name=data['name'];assert name in MEMBERS;prompt=data['prompt'];assert isinstance(prompt,str)
            url,model,key=config(name)
            if not url or not model:return self.send_json(400,{'error':'模型未配置'})
            headers={'Content-Type':'application/json'}
            if key:headers['Authorization']='Bearer '+key
            req=urllib.request.Request(url,data=json.dumps({'model':model,'messages':[{'role':'user','content':prompt}]}).encode(),headers=headers,method='POST')
            with urllib.request.urlopen(req,timeout=180) as r:result=json.load(r)
            text=result['choices'][0]['message']['content'];assert isinstance(text,str) and text.strip();self.send_json(200,{'text':text})
        except urllib.error.HTTPError as e:self.send_json(502,{'error':f'上游 API HTTP {e.code}'})
        except Exception as e:self.send_json(502,{'error':'模型请求失败：'+type(e).__name__})
if __name__=='__main__':
    print('Open http://127.0.0.1:8765');ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()
