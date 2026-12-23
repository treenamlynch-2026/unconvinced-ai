(() => {
 const $=id=>document.getElementById(id);
 let cards=[],active=0;
 function show(n){if(!cards.length)return;active=(n+cards.length)%cards.length;cards.forEach((c,i)=>c.hidden=i!==active);$('pack-position').textContent=(active+1)+' / '+cards.length}
 $('pack-prev').onclick=()=>show(active-1);
 $('pack-next').onclick=()=>show(active+1);
 function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
 fetch('/studio/face-packs.json?v=1').then(r=>{if(!r.ok)throw new Error('Catalog unavailable');return r.json()}).then(items=>{
  for(const item of items.filter(p=>p.glowUp)){
   const card=element('article','pack-card');card.dataset.packCard=item.id;
   const img=element('img');img.src=item.preview;img.alt=item.title+' preview';img.loading='lazy';
   const info=element('div');info.append(element('h3',null,item.title),element('p',null,item.imageCount+' designs ? $'+Number(item.price).toFixed(2)+' ? '+item.format));
   if(item.checkoutUrl){const buy=element('a','pack-buy','Buy pack');buy.href=item.checkoutUrl;buy.target='_blank';buy.rel='noopener';info.append(buy)}
   else info.append(element('span','pack-coming','Coming soon'));
   card.append(img,info);$('pack-cards').append(card);cards.push(card);
  }show(0);$('pack-prev').disabled=$('pack-next').disabled=cards.length<2;
 }).catch(()=>{$('pack-cards').textContent='Packs are temporarily unavailable.'});
 const input=$('pack-file'), status=$('pack-status'), triggers=[...document.querySelectorAll('[data-load-pack]')];
 function report(s){status.textContent=s;const target=$('studio-pack-status');if(target)target.textContent=s;}
 triggers.forEach(b=>b.onclick=()=>input.click());
 const dbPromise=new Promise((resolve,reject)=>{
  if(!window.indexedDB)return reject(new Error('Browser storage unavailable'));
  const req=indexedDB.open('GlamStudioFacePacks',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('packs',{keyPath:'key'});
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
 // Handle unavailable private-mode storage without affecting the editor.
 dbPromise.catch(()=>{});
 async function readPacks(){const db=await dbPromise;return new Promise((resolve,reject)=>{const r=db.transaction('packs').objectStore('packs').getAll();r.onsuccess=()=>resolve(r.result.sort((a,b)=>a.created-b.created));r.onerror=()=>reject(r.error)})}
 async function savePack(record){const db=await dbPromise;return new Promise((resolve,reject)=>{const t=db.transaction('packs','readwrite');t.objectStore('packs').put(record);t.oncomplete=resolve;t.onerror=()=>reject(t.error)})}
 const loaded=new Set();
 function ready(){return window.GlamStudioImportFaces?Promise.resolve():new Promise(resolve=>document.addEventListener('glam-faces-ready',resolve,{once:true}))}
 async function install(record,select=false){if(loaded.has(record.key))return 0;await ready();const count=await window.GlamStudioImportFaces(record.entries,select);if(count)loaded.add(record.key);return count}
 const restore=(async()=>{try{for(const pack of await readPacks())await install(pack)}catch(e){console.warn('Face pack restore:',e)}})();
 const ext=/\.(png|jpe?g|webp)$/i;
 const imageType=name=>/\.png$/i.test(name)?'image/png':/\.webp$/i.test(name)?'image/webp':'image/jpeg';
 async function pdfEntries(file){
  if(file.size>250*1024*1024)throw new Error('PDF exceeds 250 MB.');
  const pdfjs=await import('/studio/pdfjs/pdf.min.mjs');pdfjs.GlobalWorkerOptions.workerSrc='/studio/pdfjs/pdf.worker.min.mjs';
  const pdf=await pdfjs.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,standardFontDataUrl:'/studio/pdfjs/standard_fonts/',wasmUrl:'/studio/pdfjs/wasm/'}).promise;
  try{
   if(pdf.numPages>150)throw new Error('Please load a PDF with at most 150 pages.');
   const result=[];
   for(let i=1;i<=pdf.numPages;i++){
    report('Reading PDF page '+i+' of '+pdf.numPages+'...');
    const page=await pdf.getPage(i),size=page.getViewport({scale:1}),viewport=page.getViewport({scale:2048/Math.max(size.width,size.height)}),canvas=document.createElement('canvas');
    canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
    const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
    await page.render({canvasContext:ctx,canvas,viewport}).promise;
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(blob)result.push({name:file.name.replace(/\.pdf$/i,'')+' page '+i+'.png',blob});
    page.cleanup();canvas.width=canvas.height=1;
   }
   return result;
  }finally{await pdf.destroy()}
 }
 async function entriesFor(file){
  if(/\.pdf$/i.test(file.name))return pdfEntries(file);
  if(ext.test(file.name))return [{name:file.name,blob:file}];
  if(!/\.zip$/i.test(file.name))throw new Error('Choose a PDF, ZIP, PNG, JPG or WebP.');
  if(file.size>250*1024*1024)throw new Error('Pack exceeds 250 MB. Choose a smaller ZIP or individual images.');
  await ready();
  const zip=await window.MakeZip.loadAsync(file);
  const files=Object.values(zip.files).filter(e=>!e.dir&&ext.test(e.name)&&!e.name.startsWith('__MACOSX/')&&!e.name.split('/').pop().startsWith('.')).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
  if(!files.length)throw new Error('No supported images were found in this ZIP.');
  if(files.length>150)throw new Error('Please load at most 150 images at a time.');
  let total=0;
  for(const e of files){const bytes=e._data?.uncompressedSize||0;total+=bytes;if(bytes>30*1024*1024||total>400*1024*1024)throw new Error('This pack is too large. Split it into smaller packs.')}
  const result=[];
  for(const e of files){const bytes=await e.async('uint8array');if(bytes.byteLength>30*1024*1024)throw new Error('An image is too large.');result.push({name:e.name.split('/').pop(),blob:new Blob([bytes],{type:imageType(e.name)})})}
  return result;
 }
 input.onchange=async()=>{
  if(!input.files.length)return;
  triggers.forEach(b=>b.disabled=true);
  report('Loading your images...');
  let count=0,failed=0,storageFailed=false;
  try{
   await restore;
   for(const file of input.files){
    try{
     const key=file.name+'|'+file.size;
     if(loaded.has(key))continue;
     const record={key,created:Date.now(),entries:await entriesFor(file)};
     const added=await install(record,true);count+=added;
     if(added){try{await savePack(record)}catch(e){storageFailed=true}}
    }catch(e){failed++;report(e.message);console.warn('Pack import:',e)}
   }
   if(count)report(count+' images loaded. '+(storageFailed?'Available for this session only.':'Saved in this browser.')+(failed?' Some files could not be loaded.':''));
   else if(!failed)report('This pack is already loaded.');
  }finally{input.value='';triggers.forEach(b=>b.disabled=false)}
 };
})();