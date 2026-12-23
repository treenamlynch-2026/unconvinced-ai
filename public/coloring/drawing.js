import { blend } from "./blend.js";
const $ = (id) => document.getElementById(id);
const paint = $("paint").getContext("2d", { willReadFrequently: true });
const ink = $("ink").getContext("2d", { willReadFrequently: true });
const paper = $("paper");
let width,
  height,
  lines,
  gesture,
  zoom = 1,
  dx = 0,
  dy = 0;
let undo = [],
  redo = [],
  snapshot,
  serial = 0,
  current = 0,
  saved = 0;
export const settings = { tool: "Fill", color: "#bc634d" };
export const changed = () => current !== saved;
export const markSaved = () => (saved = current);
export function loadPage(image, layer) {
  width = image.naturalWidth;
  height = image.naturalHeight;
  for (const c of [paint, ink]) {
    c.canvas.width = width;
    c.canvas.height = height;
  }
  ink.drawImage(image, 0, 0);
  lines = ink.getImageData(0, 0, width, height).data;
  if (layer) paint.drawImage(layer, 0, 0);
  undo = [];
  redo = [];
  current = saved = 0;
  sync();
  fit();
}
export function download(title, onDownload) {
  const output = document.createElement("canvas");
  output.width = width;
  output.height = height;
  const c = output.getContext("2d");
  c.fillStyle = "white";
  c.fillRect(0, 0, width, height);
  c.drawImage(paint.canvas, 0, 0);
  c.globalCompositeOperation = "multiply";
  c.drawImage(ink.canvas, 0, 0);
  output.toBlob((blob) => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = title + ".png";
    link.click();
    onDownload();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  });
}
function sync() {
  $("undo").disabled = !undo.length;
  $("redo").disabled = !redo.length;
}
function begin() {
  snapshot = paint.getImageData(0, 0, width, height);
}
function commit() {
  if (!snapshot) return;
  const after = paint.getImageData(0, 0, width, height);
  const old = new Uint32Array(snapshot.data.buffer),
    next = new Uint32Array(after.data.buffer);
  snapshot = null;
  let left = width,
    right = -1,
    top = height,
    bottom = -1;
  for (let i = 0; i < old.length; i++) {
    if (old[i] === next[i]) continue;
    const x = i % width,
      y = Math.floor(i / width);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = y;
  }
  if (right < 0) return;
  // Keep only the changed rectangle. Swap it with the canvas for undo and redo.
  const w = right - left + 1,
    h = bottom - top + 1;
  const region = new ImageData(w, h);
  const pixels = new Uint32Array(region.data.buffer);
  for (let row = 0; row < h; row++) {
    const offset = (top + row) * width + left;
    pixels.set(old.subarray(offset, offset + w), row * w);
  }
  undo.push({ region, left, top, id: current });
  current = ++serial;
  redo = [];
  let bytes = undo.reduce((sum, item) => sum + item.region.data.length, 0);
  while (undo.length > 60 || bytes > 64000000)
    bytes -= undo.shift().region.data.length;
  sync();
  settings.onEdit();
}
function move(from, to) {
  if (!from.length || gesture) return;
  const { region, left, top, id } = from.pop();
  to.push({
    region: paint.getImageData(left, top, region.width, region.height),
    left,
    top,
    id: current,
  });
  paint.putImageData(region, left, top);
  current = id;
  sync();
  settings.onEdit();
}
$("undo").onclick = () => move(undo, redo);
$("redo").onclick = () => move(redo, undo);
$("clear").onclick = () => {
  if (!width || gesture) return;
  $("resetDialog").returnValue = "cancel";
  $("resetDialog").showModal();
};
$("resetDialog").onclose = () => {
  if ($("resetDialog").returnValue === "clear") {
    begin();
    paint.clearRect(0, 0, width, height);
    commit();
  }
};
document.addEventListener("keydown", (e) => {
  if (
    (e.ctrlKey || e.metaKey) &&
    e.key.toLowerCase() === "z" &&
    !document.querySelector("dialog[open]")
  ) {
    e.preventDefault();
    $(e.shiftKey ? "redo" : "undo").click();
  }
});
function fill(x, y, lockOnly = false, gradient = false) {
  const start = Math.floor(y) * width + Math.floor(x);
  const image = snapshot;
  const data = new Uint32Array(image.data.buffer);
  const target = data[start];
  const queue = new Int32Array(data.length),
    seen = new Uint8Array(data.length);
  let tail = 0;
  function visit(i) {
    if (seen[i] || (!lockOnly && !gradient && data[i] !== target) || lines[i * 4] < 145) return;
    seen[i] = 1;
    queue[tail++] = i;
  }
  visit(start);
  const mask = lockOnly ? null : new ImageData(width, height);
  const words = mask && new Uint32Array(mask.data.buffer);
  for (let head = 0; head < tail; head++) {
    const i = queue[head];
    if (words) words[i] = 0xffffffff;
    if (i % width) visit(i - 1);
    if (i % width < width - 1) visit(i + 1);
    if (i >= width) visit(i - width);
    if (i + width < data.length) visit(i + width);
  }
  if (lockOnly) return seen;
  if (gradient) {
    if (!tail) return null;
    let l=width, t=height, r=0, b=0;
    for (let n=0;n<tail;n++) {
      const col=queue[n]%width, row=Math.floor(queue[n]/width);
      l=Math.min(l,col); t=Math.min(t,row); r=Math.max(r,col); b=Math.max(b,row);
    }
    const layer = document.createElement("canvas");
    layer.width = r-l+1;
    layer.height = b-t+1;
    const ctx = layer.getContext("2d");
    ctx.putImageData(mask,-l,-t);
    const stencil = document.createElement("canvas");
    stencil.width=layer.width;
    stencil.height=layer.height;
    stencil.getContext("2d").drawImage(layer,0,0);
    return {l,t,layer,ctx,stencil};
  }
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = height;
  const ctx = layer.getContext("2d");
  ctx.putImageData(mask, 0, 0);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = settings.color;
  ctx.globalAlpha = Number($("alpha").value) / 100;
  ctx.fillRect(0, 0, width, height);
  paint.drawImage(layer, 0, 0);
}
function shade(p) {
  const {l,t,ctx,layer,stencil} = gesture.region;
  const {start,end,radial} = settings.gradient;
  const w=layer.width,h=layer.height;
  let x=gesture.x-l,y=gesture.y-t,ex=p.x-l,ey=p.y-t;
  let distance=Math.hypot(ex-x,ey-y);
  if (distance<2) {
    if (radial) distance=Math.max(w,h)/2;
    else { x=0; ex=w; ey=y; }
  }
  const g=radial ? ctx.createRadialGradient(x,y,0,x,y,distance) : ctx.createLinearGradient(x,y,ex,ey);
  g.addColorStop(0,start);
  g.addColorStop(1,end);
  ctx.globalCompositeOperation="copy";
  ctx.drawImage(stencil,0,0);
  ctx.globalCompositeOperation="source-in";
  ctx.fillStyle=g;
  ctx.fillRect(0,0,w,h);
  paint.putImageData(snapshot,0,0,l,t,w,h);
  paint.save();
  paint.globalAlpha=Number($("alpha").value)/100;
  paint.drawImage(layer,l,t);
  paint.restore();
}
function stroke(x, y, last) {
  const radius = Number($("size").value) / 2;
  const strength = Number($("alpha").value);
  const { tool, color } = settings;
  paint.save();
  paint.globalAlpha = strength / 100;
  paint.fillStyle = paint.strokeStyle = color;
  if (tool === "Eraser") paint.globalCompositeOperation = "destination-out";
  if (tool === "Airbrush" || tool === "Blend") {
    const distance = Math.hypot(x - last.x, y - last.y);
    const count = Math.max(1, Math.ceil(distance / Math.max(2, radius * 0.35)));
    for (let n = 1; n <= count; n++) {
      const a = last.x + ((x - last.x) * n) / count,
        b = last.y + ((y - last.y) * n) / count;
      if (tool === "Blend") {
        blend(paint, a, b, radius, strength, gesture.allowed);
        continue;
      }
      const gradient = paint.createRadialGradient(a, b, 0, a, b, radius);
      gradient.addColorStop(0, color);
      gradient.addColorStop(0.45, color + "aa");
      gradient.addColorStop(1, color + "00");
      paint.globalAlpha = strength / 335;
      paint.fillStyle = gradient;
      paint.fillRect(a - radius, b - radius, radius * 2, radius * 2);
    }
  } else {
    paint.beginPath();
    paint.lineCap = "round";
    paint.lineWidth = radius * 2;
    if (last.x === x && last.y === y) {
      paint.arc(x, y, radius, 0, 2 * Math.PI);
      paint.fill();
    } else {
      paint.moveTo(last.x, last.y);
      paint.lineTo(x, y);
      paint.stroke();
    }
  }
  paint.restore();
  if (gesture.allowed && tool !== "Blend") {
    // Restore the pixels outside this stroke's starting shape.
    const l = Math.max(0, Math.floor(Math.min(last.x,x)-radius-1));
    const t = Math.max(0, Math.floor(Math.min(last.y,y)-radius-1));
    const w = Math.min(width, Math.ceil(Math.max(last.x,x)+radius+1))-l;
    const h = Math.min(height, Math.ceil(Math.max(last.y,y)+radius+1))-t;
    if (w <= 0 || h <= 0) return;
    const patch = paint.getImageData(l,t,w,h);
    const pixels = new Uint32Array(patch.data.buffer);
    const before = new Uint32Array(snapshot.data.buffer);
    for (let j=0; j<h; j++) {
      const start = (t+j)*width+l;
      for (let i=0; i<w; i++)
        if (!gesture.allowed[start+i]) pixels[j*w+i] = before[start+i];
    }
    paint.putImageData(patch,l,t);
  }
}
const tip = $("brushTip");
function hideTip() {
  tip.hidden = true;
  paper.style.cursor = settings.tool === "Move" ? "grab" : "default";
}
function previewTip(e) {
  if (!width || ["Fill","Gradient","Move","Sample"].includes(settings.tool) ||
      (gesture && gesture.id !== e.pointerId)) return;
  const rect = paper.getBoundingClientRect();
  const box = $("window").getBoundingClientRect();
  if (e.clientX < Math.max(rect.left, box.left) || e.clientX >= Math.min(rect.right, box.right) ||
      e.clientY < Math.max(rect.top, box.top) || e.clientY >= Math.min(rect.bottom, box.bottom)) {
    hideTip();
    return;
  }
  const size = Number($("size").value);
  tip.dataset.tool = settings.tool;
  Object.assign(tip.style, {
    left: e.clientX - box.left + "px",
    top: e.clientY - box.top + "px",
    width: size * rect.width / width + "px",
    height: size * rect.height / height + "px",
  });
  tip.hidden = false;
  paper.style.cursor = "none";
}
for (const event of ["pointerenter", "pointermove", "pointerdown"])
  paper.addEventListener(event, previewTip);
for (const event of ["pointerleave", "pointercancel"])
  paper.addEventListener(event, hideTip);
window.addEventListener("blur", hideTip);
window.addEventListener("scroll", hideTip, true);
$("size").addEventListener("input", hideTip);
function position(e) {
  const rect = paper.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) * width) / rect.width,
    y: ((e.clientY - rect.top) * height) / rect.height,
  };
}
paper.onpointerdown = (e) => {
  if (gesture || e.button !== 0 || !width) return;
  const p = position(e);
  if (settings.tool === "Sample") {
    const [r,g,b,a] = paint.getImageData(p.x,p.y,1,1).data;
    const line = lines[4*(Math.floor(p.y)*width+Math.floor(p.x))];
    const hex = [r,g,b].map(n => Math.round((255+(n-255)*a/255)*line/255)
      .toString(16).padStart(2,"0")).join("");
    settings.sample("#"+hex);
    return;
  }
  if (settings.tool === "Fill") {
    begin();
    fill(p.x, p.y);
    commit();
    return;
  }
  paper.setPointerCapture(e.pointerId);
  gesture = {
    ...p,
    id: e.pointerId,
    pan: settings.tool === "Move",
    originX: e.clientX - dx,
    originY: e.clientY - dy,
  };
  if (!gesture.pan) {
    begin();
    if (settings.tool==="Gradient") {
      gesture.region=fill(p.x,p.y,false,true);
      if (!gesture.region) { gesture=null; snapshot=null; return; }
      shade(p);
      return;
    }
    if ($("lock").checked) gesture.allowed = fill(p.x,p.y,true);
    stroke(p.x, p.y, p);
  }
};
paper.onpointermove = (e) => {
  if (gesture?.id !== e.pointerId) return;
  if (gesture.pan) {
    dx = e.clientX - gesture.originX;
    dy = e.clientY - gesture.originY;
    layout();
    return;
  }
  const p = position(e);
  if (gesture.region) return shade(p);
  stroke(p.x, p.y, gesture);
  Object.assign(gesture, p);
};
paper.onpointerup = e => {
  if (gesture?.id===e.pointerId && gesture.region) shade(position(e));
};
paper.onpointercancel = e => {
  if (gesture?.id===e.pointerId && gesture.region) {
    paint.putImageData(snapshot,0,0);
    snapshot=null;
  }
};
paper.onlostpointercapture = () => {
  gesture = null;
  commit();
};
function layout() {
  hideTip();
  if (!width) return;
  const box = $("window");
  const ratio = Math.min(box.clientWidth / width, box.clientHeight / height);
  const w = width * ratio,
    h = height * ratio;
  const limitX = Math.max(0, (w * zoom - box.clientWidth) / 2);
  const limitY = Math.max(0, (h * zoom - box.clientHeight) / 2);
  dx = Math.max(-limitX, Math.min(limitX, dx));
  dy = Math.max(-limitY, Math.min(limitY, dy));
  Object.assign(paper.style, {
    width: w + "px",
    height: h + "px",
    transform: "translate(" + dx + "px," + dy + "px) scale(" + zoom + ")",
  });
  $("scale").textContent = Math.round(zoom * 100) + "%";
  $("minus").disabled = zoom <= 1;
  $("plus").disabled = zoom >= 5;
}
function fit() {
  zoom = 1;
  dx = dy = 0;
  layout();
}
$("fit").onclick = fit;
$("minus").onclick = () => {
  zoom = Math.max(1, zoom - 0.5);
  layout();
};
$("plus").onclick = () => {
  zoom = Math.min(5, zoom + 0.5);
  layout();
};
new ResizeObserver(layout).observe($("window"));
paper.addEventListener("wheel", e => {
  if (!width || e.ctrlKey || e.metaKey || !e.deltaY) return;
  e.preventDefault();
  if (gesture) return;
  const rect = paper.getBoundingClientRect();
  const next = Math.max(1,Math.min(5,zoom*Math.exp(-Math.sign(e.deltaY) *
    Math.min(.22,Math.abs(e.deltaY)*(e.deltaMode ? .07 : .002)))));
  const delta = 1-next/zoom;
  dx += (e.clientX-rect.left-rect.width/2)*delta;
  dy += (e.clientY-rect.top-rect.height/2)*delta;
  zoom = next;
  layout();
  previewTip(e);
}, {passive:false});
