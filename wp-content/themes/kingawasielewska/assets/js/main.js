(function(){
 var top=document.getElementById('top'),b=top.querySelector('.burger');
 b.addEventListener('click',function(){var o=top.classList.toggle('otwarte');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Zamknij menu':'Otwórz menu')});
 top.querySelectorAll('.menu a').forEach(function(a){a.addEventListener('click',function(){top.classList.remove('otwarte');b.setAttribute('aria-expanded','false')})});
 var p=document.getElementById('opinie-pas');if(!p)return;
 document.querySelectorAll('.strzalki button').forEach(function(x){x.addEventListener('click',function(){var k=p.querySelector('.opinia');p.scrollBy({left:(k.offsetWidth+20)*+x.dataset.k,behavior:'smooth'})})});
 var d=false,sx=0,sl=0;
 p.addEventListener('mousedown',function(e){d=true;sx=e.pageX;sl=p.scrollLeft;p.classList.add('ciagnie')});
 window.addEventListener('mouseup',function(){if(d){d=false;p.classList.remove('ciagnie')}});
 p.addEventListener('mousemove',function(e){if(!d)return;e.preventDefault();p.scrollLeft=sl-(e.pageX-sx)});
})();
