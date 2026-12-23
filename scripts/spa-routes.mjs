// Generate crawlable, route-specific HTML and a complete sitemap after Vite builds.
import fs from "node:fs";
import path from "node:path";
import { createServer } from "vite";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import { BASE, SEO, canonical } from "../src/seo.js";

const dist = "dist";
const shell = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const esc = (s) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const records = {...SEO};
const sections = ["cases", "lab"];
for (const section of sections) {
  for (const f of fs.readdirSync(path.join("content", section))) {
    if (!f.endsWith(".md") || f.startsWith("_")) continue;
    const raw = fs.readFileSync(path.join("content", section, f), "utf8");
    const front = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!front) continue;
    const m = Object.fromEntries(front[1].split(/\r?\n/).filter(l => l.includes(":")).map(l => [l.slice(0,l.indexOf(":")).trim(), l.slice(l.indexOf(":")+1).trim().replace(/^["']|["']$/g,"")]));
    if (m.draft === "true" || !m.title || !m.summary) continue;
    records["/"+section+"/"+f.replace(/\.md$/, "")] = [m.title+" | Unconvinced.ai",m.summary,"/images/unconvinced-logo-tagline.png","Article"];
  }
}

function setHead(html, route, record, noindex = false) {
  const [title, description, image, schemaType] = record;
  const url = canonical(route), imageUrl = image ? BASE + image : null;
  const head = html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0];
  if (!head) throw new Error("Missing head: "+route);
  let h = head.replace(/<title>[\s\S]*?<\/title>/i,"")
    .replace(/<meta\b[^>]*(?:name=["'](?:description|robots|twitter:[^"']+)["']|property=["']og:[^"']+["'])[^>]*>/gi,"")
    .replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi,"");
  const meta = (name, value, prop = "name") => '<meta '+prop+'="'+name+'" content="'+esc(value)+'">';
  let tags = [
    "<title>"+esc(title)+"</title>", meta("description",description),
    '<link rel="canonical" href="'+url+'">',
    meta("robots",noindex?"noindex, follow":"index, follow, max-image-preview:large"),
    ...[["og:type","website"],["og:site_name","Unconvinced.ai"],["og:title",title],["og:description",description],["og:url",url],["og:locale","en_US"]].map(([k,v])=>meta(k,v,"property")),
    meta("twitter:card", imageUrl ? "summary_large_image" : "summary"),meta("twitter:title",title),meta("twitter:description",description)
  ];
  if (imageUrl) tags.push(meta("og:image",imageUrl,"property"),meta("twitter:image",imageUrl));
  if (schemaType && !h.includes('application/ld+json')) {
    const data = {"@context":"https://schema.org","@type":schemaType,name:title.split(" | ")[0],description,url};
    if (schemaType === "WebSite") data.publisher={"@type":"Person",name:"Treena Lynch",url:BASE+"/about/"};
    if (schemaType === "WebApplication") Object.assign(data,{operatingSystem:"Any",applicationCategory:route.startsWith("/games/")?"GameApplication":"DesignApplication",offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}});
    if (imageUrl) data.image=imageUrl;
    tags.push('<script type="application/ld+json">'+JSON.stringify(data).replaceAll("<","\\u003c")+'</script>');
  }
  if (!route.endsWith("/privacy")) tags.push('<script src="/analytics.js" defer></script>');
  h=h.replace(/<\/head>/i,"\n"+tags.join("\n")+"\n</head>");
  return html.replace(head,()=>h);
}

const emptySection = route => sections.includes(route.slice(1)) && !Object.keys(records).some(r=>r.startsWith(route+"/"));
const server = await createServer({server:{middlewareMode:true,watch:null},appType:"custom"});
const {default: App} = await server.ssrLoadModule("/src/App.jsx");
try {
  for (const [route, record] of Object.entries(records)) {
    const file = path.join(dist,route.slice(1),"index.html");
    const isStatic = route !== "/" && fs.existsSync(file);
    let html = isStatic ? fs.readFileSync(file,"utf8") : shell;
    if (isStatic && route.startsWith("/apps") && !route.endsWith("/privacy")) {
      const links = '<nav aria-label="Explore Unconvinced"><a href="/studio/">Free Glam Studio</a> | <a href="/coloring/">Free Coloring Corner</a> | <a href="https://shop.unconvinced.ai/collections/coloring-books">Shop coloring books</a> | <a href="https://www.youtube.com/@HalBuildsAI">HalBuilds</a> | <a href="https://www.youtube.com/@LemonmadeLooks">Lemonmade Looks</a></nav>';
      html = html.replace("</footer>", links + "</footer>");
    }
    if (!isStatic) {
      globalThis.window = {location:{pathname:route},matchMedia:()=>({matches:true})};
      try {
        const rendered = renderToString(createElement(App));
        html = html.replace('<div id="root"></div>',()=>'<div id="root">'+rendered+'</div>');
      } finally { delete globalThis.window; }
    }
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,setHead(html,route,record,emptySection(route)));
    if (record[2] && !fs.existsSync(path.join(dist,record[2].slice(1)))) throw new Error("Missing social image: "+record[2]);
    console.log("SEO:",route,isStatic?"static":"pre-rendered");
  }
} finally { await server.close(); }
const fallback = shell.replace(/<\/head>/i,'<meta name="robots" content="noindex, follow"></head>');
fs.writeFileSync(path.join(dist,"404.html"),fallback);
const urls = Object.keys(records).filter(r=>!emptySection(r)).sort().map(canonical);
fs.writeFileSync(path.join(dist,"sitemap.xml"),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>"  <url><loc>"+u+"</loc></url>").join("\n")+"\n</urlset>\n");
console.log("Sitemap:",urls.length,"indexable URLs");
