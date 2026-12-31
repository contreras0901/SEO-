const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['index','about','work','pricing','inquire','local-seo','website-design','business-launch','journal','library','work/ethereal','work/bella-mia','journal/five-pages-new-business-website','404','review'];
  for (const pg of pages) {
    for (const [name, opt] of [['phone', {...devices['iPhone 14'], deviceScaleFactor:1}], ['desktop', {viewport:{width:1440,height:900}, deviceScaleFactor:1}]]) {
      const ctx = await b.newContext(opt);
      const p = await ctx.newPage();
      const errs=[]; p.on('pageerror', e=>errs.push(e.message));
      await p.goto('http://localhost:8765/'+pg+'.html', {waitUntil:'load', timeout:60000});
      await p.waitForTimeout(600);
      const sw = await p.evaluate(()=>[document.documentElement.scrollWidth, innerWidth]);
      const f = 'shots/new-'+pg.replace(/\//g,'_')+'-'+name;
      await p.screenshot({path:f+'-fold.png'});
      await p.screenshot({path:f+'-full.png', fullPage:true});
      console.log(pg, name, errs.length?('ERR '+errs.join(';')):'ok', 'scrollW', sw[0], '/', sw[1]);
      await ctx.close();
    }
  }
  await b.close();
})();
