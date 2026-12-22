import {createServer} from 'node:http';
import {readFile, mkdir} from 'node:fs/promises';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import path from 'node:path';
const repo=process.argv[2] || new URL('../',import.meta.url).pathname;
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const source=await readFile(path.join(repo,'plugin/zomorod-special.js'),'utf8');
const marker="  window.addEventListener('popstate',";
const cutoff=source.lastIndexOf(marker);
assert.ok(cutoff>0,'Expected plugin boot marker');
const script=source.slice(0,cutoff)+`
  const mountFixture = cfg => {
    const root=document.getElementById(ROOT_ID);
    root.innerHTML=appearanceSection(cfg);
    bindAppearance(root,cfg);
  };
  window.fixture = { mountFixture, extractReseller, themeFormValues };
})();`;
let model={theme_primary:'#4EA7FF',theme_secondary:'#0A3152',theme_layout:'original'};
let saved=[];
const html='<!doctype html><html dir="rtl" lang="fa"><head><meta charset="utf-8"><style>:root{--background:215 25% 12%;--foreground:0 0% 98%;--card:215 25% 15%;--border:215 15% 30%;--muted:215 18% 24%;--muted-foreground:215 15% 72%;--ring:155 50% 50%;--input:215 15% 25%;color:white;background:#151c27;font-family:system-ui;box-sizing:border-box}*{box-sizing:border-box}body{margin:0}</style></head><body><main id="zomorod-special-root"></main></body></html>';
const server=createServer(async(req,res)=>{
 if(req.url==='/fixture'){
  res.writeHead(200,{'Content-Type':'text/html'});res.end(html);
 }else if(req.url==='/api/zomorod/appearance'&&req.method==='PUT'){
  let data='';for await(const chunk of req)data+=chunk;
  const body=JSON.parse(data);
  assert.equal(req.headers.authorization,'Bearer synthetic-test');
  model={...model,...body};saved.push(body);
  res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({profile:model}));
 }else{res.writeHead(404);res.end();}
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true});
const context=await browser.newContext({viewport:{width:840,height:1100}});
const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
try {
 await page.goto(origin+'/fixture');await page.evaluate(()=>localStorage.setItem('token','synthetic-test'));
 await page.addScriptTag({content:script});
 const mount=()=>page.evaluate(profile=>window.fixture.mountFixture(window.fixture.extractReseller({profile})),model);
 await mount();
 const initial=await page.evaluate(()=>window.fixture.themeFormValues());
 assert.equal(initial.primary,model.theme_primary);assert.equal(initial.secondary,model.theme_secondary);
 for(const layout of ['neon','atlas','glass','original']){
  await page.locator('[data-layout-choice="'+layout+'"]').click();
  assert.equal(await page.locator('#z-theme-preview').getAttribute('data-layout'),layout);
  assert.equal(await page.locator('[data-layout-choice="'+layout+'"]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>window.fixture.themeFormValues().primary),'#4EA7FF');
  assert.equal(await page.evaluate(()=>window.fixture.themeFormValues().secondary),'#0A3152');
  const response=page.waitForResponse(r=>r.url()===origin+'/api/zomorod/appearance'&&r.request().method()==='PUT');
  await page.locator('#z-theme-apply').click();await response;await page.locator('#z-appearance-status.ok').waitFor();
  assert.deepEqual(saved.at(-1),{theme_primary:'#4EA7FF',theme_secondary:'#0A3152',theme_layout:layout});
  await mount();
  assert.equal(await page.locator('[data-layout-choice="'+layout+'"]').getAttribute('aria-pressed'),'true');
 }
 await page.locator('[data-layout-choice="glass"]').click(); await page.locator('[data-theme-preset="violet"]').click();
 assert.equal(await page.locator('#z-theme-preview').getAttribute('data-layout'),'glass');
 const response=page.waitForResponse(r=>r.url()===origin+'/api/zomorod/appearance'&&r.request().method()==='PUT');
 await page.locator('#z-theme-apply').click();await response;await page.locator('#z-appearance-status.ok').waitFor();
 assert.deepEqual(saved.at(-1),{theme_primary:'#C895FF',theme_secondary:'#44206B',theme_layout:'glass'});
 await mkdir(path.join(repo,'dist'),{recursive:true});
 await page.screenshot({path:path.join(repo,'dist','admin-theme-studio.png'),fullPage:true});
 assert.deepEqual(errors,[]);
 console.log('Admin appearance UI passed: independent style/hex/palette, preview, scoped PUT, reload, legacy/default.');
}finally{await context.close();await browser.close();server.close();}
