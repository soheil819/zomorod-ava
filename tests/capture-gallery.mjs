/** Capture documentation screenshots from the actual rendered build, with synthetic data only. */
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { once } from 'node:events';
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fixture = JSON.parse(await readFile(new URL('../dist/fixture.json', import.meta.url), 'utf8'));
const html = await readFile(new URL('../dist/preview.html', import.meta.url));
const dir = new URL('../screenshots/gallery/', import.meta.url);
await mkdir(dir, {recursive:true});
const prefix = '/custom-sub/demo/fixture-only';
const date = new Date();
const day = d=>new Date(date.getTime()+d*86400000).toISOString();
fixture.user.expire=day(18);
fixture.user.created_at=day(-25);
fixture.user.online_at=new Date(date.getTime()-120000).toISOString();
fixture.links.push(...Array.from({length:8},(_,i)=>'vless://demo@server-'+(i+5)+'.example.com:443?security=tls#'+encodeURIComponent('سرور نمونه '+(i+5))));
const values=[0.6,1.3,0.8,1.5,0.9,1.25,1.65];
const stats = { 1: values.map((n,i)=>({period_start:day(i-6),total_traffic:Math.round(n*0.7*1024**3)})), 2: values.map((n,i)=>({period_start:day(i-6),total_traffic:Math.round(n*0.3*1024**3)})) };
let layout='original';
const announcement='base64:'+Buffer.from('به فضای اختصاصی خودت خوش آمدی. این حساب نمونه فقط برای نمایش طراحی است.').toString('base64');
const headers=()=>({'x-zomorod-theme-layout':layout,'x-zomorod-theme-primary':'#C9992D','x-zomorod-theme-secondary':'#064C38','x-zomorod-store-name-b64':Buffer.from('زمرد آوا').toString('base64'),'x-zomorod-show-configs':'true','x-zomorod-show-wireguard':'true','x-zomorod-show-apps':'true','x-zomorod-show-announcement':'true','announce':announcement});
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://127.0.0.1').pathname;
 const json=(body,extra={})=>{res.writeHead(200,{'Content-Type':'application/json',...extra});res.end(JSON.stringify(body));};
 if(path===prefix+'/info') return json(fixture.user,{announce:announcement});
 if(path===prefix+'/raw') return json({body:{links:fixture.links},headers:headers()});
 if(path===prefix+'/apps') return json(fixture.apps);
 if(path===prefix+'/usage') return json({stats,period:'day'});
 if(path===prefix || path===prefix+'/'){res.writeHead(200,{'Content-Type':'text/html'});return res.end(html);}
 res.writeHead(404);res.end();
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_EXECUTABLE});
try {
 for(const selected of ['original','neon','atlas','glass']){
  layout=selected;
  for(const [device,mode,width,height] of [['desktop','dark',1440,1000],['desktop','light',1440,1000],['mobile','dark',390,844]]){
   const ctx=await browser.newContext({viewport:{width,height},locale:'fa-IR',colorScheme:mode,reducedMotion:'reduce'});
   try {
    await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
    await ctx.addInitScript(({mode})=>{localStorage.setItem('template-lang','fa');localStorage.setItem('zomorod-theme',mode);},{mode});
    const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(origin+prefix);
    await page.waitForSelector('[data-zomorod="active"]');
    await page.waitForFunction(v=>document.documentElement.getAttribute('data-zomorod-layout')===(v==='original'?null:v),selected);
    await page.locator('.pro-refresh').click();
    await page.waitForFunction(count=>document.querySelectorAll('.treasury-config-card').length===count,fixture.links.length);
    await page.waitForSelector('.treasury-traffic-card .recharts-surface');
    await page.waitForFunction(()=>document.querySelector('.treasury-chart-total')?.textContent.includes('8.00 GB'));
    await page.evaluate(async ({mode})=>{document.documentElement.classList.toggle('dark',mode==='dark');await document.fonts.ready;window.scrollTo(0,0);},{mode});
    await page.waitForFunction(()=>window.scrollY===0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'horizontal overflow');
    assert.deepEqual(errors,[]);
    const file=new URL(selected+'-'+device+'-'+mode+'.png',dir).pathname;
    await page.screenshot({path:file,fullPage:true,animations:'disabled'});
    console.log(selected,device,mode,'captured');
   } finally {await ctx.close();}
  }
 }
} finally {await browser.close();server.close();}
