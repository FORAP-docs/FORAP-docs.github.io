document.addEventListener('DOMContentLoaded',()=>{
  const video=document.querySelector('.overview-video video');
  if(video){
    const buttons=[...document.querySelectorAll('.chapters button')];
    let current;
    function syncChapter(){
      const active=buttons.filter(button=>Number(button.dataset.time)<=video.currentTime+.01).pop()||buttons[0];
      if(current===active) return;
      current?.removeAttribute('aria-current');
      active.setAttribute('aria-current','true');
      current=active;
      const box=active.parentNode;
      if(active.offsetTop<box.scrollTop || active.offsetTop+active.offsetHeight>box.scrollTop+box.clientHeight)
        box.scrollTop=active.offsetTop-42;
    }
    buttons.forEach(button=>button.addEventListener('click',()=>{
      video.currentTime=Number(button.dataset.time);
      syncChapter();
    }));
    video.addEventListener('timeupdate',syncChapter);
    syncChapter();
  }
  const links=[...document.querySelectorAll('.jump a')];
  if(links.length){
    function highlight(){
      const active=links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=145).pop()||links[0];
      links.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    }
    window.addEventListener('scroll',highlight,{passive:true});
    highlight();
  }
  const ref=document.getElementById(location.hash.slice(1));
  if(ref){
    if(ref.matches('details')) ref.open=true;
    window.addEventListener('load',()=>ref.scrollIntoView({behavior:'instant'}),{once:true});
  }
});

document.querySelectorAll('.framework-map button[aria-controls]').forEach(button=>{
  const panel=document.getElementById(button.getAttribute('aria-controls'));
  button.addEventListener('click',()=>{
    panel.hidden=!panel.hidden;
    button.setAttribute('aria-expanded',String(!panel.hidden));
  });
});

// Use the same definitions for hover, keyboard focus and touch.
(()=>{
  const terms=document.querySelectorAll('.fm-term');
  if(!terms.length) return;
  const hoverDelay=450;
  let active, tip, timer, pinned=false;
  function dismiss(){
    clearTimeout(timer);
    if(!active) return;
    active.classList.remove('showing');
    tip.hidden=true;
    active=tip=null;
    pinned=false;
  }
  function position(){
    if(!active) return;
    const r=active.getBoundingClientRect();
    const top=56, bottom=document.documentElement.clientHeight-12;
    if(r.bottom<=top || r.top>=bottom || !r.width) return dismiss();
    const margin=16, gap=6, width=tip.offsetWidth;
    const right=document.documentElement.clientWidth-margin;
    let x,y;
    // Leave adjacent attributes exposed as the pointer moves along the row.
    const attributes=active.closest('.fm-attributes-list');
    const horizontal=attributes && r.width<attributes.clientWidth/2;
    const side=!horizontal && (r.right+gap+width<=right || r.left-gap-width>=margin);
    const below=bottom-r.bottom-gap, above=r.top-top-gap;
    tip.style.maxHeight=(side ? bottom-top : Math.max(above,below))+'px';
    const height=tip.offsetHeight;
    if(side){
      x=r.right+gap+width<=right ? r.right+gap : r.left-gap-width;
      y=(r.top+r.bottom-height)/2;
    }else{
      x=(r.left+r.right-width)/2;
      y=below>=height || below>=above ? r.bottom+gap : r.top-height-gap;
    }
    tip.style.left=Math.max(margin,Math.min(x,right-width))+'px';
    tip.style.top=Math.max(top,Math.min(y,bottom-height))+'px';
  }
  function show(term){
    clearTimeout(timer);
    if(active===term) return;
    dismiss();
    active=term;
    tip=document.getElementById(term.getAttribute('aria-describedby'));
    term.classList.add('showing');
    tip.hidden=false;
    tip.scrollTop=0;
    position();
  }
  function leave(){
    clearTimeout(timer);
    if(!pinned) timer=setTimeout(dismiss,180);
  }
  for(const term of terms){
    const definition=document.getElementById(term.getAttribute('aria-describedby'));
    // Keep the popup outside the diagram's responsive layout container.
    document.body.append(definition);
    term.addEventListener('pointerenter',e=>{
      if(e.pointerType!=='mouse' || pinned) return;
      clearTimeout(timer);
      if(active===term) return;
      dismiss();
      timer=setTimeout(()=>show(term),hoverDelay);
    });
    term.addEventListener('pointerleave',e=>{
      if(e.pointerType!=='mouse') return;
      if(active===term) leave();
      else if(!active) clearTimeout(timer);
    });
    definition.addEventListener('pointerenter',()=>clearTimeout(timer));
    definition.addEventListener('pointerleave',leave);
    term.addEventListener('focus',()=>{if(term.matches(':focus-visible')) show(term)});
    term.addEventListener('blur',()=>{if(active===term && !tip.matches(':hover')) dismiss()});
    term.addEventListener('click',()=>{
      if(active===term && pinned) return dismiss();
      show(term);
      pinned=true;
    });
  }
  document.addEventListener('pointerdown',e=>{
    if(active && !active.contains(e.target) && !tip.contains(e.target)) dismiss();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape') dismiss()});
  window.addEventListener('resize',position);
  window.addEventListener('scroll',position,{passive:true});
})();
