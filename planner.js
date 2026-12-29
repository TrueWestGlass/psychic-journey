(function(){
  /* railing planner (same rules as the Lovable build) */
  var SYSTEMS={'base-shoe':{label:'Base shoe (frameless)',gap:10,end:25},spigot:{label:'Spigot clamps',gap:30,end:25},post:{label:'Post-mounted',gap:50,end:50}};
  var MIN_RUN=300, st={unit:'m',system:'base-shoe',max:1200,height:'42 in (1070 mm)'}, runs=['6','3.5'], summary='';
  var runsEl=document.getElementById('runs');
  function toMm(v,u){ return Math.round(u==='m'?v*1000:v*304.8); }
  function planRun(len,max,sys){ var g=SYSTEMS[sys].gap,e=SYSTEMS[sys].end,usable=len-2*e; var n=Math.max(1,Math.ceil((usable+g)/(max+g))); return {len:len,n:n,w:Math.floor((usable-(n-1)*g)/n)}; }
  function drawRuns(){
    runsEl.innerHTML='';
    runs.forEach(function(r,i){
      var row=document.createElement('div'); row.className='run';
      row.innerHTML='<label for="run-'+i+'">Run '+(i+1)+'</label><div class="in"><input id="run-'+i+'" type="number" inputmode="decimal" min="0" step="0.1"><span class="u">'+st.unit+'</span></div><button type="button" class="del" aria-label="Remove run '+(i+1)+'"'+(runs.length===1?' disabled':'')+'><svg class="ic" aria-hidden="true"><use href="#i-trash"></use></svg></button>';
      var inp=row.querySelector('input'); inp.value=r;
      inp.addEventListener('input',function(){ runs[i]=inp.value; calc(); });
      row.querySelector('.del').addEventListener('click',function(){ if(runs.length>1){ runs.splice(i,1); drawRuns(); calc(); } });
      runsEl.appendChild(row);
    });
    document.getElementById('add-run').hidden=runs.length>=8;
  }
  function calc(){
    var plans=runs.map(function(r){ return toMm(Number(r)||0,st.unit); }).filter(function(l){ return l>=MIN_RUN; }).map(function(l){ return planRun(l,st.max,st.system); });
    var total=0,panels=0,posts=0; plans.forEach(function(p){ total+=p.len; panels+=p.n; posts+=p.n+1; });
    var empty=plans.length===0;
    document.getElementById('r-empty').hidden=!empty; document.getElementById('r-body').hidden=empty;
    if(empty) return;
    var hw = st.system==='spigot' ? ['Spigots',String(panels*2)] : st.system==='post' ? ['Posts',String(posts)] : ['Base shoe',(total/1000).toFixed(2)+' m'];
    var stats=[['Glass panels',String(panels)],['Total length',(total/1000).toFixed(2)+' m'],hw,['Height',st.height.split(' (')[0]]];
    document.getElementById('r-stats').innerHTML=stats.map(function(s){ return '<div><dt>'+s[0]+'</dt><dd>'+s[1]+'</dd></div>'; }).join('');
    document.getElementById('r-runs').innerHTML=plans.map(function(p,i){
      var pn=''; for(var j=0;j<p.n;j++) pn+='<div class="pn"></div>';
      return '<div class="rv"><div class="lab"><span>RUN '+(i+1)+' · '+p.len+' MM</span><span>'+p.n+' × '+p.w+' MM</span></div><div class="bar2">'+pn+'</div></div>';
    }).join('');
    summary=['Railing planner estimate — '+SYSTEMS[st.system].label+', max panel '+st.max+' mm, height '+st.height+'.']
      .concat(plans.map(function(p,i){ return 'Run '+(i+1)+': '+p.len+' mm → '+p.n+' panels @ ~'+p.w+' mm'; }))
      .concat(['Total: '+panels+' panels, '+(total/1000).toFixed(2)+' m.','','Location / other notes: ']).join('\n');
  }
  document.querySelectorAll('[data-group]').forEach(function(g){
    g.addEventListener('click',function(e){
      var b=e.target.closest('button[data-v]'); if(!b) return;
      g.querySelectorAll('button[data-v]').forEach(function(x){ x.setAttribute('aria-pressed',x===b?'true':'false'); });
      var k=g.getAttribute('data-group'), v=b.getAttribute('data-v');
      st[k]= k==='max' ? parseInt(v,10) : v;
      if(k==='unit') drawRuns();
      calc();
    });
  });
  document.getElementById('add-run').addEventListener('click',function(){ runs.push(''); drawRuns(); calc(); var n=document.getElementById('run-'+(runs.length-1)); if(n) n.focus(); });
  document.getElementById('send-est').addEventListener('click',function(){ try{ sessionStorage.setItem('railingPlan',summary); }catch(x){} });
  drawRuns(); calc();
})();
