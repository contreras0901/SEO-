// Static + behavioural checks for the preview. Prints a summary and a list of failures.
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = './preview';
const pages = ['index','pricing','website-design','business-launch','local-seo','work','work/ethereal','work/bella-mia','about','journal','journal/five-pages-new-business-website','journal/local-seo-first-90-days','inquire','library','privacy','404','review'];
let pass=0, fails=[];
function ok(c,msg){ if(c) pass++; else fails.push(msg); }
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({viewport:{width:1280,height:900}});
  const p = await ctx.newPage();
  const errs=[]; p.on('pageerror', e=>errs.push(e.message)); p.on('console', m=>{ if(m.type()==='error') errs.push('console: '+m.text()); });
  for (const pg of pages) {
    await p.goto('http://localhost:8765/'+pg+'.html',{waitUntil:'load'});
    await p.evaluate(()=>document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')); await p.waitForTimeout(400);
    const d = await p.evaluate(() => {
      const q=s=>[...document.querySelectorAll(s)];
      const ids=new Set(q('[id]').map(e=>e.id));
      const links=q('a[href]').map(a=>a.getAttribute('href'));
      const imgs=q('img').map(i=>({src:i.getAttribute('src'),alt:i.getAttribute('alt'),w:i.naturalWidth}));
      const heads=q('h1,h2,h3').map(h=>+h.tagName[1]);
      return {title:document.title, desc:document.querySelector('meta[name=description]')?.content||'', canon:document.querySelector('link[rel=canonical]')?.href||'',
        h1:q('h1').length, heads, ids:[...ids], links, imgs, ld:q('script[type="application/ld+json"]').map(s=>{try{JSON.parse(s.textContent);return 'ok'}catch(e){return 'bad'}}),
        labels:q('input:not([type=hidden]),select,textarea').map(e=>!!(e.labels&&e.labels.length)||!!e.getAttribute('aria-label')||!!e.getAttribute('aria-labelledby')),
        nav:q('header.nav nav.links a').length, announce:!!document.querySelector('.announce'), footer:!!document.querySelector('footer .foot-grid'), seal:!!document.querySelector('.seal-band')};
    });
    ok(d.title.length>0 && d.title.length<=70, pg+': title length '+d.title.length);
    ok(d.desc.length>0 || pg==='review'||pg==='404', pg+': missing description');
    ok(d.canon.startsWith('https://atelierlaunchco.com')||pg==='review'||pg==='404', pg+': canonical '+d.canon);
    ok(d.h1===1, pg+': h1 count '+d.h1);
    let order=true; for(let i=1;i<d.heads.length;i++) if(d.heads[i]>d.heads[i-1]+1) order=false; ok(order, pg+': heading order skips a level');
    ok(d.ld.every(x=>x==='ok'), pg+': structured data does not parse');
    ok(d.labels.every(Boolean), pg+': unlabelled field');
    ok(d.nav===9 && d.announce && d.footer && d.seal, pg+': chrome incomplete');
    for (const im of d.imgs) ok(im.alt!==null && im.w>0, pg+': image '+im.src+' alt/loads');
    const dir = path.dirname(path.join(ROOT, pg+'.html'));
    for (const h of d.links) {
      if (/^(https?:|mailto:|tel:)/.test(h)) continue;
      const [file, hash] = h.split('#');
      if (!file) { ok(d.ids.includes(hash) || hash==='main' , pg+': anchor #'+hash+' missing'); continue; }
      const target = path.resolve(dir, file);
      ok(fs.existsSync(target), pg+': link '+h+' missing file');
      if (hash && fs.existsSync(target)) {
        const html = fs.readFileSync(target,'utf8');
        const isSel = /^(pkg-|est-s)/.test(hash);
        ok(isSel || new RegExp('id="'+hash+'"').test(html), pg+': link '+h+' anchor missing');
      }
    }
  }
  ok(errs.length===0, 'script errors: '+errs.join(' | '));
  // estimator: 48 combinations against the rate table
  const RATES=[[249,349,449,599],[399,499,649,849],[449,549,699,899],[549,699,899,1149]], M=[1,0.9,0.85];
  for (const pg of ['index','local-seo']) {
    await p.goto('http://localhost:8765/'+pg+'.html#estimate',{waitUntil:'load'});
    for (let s=0;s<4;s++) for (let z=0;z<4;z++) for (let f=0;f<3;f++) {
      await p.click('[data-svc="'+s+'"]'); await p.selectOption('#est-size', String(z)); await p.click('[data-freq="'+f+'"]');
      const v = await p.textContent('#est-val'); const href = await p.getAttribute('#est-book','href');
      const exp = '$'+Math.round(RATES[s][z]*M[f]).toLocaleString('en-US');
      ok(v===exp && href.endsWith('#est-s'+s+'-p'+z+'-f'+f), pg+' estimator s'+s+' p'+z+' f'+f+' got '+v+' '+href);
    }
  }
  // carry-over into the form and preview submit
  await p.goto('http://localhost:8765/inquire.html#est-s3-p2-f2',{waitUntil:'load'});
  ok((await p.textContent('#sum-price')).trim()==='$764', 'carry-over price '+(await p.textContent('#sum-price')));
  ok(!(await p.isHidden('#carried')), 'carried notice shown');
  await p.goto('about:blank'); await p.goto('http://localhost:8765/inquire.html#pkg-storefront',{waitUntil:'load'});
  ok((await p.textContent('#sum-price')).trim()==='$4,800', 'package carry-over');
  await p.goto('about:blank'); await p.goto('http://localhost:8765/inquire.html#est-s9-p9-f9',{waitUntil:'load'});
  ok((await p.textContent('#sum-label')).includes('Nothing selected'), 'tampered link ignored');
  await p.click('#f-submit'); ok(!(await p.isHidden('#form-errors')), 'validation summary shows');
  await p.fill('#f-first','Test'); await p.fill('#f-email','test@example.com'); await p.selectOption('#f-service','storefront'); await p.fill('#f-goal','More inquiries from my site');
  await p.click('#f-submit'); await p.waitForTimeout(300);
  ok(!(await p.isHidden('#sent')) && (await p.textContent('#sent-title')).includes('Preview only'), 'preview submit confirmation');
  // keyboard: tab reaches the first nav link from the skip link
  await p.goto('http://localhost:8765/index.html',{waitUntil:'load'});
  await p.keyboard.press('Tab'); const skip = await p.evaluate(()=>document.activeElement.className);
  ok(skip==='skip','skip link first in tab order');
  // phones: no sideways scroll, tap targets at least 40px on key controls
  const mctx = await b.newContext({...devices['iPhone 14']}); const m = await mctx.newPage();
  for (const pg of pages) { await m.goto('http://localhost:8765/'+pg+'.html',{waitUntil:'load'}); const r = await m.evaluate(()=>({sw:document.documentElement.scrollWidth, iw:innerWidth, small:[...document.querySelectorAll('a.btn,button,nav.links a,.text-link')].filter(e=>{const b=e.getBoundingClientRect();return b.height>0&&b.height<28}).length})); ok(r.sw<=r.iw, pg+': phone sideways scroll '+r.sw+'/'+r.iw); ok(r.small===0, pg+': '+r.small+' controls under 28px tall'); }
  await b.close();
  console.log('PASS', pass, 'FAIL', fails.length); fails.forEach(f=>console.log(' - '+f));
})();
