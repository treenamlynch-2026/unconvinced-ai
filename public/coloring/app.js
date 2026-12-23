import { settings, loadPage, markSaved, changed, download } from "./drawing.js";
import {readDraft,writeDraft} from "./drafts.js";
const $ = (id) => document.getElementById(id);
function icon(name) {
  return (
    '<svg aria-hidden="true"><use href="./icons.svg#' + name + '"></use></svg>'
  );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((button) =>
    button.insertAdjacentHTML("afterbegin", icon(button.dataset.icon)),
  );
const tools = [
  ["Fill", "paint-bucket", "Tap inside a closed shape to fill it with color."],
  ["Gradient", "contrast", "Choose Start or End, then pick a color. Drag inside a shape to set the direction and spread."],
  ["Pencil", "pencil", "Draw freely. The printed outlines stay on top."],
  ["Airbrush", "spray-can", "Build up soft color with light passes."],
  ["Blend", "blend", "Rub over neighboring colors to soften their edges."],
  ["Eraser", "eraser", "Erase your color without removing the outlines."],
  ["Move", "hand", "Zoom in, then drag the page to move around."],
];
for (const [name, symbol, hint] of tools) {
  const button = document.createElement("button");
  button.innerHTML = icon(symbol) + name;
  $("tools").append(button);
  button.onclick = () => {
    $("sample").setAttribute("aria-pressed","false");
    $("lockRow").hidden = ["Fill","Move","Gradient"].includes(name);
    $("gradientPanel").hidden = name !== "Gradient";
    settings.tool = name;
    for (const b of $("tools").children) {
      b.classList.toggle("active", b === button);
      b.setAttribute("aria-pressed", String(b === button));
    }
    $("brushTip").hidden = true;
    $("paper").style.cursor = name === "Move" ? "grab" : "default";
    $("size").parentElement.hidden = ["Fill","Gradient"].includes(name);
    $("brush").hidden = name === "Move";
    $("power").textContent = name === "Blend" ? "Blend strength" : "Opacity";
    $("hint").textContent = hint;
    if (name === "Gradient") syncGradient();
  };
  if (name === settings.tool) button.click();
}
const colors = [
  "ffb0bb Rose",
  "bc634d Terracotta",
  "ee3859 Cherry",
  "c62c64 Berry",
  "912350 Plum",
  "68183f Wine",
  "ffd7ae Apricot",
  "ffa466 Peach",
  "ff792f Tangerine",
  "ffc031 Honey",
  "ffe25b Lemon",
  "fff3a2 Vanilla",
  "d1ee74 Lime",
  "91d662 Pear",
  "4eb966 Leaf",
  "258855 Fern",
  "17634d Pine",
  "95e7bf Mint",
  "77e1de Aqua",
  "18b9b1 Teal",
  "68caff Sky",
  "408af1 Blue",
  "3552ce Cobalt",
  "24356f Navy",
  "d9caff Lilac",
  "ae8af9 Lavender",
  "804dda Violet",
  "5b329b Grape",
  "e177dc Orchid",
  "ff83b7 Pink",
  "ffebd9 Cream",
  "e6b387 Sand",
  "a66c48 Cocoa",
  "674737 Umber",
  "9291a5 Slate",
  "29263c Ink",
];
let recent = [];
try { recent = JSON.parse(localStorage.getItem("corner-colors") || "[]").filter(c=>/^#[0-9a-f]{6}$/i.test(c)).slice(0,8); } catch {}
function renderRecent() {
  $("recent").hidden = !recent.length;
  $("recentColors").replaceChildren();
  for (const color of recent) {
    const b = document.createElement("button");
    b.style.background = color;
    b.title = color.toUpperCase();
    b.setAttribute("aria-label","Use "+color);
    b.onclick = () => pick(color,"Recent");
    $("recentColors").append(b);
  }
}
function remember(color) {
  recent = [color,...recent.filter(c=>c!==color)].slice(0,8);
  try { localStorage.setItem("corner-colors",JSON.stringify(recent)); } catch {}
  renderRecent();
}
renderRecent();
let prior;
function stopSample() {
  if (settings.tool === "Sample") prior.click();
}
$("sample").onclick = () => {
  if (settings.tool === "Sample") return stopSample();
  prior = $("tools").querySelector(".active");
  prior.classList.remove("active");
  prior.setAttribute("aria-pressed","false");
  settings.tool = "Sample";
  $("sample").setAttribute("aria-pressed","true");
  $("brush").hidden = $("brushTip").hidden = true;
  $("paper").style.cursor = "default";
  $("hint").textContent = "Tap a color on your page to pick it up.";
};
settings.sample = value => pick(value,"Sampled");
const gradient = settings.gradient = {start:"#ffbe65",end:"#cb4571",radial:false};
let endpoint = "start";
function syncGradient() {
  for (const key of ["start","end"]) {
    const b = $(key+"Color");
    b.firstElementChild.style.background = gradient[key];
    b.setAttribute("aria-pressed",String(key===endpoint));
  }
  $("gradientPreview").style.background = (gradient.radial ? "radial-gradient(circle," : "linear-gradient(90deg,") + gradient.start+","+gradient.end+")";
  pick(gradient[endpoint],endpoint==="start"?"Start":"End",false);
}
for (const key of ["start","end"]) $(key+"Color").onclick = () => {
  endpoint = key;
  syncGradient();
};
for (const mode of ["linear","radial"]) $(mode).onclick = () => {
  gradient.radial = mode==="radial";
  $("linear").setAttribute("aria-pressed",String(!gradient.radial));
  $("radial").setAttribute("aria-pressed",String(gradient.radial));
  syncGradient();
};
$("swapColors").onclick = () => {
  [gradient.start,gradient.end] = [gradient.end,gradient.start];
  syncGradient();
};
for (const [name,start,end] of [
  ["Sunset","#ffbe65","#cb4571"],["Ocean","#7ce4d6","#175b9e"],
  ["Lavender","#f7d9fa","#7954b7"],["Golden honey","#fff4ad","#d58515"]
]) {
  const b = document.createElement("button");
  b.textContent = name;
  b.style.setProperty("--pair","linear-gradient(90deg,"+start+","+end+")");
  b.onclick = () => {
    Object.assign(gradient,{start,end});
    syncGradient();
  };
  $("presets").append(b);
}
function pick(value, name, record = true) {
  stopSample();
  if (settings.tool==="Gradient" && gradient[endpoint]!==value) {
    gradient[endpoint]=value;
    syncGradient();
    if (record) remember(value);
    return;
  }
  if (record) remember(value);
  settings.color = value;
  $("custom").value = value;
  $("hex").textContent = value.toUpperCase();
  $("selected").firstElementChild.style.background = value;
  $("colorName").textContent = name;
  for (const b of $("swatches").children) {
    b.classList.toggle("chosen", b.dataset.value === value);
    b.setAttribute("aria-pressed", String(b.dataset.value === value));
  }
  if (["Move", "Eraser", "Blend"].includes(settings.tool))
    $("tools").firstElementChild.click();
}
for (const pair of colors) {
  const [hex, name] = pair.split(" ");
  const swatch = document.createElement("button");
  swatch.style.background = swatch.dataset.value = "#" + hex;
  swatch.title = name;
  swatch.setAttribute("aria-label", name);
  swatch.onclick = () => pick("#" + hex, name);
  $("swatches").append(swatch);
}
pick(settings.color, "Terracotta", false);
$("custom").oninput = (e) => pick(e.target.value, "Custom",false);
$("custom").onchange = () => remember($("custom").value);
$("size").oninput = () => ($("diameter").textContent = $("size").value + " px");
$("alpha").oninput = () => ($("amount").textContent = $("alpha").value + "%");
$("size").oninput();
$("alpha").oninput();
let page,
  timer,
  busy = false;
const dialog = $("dialog");
function toast(message) {
  clearTimeout(timer);
  $("toast").textContent = message;
  $("toast").hidden = false;
  timer = setTimeout(() => ($("toast").hidden = true), 4000);
}
async function library() {
  const response=await fetch("./books.json?schema=2",{cache:"no-cache"});
  if(!response.ok) throw Error("Could not load the book library.");
  const result=await response.json();
  // New publications append to the catalog. Keep practice sheets last.
  const newest = result.pages.filter(book => book.url).reverse();
  const pages = newest.concat(result.pages.filter(book => !book.url));
  updateShelf(pages);
  return pages;
}
const shelf = $("shelf"), belt = $("belt");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let catalog = [], shelfKey, paused = reduced.matches, rotation;
function motionLabel() {
  const label = paused ? "Play book carousel" : "Pause book carousel";
  $("motion").innerHTML = icon(paused ? "play" : "pause");
  $("motion").setAttribute("aria-label", label);
  $("motion").title = label;
}
motionLabel();
$("motion").onclick = () => {
  paused = !paused;
  motionLabel();
  schedule();
};
function schedule() {
  clearTimeout(rotation);
  if (!paused && !shelf.hidden && !document.hidden && belt.childElementCount > 1)
    rotation = setTimeout(() => {
      if (!shelf.matches(":hover") && !belt.matches(":focus-within")) shiftBook(1);
      schedule();
    }, 6500);
}
function shiftBook(direction) {
  if (belt.childElementCount < 2) return;
  if (belt.getAnimations().length) return;
  const step = belt.firstElementChild.offsetHeight;
  if (direction < 0) belt.prepend(belt.lastElementChild);
  const finish = () => {
    if (direction > 0) belt.append(belt.firstElementChild);
    visibleBooks();
  };
  if (reduced.matches) finish();
  else {
    const frames = [{ transform: "none" }, { transform: "translateY(-" + step + "px)" }];
    belt.animate(direction > 0 ? frames : frames.reverse(),
      { duration: 900, easing: "ease-in-out" }).onfinish = finish;
  }
  schedule();
}
$("prevBook").onclick = () => shiftBook(-1);
$("nextBook").onclick = () => shiftBook(1);
function visibleBooks() {
  const count = Math.round($("shelfWindow").clientHeight / (belt.firstElementChild?.offsetHeight || 1));
  Array.from(belt.children).forEach((link, i) => link.inert = i >= count);
}
new ResizeObserver(visibleBooks).observe($("shelfWindow"));
function addNewBadge(card,book) {
  const start = Date.parse(book.publishedAt);
  const end = start + 14 * 86400000;
  const now = Date.now();
  if (!(start <= now && now < end)) return;
  const badge = document.createElement("b");
  badge.className = "newBadge";
  badge.textContent = "NEW";
  badge.dataset.until = end;
  const label = card.getAttribute("aria-label");
  if (label) card.setAttribute("aria-label", label + " (new)");
  card.append(badge);
}
function expireBadges() {
  for (const badge of document.querySelectorAll(".newBadge")) {
    if (Date.now() < Number(badge.dataset.until)) continue;
    const card = badge.parentElement;
    const label = card.getAttribute("aria-label");
    if (label) card.setAttribute("aria-label", label.replace(/ \(new\)$/, ""));
    badge.remove();
  }
}
setInterval(expireBadges, 60000);
document.addEventListener("visibilitychange", expireBadges);
function updateShelf(pages) {
  catalog = pages;
  if (!page) return;
  const key = JSON.stringify([page.id, pages]);
  if (key === shelfKey) return;
  shelfKey = key;
  const current = pages.find(book => book.id === page.id);
  $("offer").hidden = !current?.url;
  if (current?.url) {
    $("cover").src = current.cover;
    $("bookTitle").textContent = current.title;
    $("buy").href = current.url;
    $("buy").textContent = "Buy full book · $" + Number(current.price).toFixed(2) + " ↗";
  }
  const books = pages.filter(book => book.url && book.id !== page.id);
  shelf.hidden = !books.length;
  belt.getAnimations().forEach(a => a.cancel());
  belt.replaceChildren();
  for (const book of books) {
    const link = document.createElement("button");
    link.type = "button";
    link.setAttribute("aria-label", "Color page 1 free — " + book.title);
    link.onclick = () => run(async () => {
      await select(book);
      if (page.id === book.id) $("desk").scrollIntoView({block: "nearest"});
    });
    const cover = new Image();
    cover.src = book.cover;
    cover.alt = "";
    const title = document.createElement("span");
    title.textContent = book.title;
    const price = document.createElement("strong");
    price.textContent = "Color page 1 free →";
    link.append(cover, title, price);
    addNewBadge(link,book);
    belt.append(link);
  }
  for (const id of ["prevBook", "motion", "nextBook"]) $(id).hidden = books.length < 2;
  visibleBooks();
  schedule();
}
function refreshBooks() {
  if (!document.hidden) library().catch(() => {}); // Retain the last catalog while offline.
}
setInterval(refreshBooks, 60000);
document.addEventListener("visibilitychange", () => { schedule(); refreshBooks(); });
async function image(src) {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
let localSafe = true, revision = 0;
settings.onEdit = () => {
  if (settings.tool==="Gradient") { remember(gradient.end); remember(gradient.start); }
  if (["Pencil","Fill","Airbrush"].includes(settings.tool) && recent[0] !== settings.color) remember(settings.color);
  const token = ++revision;
  localSafe = false;
  $("draftStatus").textContent = "Saving on this device…";
  return writeDraft(page.id,$("paint")).then(()=>{
    if (token !== revision) return;
    localSafe = true;
    markSaved();
    $("draftStatus").textContent = "Saved on this device";
  }).catch(()=>{
    if (token === revision) $("draftStatus").textContent = "Local save unavailable. Download a PNG instead.";
  });
};
async function select(item) {
  const previous=revision;
  const [paper,draft]=await Promise.all([image("./art/"+item.id+".png"),readDraft(item.id)]);
  if (previous!==revision) return;
  if (changed() && !localSafe && !confirm("Local save failed. Leave without saving?")) return;
  const layer=draft ? await createImageBitmap(draft.blob) : null;
  if (previous!==revision) { layer?.close(); return; }
  loadPage(paper, layer);
  layer?.close?.();
  revision++;
  localSafe = true;

  $("draftStatus").textContent = draft && layer ? "Restored on this device" : "";
  $("downloadOffer").hidden = true;
  page = item;


  $("title").textContent = item.title;
  $("caption").textContent = item.url
    ? "Free sample · Page 1"
    : "Practice sheet";
  updateShelf(catalog);
  dialog.close();
}
function showCards(pages,saved) {
  $("cards").replaceChildren();
  for(const item of pages) {
    const card=document.createElement("button");
    card.type="button";
    const img=new Image();
    img.alt="";
    img.src=item.cover;
    img.onerror=()=>{img.onerror=null; img.src="./art/"+item.id+".png";};
    card.append(img,item.title);
    if(!saved) addNewBadge(card,item);
    card.onclick=()=>run(()=>select(item));
    $("cards").append(card);
  }
}
async function run(action) {
  if (busy) return;
  busy = true;

  $("notice").textContent = "";
  dialog.setAttribute("aria-busy", "true");
  try {
    await action();
  } catch (error) {
    if (dialog.open) $("notice").textContent = error.message;
    else toast(error.message);
  } finally {
    busy = false;

    dialog.removeAttribute("aria-busy");
  }
}
dialog.oncancel = (e) => {
  if (busy) e.preventDefault();
};
$("close").onclick = () => {
  if (!busy) dialog.close();
};
function showDialog(saved) {
  if (busy) return;
  $("heading").textContent=saved?"My artwork":"Book library";
  $("cards").replaceChildren();
  $("notice").textContent=saved?"Saved in this browser only. Download a PNG to keep a copy.":"";
  dialog.classList.add("library");
  dialog.showModal();
  run(async()=>{
    const items=saved ? (await Promise.all(catalog.map(async item=>(await readDraft(item.id)) && item))).filter(Boolean) : catalog;
    if(saved && !items.length) $("notice").textContent="Your coloring will appear here automatically in this browser.";
    showCards(items,saved);
  });
}
$("library").onclick=()=>showDialog(false);
$("open").onclick=()=>showDialog(true);
$("save").onclick=()=>run(async()=>{
  if(!page)return;
  await settings.onEdit();
  if(localSafe){celebrate();toast("Saved in this browser on this device.");}
  else toast("Couldn’t save locally. Download a PNG instead.");
});
$("download").onclick = () => {
  if (!page) return;
  const book = catalog.find(b=>b.id === page.id);
  download(page.title, () => {
    if (!book?.url || page.id !== book.id) return;
    $("fullBook").href = book.url;
    $("fullBook").textContent = "Get the full book for $" + Number(book.price).toFixed(2) + " ↗";
    $("downloadOffer").hidden = false;
  });
};
window.onbeforeunload = (e) => {
  if (changed() && !localSafe) {
    e.preventDefault();
    e.returnValue = true;
  }
};
$("dismiss").onclick = () => $("downloadOffer").hidden = true;
const mascot = document.querySelector(".brand .biscuit");
let cheering;
function celebrate() {
  clearTimeout(cheering);
  mascot.classList.add("cheer");
  cheering = setTimeout(()=>mascot.classList.remove("cheer"),4000);
}
setInterval(()=>{
  if (!document.hidden && !reduced.matches) mascot.classList.toggle("smile");
},25000);
function focusMode(active) {
  document.body.classList.toggle("focused",active);
  const name = active ? "Exit full screen" : "Full screen";
  $("focusMode").title = name;
  $("focusMode").setAttribute("aria-label",name);
  $("focusMode").innerHTML = icon(active ? "minimize" : "fullscreen");
  if (active) window.scrollTo(0,0);
}
$("focusMode").onclick = async () => {
  const active = !document.body.classList.contains("focused");
  focusMode(active);
  try {
    if (active) await document.documentElement.requestFullscreen();
    else if (document.fullscreenElement) await document.exitFullscreen();
  } catch { /* Keep the expanded in-tab view in embedded browsers. */ }
};
document.addEventListener("fullscreenchange",()=>focusMode(!!document.fullscreenElement));
document.addEventListener("keydown",e=>{
  if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
  stopSample();
  $("downloadOffer").hidden = true;
  if (!document.fullscreenElement) focusMode(false);
});
await run(async () => {
  const pages = await library(), last = await readDraft("last");
  await select(pages.find(p=>p.id===last) || pages[0]);
});
