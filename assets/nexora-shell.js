/* NEXORA single navigation shell. Existing module logic remains the source of truth. */
(() => {
  "use strict";
  if (window.__NEXORA_STUDIO_SHELL__) return;
  window.__NEXORA_STUDIO_SHELL__ = true;
  const $ = (id) => document.getElementById(id);
  const icons = {
    home:'<path d="m3 10.8 9-7.5 9 7.5"/><path d="M5.5 9.5V21h13V9.5M9 21v-6h6v6"/>',
    analytics:'<path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/>',
    quizzes:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    social:'<path d="M16 20.5v-1.7a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1.7"/><circle cx="9.5" cy="7.5" r="3.5"/><path d="M17 4.2a3.5 3.5 0 0 1 0 6.8M21 20.5v-1.7a4 4 0 0 0-3-3.9"/>',
    flow:'<path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/>'
  };
  const items = [
    {id:"home",label:"Home"},
    {id:"analytics",label:"Progress"},
    {id:"quizzes",label:"Quiz"},
    {id:"social",label:"Social"},
    {id:"flow",label:"Flow"}
  ];
  function addPageIntros(){
    const pages={
      tracking:["YOUR SYSTEMS","Track what moves you forward.","Keep every goal visible, simple and actionable."],
      flow:["FIND YOUR FLOW","Sound for the moment you need.","Choose a soundscape, settle in and let the session unfold."],
      hydration:["A SMALL DAILY RITUAL","Stay in balance.","Log water as you go and follow your own daily target."],
      social:["GROW TOGETHER","A community built around progress.","Share meaningful milestones, find fellow learners and exchange feedback."],
      leaderboard:["CONSISTENCY, CELEBRATED","Every small step counts.","Recognize the effort behind your progress."],
      analytics:["LOOK BACK. MOVE FORWARD.","Your progress, clearly.","See the patterns behind your study, habits and daily effort."],
      quizzes:["PRACTICE WITH PURPOSE","Prepare with intention.","Choose an exam, focus your practice and learn from every attempt."],
      journal:["A MOMENT FOR YOU","Write. Reflect. Grow.","A private space to notice what is changing."],
      settings:["YOUR NEXORA SPACE","Profile, account and preferences.","Manage your details, sign-in, appearance and personal data."]
    };
    Object.entries(pages).forEach(([id,copy])=>{
      const section=$("view-"+id);
      if(!section||section.querySelector(".nx-page-intro"))return;
      const intro=document.createElement("header");intro.className="nx-page-intro";
      intro.innerHTML='<span class="nx-page-eyebrow">'+copy[0]+'</span><h1>'+copy[1]+'</h1><p>'+copy[2]+'</p>';
      section.prepend(intro);
    });
  }
  function mount(){
    addPageIntros();
    const nav=document.querySelector(".bottom-nav");
    if(!nav)return;
    nav.innerHTML=items.map(item=>'<button type="button" class="nav-tab" data-nav="'+item.id+'" aria-label="'+item.label+'"><span class="nav-ico"><svg viewBox="0 0 24 24" aria-hidden="true">'+icons[item.id]+'</svg></span><span>'+item.label+'</span></button>').join("");
    nav.addEventListener("click",event=>{
      const button=event.target.closest("[data-nav]");
      if(!button)return;
      const id=button.getAttribute("data-nav");
      if(typeof window.navigateTo==="function")window.navigateTo(id);
    });
    const brand=document.querySelector(".brand-cluster");
    if(brand&&!brand.querySelector(".nx-shell-logo")){
      const logo=document.createElement("img");
      logo.className="nx-shell-logo";logo.src="./nexora-premium-logo.svg";logo.alt="";
      brand.prepend(logo);
    }
    const sync=()=>{
      const active=document.querySelector(".view-section.active");
      const id=active?.id?.replace("view-","");
      nav.querySelectorAll("[data-nav]").forEach(button=>button.classList.toggle("active",button.dataset.nav===id));
    };
    if(typeof window.navigateTo==="function"&&!window.navigateTo.__nxStudioWrapped){
      const original=window.navigateTo;
      const wrapped=function(id){const result=original.apply(this,arguments);sync();return result;};
      wrapped.__nxStudioWrapped=true;window.navigateTo=wrapped;
    }
    nav.querySelector('[data-nav="home"]')?.classList.add("active");
    const player=$("miniPlayer");
    if(player&&!$("nxMiniCollapse")){
      const controls=player.lastElementChild;
      if(controls){
        const hide=document.createElement("button");hide.type="button";hide.id="nxMiniCollapse";hide.className="icon-btn";hide.setAttribute("aria-label","Hide player");hide.textContent="×";
        hide.addEventListener("click",()=>document.body.classList.add("nx-mini-dismissed"));controls.appendChild(hide);
      }
      const restore=document.createElement("button");restore.type="button";restore.id="nxMiniRestore";restore.className="nx-mini-restore";restore.textContent="♫";restore.setAttribute("aria-label","Show audio player");
      restore.addEventListener("click",()=>document.body.classList.remove("nx-mini-dismissed"));document.body.appendChild(restore);
    }
    const splash=$("nexoraSplash");
    if(splash){const hide=()=>{splash.classList.add("is-hidden");window.setTimeout(()=>splash.remove(),480);};if(document.readyState==="complete")window.setTimeout(hide,180);else window.addEventListener("load",()=>window.setTimeout(hide,180),{once:true});window.setTimeout(hide,2600);}
    const drawer=$("openDrawerBtn");if(drawer){drawer.setAttribute("aria-label","Open modules menu");drawer.title="All NEXORA modules";}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();