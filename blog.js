(() => {
  const $ = s=>document.querySelector(s);
  const $$ = s=>Array.from(document.querySelectorAll(s));
  const doc=document.documentElement, modal=$('#finder'), input=$('#query'), menu=$('#menu');
  function toggleNav(open){
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open?'收起导航':'展开导航');
    $('#primary').classList.toggle('open',open);
  }
  menu.addEventListener('click',()=>toggleNav(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e=>{
    if(!menu.contains(e.target))toggleNav(false);
    const filter=e.target.closest('button[data-filter]');
    if(filter){
      $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(filter===b)));
      $$('.all-entries .entry').forEach(row=>{row.hidden=filter.dataset.filter!=='全部'&&row.dataset.category!==filter.dataset.filter});
    }
    const a=e.target.closest('a');
    if(a&&modal.open)modal.close();
    if(a&&a.hash===location.hash&&a.hash.startsWith('#/'))window.scrollTo(0,0);
  });
  function mode(){
    const label=doc.dataset.theme==='dark'?'切换浅色模式':'切换深色模式';
    $('#theme').title=label;
    $('#theme').setAttribute('aria-label',label);
  }
  mode();
  $('#theme').addEventListener('click',()=>{
    doc.dataset.theme=doc.dataset.theme==='dark'?'light':'dark';
    try { localStorage.setItem('feng-theme',doc.dataset.theme) } catch {}
    mode();
  });
  function search(){
    const keys=input.value.trim().toLowerCase().split(/\s+/);
    let found=0;
    $$('.results a').forEach(a=>{
      const corpus=a.dataset.keywords.toLowerCase();
      a.hidden=!keys.every(k=>corpus.includes(k));if(!a.hidden)found++;
    });
    $('#empty').hidden=!!found;
  }
  function openSearch(){
    toggleNav(false);
    input.value='';search();
    modal.showModal();modal.querySelector('.results').scrollTop=0;
    input.focus();
  }
  $('#open-search').onclick=openSearch;
  $('#close').onclick=()=>modal.close();
  input.addEventListener('input',search);
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')toggleNav(false);
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
      e.preventDefault();if(modal.open)modal.close();else openSearch();
    } else if(e.key==='Enter' && document.activeElement===input && !e.isComposing){
      $('.results a:not([hidden])')?.click();
    }
  });
  $('#to-top').onclick=()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  // A portable preview uses the same article markup as the individual static pages.
  const views=$$('[data-screen]');
  if(views.length){
    function navigate(){
      let path='/';
      try{path=decodeURIComponent(location.hash.slice(1))||'/'}catch{}
      const current=views.find(v=>v.dataset.screen===path)||views[0];
      for(const view of views)view.hidden=view!==current;
      document.title=current.dataset.title;
      for(const a of $$('[data-tab]')){
        if(a.dataset.tab===current.dataset.tabActive)a.setAttribute('aria-current','page');
        else a.removeAttribute('aria-current');
      }
      if(modal.open)modal.close();
      toggleNav(false);
      window.scrollTo(0,0);
    }
    if('scrollRestoration' in history)history.scrollRestoration='manual';
    window.addEventListener('hashchange',navigate);
    navigate();
  }
})();
