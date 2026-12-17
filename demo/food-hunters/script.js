(function(){
  var bar=document.getElementById('bar');
  var onScroll=function(){bar.classList.toggle('solid',window.scrollY>window.innerHeight*0.6);};
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  var items=document.querySelectorAll('.reveal');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!('IntersectionObserver' in window)){items.forEach(function(el){el.classList.add('is-in');});return;}
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target);}});
  },{rootMargin:'0px 0px -12% 0px',threshold:0.12});
  items.forEach(function(el){io.observe(el);});
})();
