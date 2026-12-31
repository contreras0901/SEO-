"""Rebuild the homepage main content in the live site's idiom, reusing the tested pricing, FAQ,
journal, closing and newsletter blocks already in the page."""
import re, pathlib
ROOT = pathlib.Path('./preview')
f = ROOT/'index.html'; s = f.read_text(encoding='utf-8')
def block(pat):
    m = re.search(pat, s, re.S); assert m, pat; return m.group(0)
packages = block(r'<section class="band" id="packages">.*?</section>')
faq = block(r'<section class="band" id="faq">.*?</section>')
journal = block(r'<section id="journal">.*?</section>')
closing = block(r'<section class="closing" id="contact">.*?</section>')
newsletter = block(r'<section class="nl" id="newsletter">.*?</section>')
est = re.search(r'<div class="est" id="est">.*?</div>\n  <p class="quiet"', (ROOT/'local-seo.html').read_text(encoding='utf-8'), re.S).group(0)
est = est[:est.rfind('<p class="quiet"')].rstrip()

packages = packages.replace('<div class="head"><span class="eyebrow">Pricing</span><h2>Three packages, compared</h2><p class="lede">Flat fees. Government filing fees are passed through at cost.</p></div>',
  '<div class="section-head"><span class="eyebrow">Ways to begin</span><h2>Three packages, compared</h2><p class="lede">Flat fees, confirmed in a written proposal before anything begins. Government filing fees are passed through at cost.</p></div>')
journal = journal.replace('<section id="journal">','<section id="journal" style="padding-top:60px">').replace('<div class="head">','<div class="section-head">').replace('<ul class="jlist">','<ul class="res-list">')
journal = re.sub(r'<span class="i">', '<span class="idx">', journal)
journal = re.sub(r'<span class="tagline">Read</span>', '<span class="arrow" aria-hidden="true">→</span>', journal)
journal = journal.replace('<span class="tagline">Coming by email</span>','<span class="tagline">Coming by email</span>')
faq = faq.replace('<div class="head">','<div class="section-head">').replace('<div class="faq">','<div class="faq-list">').replace('<p class="a">','<p class="faq-a">')
closing = closing.replace('<span class="kicker">When you\'re ready</span>','<span class="kicker">It\'s time to stop planning and</span>').replace('<h2>Request a complimentary 30-minute call</h2>','<h2>Begin with a complimentary 30-minute call</h2>')
newsletter = newsletter.replace('<section class="nl" id="newsletter">','<section class="newsletter nl" id="newsletter">').replace('<span class="eyebrow">Free guide</span>','<p class="eyebrow">Download the free guide</p>').replace('<h2 style="margin-top:12px">','<h2>')

main = f'''<main id="main">

<!-- hero -->
<section class="hero" id="top"><div class="in">
  <span class="eyebrow">Website design &middot; Local SEO &middot; Business launch</span>
  <h1>Make it easy for your next client to find you and ask for a quote</h1>
  <p class="sub">One studio for the whole beginning: your website written, designed and built, your first clients finding you, and the paperwork handled at your direction.</p>
  <div class="cta-row">
    <a class="btn" href="#services">Explore website packages</a>
    <a class="btn ghost" href="work.html">See our work</a>
  </div>
</div></section>

<!-- intro -->
<section class="intro">
  <div class="measure">
    <span class="kicker">When you're starting out, or starting over,</span>
    <h2>First impressions are everything</h2>
    <p class="body-copy">Most small businesses launch in pieces: a website from one place, the paperwork from another, marketing left for “later”. We bring the whole launch under one roof, so your pages, your search listing and the way clients reach you tell the same confident story from day one.</p>
    <div class="promise">
      <div><b>One person, start to finish</b><span>Yvanna writes, designs, builds and hands over your site herself.</span></div>
      <div><b>Prices before the call</b><span>Flat fees and a live SEO estimate, shown on this site.</span></div>
      <div><b>You own everything</b><span>The domain, the website and every account stay in your name.</span></div>
    </div>
  </div>
</section>

<!-- services -->
<section id="services">
  <div class="section-head">
    <p class="eyebrow">Two ways to begin</p>
    <h2>Where is your business today?</h2>
    <p class="lede">Take the path you need now. Either way you work directly with Yvanna from the first draft through the first test inquiry.</p>
  </div>
  <div class="measure">
    <div class="paths">
      <article class="path">
        <span class="glyph" aria-hidden="true">I.</span>
        <span class="eyebrow">I already have a business</span>
        <h3>Your work has grown. Has your website kept up?</h3>
        <p>We refresh your brand, rewrite your pages, redirect your old addresses and check that customers can reach you.</p>
        <p class="price">The Storefront <b>$4,800</b> flat fee</p>
        <ul><li>Custom website, content rewritten</li><li>Old addresses redirected</li><li>Search setup &amp; recorded walkthrough</li></ul>
        <div class="acts">
          <a class="btn" href="website-design.html">See what The Storefront includes</a>
          <a class="text-link" href="inquire.html#pkg-storefront">Inquire about The Storefront</a>
          <p class="quiet">Only need a check-up? <a href="#estimate">Estimate my SEO project</a></p>
        </div>
      </article>
      <article class="path">
        <span class="glyph" aria-hidden="true">II.</span>
        <span class="eyebrow">I'm launching something new</span>
        <h3>Bring your idea, target date and questions</h3>
        <p>We plan the launch, create your visual identity and write the website your first customers will see, while the paperwork is filed at your direction.</p>
        <p class="price">The Full Launch <b>$7,500</b> flat fee</p>
        <ul><li>Formation paperwork, at your direction</li><li>New identity &amp; every page written</li><li>90-day plan &amp; 30 days of support</li></ul>
        <div class="acts">
          <a class="btn" href="business-launch.html">See how a launch runs</a>
          <a class="text-link" href="inquire.html#pkg-full-launch">Inquire about The Full Launch</a>
          <p class="quiet">Only need the business set up? <a href="pricing.html">The Foundation is $1,450</a>.</p>
        </div>
      </article>
    </div>
  </div>
</section>

<!-- work -->
<section class="band" id="work">
  <div class="section-head">
    <p class="eyebrow">Selected work</p>
    <h2>Two projects you can read in full</h2>
    <p class="lede">Each story says what the problem was, what changed and when, and what anyone can check on the live site today.</p>
  </div>
  <div class="measure">
    <div class="work-grid" style="grid-template-columns:repeat(2,1fr);max-width:860px;margin:0 auto">
      <a class="work" href="work/ethereal.html">
        <div class="thumb"><img src="img/ethereal.jpg" width="800" height="600" alt="Ethereal Luxury Restrooms branded trailer parked on grass at an outdoor event" loading="lazy"></div>
        <div class="work-meta">
          <h3>Ethereal Luxury Restrooms</h3>
          <span class="w-cat">Event rentals &middot; Website + local SEO</span>
          <p>A phone-first homepage, tap-to-call on every page and seven linked city pages, published in October 2026.</p>
          <span class="w-visit">Read the story</span>
        </div>
      </a>
      <a class="work" href="work/bella-mia.html">
        <div class="thumb"><img src="img/bella-mia.jpg" width="800" height="600" alt="Outdoor wedding ceremony with white florals designed by Bella Mia Exclusive Events" loading="lazy"></div>
        <div class="work-meta">
          <h3>Bella Mia Exclusive Events</h3>
          <span class="w-cat">Wedding planning &middot; Website + search setup</span>
          <p>Page titles, redirects for dead addresses and a working blog, with Search Console watching from day one.</p>
          <span class="w-visit">Read the story</span>
        </div>
      </a>
    </div>
    <p class="disclose" style="max-width:760px;margin:44px auto 0"><b>Read this first.</b> Atelier's founder, Yvanna Contreras, is a co-owner of Ethereal Luxury Restrooms and the founder and lead planner of Bella Mia Exclusive Events. Both show how we build. Neither is an independent client result.</p>
  </div>
</section>

<!-- SEO estimate -->
<section class="estimate" id="estimate">
  <div class="section-head">
    <p class="eyebrow">SEO &amp; site care</p>
    <h2>Your instant estimate</h2>
    <p class="lede">Already have a website? See what an audit, a keyword overhaul or ongoing SEO care would run, before you ever get on a call.</p>
  </div>
  {est}
  <p class="quiet" style="text-align:center;margin-top:22px">Your choices travel with you to the inquiry form, where you can still change them. <a href="local-seo.html">What each service includes</a>.</p>
</section>

<!-- packages -->
{packages}

<!-- about -->
<section class="about" id="about">
  <div class="measure">
    <div>
      <p class="eyebrow">Meet the founder</p>
      <h2>Yvanna Contreras</h2>
      <p>As the founder of Atelier Launch Co., I help owners of service businesses get a website that is easy to find and easy to inquire through, and I help first-time founders launch with the paperwork, brand and website done together.</p>
      <p>Atelier grew out of the website and search work I did for two event companies I help run, Bella Mia Exclusive Events and Ethereal Luxury Restrooms. I take on one build at a time, and I am the person who writes your pages, designs them and tests your inquiry form before you see it.</p>
      <p class="sig">— Yvanna Contreras</p>
      <a class="btn ghost" href="about.html">More about how I work</a>
    </div>
    <div class="portrait">
      <img src="img/yvanna.jpg" width="735" height="980" alt="Yvanna Contreras, founder of Atelier Launch Co., working at her desk" loading="lazy">
      <svg class="wm" viewBox="0 0 400 400" aria-hidden="true">
        <circle class="ring" cx="200" cy="200" r="193"/><circle class="ring" cx="200" cy="200" r="185"/>
        <defs><path id="wmT" d="M 52,200 A 148,148 0 0 1 348,200"/><path id="wmB" d="M 40,200 A 160,160 0 0 0 360,200"/></defs>
        <text class="arc-text"><textPath href="#wmT" startOffset="50%" text-anchor="middle">ATELIER LAUNCH CO.</textPath></text>
        <text class="arc-text"><textPath href="#wmB" startOffset="50%" text-anchor="middle">WEB &#183; SEO &#183; FORMATION</textPath></text>
        <circle class="dot" cx="48" cy="200" r="2.1"/><circle class="dot" cx="352" cy="200" r="2.1"/>
        <text class="mono" x="200" y="216" font-size="82" text-anchor="middle">Atelier</text>
        <text class="small-label" x="200" y="256" font-size="13" letter-spacing="6" text-anchor="middle">LAUNCH CO.</text>
      </svg>
    </div>
  </div>
</section>

<!-- FAQ -->
{faq}

<!-- journal -->
{journal}

<!-- closing -->
{closing}

<!-- newsletter -->
{newsletter}

</main>'''
s2 = re.sub(r'<main id="main">.*?</main>', lambda m: main, s, count=1, flags=re.S)
f.write_text(s2, encoding='utf-8')
print('home rebuilt', len(s2))
