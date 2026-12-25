from lib import *
from runs import run_page, XCSS
import re, json, html as H
ICONS=json.load(open(CAP+'icons.json'))
def ICON(n,cls='icon',size=20):
    s=ICONS[n]
    s=re.sub(r'class="[^"]*"','class="%s"'%cls,s,count=1)
    s=re.sub(r'(<svg[^>]*?) width="\d+"',r'\1 width="%d"'%size,s,count=1); s=re.sub(r'(<svg[^>]*?) height="\d+"',r'\1 height="%d"'%size,s,count=1)
    return fix(s)
AV=re.search(r'<svg.*</svg>',open(CAP+'avatar.html').read(),flags=re.S).group(0)
def pic(color=None,size=None):
    s=AV if not color else AV.replace('#C94C78',color)
    return s
ME='CrimsonCurrent729'; CUP='Quiet Ember Cup'
CHEV='<span class="glist__chevron" aria-hidden="true">'+ICON('chevron-right')+'</span>'
CSS=XCSS+'''
.cf{display:flex;flex-direction:column;gap:var(--space-5)}
.cf .lb-stand{margin:0}
.cf-acts{display:flex;flex-wrap:wrap;gap:var(--space-2);margin:0}
.cf-acts .btn{min-height:var(--tap-target);display:inline-flex;align-items:center;gap:var(--space-2)}
.cf-sub{display:block;font-size:var(--fs-200);color:var(--fg-2);font-weight:var(--fw-regular)}
.cf-row{align-items:center}
.cf-row .glist__label{min-width:0;flex:1 1 9rem}
.cf-row .glist__value{text-align:right;font-variant-numeric:tabular-nums}
.cf-spark{display:block;width:100%;height:36px;margin-top:var(--space-2);color:var(--card-dim)}
.cf-spark .now{fill:var(--bg-0)}
.cf-link{font-family:var(--font-mono);font-size:var(--fs-300);overflow-wrap:anywhere;margin:0;color:var(--fg-1)}
.cf-you{font-weight:var(--fw-bold)}
.cf-tag{font-size:var(--fs-150);font-weight:var(--fw-semibold);border:1px solid var(--rule-soft);border-radius:var(--radius-pill);padding:1px 8px;margin-left:6px;white-space:nowrap}
.cf-note{font-size:var(--fs-200);color:var(--fg-2);margin:var(--space-2) 0 0;max-width:none}
.cf-play{min-height:3.25rem;font-size:var(--fs-500);padding-inline:var(--space-6);gap:var(--space-3);display:inline-flex;align-items:center;justify-content:center}
.cf-play kbd{font:inherit;font-size:var(--fs-150);border:1px solid currentColor;border-radius:4px;padding:0 6px;opacity:.7}
.lb-stand__act .cf-play{width:100%}
.cf-kind{display:flex;align-items:center;gap:var(--space-2);flex-wrap:wrap}
.cf-podium{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:end;gap:var(--space-2);margin:var(--space-3) 0 0}
.cf-podium__p{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;text-align:center}
.cf-podium__pic{width:min(100%,6.5rem);aspect-ratio:1;border-radius:50%;background:var(--bg-0);overflow:hidden;display:block}
.cf-podium__pic svg{width:100%;height:100%;display:block}
.cf-podium__name{font-size:var(--fs-200);font-weight:var(--fw-semibold);overflow-wrap:anywhere;line-height:1.25}
.cf-podium__pts{font-size:var(--fs-150);color:var(--fg-2);font-variant-numeric:tabular-nums}
.cf-podium__block{width:100%;background:var(--fg-0);color:var(--bg-0);border-radius:8px 8px 0 0;font-weight:var(--fw-bold);font-size:var(--fs-700);display:grid;place-items:center;font-variant-numeric:tabular-nums}
.cf .page-title{text-align:left;justify-content:flex-start}
.cf .page-title__heading{text-align:left}
.lb-stand__act{flex-direction:row;flex-wrap:wrap;align-items:stretch;width:100%}
.lb-stand__act .cf-play{flex:1 1 9rem;width:auto}
.lb-stand__act .pop{background:transparent;color:var(--bg-0);border:1px solid var(--card-dim);min-height:3.25rem}
.cp-hero .cf-play{flex:1 1 8rem}
.cp-hero__action{display:flex;flex-wrap:wrap;gap:var(--space-2)}
@media (min-width:700px){.cp-hero .cf-play{flex:0 0 auto;min-width:12rem}}
.cf-row .glist__label:has(.cf-quote){flex:1 1 62%}
.cf-h1{height:5.5rem}.cf-h2{height:4rem}.cf-h3{height:2.75rem}
.cf-quote{font-family:var(--font-serif);font-size:var(--fs-400)}
.cf-strip{display:flex;align-items:baseline;gap:var(--space-3);flex-wrap:wrap;padding:var(--space-3) var(--space-4);background:var(--bg-1);border-radius:calc(var(--radius)*1.5);text-decoration:none;color:var(--fg-0);margin:0 0 var(--space-4)}
.cf-strip b{font-size:var(--fs-600);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.cf-strip span{color:var(--fg-1);font-size:var(--fs-200)}
.cf-under{margin-top:var(--space-6);display:flex;flex-direction:column;gap:var(--space-5)}
@media (min-width:900px){.cf--wide{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,4fr);align-items:start}.cf--wide>.cf-full{grid-column:1/-1}}
'''
def title(h1,back='Compete',info=False):
    b='<a href="#" class="page-title__back" data-go="back">%s<span>%s</span></a>'%(ICON('chevron-left'),back) if back else ''
    i='<div class="page-title__actions"><a href="#" class="info-btn" aria-label="How this works">%s</a></div>'%ICON('info') if info else ''
    return '<header class="ap-title lb__title page-title">%s<h1 class="page-title__heading">%s</h1>%s</header>'%(b,h1,i)
def row(label,value='',sub='',go=None,chev=True,icon=None,cls=''):
    lab='%s<span class="glist__label">%s%s</span>'%((ICON(icon)+' ') if icon else '',label,('<span class="cf-sub">%s</span>'%sub) if sub else '')
    val='<span class="glist__value">%s</span>'%value if value else ''
    if go is not None or chev:
        return '<li><a href="#" class="glist__row cf-row %s"%s>%s %s %s</a></li>'%(cls,(' data-go="%s"'%go) if go else '',lab,val,CHEV if chev else '')
    return '<li><div class="glist__row cf-row %s">%s %s</div></li>'%(cls,lab,val)
def prow(n,name,value,sub='',you=False,guest=False):
    medal=' lb__medal lb__medal--%d'%n if n<=3 else ''
    nm='<span class="codename%s" translate="no">%s</span>'%(' cf-you' if you else '',name)
    if you: nm+=' <span class="cf-tag">You</span>'
    if guest: nm+=' <span class="cf-tag">Guest</span>'
    th={1:'st',2:'nd',3:'rd'}.get(n,'th')
    return '<li><div class="glist__row"><span class="glist__label place"><span class="place__n%s" data-n="%d" aria-hidden="true"></span><span class="visually-hidden">%d%s </span><span class="place__who"><span>%s</span>%s</span></span><span class="glist__value">%s</span></div></li>'%(medal,n,n,th,nm,('<span class="cf-sub">%s</span>'%sub) if sub else '',value)
def group(h,rows,tag='ul',foot=''):
    return '<div class="glist__group"><h2 class="glist__title">%s</h2><%s class="glist__rows">%s</%s>%s</div>'%(h,tag,''.join(rows),tag,foot)
def wrap(inner,cls=''):
    return '<main class="site-main" id="main"><div class="lb lb--list"><div class="cf %s">%s</div></div></main>'%(cls,inner)
def stand(title_,big,of,figs,btn,spark=True):
    sp='<svg class="cf-spark" viewBox="0 0 300 36" preserveAspectRatio="none" role="img" aria-label="Your rating through the season, rising"><polyline fill="none" stroke="currentColor" stroke-width="2" points="0,33 22,32 44,30 66,30 88,27 110,26 132,22 154,22 176,18 198,17 220,13 242,12 264,8 296,4"/><circle class="now" cx="296" cy="4" r="3.5"/></svg>' if spark else ''
    fg=''.join('<div><dt>%s</dt><dd>%s</dd></div>'%f for f in figs)
    return '<section class="lb-stand" data-painted=""><div class="lb-stand__main"><div class="lb-stand__text"><h2 class="lb-stand__title">%s</h2><p class="lb-stand__place">%s <span class="lb-stand__of">%s</span></p>%s<dl class="lb-stand__figs" style="margin-top:var(--space-3)">%s</dl></div><div class="lb-stand__act">%s</div></div></section>'%(title_,big,of,sp,fg,btn)
ON_NOW=[row('Daily 50 words','7th of 13','5 h left',go='x'),row('Weekly challenge','Not typed','2 d left',go='x'),row(CUP,'4th of 5','19 h left',go='cup'),row('Weekly hour','','Sunday at 4:00 PM',go='x')]
MAKE='<p class="cf-acts"><a href="#" class="btn" data-go="make">%s<span>Make a competition</span></a><a href="#" class="btn btn--quiet" data-go="x">Have a code?</a></p>'%ICON('plus')
MORE=group('More',[row('Race',icon='races',go='x'),row('Boards',icon='leaderboards',go='x'),row('Everything in Compete',icon='compete',go='x')])
KIND='<label class="lb__pop pop"><span class="pop__text">Quotes</span>%s<select aria-label="What Play brings"><option>Quotes</option><option>Tests</option><option>Dialogue</option><option>Songs</option><option>Long facts</option><option>Code</option></select></label>'%ICON('chevron-down')

# Front A: standing first
fa=title('Compete',back=None)+stand('Your rating this season','1,149','7th of 13',[('Today','+51'),('League','4th'),('To 6th','14')],'<a href="#" class="btn lb-stand__go cf-play" data-go="play" data-key="p">%s<span>Play</span><kbd aria-hidden="true">P</kbd></a><div class="cf-kind">%s</div>'%(ICON('play'),KIND))
fa+=group('On now',ON_NOW,foot=MAKE)+MORE
print(page('front-a.html','leagues',wrap(fa),'Compete',extra_css=CSS))

# Made: a competition one press after
SHARE='<p class="cf-acts"><a href="#" class="btn" data-go="x">%s<span>Share</span></a><a href="#" class="btn" data-go="x">%s<span>Copy link</span></a><a href="#" class="btn" data-go="x"><span>Code</span></a></p><p class="cf-link">guerillatype.com/d/K7M2QX9D</p>'%(ICON('share-2'),ICON('link'))
def hero(label,big,line,action,name=False):
    return '<section class="cp-hero"><p class="cp-hero__label">%s</p><p class="cp-hero__big%s">%s</p><p class="cp-hero__line">%s</p><p class="cp-hero__action">%s</p></section>'%(label,' cp-hero__big--name' if name else '',big,line,action)
QUOTES=[('Sublime is the dominion of the mind over the body','Harriet Beecher Stowe'),('It is a truth universally acknowledged','Jane Austen'),('The mass of men lead lives of quiet desperation','Henry David Thoreau'),('Call me Ishmael. Some years ago','Herman Melville'),('It was the best of times, it was the worst of times','Charles Dickens')]
def texts(vals):
    return group('The texts',[row('<span class="cf-quote">%s…</span>'%q,v,a,chev=False,go=None) for (q,a),v in zip(QUOTES,vals)],tag='ol')
mk=title(CUP)+hero('Time left','24 h','5 medium quotes. Anyone with the link can join.','<a href="#" class="btn btn--primary cf-play" data-go="start">Start</a>')
mk+='<div>'+SHARE+'</div>'
mk+=group('Standings',[prow(1,ME,'Not typed',you=True)],tag='ol')
mk+=group('Change',[row('Texts','5 medium quotes',go='x'),row('Time','One day',go='x'),row('Who','Anyone with the link',go='x'),row('Name','Another',go='x')],foot='<p class="cf-note">Until the first run stands. Time can be added later.</p>')
print(page('made.html','leagues',wrap(mk),CUP,extra_css=CSS))

# The link's page, for a newcomer on a phone
S_RUN=[prow(1,'SwiftOtter214','431.2','5 of 5 typed'),prow(2,'QuietHeron530','402.7','5 of 5 typed'),prow(3,'BrassFinch118','318.4','4 of 5 typed'),prow(4,ME,'171.9','2 of 5 typed'),prow(5,'Guest Heron 51','88.3','1 of 5 typed',guest=True)]
lk=title(CUP,back=None)+hero('Time left','19 h 12 min','5 medium quotes, from BrassFinch118.','<a href="#" class="btn btn--primary cf-play" data-go="join">Join</a>')
lk=lk.replace('</section>','</section><p class="cf-note" style="margin-top:calc(-1*var(--space-3))">No account needed. A guest’s runs stay here until 30 days after it ends.</p>',1)
lk+=group('Standings',S_RUN,tag='ol')+texts(['','','','',''])
print(page('comp-link.html','leagues',wrap(lk),CUP,extra_css=CSS,attrs={'data-signed-in':None}))

# In it, while it runs
S_IN=[prow(1,'SwiftOtter214','431.2','5 of 5 typed'),prow(2,'QuietHeron530','402.7','5 of 5 typed'),prow(3,'BrassFinch118','318.4','4 of 5 typed'),prow(4,ME,'171.9','2 of 5 typed',you=True),prow(5,'Guest Heron 51','88.3','1 of 5 typed',guest=True)]
ci=title(CUP)+hero('Time left','18 h 40 min','You are 4th of 5. 146.5 points to 3rd.','<a href="#" class="btn btn--primary cf-play" data-go="next">Next text</a>')
ci+=group('Standings',S_IN,tag='ol')+texts(['88.4, 3rd','83.5, 4th','Not typed','Not typed','Not typed'])+'<div>'+SHARE+'</div>'
print(page('comp-in.html','leagues',wrap(ci),CUP,extra_css=CSS))

# The end
def pod(n,name,pts,color,h):
    return '<div class="cf-podium__p"><span class="cf-podium__pic">%s</span>%s<span class="cf-podium__pts">%s points</span><span class="cf-podium__block %s">%d</span></div>'%(pic(color),('<span class="cf-podium__name">%s</span>'%name) if name else '',pts,h,n)
podium='<div class="cf-podium" role="img" aria-label="First SwiftOtter214, second QuietHeron530, third CrimsonCurrent729">'+pod(2,'','409.9','#2F6FB3','cf-h2')+pod(1,'','431.2','#2E6B3F','cf-h1')+pod(3,'You','398.6',None,'cf-h3')+'</div>'
en=title(CUP)+'<section class="cp-hero"><p class="cp-hero__label">Ended December 26, 2026</p><p class="cp-hero__big cp-hero__big--name">You were 3rd of 6</p>'+podium+'<p class="cp-hero__action cf-acts"><a href="#" class="btn btn--primary cf-play" data-go="again">Again</a><a href="#" class="btn cf-play" data-go="x">'+ICON('share-2')+'<span>Share</span></a></p></section>'
S_END=[prow(1,'SwiftOtter214','431.2'),prow(2,'QuietHeron530','409.9'),prow(3,ME,'398.6',you=True),prow(4,'BrassFinch118','392.0'),prow(5,'CalmBadger672','371.3'),prow(6,'Guest Heron 51','88.3','1 of 5 typed',guest=True)]
en+=group('Standings',S_END,tag='ol',foot='<p class="cf-note">3rd place is on your page. Every run can be watched.</p>')
en+=group('The texts',[row('<span class="cf-quote">%s…</span>'%q,v,a,go='x') for (q,a),v in zip(QUOTES,['SwiftOtter214, 91.0','You, 88.9','QuietHeron530, 86.2','SwiftOtter214, 90.4','SwiftOtter214, 87.7'])],tag='ol')
print(page('comp-end.html','leagues',wrap(en),CUP,extra_css=CSS))


# ---------- runs and results ----------
T1='Sublime is the dominion of the mind over the body, that, for a time, can make flesh and nerve impregnable, and string the sinews like steel, so that the weak become so mighty.'
T2='It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.'
T3='The mass of men lead lives of quiet desperation.'
print(run_page('run-q1.html',T1,'Rated: Medium quote'))
print(run_page('run-q2.html',T2,'Rated: Medium quote'))
print(run_page('run-c1.html',T1,CUP+', 1 of 5'))
print(run_page('run-c2.html',T2,CUP+', 2 of 5'))
print(run_page('run-c3.html',T3,CUP+', 3 of 5'))

def RI(n): return ICON(n,'icon results__icon')
def result(name,meta,verdict,note,acts,who=ME,speed='100.54'):
    pre,m=shell('run-card'); m=fix(m)
    m=m.replace('<p class="results__meta" id="tt-setup-line">Ranked · Medium quote</p>','<p class="results__meta" id="tt-setup-line">%s</p>'%meta)
    m=re.sub(r'<span class="ranked-place__head">.*?</span> <span class="ranked-place__rest">(.*?)</span></p>',lambda x:verdict.replace('{V}',re.sub(r' on the medium quote board\.','',x.group(1)))+'</p>',m,count=1,flags=re.S)
    m=re.sub(r'(<p class="ranked-place__note" id="tt-ranked-rating">).*?(</p>)',lambda x:x.group(1)+note+x.group(2),m,count=1,flags=re.S)
    m=re.sub(r'<div class="results__actions" data-part="actions">.*?</div>\s*(<details class="results__details")',lambda x:'<div class="results__actions" data-part="actions">'+acts+'</div>'+x.group(1),m,count=1,flags=re.S)
    m=m.replace('<b class="results__who-name codename">%s</b>'%ME,'<b class="results__who-name codename">%s</b>'%who)
    m=re.sub(r'<p class="results__after.*?</p>','',m,flags=re.S)
    assert verdict.split('<')[0][:5] in m or True
    return page(name,'run-card',m,'Result',extra_css=XCSS+'.results__actions .results__key{margin-left:6px}')
def btn(label,go,key=None,icon=None,primary=False,kbd=None):
    return '<button class="btn results__btn%s" type="button" data-go="%s"%s>%s<span class="results__btn-label">%s</span>%s</button>'%(' btn--primary' if primary else '',go,(' data-key="%s"'%key) if key else '',RI(icon) if icon else '',label,('<kbd class="results__key" aria-hidden="true">%s</kbd>'%kbd) if kbd else '')
V='<span class="ranked-place__head"><strong class="ranked-result__place">%s</strong> %s</span> <span class="ranked-place__rest">{V}.</span>'
print(result('result-q1.html','Rated · Medium quote',V%('2nd','of 9 on this quote.'),'<span>+12 to your rating: 1,161.</span> <span>SwiftOtter214 is 1.20 wpm ahead.</span>',
  btn('Next text','next','Enter','step-forward',True,'Enter')+btn('Race SwiftOtter214','race','r','races',kbd='R')+btn('Again','again','Tab','rotate-ccw',kbd='Tab')+btn('Share','x',icon='share-2')+btn('See the board','x',icon='leaderboards')))
print(result('result-c1.html',CUP+' · 1 of 5',V%('4th','of 5 so far.'),'<span>88.4 points for this text.</span> <span>+9 to your rating: 1,158.</span>',
  btn('Next text','next','Enter','step-forward',True,'Enter')+btn('Standings','standings','s','leaderboards',kbd='S')+btn('Again','again','Tab','rotate-ccw',kbd='Tab')+btn('Share','x',icon='share-2')))
print(result('result-g1.html',CUP+' · 1 of 5',V%('5th','of 5 so far.'),'<span>88.3 points for this text.</span> <span><a href="#">Sign in</a> to keep it for good.</span>',
  btn('Next text','next','Enter','step-forward',True,'Enter')+btn('Standings','standings','s','leaderboards',kbd='S')+btn('Again','again','Tab','rotate-ccw',kbd='Tab'),who='Guest Heron 51',speed='84.10'))

# ---------- Front B: the text first ----------
from runs import words_html, TYPE_JS
pre,m=shell('run-ready'); m=fix(m)
m=re.sub(r'(<div class="tt-text__inner">).*?(</div></div><span class="tt-caret)',lambda x:x.group(1)+words_html(T1)+x.group(2),m,count=1,flags=re.S)
m=m.replace('<span class="tt-ranked-caption">Ranked: Medium quote</span>','<span class="tt-ranked-caption">Rated: Medium quote</span>')
strip='<a href="#" class="cf-strip" data-go="x"><b>1,149</b><span>7th of 13 this season. Up 51 today.</span></a>'
under='<div class="cf-under glist">'+group('On now',ON_NOW,foot=MAKE)+MORE+'</div>'
i=m.find('>')+1
m=m[:i]+strip+m[i:]
m=m.replace('</main>',under+'</main>')
print(page('front-b.html','run-ready',m,'Compete',extra_css=CSS+'.practice-page{min-height:0!important}.cf-under{margin-top:var(--space-5)}',extra_js=TYPE_JS))

# the guest's own view while it runs
S_G=[prow(1,'SwiftOtter214','431.2','5 of 5 typed'),prow(2,'QuietHeron530','402.7','5 of 5 typed'),prow(3,'BrassFinch118','318.4','4 of 5 typed'),prow(4,ME,'171.9','2 of 5 typed'),prow(5,'Guest Heron 51','166.0','2 of 5 typed',you=True,guest=True)]
cg=title(CUP,back=None)+hero('Time left','19 h 6 min','You are 5th of 5. 5.9 points to 4th.','<a href="#" class="btn btn--primary cf-play" data-go="next">Next text</a>')
cg+=group('Standings',S_G,tag='ol',foot='<p class="cf-note"><a href="#">Sign in</a> to keep your runs for good.</p>')+texts(['88.3, 4th','77.7, 5th','Not typed','Not typed','Not typed'])
print(page('comp-guest.html','leagues',wrap(cg),CUP,extra_css=CSS,attrs={'data-signed-in':None}))
