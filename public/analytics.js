/* Analytics for Unconvinced.ai. No Google tag until permission is granted. */
(() => {
  "use strict";
  const ID = "G-HEX4JX64CL", KEY = "uc-analytics-consent-v1";
  const blocked = navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1";
  let choice = null, initialized = false, notice, control;
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = value => { choice = value; try { localStorage.setItem(KEY, value); } catch {} };
  const gtag = function () { (window.dataLayer ||= []).push(arguments); };
  const denied = {analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"};
  const enabled = () => choice === "allow" && !blocked;
  function activate() {
    if (!enabled() || initialized) return;
    initialized = true;
    window["ga-disable-" + ID] = false;
    window.gtag = window.gtag || gtag;
    window.gtag("consent", "default", denied);
    window.gtag("consent", "update", {...denied,analytics_storage:"granted"});
    window.gtag("js",new Date());
    window.gtag("config",ID,{allow_google_signals:false,allow_ad_personalization_signals:false});
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.append(script);
  }
  function decline() {
    save("decline");
    window["ga-disable-" + ID] = true;
    if (initialized) {
      window.gtag("consent","update",denied);
      for (const part of document.cookie.split(";")) {
        const name = part.split("=")[0].trim();
        if (name === "_ga" || name.startsWith("_ga_")) {
          document.cookie = name+"=; Max-Age=0; Path=/";
          document.cookie = name+"=; Max-Age=0; Path=/; Domain=.unconvinced.ai";
        }
      }
    }
    notice?.remove(); notice = null;
  }
  function button(text, action) {
    const b=document.createElement("button");
    b.type="button"; b.textContent=text; b.addEventListener("click",action);
    return b;
  }
  function show() {
    if (blocked || notice) return;
    notice=document.createElement("section");
    notice.className="uc-analytics-notice";
    notice.setAttribute("aria-label","Analytics preferences");
    const p=document.createElement("p");
    p.textContent="Help us improve our free tools? Optional visitor analytics. No advertising cookies from this tag.";
    const actions=document.createElement("div");
    actions.append(button("Allow analytics",()=>{save("allow"); activate(); notice.remove(); notice=null;}),
      button("No thanks",decline));
    notice.append(p,actions); document.body.append(notice);
  }
  function setup() {
    if (blocked) {window["ga-disable-"+ID]=true; return;}
    choice=read();
    const css=document.createElement("style");
    css.textContent=".uc-analytics-notice{position:fixed;bottom:12px;left:12px;max-width:min(320px,calc(100vw - 24px));background:#f6f5e9;color:#343c28;border:1px solid #a2ad8a;border-radius:10px;padding:12px;z-index:10000;box-shadow:0 3px 15px #0003;font:14px/1.4 system-ui,sans-serif;text-align:left}.uc-analytics-notice p{margin:0 0 8px;color:inherit;font:inherit}.uc-analytics-notice div{display:flex;gap:8px;flex-wrap:wrap}.uc-analytics-notice button,.uc-analytics-control{font:600 13px system-ui,sans-serif;padding:7px 10px;border:1px solid #485a32;background:#f6f5e9;color:#343c28;border-radius:7px;cursor:pointer}.uc-analytics-control{display:block;margin:12px auto;font-size:12px}";
    document.head.append(css);
    control=button("Analytics preferences",show);
    control.className="uc-analytics-control";
    document.body.append(control);
    if (choice==="allow") activate();
    else if (choice!=="decline") show();
    document.addEventListener("click",event=>{
      if (!enabled() || !initialized || !event.isTrusted) return;
      const a=event.target.closest?.("a[href]");
      if (a) {
        let url;
        try{url=new URL(a.href,location.href);}catch{return;}
        if(url.hostname==="shop.unconvinced.ai"){
          window.gtag("event","shop_click",{source_path:location.pathname,destination_path:url.pathname});
        }
      } else if(event.target.closest?.("[data-load-pack]")) {
        window.gtag("event","pack_import_click",{source_path:location.pathname});
      }
    },true);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",setup,{once:true});
  else setup();
})();
