const json = (data, status = 200) => new Response(JSON.stringify(data), {status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const page = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ROBIN AI</title><style>body{margin:0;padding:18px;background:#0b1020;color:#eef3ff;font-family:system-ui,Tahoma}main{max-width:700px;margin:22px auto}.box{background:#151d32;border:1px solid #26334e;border-radius:18px;padding:20px;margin:14px 0}.muted{color:#a8b4ca;line-height:1.9}.value{color:#63d6bd;float:left}textarea{box-sizing:border-box;width:100%;min-height:125px;background:#0b1020;color:#fff;border:1px solid #40506e;border-radius:12px;padding:13px;font:inherit}button{background:#63d6bd;color:#07131b;border:0;border-radius:10px;padding:12px 20px;font:inherit;font-weight:bold;margin-top:10px;cursor:pointer}.reply{white-space:pre-wrap;line-height:1.9;background:#0b1020;padding:14px;border-radius:12px;min-height:45px}</style><main><section class="box"><h1>ROBIN AI</h1><p class="muted">مساعد محمد عوض الشخصي. يعرّف بنفسه كمساعد ولا ينتحل شخصية محمد.</p></section><section class="box"><h2>حالة النظام</h2><p>واتساب <b class="value" id="wa">جارٍ الفحص</b></p><p>الذكاء الاصطناعي <b class="value" id="ai">جارٍ الفحص</b></p><p>الرد الآلي <b class="value" id="mode">متوقف بأمان</b></p><p class="muted">الرد الآلي عبر واتساب متوقف حالياً. يمكنك استخدام المساعد يدوياً هنا دون ربط واتساب.</p></section><section class="box"><h2>مساعد الردود</h2><p class="muted">الصق رسالة الشخص، وسيقترح ROBIN AI رداً يمكنك مراجعته ونسخه وإرساله بنفسك.</p><textarea id="message" maxlength="4000" placeholder="الصق الرسالة هنا..."></textarea><button id="send">اقترح رداً</button><p id="state" class="muted" aria-live="polite"></p><h3>الرد المقترح</h3><div id="reply" class="reply"></div><button id="copy" hidden>نسخ الرد</button></section><section class="box"><p class="muted">لا يؤكد روبن مواعيد أو أسعاراً أو وعوداً نيابة عن محمد. راجع الرد قبل إرساله.</p></section></main><script>const $=id=>document.getElementById(id);fetch("/api/status").then(r=>r.json()).then(s=>{$("wa").textContent=s.whatsapp?"الإعدادات موجودة":"غير مربوط";$("ai").textContent=s.ai?"متصل":"غير مربوط";$("mode").textContent=s.enabled?"مفعّل":"متوقف بأمان"}).catch(()=>{});$("send").onclick=async()=>{const message=$("message").value.trim();if(!message){$("state").textContent="اكتب الرسالة أولاً.";return}$("send").disabled=true;$("state").textContent="ROBIN يفكر...";$("reply").textContent="";$("copy").hidden=true;try{const r=await fetch("/api/reply",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({message})});const d=await r.json();if(!r.ok)throw new Error(d.error||"تعذر إنشاء الرد");$("reply").textContent=d.reply;$("copy").hidden=false;$("state").textContent="راجع الرد قبل إرساله."; }catch(e){$("state").textContent=e.message}finally{$("send").disabled=false}};$("copy").onclick=async()=>{await navigator.clipboard.writeText($("reply").textContent);$("state").textContent="تم نسخ الرد."};</script>';
async function verifySignature(request, body, secret) {
 const header=request.headers.get("x-hub-signature-256")||"";
 if(!secret||!header.startsWith("sha256=")) return false;
 const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const digest=new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(body)));
 const expected="sha256="+[...digest].map(b=>b.toString(16).padStart(2,"0")).join("");
 if(header.length!==expected.length)return false;
 let diff=0;for(let i=0;i<header.length;i++)diff|=header.charCodeAt(i)^expected.charCodeAt(i);
 return diff===0;
}
async function askGemini(env,prompt){
 const model=env.GEMINI_MODEL||"gemini-2.5-flash";
 const endpoint="https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY);
 const system="أنت ROBIN AI، المساعد الشخصي لمحمد عوض. عرّف بنفسك كمساعده ولا تدّع أنك محمد. أجب بالعربية الطبيعية ويمكنك استخدام اللهجة السودانية باعتدال. لا تخترع مواعيد أو أسعاراً أو التزامات ولا توافق على شيء نيابة عن محمد. إذا احتاج الأمر قراراً منه فقل إنك سترفع له الطلب.";
 const res=await fetch(endpoint,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{temperature:0.5,maxOutputTokens:350}})});
 if(!res.ok)throw new Error("Gemini request failed: "+res.status);
 const data=await res.json();return data.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim()||"وصلتني رسالتك، وسأنقل الأمر إلى محمد.";
}
async function sendWhatsApp(env,to,message){
 const version=env.META_GRAPH_VERSION||"v22.0";
 const endpoint="https://graph.facebook.com/"+version+"/"+env.WHATSAPP_PHONE_NUMBER_ID+"/messages";
 const res=await fetch(endpoint,{method:"POST",headers:{"authorization":"Bearer "+env.WHATSAPP_ACCESS_TOKEN,"content-type":"application/json"},body:JSON.stringify({messaging_product:"whatsapp",recipient_type:"individual",to,type:"text",text:{preview_url:false,body:message}})});
 if(!res.ok)throw new Error("WhatsApp send failed: "+res.status);
 return res.json();
}
async function askGeminiMessages(env,messages){
 const clean=(Array.isArray(messages)?messages:[]).slice(-12).filter(m=>m&&typeof m.content==="string"&&["system","user","assistant"].includes(m.role));
 const prompt=clean.map(m=>(m.role==="assistant"?"ROBIN AI":m.role==="system"?"تعليمات":"العميل")+": "+m.content.slice(0,4000)).join("\n\n");
 return askGemini(env,prompt||"مرحباً");
}
function safeEqual(a,b){
 if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;
 let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;
}
async function openAICompat(request,env){
 if(!env.ROBIN_API_KEY)return json({error:{message:"ROBIN_API_KEY is not configured",type:"server_error"}},503);
 const auth=request.headers.get("authorization")||"";
 if(!safeEqual(auth,"Bearer "+env.ROBIN_API_KEY))return json({error:{message:"Unauthorized",type:"authentication_error"}},401);
 let data;try{data=await request.json()}catch{return json({error:{message:"Invalid JSON"}},400)}
 const messages=Array.isArray(data.messages)?data.messages:[];
 if(!messages.length)return json({error:{message:"messages is required"}},400);
 try{
  const reply=await askGeminiMessages(env,messages);
  return json({id:"chatcmpl-robin",object:"chat.completion",created:Math.floor(Date.now()/1000),model:data.model||"robin-ai",choices:[{index:0,message:{role:"assistant",content:reply},finish_reason:"stop"}]});
 }catch(e){console.error("OpenAI-compatible API error",e.message);return json({error:{message:"تعذر الاتصال بخدمة الذكاء الاصطناعي حالياً."}},502)}
}
async function sendMessenger(env,psid,message){
 const endpoint="https://graph.facebook.com/"+(env.META_GRAPH_VERSION||"v22.0")+"/me/messages";
 const res=await fetch(endpoint,{method:"POST",headers:{"authorization":"Bearer "+env.MESSENGER_PAGE_ACCESS_TOKEN,"content-type":"application/json"},body:JSON.stringify({recipient:{id:psid},messaging_type:"RESPONSE",message:{text:message}})});
 if(!res.ok)throw new Error("Messenger send failed: "+res.status);
 return res.json();
}
async function messengerWebhook(request,env){
 const u=new URL(request.url);
 if(request.method==="GET"){
  if(u.searchParams.get("hub.mode")==="subscribe"&&env.MESSENGER_VERIFY_TOKEN&&safeEqual(u.searchParams.get("hub.verify_token")||"",env.MESSENGER_VERIFY_TOKEN))return new Response(u.searchParams.get("hub.challenge")||"",{status:200});
  return new Response("Messenger webhook verification failed",{status:403});
 }
 if(request.method!=="POST")return new Response("Method not allowed",{status:405});
 const body=await request.text();
 if(!await verifySignature(request,body,env.META_APP_SECRET))return new Response("Invalid signature",{status:401});
 let payload;try{payload=JSON.parse(body)}catch{return new Response("Invalid JSON",{status:400})}
 if(payload.object!=="page")return new Response("EVENT_RECEIVED",{status:200});
 if(!env.MESSENGER_PAGE_ACCESS_TOKEN||!env.ROBIN_SETTINGS||(await env.ROBIN_SETTINGS.get("enabled"))!=="true")return new Response("EVENT_RECEIVED",{status:200});
 for(const entry of payload.entry||[])for(const event of entry.messaging||[]){
  const psid=event.sender?.id;const textBody=event.message?.text;
  if(!psid||!textBody||event.message?.is_echo)continue;
  try{const reply=await askGemini(env,textBody);await sendMessenger(env,psid,reply)}catch(e){console.error("Messenger processing error",e.message)}
 }
 return new Response("EVENT_RECEIVED",{status:200});
}
async function webhook(request,env){
 const u=new URL(request.url);
 if(request.method==="GET"){
  if(u.searchParams.get("hub.mode")==="subscribe"&&env.META_VERIFY_TOKEN&&u.searchParams.get("hub.verify_token")===env.META_VERIFY_TOKEN)return new Response(u.searchParams.get("hub.challenge")||"",{status:200});
  return new Response("Webhook verification failed",{status:403});
 }
 if(request.method!=="POST")return new Response("Method not allowed",{status:405});
 const body=await request.text();
 if(!await verifySignature(request,body,env.META_APP_SECRET))return new Response("Invalid signature",{status:401});
 let payload;try{payload=JSON.parse(body)}catch{return new Response("Invalid JSON",{status:400})}
 const incoming=[];
 for(const entry of payload.entry||[])for(const change of entry.changes||[])for(const msg of change.value?.messages||[])if(msg.type==="text"&&msg.text?.body)incoming.push({from:msg.from,text:msg.text.body});
 for(const msg of incoming){
  try{
   if(!env.ROBIN_SETTINGS || (await env.ROBIN_SETTINGS.get("enabled"))!=="true")continue;
   if(!env.GEMINI_API_KEY||!env.WHATSAPP_ACCESS_TOKEN||!env.WHATSAPP_PHONE_NUMBER_ID)continue;
   await sendWhatsApp(env,msg.from,await askGemini(env,msg.text));
  }catch(e){console.error("Processing error",e.message)}
 }
 return new Response("EVENT_RECEIVED",{status:200});
}
export default {async fetch(request,env){
 const u=new URL(request.url);
 if(u.pathname==="/"&&request.method==="GET")return new Response(page,{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store"}});
 if(u.pathname==="/health")return json({ok:true,service:"ROBIN AI"});
 if(u.pathname==="/api/status"&&request.method==="GET")return json({whatsapp:!!(env.WHATSAPP_ACCESS_TOKEN&&env.WHATSAPP_PHONE_NUMBER_ID&&env.META_VERIFY_TOKEN&&env.META_APP_SECRET),messenger:!!(env.MESSENGER_PAGE_ACCESS_TOKEN&&env.MESSENGER_VERIFY_TOKEN&&env.META_APP_SECRET),api:!!env.ROBIN_API_KEY,ai:!!env.GEMINI_API_KEY,enabled:env.ROBIN_SETTINGS?(await env.ROBIN_SETTINGS.get("enabled"))==="true":false});
 if(u.pathname==="/api/reply"&&request.method==="POST"){
  if(!env.GEMINI_API_KEY)return json({error:"مفتاح الذكاء الاصطناعي غير مضبوط."},503);
  let data;try{data=await request.json()}catch{return json({error:"صيغة الطلب غير صحيحة."},400)}
  const message=typeof data.message==="string"?data.message.trim():"";
  if(!message||message.length>4000)return json({error:"اكتب رسالة لا تتجاوز 4000 حرف."},400);
  try{return json({reply:await askGemini(env,"اكتب رداً مناسباً على الرسالة التالية نيابة عن مساعد محمد عوض. لا تدّع أنك محمد، ولا تخترع معلومات أو مواعيد أو وعوداً. إذا احتاج الأمر قرار محمد فاذكر أنك سترفع له الطلب. الرسالة: "+message)})}
  catch(e){console.error("Manual reply error",e.message);return json({error:"تعذر الاتصال بخدمة الذكاء الاصطناعي حالياً."},502)}
 }
 if(u.pathname==="/v1/chat/completions"&&request.method==="POST")return openAICompat(request,env);
 if(u.pathname==="/messenger/webhook")return messengerWebhook(request,env);
 if(u.pathname==="/webhook")return webhook(request,env);
 return json({error:"not_found"},404);
}};