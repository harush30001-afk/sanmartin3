/* fcut.js — 1059 (יהב 3.12 "תוציא את הצעצוע, תעשה את זה כמו שזה כאן"): בחירת קומה במבט הבניינים ← חתך הקומה המלא
   (סטנדרט sk1060 בניין 1 / sk1062 בניין 2): הבניין נפתח בקומה, דירות עם מטבח, אסלה, ארון אמבטיה, מקלחון ואמבטיה, מרפסות,
   לובי עם קרמיקה, מעליות, פירים עם ארונות פח, דלתות, חדר מדרגות. מנוע: fcd.js (אותו מנוע של "חזית ושלד בתלת־ממד").
   מחליף את אב-הטיפוס floor3d (הקבצים נשארים, לא נטענים). ממשק כמו FL3D: open(b,f,{onApt,onLobby,onClose}) / close() / isOpen(). */
(function(){'use strict';
const VER=((document.currentScript&&document.currentScript.src||'').match(/[?&]v=(\d+)/)||[])[1]||'';
const WL={};const walls=b=>WL[b]||(WL[b]=fetch('fcd-b'+b+'-walls.json?v='+VER).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete WL[b];return null}));
let H=null,O=null,CB=null;
function data(b){const B=FCD.BLDS[b],fl={};for(let f=0;f<=B.fl;f++){const A=FCD.flA(b,f);if(!A.length&&f>0)continue;fl[f]={apts:A.map(n=>({n,typ:''})),lob:{}}}return{b,fl}}
function close(quiet){if(H){try{H.destroy()}catch(e){}}H=null;if(O)O.remove();O=null;window.__FL3DON=0;const cb=CB;CB=null;if(!quiet&&cb&&cb.onClose)cb.onClose()}
function open(b,f,o){close(true);CB=o||{};b=+b;f=+f;if(!window.FCD||!FCD.BLDS[b])return false;
 O=document.createElement('div');O.id='fcutOv';O.style.cssText='position:fixed;inset:0;z-index:9000;background:#cfd8df;display:flex;flex-direction:column';
 O.innerHTML='<style>.fcutM .fcd-sh{left:4px;right:4px;max-width:none;padding:4px 6px 6px;bottom:calc(58px + env(safe-area-inset-bottom));max-height:none;background:rgba(255,255,255,.6)}.fcutM .fcd-h b{font-size:14px}.fcutM .fcd-h small{display:inline;margin-inline-start:6px;font-size:12px}.fcutM .fcd-h>div{display:flex;align-items:baseline}.fcutM .fcd-x{width:34px;height:34px}.fcutM .fcd-ap{margin-top:3px;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;overflow:visible}.fcutM .fcd-ap button{min-width:0;min-height:44px;padding:2px 3px;font-size:12px;text-align:center;line-height:1.15;white-space:normal}.fcutM .fcd-ap small{font-size:10.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}</style><div style="display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px;background:#fff;border-bottom:1px solid #d8dcd5;font-family:Heebo,system-ui,Arial,sans-serif" dir="rtl"><button type="button" class="fcutB" style="min-height:44px;padding:0 14px;border-radius:12px;border:1.5px solid #d7cfbd;background:#fff;font:700 15px Heebo,system-ui,Arial,sans-serif;color:#1f2328">← חזרה</button><b style="flex:1;font-size:16px;color:#1f2328">בניין '+b+' · '+(f==0?'קומת קרקע':'קומה '+f)+'</b></div><div class="fcutM" style="position:relative;flex:1"><div style="padding:60px 20px;text-align:center;color:#5b615c;font-family:Heebo,system-ui,Arial,sans-serif">טוען את הקומה…</div></div>';
 document.body.appendChild(O);window.__FL3DON=1;O.querySelector('.fcutB').onclick=()=>close();
 const me=O;walls(b).then(wl=>{if(O!==me)return;const m=O.querySelector('.fcutM');m.innerHTML='';
  try{H=FCD(m,{data:data(b),b,plan:'fcd-b'+b+'-plan.jpg?v='+VER,ph:FCD.BLDS[b].fl,title:'בניין '+b,sub:'חתך קומה · לפי התוכניות',sk:wl?1:0,walls:wl,kx:[],vx:[],
    onApt:n=>CB&&CB.onApt&&CB.onApt(+n),onLobby:ff=>CB&&CB.onLobby&&CB.onLobby(+ff)});
   setTimeout(()=>{try{H&&H.openFloor(f)}catch(e){}},500)}catch(e){m.innerHTML='<div style="padding:60px 20px;text-align:center">לא הצלחתי לטעון את הקומה. נסה שוב.</div>'}});
 return true}
window.FL3D={open,close,isOpen:()=>!!O};
})();
