(function(){
  var menuBtn=document.getElementById('menu-btn'), mob=document.getElementById('mobile-nav');
  function closeMenu(){ mob.hidden=true; menuBtn.setAttribute('aria-expanded','false'); menuBtn.setAttribute('aria-label','Open menu'); menuBtn.querySelector('use').setAttribute('href','#i-menu'); }
  menuBtn.addEventListener('click',function(){ var open=mob.hidden; mob.hidden=!open; menuBtn.setAttribute('aria-expanded',open?'true':'false'); menuBtn.setAttribute('aria-label',open?'Close menu':'Open menu'); menuBtn.querySelector('use').setAttribute('href',open?'#i-x':'#i-menu'); });


  /* FAQ: one open at a time */
  var faqs=document.querySelectorAll('#faq details');
  faqs.forEach(function(d){ d.addEventListener('toggle',function(){ if(d.open) faqs.forEach(function(o){ if(o!==d) o.open=false; }); }); });

  /* project filter */
  document.querySelectorAll('[data-filter]').forEach(function(b){
    b.addEventListener('click',function(){
      var f=b.getAttribute('data-filter');
      document.querySelectorAll('[data-filter]').forEach(function(x){ x.setAttribute('aria-selected',x===b?'true':'false'); });
      document.querySelectorAll('#proj figure').forEach(function(c){ c.hidden=!(f==='All'||c.getAttribute('data-cat')===f); });
    });
  });


  /* The site used to be one page with # addresses. Old links and bookmarks go to the real pages. */
  var MOVED={services:'services.html',projects:'projects.html','railing-planner':'glass-railing-planner.html',about:'about.html',contact:'request-a-quote.html'};
  if(location.pathname==='/'||location.pathname==='/index.html'){ var to=MOVED[(location.hash||'').slice(1)]; if(to) location.replace('/'+to); }
})();
