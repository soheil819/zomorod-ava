/** Optional end-to-end checks against the rendered production template. No live account is used. */
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { once } from 'node:events';
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fixture = JSON.parse(await readFile(new URL('../dist/fixture.json', import.meta.url), 'utf8'));
const html = await readFile(new URL('../dist/preview.html', import.meta.url));
const prefix = '/custom-sub/store/demo-token';
let infoStatus = 200, usageStatus = 200, showApps = true, showConfigs = true;
let installedLanguage = null;
let themeLayout = null, themePrimary = '#C9992D', themeSecondary = '#064C38';
const errors = [];
const now = new Date();
const day = d => new Date(now.getTime() - d * 86400000).toISOString();
const stats = { 1: [{ period_start: day(2), total_traffic: 1024 ** 3 }, { period_start: day(1), total_traffic: 1.5 * 1024 ** 3 }], 2: [{ period_start: day(2), total_traffic: 2 * 1024 ** 3 }, { period_start: day(1), total_traffic: 3.5 * 1024 ** 3 }] };
const headers = () => ({ ...(themeLayout === null ? {} : { 'x-zomorod-theme-layout': themeLayout }), 'x-zomorod-theme-primary':themePrimary, 'x-zomorod-theme-secondary':themeSecondary, 'x-zomorod-store-name-b64': Buffer.from('زمرد').toString('base64'), 'x-zomorod-show-configs': String(showConfigs), 'x-zomorod-show-wireguard': 'true', 'x-zomorod-show-apps': String(showApps), 'x-zomorod-show-announcement': 'true', 'announce': 'base64:' + Buffer.from('به فضای اختصاصی خودت خوش آمدی. راه‌های اتصال و اطلاعات سرویس، همیشه اینجاست.').toString('base64') });
const server = createServer((req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const json = (body, status = 200, extra = {}) => { res.writeHead(status, { 'Content-Type': 'application/json', ...extra }); res.end(JSON.stringify(body)); };
  if (path === prefix + '/info') return json(fixture.user, infoStatus, { announce: headers().announce });
  if (path === prefix + '/raw') return json({ body: { links: fixture.links }, headers: headers() });
  if (path === prefix + '/usage') return json({ stats, period: 'day' }, usageStatus);
  if (path === prefix + '/apps') return json(fixture.apps);
  if (path === prefix || path === prefix + '/') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(installedLanguage ? html.toString().replace(/<html\b/i,'<html data-zomorod-default-lang="'+installedLanguage+'"') : html); }
  res.writeHead(404); res.end();
});
server.listen(0, '127.0.0.1'); await once(server, 'listening');
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE });
const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, permissions: ['clipboard-read', 'clipboard-write'], locale: 'fa-IR' });
const page = await context.newPage();
page.on('pageerror', error => errors.push(error.message));
await page.route('https://example.com/icon.svg', route => route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" rx="12" fill="#146b52"/></svg>' }));
await page.addInitScript(() => { localStorage.setItem('template-lang', 'fa'); localStorage.setItem('zomorod-theme', 'light'); });
try {
  await page.goto(origin + prefix);
  await page.waitForSelector('[data-zomorod="active"]');
  await page.waitForFunction(() => document.querySelectorAll('.treasury-config-card').length === 4);
  await page.waitForFunction(() => document.querySelector('.treasury-chart-total')?.textContent.includes('8.00 GB'));
  assert.equal(await page.locator('.pro-stat').count(), 4, 'usage-first summary needs 4 account metrics');
  assert.equal(await page.locator('.pro-usage-metric').count(), 4, 'chart needs separate detailed totals');
  await page.locator('.pro-breakdown-tabs button').nth(1).click();
  assert.equal(await page.locator('[data-breakdown="node"] .pro-breakdown-row').count(), 2, 'multi-node breakdown should render both nodes');
  await page.locator('.pro-breakdown-tabs button').first().click();
  await page.locator('.pro-range-control button').nth(3).click();
  await page.locator('.pro-range-control button').nth(1).click();
  assert.equal(await page.locator('[data-zomorod-devices] .pro-devices-unavailable').count(), 1, 'PasarGuard 5.6.0 info lacks device list and must state unavailable truthfully');
  assert.equal(await page.locator('[data-zomorod-devices] .pro-device-row').count(), 0, 'must never fabricate connected devices');
  assert.ok(!(await page.locator('[data-zomorod-devices]').textContent()).match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/), 'must never display raw IP as device identity');
  assert.ok((await page.locator('#account-status').textContent()).includes('فعال'));
  assert.ok(!(await page.locator('#account-status').textContent()).includes('متصل'));
  assert.ok(!(await page.locator('.treasury-server-ping').allTextContents()).some(text => /\d+\s*ms/.test(text)));
  await page.locator('.pro-config-search input').fill('هلند');
  assert.equal(await page.locator('.treasury-config-card').count(), 1);
  await page.locator('.pro-config-search input').fill('');
  await page.locator('.pro-protocol-filters button').filter({ hasText: 'VLESS' }).click();
  assert.equal(await page.locator('.treasury-config-card').count(), 1);
  await page.locator('.pro-protocol-filters button').first().click();
  await page.locator('.treasury-copy-all').click();
  await page.waitForFunction(() => document.querySelector('.treasury-copy-all')?.classList.contains('is-success'));
  assert.ok((await page.evaluate(() => navigator.clipboard.readText())).includes('wireguard://'));
  await page.locator('.treasury-config-card .treasury-link-actions button:last-child').first().click();
  await page.waitForSelector('[role="dialog"]');
  assert.equal(await page.locator('[role="dialog"] svg[role="img"]').count(), 1);
  await page.keyboard.press('Escape');
  await page.locator('[role="dialog"]').waitFor({ state: 'hidden' });
  await page.locator('[data-sonner-toast]').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => !document.querySelector('.treasury-copy-all')?.classList.contains('is-success'));
  await mkdir(new URL('../screenshots', import.meta.url), { recursive: true });
  await page.screenshot({ path: new URL('../screenshots/pro-light-desktop.png', import.meta.url).pathname, fullPage: true, animations: 'disabled' });
  await page.evaluate(() => document.documentElement.classList.add('dark'));
  await page.screenshot({ path: new URL('../screenshots/pro-dark-desktop.png', import.meta.url).pathname, fullPage: true, animations: 'disabled' });
  await page.evaluate(() => document.documentElement.classList.remove('dark'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: new URL('../screenshots/pro-light-mobile.png', import.meta.url).pathname, fullPage: true, animations: 'disabled' });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'mobile must not overflow horizontally');
  const mobileUsageFirst = await page.evaluate(() => {
    const top = sel => document.querySelector(sel).getBoundingClientRect().top;
    return top('.pro-hero') < top('.pro-stat-grid')
      && top('.pro-stat-grid') < top('.treasury-traffic-card')
      && top('.treasury-traffic-card') < top('[data-zomorod-devices]')
      && top('[data-zomorod-devices]') < top('.pro-connections');
  });
  assert.ok(mobileUsageFirst, 'mobile hierarchy must place hero, stats, chart, and devices above connection list');
  // The actual runtime must keep its computed palette unchanged when the style
  // is switched, including the legacy original/missing field case.
  const layouts = ['original','neon','atlas','glass'];
  const palettes = [['#C9992D','#064C38'],['#4EA7FF','#0A3152'],['#C895FF','#44206B'],['#E49A58','#27313A'],['#53E0BD','#123B46'],['#E8E8E8','#FBFBFB']];
  const paletteSnapshot = () => page.evaluate(() => {
    const css = getComputedStyle(document.documentElement);
    return ['--primary','--secondary','--background','--foreground','--success','--warning','--destructive'].map(key=>css.getPropertyValue(key).trim());
  });
  const switchLayout = async (layout) => {
    themeLayout=layout;
    const raw=page.waitForResponse(r=>new URL(r.url()).pathname===prefix+'/raw');
    await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
    await raw;
    await page.waitForFunction(value=>document.documentElement.getAttribute('data-zomorod-layout')===(['neon','atlas','glass'].includes(value)?value:null),layout);
  };
  await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-zomorod-layout'));
  for (const dark of [false,true]) {
    await page.evaluate(value=>document.documentElement.classList.toggle('dark',value),dark);
    for (const [primary,secondary] of palettes) {
      themePrimary=primary;themeSecondary=secondary;
      // Changing palette while in a new layout triggers both pipelines.
      await switchLayout('neon');
      await switchLayout('original');
      const original=await paletteSnapshot();
      const radii=new Set();
      const signatures=new Set();
      for (const layout of layouts) {
        await switchLayout(layout);
        assert.deepEqual(await paletteSnapshot(),original,layout+' changed the existing palette');
        const surface=await page.evaluate(()=>{
          const parseColor=value=>{
            const s=String(value||'').trim();
            let m=s.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/);
            if(m) return {rgb:[+m[1],+m[2],+m[3]],a:m[4]===undefined?1:+m[4]};
            m=s.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)/);
            if(m) return {rgb:[+m[1]*255,+m[2]*255,+m[3]*255],a:m[4]===undefined?1:+m[4]};
            return null;
          };
          const lum=rgb=>{const f=c=>{c/=255;return c<=0.03928?c/12.92:((c+0.055)/1.055)**2.4;};return 0.2126*f(rgb[0])+0.7152*f(rgb[1])+0.0722*f(rgb[2]);};
          const hero=getComputedStyle(document.querySelector('.pro-hero'));
          const shell=getComputedStyle(document.querySelector('.pro-shell'));
          const stats=getComputedStyle(document.querySelector('.pro-stat-grid'));
          const cfg=getComputedStyle(document.querySelector('.treasury-config-card'));
          const guide=getComputedStyle(document.querySelector('.pro-connect-guide'));
          const subCard=getComputedStyle(document.querySelector('.treasury-subscription-card'));
          const subTitle=getComputedStyle(document.querySelector('.treasury-subscription-card strong'));
          const fg=parseColor(subTitle.color);
          const bg=parseColor(subCard.backgroundColor);
          const bodyBg=parseColor(getComputedStyle(document.body).backgroundColor);
          const effBg=bg&&bodyBg?bg.rgb.map((c,i)=>c*bg.a+bodyBg.rgb[i]*(1-bg.a)):bg?.rgb;
          const contrast=fg&&effBg?((Math.max(lum(fg.rgb),lum(effBg))+0.05)/(Math.min(lum(fg.rgb),lum(effBg))+0.05)):null;
          return {
            radius: hero.borderRadius,
            signature: [
              shell.backgroundImage!=='none'?'grid-or-wash':'solid',
              hero.borderTopWidth,
              hero.borderInlineStartWidth,
              stats.gap,
              cfg.borderRadius==='0px'?'flat-row':'card-row',
              guide.backdropFilter&&guide.backdropFilter!=='none'?'frosted':'opaque',
            ].join('|'),
            subContrast: contrast,
          };
        });
        radii.add(surface.radius);
        signatures.add(surface.signature);
        if (layout!=='original') {
          assert.ok(surface.subContrast!==null && surface.subContrast>=4.5, `${layout} subscription card contrast too low (${surface.subContrast?.toFixed(2)}) for ${primary}/${secondary} dark=${dark}`);
        }
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),'mobile overflow in '+layout);
        assert.equal(await page.locator('.treasury-config-card').count(),4,'config list still present');
        const centered=await page.locator('.treasury-orbit-center').evaluate(el=>{
          const outer=el.getBoundingClientRect();
          const top=el.querySelector('strong').getBoundingClientRect().top;
          const bottom=el.querySelector('span').getBoundingClientRect().bottom;
          return Math.abs((outer.top+outer.bottom)/2-(top+bottom)/2)<3;
        });
        assert.ok(centered,'usage gauge text should be centered in '+layout);

        if (primary===palettes[0][0]) {
          await page.screenshot({path:new URL('../screenshots/pro-'+layout+(dark?'-dark':'-light')+'-mobile.png',import.meta.url).pathname,fullPage:true,animations:'disabled'});
        }
      }
      assert.equal(radii.size,4,'all four layouts need distinct hero radii');
      assert.equal(signatures.size,4,'all four layouts need distinct structural/material surfaces beyond border radii');
    }
  }
  // 320px narrow mobile overflow check across all four layouts.
  themePrimary='#C9992D';themeSecondary='#064C38';
  await page.evaluate(()=>document.documentElement.classList.remove('dark'));
  await page.setViewportSize({width:320,height:740});
  for (const layout of layouts) {
    await switchLayout(layout);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),'320px mobile overflow in '+layout);
  }
  // Desktop captures + spatial geometry, chart width & non-overlap verification on default Zomorod palette.
  await page.setViewportSize({width:1440,height:1100});
  const desktopLayouts=new Set();
  for (const layout of layouts) {
    await switchLayout(layout);
    await page.waitForTimeout(120);
    const geom=await page.evaluate(()=>{
      const rect=sel=>document.querySelector(sel).getBoundingClientRect();
      const boxes=['.pro-hero','.pro-stat-grid','.treasury-traffic-card','[data-zomorod-devices]','#connection-links','.pro-connect-guide'].map(rect);
      const overlaps=(a,b)=>!(a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1);
      let overlap=false;
      for(let i=0;i<boxes.length;i++) for(let j=i+1;j<boxes.length;j++) if(overlaps(boxes[i],boxes[j])) overlap=true;
      const [h,,t,,c,g]=boxes;
      const chartUnderGuide=Math.abs(t.left-g.left)<3 && Math.abs(t.width-g.width)<3 && g.bottom<=t.top+1 && t.top<c.bottom;
      const d=rect('.pro-detail-card'),v=rect('.pro-devices-card'),notice=rect('.pro-notice'),dash=rect('.pro-dashboard-grid');
      const compactBottom=Math.abs(v.top-d.top)<3 && Math.abs(v.bottom-d.bottom)<3
        && Math.abs(t.width-dash.width)<3 && Math.abs(notice.width-dash.width)<3
        && notice.top>=v.bottom-1 && Math.abs(c.width-dash.width)<3 && g.bottom<=c.top+1;
      const chartCard=t.width;
      const chartSvg=document.querySelector('.treasury-traffic-card .recharts-surface')?.getBoundingClientRect().width || 0;
      const h1Tracking=getComputedStyle(document.querySelector('.pro-page-heading h1')).letterSpacing;
      return {
        key:`${Math.round(h.width/60)}:${Math.round(h.x/60)}:${Math.round(t.x/60)}:${Math.round(c.width/60)}:${Math.round(c.x/60)}`,
        overlap,
        chartUnderGuide,
        compactBottom,
        chartFill: chartCard > 0 ? chartSvg / chartCard : 0,
        h1Tracking,
      };
    });
    assert.ok(!geom.overlap,'desktop panels must not overlap in '+layout);
    if (['original','glass'].includes(layout)) assert.ok(geom.compactBottom,'rounded layouts must pair details and devices and avoid an empty bottom column in '+layout);
    if (['atlas','neon'].includes(layout)) assert.ok(geom.chartUnderGuide,'usage chart must occupy the spare sidebar directly below the connection guide in '+layout);
    assert.ok(geom.chartFill>=0.75,`chart SVG must fill its container in ${layout} (got ${(geom.chartFill*100).toFixed(0)}%)`);
    if (layout!=='original') assert.ok(geom.h1Tracking==='0px'||geom.h1Tracking==='normal',`RTL heading letter-spacing must be 0 in ${layout}, got ${geom.h1Tracking}`);
    desktopLayouts.add(geom.key);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),'desktop overflow in '+layout);
    await page.evaluate(()=>document.documentElement.classList.remove('dark'));
    await page.screenshot({path:new URL('../screenshots/pro-'+layout+'-light-desktop.png',import.meta.url).pathname,fullPage:true,animations:'disabled'});
    await page.evaluate(()=>document.documentElement.classList.add('dark'));
    await page.screenshot({path:new URL('../screenshots/pro-'+layout+'-dark-desktop.png',import.meta.url).pathname,fullPage:true,animations:'disabled'});
  }
  assert.equal(desktopLayouts.size,4,'all four desktop layouts must have distinct spatial geometry');
  // Reproduce a long synthetic configuration list and verify chart placement.
  const shortLinks=fixture.links;
  fixture.links=Array.from({length:40},(_,i)=>'vless://demo@server'+i+'.example.com:443?security=tls#Server-'+i);
  await switchLayout('atlas');
  await page.locator('.pro-refresh').click();
  await page.waitForFunction(()=>document.querySelectorAll('.treasury-config-card').length===40);
  assert.ok(await page.evaluate(()=>{
    const guide=document.querySelector('.pro-connect-guide').getBoundingClientRect();
    const chart=document.querySelector('.treasury-traffic-card').getBoundingClientRect();
    const list=document.querySelector('#connection-links').getBoundingClientRect();
    const grid=document.querySelector('.treasury-config-grid');
    return Math.abs(chart.left-guide.left)<3 && guide.bottom<=chart.top+1
      && chart.top<list.bottom && grid.scrollHeight>grid.clientHeight
      && document.documentElement.scrollWidth<=window.innerWidth;
  }),'long config list must have chart in the spare adjacent column');
  fixture.links=shortLinks;
  await page.locator('.pro-refresh').click();
  await page.waitForFunction(()=>document.querySelectorAll('.treasury-config-card').length===4);

  // Quick LTR check for all three new layouts.
  await page.evaluate(()=>{document.documentElement.dir='ltr';document.documentElement.classList.remove('dark');});
  for (const layout of ['neon','atlas','glass']) {
    await switchLayout(layout);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),'LTR overflow in '+layout);
  }
  await page.evaluate(()=>{document.documentElement.dir='rtl';});
  await page.setViewportSize({width:390,height:844});
  await switchLayout('invalid-theme');
  assert.equal(await page.locator('#zomorod-layout-style').count(),0,'invalid header restores original');
  await page.emulateMedia({reducedMotion:'reduce'});
  await switchLayout('glass');
  await page.setViewportSize({width:1440,height:1100});
  await page.screenshot({path:new URL('../screenshots/pro-glass-desktop.png',import.meta.url).pathname,fullPage:true,animations:'disabled'});
  await switchLayout(null);
  assert.equal(await page.locator('#zomorod-layout-style').count(),0);
  themePrimary='#C9992D';themeSecondary='#064C38';
  showApps = false;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-zomorod-apps]')).display === 'none');
  showConfigs = false;
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.waitForFunction(() => [...document.querySelectorAll('.treasury-config-card')].filter(node => getComputedStyle(node).display !== 'none').length === 1);
  assert.ok(await page.locator('.treasury-subscription-card').isVisible(), 'subscription link survives hidden raw configurations');
  // Installer language is used for fresh visitors and never overwrites a saved choice.
  for (const [language, preference, expected] of [['en',null,'en'],['ru',null,'ru'],['zh',null,'zh'],['en','fa','fa']]) {
    installedLanguage=language;
    const localeContext=await browser.newContext();
    try {
      await localeContext.route('https://example.com/**',route=>route.abort());
      if (preference) await localeContext.addInitScript(value=>localStorage.setItem('template-lang',value),preference);
      const localePage=await localeContext.newPage();
      await localePage.goto(origin+prefix);
      await localePage.waitForSelector('.pro-shell');
      await localePage.waitForFunction(value=>document.documentElement.lang===value,expected);
    } finally { await localeContext.close(); }
  }
  installedLanguage=null;
  infoStatus = 404;
  await page.locator('.pro-refresh').click();
  await page.waitForSelector('.pro-gate');
  assert.equal(await page.locator('.pro-identity').count(), 0, 'revoked subscriptions must not retain the initial account display');
  assert.deepEqual(errors, []);
  console.log('Browser QA passed: native Jinja render, multi-node chart, truthful status, UTF-8 search, protocol filter, clipboard, QR, light/dark, mobile layout, runtime visibility, revoked token.');
} finally {
  await context.close(); await browser.close(); server.close();
}
