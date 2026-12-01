(function(){
  var nav = document.getElementById('nav');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onScroll(){
    if(nav) nav.classList.toggle('scrolled', window.scrollY > 8);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, {passive:true});

  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if(reduce){
    els.forEach(function(el){ el.classList.add('in'); });
  } else if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, {threshold:0.14, rootMargin:'0px 0px -8% 0px'});
    els.forEach(function(el){ io.observe(el); });
  } else {
    els.forEach(function(el){ el.classList.add('in'); });
  }

  var gal = document.getElementById('gal');
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  if(!gal || !lb || !lbImg) return;

  var items = [].slice.call(gal.querySelectorAll('button'));
  var i = 0;
  var lastBtn = null;

  function openAt(n){
    i = (n + items.length) % items.length;
    var btn = items[i];
    var img = btn.querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
    lb.hidden = false;
    lb.classList.add('open');
    document.body.classList.add('lb-on');
    lastBtn = btn;
    lb.querySelector('.lb-x').focus();
  }
  function close(){
    lb.classList.remove('open');
    lb.hidden = true;
    document.body.classList.remove('lb-on');
    lbImg.removeAttribute('src');
    if(lastBtn) lastBtn.focus();
  }

  gal.addEventListener('click', function(e){
    var btn = e.target.closest('button[data-i]');
    if(!btn) return;
    openAt(parseInt(btn.getAttribute('data-i'), 10));
  });
  lb.querySelector('.lb-x').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function(){ openAt(i-1); });
  lb.querySelector('.lb-next').addEventListener('click', function(){ openAt(i+1); });
  lb.addEventListener('click', function(e){ if(e.target === lb) close(); });
  document.addEventListener('keydown', function(e){
    if(!lb.classList.contains('open')) return;
    if(e.key === 'Escape') close();
    if(e.key === 'ArrowLeft') openAt(i-1);
    if(e.key === 'ArrowRight') openAt(i+1);
  });
})();
