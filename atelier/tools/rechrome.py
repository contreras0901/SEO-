"""Swap every preview page's header/announce/seal/footer for the live site's structure,
and rebuild the homepage main content in the live idiom."""
import re, pathlib, sys
ROOT = pathlib.Path('./preview')
NAV = [('website-design.html','Website design'),('business-launch.html','Business launch'),('local-seo.html','Local SEO'),
       ('work.html','Work'),('pricing.html','Pricing'),('library.html','Library'),('journal.html','Journal'),
       ('about.html','About'),('inquire.html','Inquire')]
SEAL = '''<div class="seal-band" aria-hidden="false">
  <svg viewBox="0 0 400 400" role="img" aria-label="Atelier Launch Co. seal">
    <circle class="ring" cx="200" cy="200" r="193"/><circle class="ring" cx="200" cy="200" r="185"/>
    <defs><path id="sealT" d="M 52,200 A 148,148 0 0 1 348,200"/><path id="sealB" d="M 40,200 A 160,160 0 0 0 360,200"/></defs>
    <text class="arc-text"><textPath href="#sealT" startOffset="50%" text-anchor="middle">ATELIER LAUNCH CO.</textPath></text>
    <text class="arc-text"><textPath href="#sealB" startOffset="50%" text-anchor="middle">WEB &#183; SEO &#183; FORMATION</textPath></text>
    <circle class="dot" cx="48" cy="200" r="2.1"/><circle class="dot" cx="352" cy="200" r="2.1"/>
    <text class="mono" x="200" y="216" font-size="82" text-anchor="middle">Atelier</text>
    <text class="small-label" x="200" y="256" font-size="13" letter-spacing="6" text-anchor="middle">LAUNCH CO.</text>
  </svg>
</div>'''
def chrome_top(p, active):
    links = ''.join(f'\n    <a href="{p}{h}"{" class=\"active\" aria-current=\"page\"" if h==active else ""}>{t}</a>' for h,t in NAV)
    return f'''<div class="preview-bar">Private preview for Yvanna. Not published. <a href="{p}review.html">Open review notes</a></div>
<a class="skip" href="#main">Skip to content</a>
<div class="announce">
  <span class="a-title">The Complete Launch Checklist</span>
  <span class="a-sub">Every legal, web and marketing step from idea to open doors. Free, in one page.</span>
  <a href="{p}index.html#newsletter">Get the checklist</a>
</div>
<header class="nav">
  <a class="logo" href="{p}index.html">Atelier Launch <span>Co.</span></a>
  <nav class="links" aria-label="Site">{links}
  </nav>
</header>'''
def chrome_bottom(p):
    return SEAL + f'''
<footer>
  <div class="foot-grid">
    <div class="foot-brand">
      <a class="logo" href="{p}index.html">Atelier Launch <span>Co.</span></a>
      <p>Atelier Launch Co. writes, designs and builds websites for service businesses, and helps new ones open with the paperwork, brand and search setup done together. Based in San Diego, California. Working with clients across the United States by video.</p>
    </div>
    <div class="foot-col">
      <h4>Services</h4>
      <ul>
        <li><a href="{p}website-design.html">Website design</a></li>
        <li><a href="{p}business-launch.html">Business launch</a></li>
        <li><a href="{p}local-seo.html">Local SEO</a></li>
        <li><a href="{p}local-seo.html#estimate">SEO estimate</a></li>
        <li><a href="{p}pricing.html">Pricing</a></li>
      </ul>
    </div>
    <div class="foot-col">
      <h4>Studio</h4>
      <ul>
        <li><a href="{p}work.html">Work</a></li>
        <li><a href="{p}about.html">About</a></li>
        <li><a href="{p}journal.html">Journal</a></li>
        <li><a href="{p}library.html">Library</a></li>
        <li><a href="{p}inquire.html">Inquire</a></li>
      </ul>
    </div>
    <div class="foot-col">
      <h4>Connect</h4>
      <ul>
        <li><a href="mailto:atelierlaunchco@gmail.com">atelierlaunchco@gmail.com</a></li>
        <li><a href="tel:+16192480786">(619) 248-0786</a></li>
        <li><a href="{p}index.html#newsletter">Free launch checklist</a></li>
      </ul>
    </div>
  </div>
  <div class="foot-legal">
    <span>&copy; 2026 Atelier Launch Co. &middot; All rights reserved</span>
    <span><a href="{p}privacy.html">Privacy</a></span>
  </div>
  <p class="foot-note">Atelier's founder, Yvanna Contreras, is also the founder and lead planner of Bella Mia Exclusive Events and a co-owner of Ethereal Luxury Restrooms, both shown in our work. Neither is an independent client.</p>
  <p class="foot-note">Atelier Launch Co. is not a law firm and does not provide legal, tax or accounting advice. Formation services cover document preparation and filing at your direction. For advice on your situation, consult a licensed attorney or CPA.</p>
</footer>'''

def active_for(rel):
    if rel.startswith('work/'): return 'work.html'
    if rel.startswith('journal/'): return 'journal.html'
    return rel if rel in dict(NAV) else None

changed = []
for f in sorted(ROOT.rglob('*.html')):
    rel = f.relative_to(ROOT).as_posix()
    p = '../' if '/' in rel else ''
    s = f.read_text(encoding='utf-8')
    n = re.sub(r'<div class="preview-bar">.*?</header>', lambda m: chrome_top(p, active_for(rel)), s, count=1, flags=re.S)
    n = re.sub(r'<div class="seal">.*?</footer>', lambda m: chrome_bottom(p), n, count=1, flags=re.S)
    # secondary hero actions become ghost buttons, as on the live site
    def hero_fix(m):
        return re.sub(r'<a class="text-link" ', '<a class="btn ghost" ', m.group(0))
    n = re.sub(r'<section class="hero[^"]*"[^>]*>.*?</section>', hero_fix, n, count=1, flags=re.S)
    if n != s:
        f.write_text(n, encoding='utf-8'); changed.append(rel)
print('rechromed:', len(changed), changed)
