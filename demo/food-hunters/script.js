(function(){
  var bar=document.getElementById('bar');
  var onScroll=function(){bar.classList.toggle('solid',window.scrollY>window.innerHeight*0.6);};
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  var items=document.querySelectorAll('.reveal');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!('IntersectionObserver' in window)){items.forEach(function(el){el.classList.add('is-in');});}
  else{
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target);}});
    },{rootMargin:'0px 0px -12% 0px',threshold:0.12});
    items.forEach(function(el){io.observe(el);});
  }

  /* preview order cart: no prices, nothing is sent anywhere */
  var cart=[]; /* [{id,name,img,q}] */
  var dlg=document.getElementById('cartDlg');
  var list=document.getElementById('cartList');
  var empty=document.getElementById('cartEmpty');
  var foot=document.getElementById('cartFoot');
  var wrap=document.getElementById('cbarWrap');
  var cbar=document.getElementById('cbar');
  var barCart=document.getElementById('barCart');
  var live=document.getElementById('cartLive');
  var opener=null;
  var canDialog=typeof dlg.showModal==='function';

  function find(id){for(var i=0;i<cart.length;i++){if(cart[i].id===id)return cart[i];}return null;}
  function total(){return cart.reduce(function(s,x){return s+x.q;},0);}
  function say(msg){live.textContent='';setTimeout(function(){live.textContent=msg;},30);}
  function itemWord(n){return n+' item';}

  function add(btn){
    var id=btn.getAttribute('data-add'),it=find(id);
    if(it){it.q++;}else{cart.push({id:id,name:btn.getAttribute('data-name'),img:btn.getAttribute('data-img')||'',q:1});it=find(id);}
    render(true);
    say(it.name+' ditambah. '+itemWord(total())+' dalam senarai pesanan.');
  }
  function setQty(id,q,focusSel){
    var it=find(id);if(!it)return;
    var name=it.name;
    if(q<=0){cart=cart.filter(function(x){return x.id!==id;});say(name+' dibuang dari senarai.');}
    else{it.q=Math.min(q,99);}
    render(false);
    if(dlg.open||dlg.hasAttribute('open')){
      var t=focusSel&&list.querySelector(focusSel);
      if(t){t.focus();}
      else if(!cart.length){document.getElementById('cartToMenu').focus();}
      else if(!list.contains(document.activeElement)){var f=list.querySelector('button');if(f)f.focus();}
    }
  }

  function row(it){
    var li=document.createElement('li');li.className='cart-row';
    if(it.img){
      var im=document.createElement('img');im.className='cart-th';im.src=it.img;im.alt='';im.width=56;im.height=56;li.appendChild(im);
    }else{
      var ph=document.createElement('span');ph.className='cart-th cart-th-none';ph.setAttribute('aria-hidden','true');ph.textContent=it.name.charAt(0);li.appendChild(ph);
    }
    var mid=document.createElement('div');
    var nm=document.createElement('p');nm.className='cart-name';nm.style.margin='0';nm.textContent=it.name;mid.appendChild(nm);
    var rm=document.createElement('button');rm.type='button';rm.className='cart-rm';rm.textContent='Buang';rm.setAttribute('aria-label','Buang '+it.name+' dari senarai');
    rm.addEventListener('click',function(){setQty(it.id,0);});
    mid.appendChild(rm);li.appendChild(mid);
    var q=document.createElement('div');q.className='qty';
    var m=document.createElement('button');m.type='button';m.textContent='\u2212';m.setAttribute('data-dec',it.id);
    m.setAttribute('aria-label',it.q>1?'Kurangkan '+it.name:'Buang '+it.name);
    m.addEventListener('click',function(){setQty(it.id,it.q-1,'[data-dec="'+it.id+'"]');});
    var o=document.createElement('output');o.textContent=it.q;o.setAttribute('aria-label','Kuantiti '+it.name);
    var p=document.createElement('button');p.type='button';p.textContent='+';p.setAttribute('data-inc',it.id);p.setAttribute('aria-label','Tambah satu '+it.name);
    p.addEventListener('click',function(){setQty(it.id,it.q+1,'[data-inc="'+it.id+'"]');});
    q.appendChild(m);q.appendChild(o);q.appendChild(p);li.appendChild(q);
    return li;
  }

  function render(bump){
    var n=total();
    list.innerHTML='';
    cart.forEach(function(it){list.appendChild(row(it));});
    empty.hidden=cart.length>0;
    foot.hidden=cart.length===0;
    document.getElementById('cartTotal').textContent=itemWord(n);
    document.getElementById('cbarN').textContent=n;
    document.getElementById('cbarSub').textContent=itemWord(n);
    cbar.setAttribute('aria-label','Lihat senarai pesanan, '+itemWord(n));
    var bn=document.getElementById('barCartN');
    bn.textContent=n;bn.hidden=n===0;
    barCart.setAttribute('aria-label',n?'Senarai pesanan, '+itemWord(n):'Senarai pesanan, kosong');
    document.querySelectorAll('[data-n]').forEach(function(el){
      var it=find(el.getAttribute('data-n'));
      el.textContent=it?it.q:'';el.hidden=!it;
    });
    var wasHidden=wrap.hidden;
    wrap.hidden=n===0;
    document.body.classList.toggle('has-cart',n>0);
    if(bump&&!wasHidden){[cbar,barCart].forEach(function(el){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');});}
  }

  function openCart(from){
    opener=from||document.activeElement;
    if(canDialog){dlg.showModal();}else{dlg.setAttribute('open','');}
    document.documentElement.classList.add('cart-open');
    document.getElementById('cartClose').focus();
  }
  function closeCart(){
    if(canDialog){dlg.close();}else{dlg.removeAttribute('open');afterClose();}
  }
  function afterClose(){
    document.documentElement.classList.remove('cart-open');
    var back=opener;
    if(!back||!document.contains(back)||back.offsetParent===null&&back!==document.body){back=barCart;}
    if(back===cbar&&wrap.hidden)back=barCart;
    try{back.focus({preventScroll:true});}catch(e){}
  }
  dlg.addEventListener('close',afterClose);
  dlg.addEventListener('click',function(e){ if(e.target===dlg){var r=dlg.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)closeCart();} });
  if(!canDialog){dlg.addEventListener('keydown',function(e){if(e.key==='Escape')closeCart();});}
  /* keep Tab focus inside the open cart sheet */
  dlg.addEventListener('keydown',function(e){
    if(e.key!=='Tab')return;
    var f=[].slice.call(dlg.querySelectorAll('button:not([disabled])')).filter(function(el){return el.offsetParent!==null;});
    if(!f.length)return;
    var first=f[0],last=f[f.length-1],a=document.activeElement;
    if(e.shiftKey&&(a===first||!dlg.contains(a))){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&(a===last||!dlg.contains(a))){e.preventDefault();first.focus();}
  });

  document.querySelectorAll('[data-add]').forEach(function(btn){btn.addEventListener('click',function(){add(btn);});});
  barCart.addEventListener('click',function(){openCart(barCart);});
  cbar.addEventListener('click',function(){openCart(cbar);});
  document.getElementById('cartClose').addEventListener('click',closeCart);
  document.getElementById('cartClear').addEventListener('click',function(){
    cart=[];render(false);say('Senarai pesanan dikosongkan.');
    document.getElementById('cartToMenu').focus();
  });
  document.getElementById('cartToMenu').addEventListener('click',function(){
    opener=document.getElementById('menu-title');
    closeCart();
    var m=document.getElementById('menu');
    m.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
    var first=m.querySelector('[data-add]');if(first)setTimeout(function(){first.focus({preventScroll:true});},reduce?0:600);
  });
  render(false);
})();
