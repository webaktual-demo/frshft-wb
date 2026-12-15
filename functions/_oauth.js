const cookieName='__Host-freshfit_oauth';
const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
export function config(env,url){
 const origin=new URL(env.OAUTH_ORIGIN).origin;
 if(env.OAUTH_ORIGIN!==origin || !['https://freshfit.sk','https://staging.freshfit-sk.pages.dev'].includes(origin))throw Error('Origin unavailable');
 if(url.origin!==origin || !origin.startsWith('https://') || !env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET)throw Error('OAuth configuration unavailable');
 return origin;
}
export function reply(text,status=400,extra={}){return new Response(text,{status,headers:{...headers,...extra}});}
export function cookie(value,maxAge=600){return `${cookieName}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;}
export function readCookie(request){return request.headers.get('cookie')?.split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1);}
export async function sign(value,secret){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(value))),x=>x.toString(16).padStart(2,'0')).join('');}
export async function onAuth({request,env}){
 if(request.method!=='GET')return reply('Method not allowed',405);
 const url=new URL(request.url);let origin;try{origin=config(env,url);}catch{return reply('OAuth is not configured',503);}
 const site=url.searchParams.get('site_id');
 if(site && site!==new URL(origin).hostname && site!==origin)return reply('Origin denied',403);
 if(request.headers.get('origin') && request.headers.get('origin')!==origin)return reply('Origin denied',403);
 if(url.searchParams.get('provider')!=='github')return reply('Unsupported provider');
 const state=crypto.randomUUID()+crypto.randomUUID();const payload=`${state}.${Date.now()}`;
 const target=new URL('https://github.com/login/oauth/authorize');target.search=new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,redirect_uri:origin+'/callback',scope:'repo',state}).toString();
 return reply('',302,{'Location':target.href,'Set-Cookie':cookie(payload+'.'+await sign(origin+'|'+payload,env.GITHUB_CLIENT_SECRET))});
}
export async function onCallback({request,env},fetcher=fetch){
 if(request.method!=='GET')return reply('Method not allowed',405);
 const url=new URL(request.url);let origin;try{origin=config(env,url);}catch{return reply('OAuth is not configured',503);}
 const clear={'Set-Cookie':cookie('',0)};
 const parts=String(readCookie(request)||'').split('.');
 const [state,time,signature]=parts;
 const age=Date.now()-Number(time);
 if(parts.length!==3||!state||!signature||state!==url.searchParams.get('state')||!Number.isFinite(age)||age<0||age>600000||signature!==await sign(origin+'|'+`${state}.${time}`,env.GITHUB_CLIENT_SECRET))return reply('Invalid or expired OAuth state',403,clear);
 const code=url.searchParams.get('code');if(!code||url.searchParams.has('error'))return reply('Authorization denied',400,clear);
 try{
 const res=await fetcher('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:origin+'/callback'})});
 const data=await res.json();if(!res.ok||!data.access_token||data.error)return reply('Token exchange failed',502,clear);
 const expiresIn=data.expires_in===undefined?null:Number(data.expires_in);
 if(expiresIn!==null && (!Number.isFinite(expiresIn)||expiresIn<=0))return reply('Invalid token lifetime',502,clear);
 const credentials={token:data.access_token,provider:'github'};
 if(expiresIn!==null)credentials.expires_at=Date.now()+expiresIn*1000;
 // Decap 3.3.3 has no GitHub refresh flow. Never expose a refresh token.
 const nonce=crypto.randomUUID();const message=JSON.stringify('authorization:github:success:'+JSON.stringify(credentials)).replace(/</g,'\\u003c');
 const html=`<!doctype html><meta charset="utf-8"><title>Prihlásenie</title><p>Dokončuje sa prihlásenie…</p><script nonce="${nonce}">const target=${JSON.stringify(origin)};function receive(e){if(e.origin!==target||e.source!==window.opener||e.data!=='authorizing:github')return;window.removeEventListener('message',receive);window.opener.postMessage(${message},target);window.close();}window.addEventListener('message',receive);if(window.opener)window.opener.postMessage('authorizing:github',target);</script>`;
 return reply(html,200,{...clear,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':`default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`});
 }catch{return reply('Token exchange failed',502,clear);}
}
