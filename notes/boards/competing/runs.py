from lib import *
import re, html as H
TYPE_JS = r'''<script>
(function(){
  window.__typing=true;
  var chars=[].slice.call(document.querySelectorAll('#tt-text .tt-char')),i=0;
  var caret=document.querySelector('.tt-caret'),inner=document.querySelector('.tt-text__inner'),view=document.querySelector('.tt-text__view'),fill=document.getElementById('tt-progress-fill'),stage=document.getElementById('tt-stage');
  var shift=0,done=false,auto=null;
  function place(){
    var c=chars[Math.min(i,chars.length-1)];if(!c||!caret)return;
    var r=c.getBoundingClientRect(),v=view.getBoundingClientRect();
    if(r.bottom>v.bottom+2||(r.top-v.top)>r.height*1.6){shift+=Math.round(r.top-v.top-r.height*1.25*1);inner.style.transform='translateY('+(-shift)+'px)';r=c.getBoundingClientRect();}
    var p=caret.offsetParent.getBoundingClientRect();
    caret.style.left=((i<chars.length?r.left:r.right)-p.left)+'px';caret.style.top=(r.top-p.top+2)+'px';
    if(fill)fill.style.transform='scaleX('+(i/chars.length).toFixed(3)+')';
  }
  function step(){
    if(done)return; if(i===0&&stage)stage.dataset.state='running';
    chars[i].classList.add('tt-char--correct');i++;place();
    if(i>=chars.length){done=true;if(auto)clearInterval(auto);setTimeout(function(){window.__go('done')},350)}
  }
  document.addEventListener('keydown',function(e){if(e.key.length===1&&!e.metaKey&&!e.ctrlKey){e.preventDefault();step()}});
  function run(){if(auto||done)return;auto=setInterval(step,28)}
  document.addEventListener('pointerdown',function(e){if(e.target.closest('#tt-stage'))run()});
  addEventListener('message',function(e){if(e.data&&e.data.gt&&e.data.type==='auto')run()});
  addEventListener('resize',place);setTimeout(place,60);setTimeout(place,400);
})();
</script>'''
def words_html(text):
    ws=text.split(' '); out=[]
    for k,w in enumerate(ws):
        cs=''.join('<span class="tt-char">%s</span>'%H.escape(c) for c in w)
        if k<len(ws)-1: cs+='<span class="tt-held"></span><span class="tt-char tt-char--space">&nbsp;</span>'
        out.append('<span class="tt-word">'+cs+'</span>')
    return ''.join(out)
def run_page(name, text, caption, title='Rated run'):
    pre,m=shell('run-ready'); m=fix(m)
    m=re.sub(r'(<div class="tt-text__inner">).*?(</div></div><span class="tt-caret)',lambda x:x.group(1)+words_html(text)+x.group(2),m,count=1,flags=re.S)
    m=m.replace('<span class="tt-ranked-caption">Ranked: Medium quote</span>','<span class="tt-ranked-caption">%s</span>'%caption)
    return page(name,'run-ready',m,title,extra_css=XCSS,extra_js=TYPE_JS)
XCSS='[data-theme=dark] .site-brand__mark{filter:invert(1) hue-rotate(180deg)}'
if __name__=='__main__':
    print(run_page('run-q1.html','Sublime is the dominion of the mind over the body, that, for a time, can make flesh and nerve impregnable, and string the sinews like steel, so that the weak become so mighty.','Rated: Medium quote'))
