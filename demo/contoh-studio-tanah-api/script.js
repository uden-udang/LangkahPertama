(function(){
  var root = document.documentElement;
  var nav = document.getElementById('nav');
  var btn = document.getElementById('menu-btn');
  var menu = document.getElementById('menu');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* hero load-in */
  function ready(){ root.classList.add('ready'); }
  if(document.readyState === 'complete') requestAnimationFrame(ready);
  else window.addEventListener('load', function(){ requestAnimationFrame(ready); });
  setTimeout(ready, 1500);

  /* nav state + hero parallax */
  var media = document.getElementById('hero-media');
  var ticking = false;
  function frame(){
    ticking = false;
    var y = window.scrollY;
    if(nav) nav.classList.toggle('scrolled', y > 24);
    if(media && !reduce && y < window.innerHeight * 1.2){
      media.style.transform = 'translate3d(0,' + Math.round(y * 0.18) + 'px,0)';
    }
  }
  function onScroll(){ if(!ticking){ ticking = true; requestAnimationFrame(frame); } }
  frame();
  window.addEventListener('scroll', onScroll, {passive:true});

  /* mobile menu */
  function setMenu(open){
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    document.body.classList.toggle('lb-on', open);
  }
  if(btn && menu){
    btn.addEventListener('click', function(){ setMenu(!nav.classList.contains('open')); });
    menu.addEventListener('click', function(e){ if(e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && nav.classList.contains('open')){ setMenu(false); btn.focus(); } });
    window.matchMedia('(min-width:900px)').addEventListener('change', function(m){ if(m.matches) setMenu(false); });
  }

  /* reveal on scroll */
  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if(reduce || !('IntersectionObserver' in window)){
    els.forEach(function(el){ el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, {threshold:0.12, rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(el, n){
      /* small stagger for siblings in a grid */
      var p = el.parentElement;
      if(p && (p.classList.contains('cards') || p.classList.contains('grid') || p.classList.contains('steps'))){
        var idx = [].indexOf.call(p.children, el);
        el.style.transitionDelay = ((idx % 4) * 70) + 'ms';
      }
      io.observe(el);
    });
  }

  /* today's row in the sample hours table (Malaysia time) */
  try{
    var d = new Date(new Date().toLocaleString('en-US', {timeZone:'Asia/Kuala_Lumpur'})).getDay();
    var row = document.querySelector('.hours tr[data-d="' + d + '"]');
    if(row) row.classList.add('today');
  }catch(err){}

  /* gallery lightbox */
  var gal = document.getElementById('gal');
  var lb = document.getElementById('lb');
  var stage = document.getElementById('lb-stage');
  var cap = document.getElementById('lb-cap');
  if(!gal || !lb || !stage) return;
  var tiles = [].slice.call(gal.querySelectorAll('button[data-i]'));
  var cur = 0, last = null, lbImg = null;
  var closeBtn = lb.querySelector('.lb-x');
  var focusables = [closeBtn, lb.querySelector('.lb-prev'), lb.querySelector('.lb-next')];

  function show(n){
    cur = (n + tiles.length) % tiles.length;
    var src = tiles[cur].querySelector('img');
    if(!lbImg){ lbImg = document.createElement('img'); stage.appendChild(lbImg); }
    lbImg.src = src.currentSrc || src.src;
    lbImg.alt = src.alt;
    cap.textContent = src.alt;
  }
  function open(n, trigger){
    last = trigger;
    show(n);
    lb.hidden = false;
    document.body.classList.add('lb-on');
    requestAnimationFrame(function(){ lb.classList.add('open'); });
    closeBtn.focus();
  }
  function close(){
    lb.classList.remove('open');
    lb.hidden = true;
    document.body.classList.remove('lb-on');
    if(lbImg){ lbImg.remove(); lbImg = null; }
    if(last) last.focus();
  }
  gal.addEventListener('click', function(e){
    var b = e.target.closest('button[data-i]');
    if(b) open(parseInt(b.getAttribute('data-i'), 10), b);
  });
  closeBtn.addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', function(){ show(cur - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function(){ show(cur + 1); });
  lb.addEventListener('click', function(e){ if(e.target === lb || e.target === stage) close(); });
  document.addEventListener('keydown', function(e){
    if(lb.hidden) return;
    if(e.key === 'Escape') close();
    else if(e.key === 'ArrowLeft') show(cur - 1);
    else if(e.key === 'ArrowRight') show(cur + 1);
    else if(e.key === 'Tab'){
      var i = focusables.indexOf(document.activeElement);
      e.preventDefault();
      focusables[(i + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length].focus();
    }
  });
})();
