/* Project 2026 Status — install, offline, update alerts and quick navigation.
   All preferences remain in this browser. Notifications are opt-in and never sent to a server. */
(function(){
 "use strict";
 const $=(id)=>document.getElementById(id);
 const store={get(k,d){try{return localStorage.getItem("p26x:"+k)||d}catch(_){return d}},set(k,v){try{localStorage.setItem("p26x:"+k,v)}catch(_){}}};
 let installPrompt=null, lastSeen=store.get("lastChange","");
 const el=(tag,attrs={},txt)=>{const n=document.createElement(tag);Object.keys(attrs).forEach(k=>n.setAttribute(k,attrs[k]));if(txt!==undefined)n.textContent=txt;return n};
 function init(){
   const dock=el("div",{class:"p26x-dock","aria-label":"Tracker tools"});
   const quick=el("button",{type:"button"},"Quick menu");
   const install=el("button",{type:"button",hidden:""},"Install tracker");
   const alerts=el("button",{type:"button"},"Update alerts: OFF");
   dock.append(quick,install,alerts);document.body.appendChild(dock);
   const overlay=el("div",{class:"p26x-dialog",hidden:"","role":"dialog","aria-modal":"true","aria-labelledby":"p26x-title"});
   const panel=el("div",{class:"p26x-panel"});
   panel.append(el("h2",{id:"p26x-title"},"Project tracker controls"));
   panel.append(el("p",{},"Fast navigation and local status tools. This fan-made tracker is not affiliated with Tableboard Studios or Roblox."));
   const status=el("div",{class:"p26x-status","aria-live":"polite"},"Checking offline support…");
   panel.append(status);
   const links=el("div",{class:"p26x-actions"});
   [["Answers","#answers"],["Progress","#progress"],["Updates","#updates"],["Sources","#sources"],["Project 2027","#project-2027"],["Safety","#safety"]].forEach(([label,href])=>{const a=el("a",{href},label);links.append(a)});
   const close=el("button",{type:"button"},"Close");
   panel.append(links,el("div",{class:"p26x-actions"}));panel.lastChild.append(close);
   overlay.append(panel);document.body.append(overlay);
   function show(){overlay.hidden=false;close.focus()}
   function hide(){overlay.hidden=true;quick.focus()}
   quick.addEventListener("click",show);close.addEventListener("click",hide);
   overlay.addEventListener("click",e=>{if(e.target===overlay)hide()});
   document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!overlay.hidden)hide();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();show()}});
   function onlineState(){status.textContent=(navigator.onLine?"Online":"Offline")+( " · "+( "serviceWorker" in navigator?"offline shell supported":"offline shell unavailable"))+". Offline mode caches the page shell and local styles; live Roblox data needs a connection."}
   onlineState();window.addEventListener("online",onlineState);window.addEventListener("offline",onlineState);
   if("serviceWorker" in navigator && location.protocol==="https:"){navigator.serviceWorker.register("./sw.js").then(()=>{status.textContent+=( " · Offline shell ready")}).catch(()=>{status.textContent+=" · Offline setup needs a refresh"})}
   window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;install.hidden=false});
   install.addEventListener("click",async()=>{if(!installPrompt){status.textContent="Use your browser menu and choose Install app or Add to Home Screen.";return}installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;install.hidden=true});
   window.addEventListener("appinstalled",()=>{install.hidden=true;status.textContent="Tracker installed on this device."});
   alerts.textContent="Update alerts: "+(store.get("alerts","off")==="on"?"ON":"OFF");
   alerts.addEventListener("click",async()=>{
     if(!("Notification" in window)){status.textContent="This browser does not support notifications.";return}
     if(store.get("alerts","off")==="on"){store.set("alerts","off");alerts.textContent="Update alerts: OFF";status.textContent="Local update alerts disabled.";return}
     const permission=await Notification.requestPermission();
     if(permission!=="granted"){status.textContent="Notifications were not enabled. You can change browser permissions in settings.";return}
     store.set("alerts","on");alerts.textContent="Update alerts: ON";status.textContent="Local alerts enabled. The page checks public tracker data while it is open; no notifications are sent by a server.";checkUpdates(true);
   });
   async function checkUpdates(first){
     if(store.get("alerts","off")!=="on"||!navigator.onLine||document.hidden)return;
     try{
       const res=await fetch("./data/checks.json?ts="+Date.now(),{cache:"no-store"});
       if(!res.ok)throw new Error("HTTP "+res.status);
       const data=await res.json();const latest=data.lastRun||"";
       if(latest&&latest!==lastSeen){
         if(lastSeen&&!first&&Notification.permission==="granted")new Notification("Project tracker updated",{body:"The public evidence checker has a new run. Open the tracker to review the sources.",icon:"./assets/favicon-32.png"});
         lastSeen=latest;store.set("lastChange",latest);
       }
       if(first)status.textContent="Alerts enabled · latest public checker run: "+(latest?new Date(latest).toLocaleString():"not available")+".";
     }catch(_){if(first)status.textContent="Alerts are enabled, but the latest check could not be loaded."}
   }
   checkUpdates(true);setInterval(()=>checkUpdates(false),5*60*1000);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();