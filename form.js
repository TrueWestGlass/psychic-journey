(function(){
  /* quote form: one question at a time, with Back */
  var form=document.getElementById('quote-form'), msg=document.getElementById('q-msg'), btn=document.getElementById('q-submit');
  var back=document.getElementById('q-back'), prog=document.getElementById('q-prog'), sumEl=document.getElementById('q-sum');
  var EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var STEPS=['g-service','g-city','g-when','g-reach'], step=1, arrowNav=false;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function say(t,k){ msg.textContent=t; msg.className='fmsg'+(k?' '+k:''); }
  function pick(n){ var r=form.querySelector('input[name="'+n+'"]:checked'); return r?r.value:''; }
  function cityVal(){ var c=pick('city'); return c==='Other'?document.getElementById('q-city-other').value.trim():c; }
  function markField(el,bad){ el.setAttribute('aria-invalid',bad?'true':'false'); el.closest('.field').classList.toggle('bad',bad); }
  function markGroup(id,bad){ document.getElementById(id).classList.toggle('bad',bad); }
  function syncForm(){
    var city=pick('city'), reach=pick('reach'), svc=pick('service');
    document.getElementById('q-city-other-wrap').hidden = city!=='Other';
    document.getElementById('q-phone-wrap').hidden = reach==='Email me';
    document.getElementById('q-email-wrap').hidden = reach!=='Email me';
    document.getElementById('q-emerg').hidden = !(svc==='Emergency board-up' && step>1);
    if(svc) markGroup('g-service',false);
    if(cityVal()) markGroup('g-city',false);
  }
  function showAnswers(){
    var parts=[];
    if(step>1 && pick('service')) parts.push(pick('service'));
    if(step>2 && cityVal()) parts.push(cityVal());
    if(step>3 && pick('timeline')) parts.push(pick('timeline'));
    sumEl.textContent=parts.join(' · '); sumEl.hidden=!parts.length;
  }
  function go(n,focus){
    step=Math.max(1,Math.min(4,n));
    STEPS.forEach(function(id,i){
      var el=document.getElementById(id), on=(i+1)===step;
      if(on && el.hidden){ el.hidden=false; el.classList.remove('reveal'); void el.offsetWidth; el.classList.add('reveal'); }
      else if(!on) el.hidden=true;
    });
    document.getElementById('q-tail').hidden = step!==4;
    back.hidden = step===1; prog.textContent='Step '+step+' of 4';
    say(''); showAnswers(); syncForm();
    if(focus){
      var top=form.getBoundingClientRect().top;
      if(top<140) window.scrollBy({top:top-150, behavior:reduce?'auto':'smooth'});
      var g=document.getElementById(STEPS[step-1]);
      var f=g.querySelector('input:checked')||g.querySelector('input:not([type=hidden])');
      if(f) try{ f.focus({preventScroll:true}); }catch(x){}
    }
  }
  function nextCity(){ if(cityVal()) go(3,true); else { markGroup('g-city',true); document.getElementById('q-city-other').focus(); } }
  function advanceFrom(n){
    if(n==='service') go(2,true);
    else if(n==='city'){ if(pick('city')==='Other') document.getElementById('q-city-other').focus(); else go(3,true); }
    else if(n==='timeline') go(4,true);
  }
  var setChoice=function(n,v){
    form.querySelectorAll('input[name="'+n+'"]').forEach(function(r){ r.checked=(r.value===v); });
    syncForm(); if(n==='service' && step<2) go(2,false);
  };
  form.addEventListener('pointerdown',function(){ arrowNav=false; });
  form.addEventListener('keydown',function(e){
    if(/^Arrow/.test(e.key)) arrowNav=true;
    if(e.key==='Enter' && e.target.type==='radio'){ e.preventDefault(); if(e.target.checked) advanceFrom(e.target.name); }
    if(e.key==='Enter' && e.target.id==='q-city-other'){ e.preventDefault(); nextCity(); }
  });
  form.addEventListener('change',function(){ syncForm(); });
  form.addEventListener('click',function(e){
    var t=e.target; if(t.type!=='radio') return;
    var n=t.name, kb=arrowNav; arrowNav=false;
    if(!kb && (n==='service'||n==='city'||n==='timeline')) setTimeout(function(){ advanceFrom(n); },220);
  });
  form.addEventListener('input',function(e){ var el=e.target; if(el.getAttribute('aria-invalid')==='true' && el.value.trim()) markField(el,false); if(el.id==='q-city-other') syncForm(); });
  back.addEventListener('click',function(){ go(step-1,true); });
  document.getElementById('q-skip').addEventListener('click',function(){ go(4,true); });
  document.getElementById('q-city-next').addEventListener('click',nextCity);
  function collect(){
    if(form.elements._honey && form.elements._honey.value) return null;
    var reach=pick('reach')||'Call me', bad=[], q={
      service:pick('service'), city:cityVal(), timeline:pick('timeline')||'Not sure yet', reach:reach,
      name:document.getElementById('q-name').value.trim(),
      phone:reach==='Email me'?'':document.getElementById('q-phone').value.trim(),
      email:reach==='Email me'?document.getElementById('q-email').value.trim():'',
      details:document.getElementById('q-details').value.trim()
    };
    if(!q.service){ go(1,true); markGroup('g-service',true); say('Please choose how we can help.','err'); return false; }
    if(!q.city){ go(2,true); markGroup('g-city',true); say('Please choose where the project is.','err'); return false; }
    var nm=document.getElementById('q-name'); markField(nm,!q.name); if(!q.name) bad.push(nm);
    if(reach==='Email me'){ var em=document.getElementById('q-email'), eb=!EMAIL.test(q.email); markField(em,eb); if(eb) bad.push(em); }
    else { var ph=document.getElementById('q-phone'), pb=q.phone.replace(/\D/g,'').length<7; markField(ph,pb); if(pb) bad.push(ph); }
    if(bad.length){ say('Please fill in the highlighted fields.','err'); bad[0].focus(); return false; }
    return q;
  }
  function done(){
    form.reset(); form.querySelectorAll('[aria-invalid]').forEach(function(el){ markField(el,false); });
    setChoice('reach','Call me'); go(1,false);
    say('Thanks, your request is in. We’ll be in touch within one business day. For anything urgent, call 778-302-4774.','ok');
  }
  go(1,false);
  var TO=['info','truewestglass.com'].join(String.fromCharCode(64)), ENDPOINT='https://formsubmit.co/ajax/'+TO;
  /* Requests go to the FieldApp first, which emails the office. If it can't be reached, or couldn't send that
     email, the request also goes by email through FormSubmit as before, so none are lost. */
  var APP='https://app.coastalautomatics.com/api/website/36c612bc-4f95-4427-aa17-30816f3029e1';
  function newId(){ if(window.crypto&&crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,function(){ return Math.floor(Math.random()*16).toString(16); }); }
  var sendId=newId();
  /* Tells Google Analytics that a request went through, and nothing about who sent it. It must never stop the form. */
  function countLead(){ try{ if(window.gtag) gtag('event','generate_lead'); }catch(x){} }
  function toApp(a){ return new Promise(function(ready){
    var timer=setTimeout(function(){ ready('no'); },12000);
    fetch(APP,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a)})
      .then(function(r){ return r.ok?r.json():{}; }).then(function(j){ ready(j.ok?(j.notified?'told':'saved'):'no'); })
      .catch(function(){ ready('no'); }).then(function(){ clearTimeout(timer); });
  }); }
  function byEmail(payload){
    return fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)})
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){
        var m=String(d.message||''); if(/activat/i.test(m)) throw {activate:true};
        if(!r.ok || String(d.success)==='false') throw {reason:m||('status '+r.status)}; }); });
  }
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var q=collect(); if(!q) return;
    var payload={'Name':q.name,'Service':q.service,'Project city':q.city,'Timeline':q.timeline,'Contact by':q.reach,
      'Phone':q.phone||'-','Email':q.email||'-','Details':q.details||'-',
      _subject:'Quote request: '+q.service+' – '+q.city, _template:'table', _captcha:'false'};
    if(q.email) payload._replyto=q.email;
    btn.disabled=true; say('Sending…');
    var repair=q.service==='Repair or service', board=q.service==='Emergency board-up';
    toApp({id:sendId,site:'TrueWest Glass',kind:repair||board?'service':'quote',issue:q.service,urgency:board?'Emergency':pick('timeline'),
      name:q.name,phone:q.phone,email:q.email,reach:q.reach,city:q.city,details:q.details})
      .then(function(got){ if(got==='told') return; return byEmail(payload).catch(function(err){ if(got!=='saved') throw err; }); })
      .then(function(){ countLead(); sendId=newId(); done(); })
      .catch(function(err){
        if(err&&err.activate){ say('Almost set up: an activation email was just sent to '+TO+'. Click Activate Form in it, then send this request again.','err'); return; }
        try{ console.warn('Quote form error:', err&&err.reason?err.reason:err); }catch(x){}
        say('Your request didn’t send. Please try again, call 778-302-4774, or email '+TO+'.','err');
      })
      .then(function(){ btn.disabled=false; });
  });

  /* Links can say which service it is, and the railing planner can send its numbers. */
  var FOR={storefront:'Storefront or entrance',railing:'Glass railing or deck',interior:'Interior glass partitions',repair:'Repair or service','board-up':'Emergency board-up'};
  var asked=FOR[(location.search.match(/[?&]service=([a-z-]+)/)||[])[1]], plan='';
  try{ plan=sessionStorage.getItem('railingPlan')||''; sessionStorage.removeItem('railingPlan'); }catch(x){}
  if(asked) setChoice('service',asked);
  if(plan) document.getElementById('q-details').value=plan;
})();
