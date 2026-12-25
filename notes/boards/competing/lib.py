import re
CAP='/tmp/claude-0/s/108957692445/scratchpad/cap/'
OUT='/tmp/claude-0/s/108957692445/scratchpad/board/s/'
SCRIPT = r'''<script>
(function(){
  var r=document.documentElement;
  function theme(t){r.dataset.theme=t;var m=document.querySelector('meta[name=color-scheme]');if(m)m.content=t;}
  theme((location.hash||'').indexOf('dark')>-1?'dark':'light');
  addEventListener('hashchange',function(){theme((location.hash||'').indexOf('dark')>-1?'dark':'light')});
  function go(v){try{parent.postMessage({gt:1,go:v},'*')}catch(e){}}
  document.addEventListener('click',function(e){
    var a=e.target.closest('[data-go]');
    if(a){e.preventDefault();go(a.getAttribute('data-go'));return}
    var l=e.target.closest('a,button[type=submit]');if(l)e.preventDefault();
  },true);
  document.addEventListener('keydown',function(e){
    var k=e.key.length===1?e.key.toLowerCase():e.key;
    var a=document.querySelector('[data-key="'+k+'"]');
    if(a&&!window.__typing){e.preventDefault();go(a.getAttribute('data-go'))}
  });
  window.__go=go;
})();
</script>'''
def fix(s):
    s=re.sub(r'(href|src)="/assets/([^"?#]*)(\?[^"#]*)?(#[^"]*)?"',lambda m:'%s="assets/%s%s"'%(m.group(1),m.group(2),m.group(4) or ''),s)
    s=re.sub(r'<link[^>]*rel="(icon|apple-touch-icon|mask-icon)"[^>]*>','',s)
    s=re.sub(r'<link[^>]*sizes="[^"]*"[^>]*>','',s)
    s=re.sub(r'<meta[^>]*name="twitter:[^>]*>','',s)
    s=re.sub(r'<div class="backdrop".*?</div>','<div class="backdrop" aria-hidden="true" data-drawn=""><picture><source media="(orientation: portrait)" srcset="assets/img/bg-tall.jpg"><img alt="" class="backdrop__img is-loaded" src="assets/img/bg-wide.jpg"></picture></div>',s,count=1,flags=re.S)
    return s
def shell(cap):
    s=open(CAP+cap+'.html').read()
    a=s.find('<main'); b=s.find('</main>')+7
    pre=fix(s[:a]); 
    return pre, s[a:b]
def page(name, cap, main, title, extra_css='', extra_js='', attrs=None):
    pre,_=shell(cap)
    pre=re.sub(r'<title>.*?</title>','<title>%s</title>'%title,pre,count=1,flags=re.S)
    if extra_css: pre=pre.replace('</head>','<style>'+extra_css+'</style></head>',1)
    if attrs:
        for k,v in attrs.items():
            if v is None: pre=re.sub(r' %s="[^"]*"'%k,'',pre,count=1)
    html=pre+main+SCRIPT+extra_js+'</body></html>'
    open(OUT+name,'w').write(html)
    return len(html)
