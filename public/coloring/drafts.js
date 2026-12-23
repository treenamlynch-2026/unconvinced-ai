// One local draft per book. No email or mailing-list data goes into IndexedDB.
const storeReady = new Promise((resolve,reject) => {
  const open = indexedDB.open("lemonmade-corner",1);
  open.onupgradeneeded = () => open.result.createObjectStore("drafts");
  open.onsuccess = () => resolve(open.result);
  open.onerror = () => reject(open.error);
}).catch(() => null);
let pending = Promise.resolve();
export async function readDraft(id) {
  await pending;
  const db = await storeReady;
  if (!db) return;
  return new Promise(resolve => {
    const req = db.transaction("drafts").objectStore("drafts").get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve();
  });
}
export function writeDraft(id,canvas) {
  const data = new Promise(resolve => canvas.toBlob(resolve));
  const job = pending.then(async () => {
    const db = await storeReady, blob = await data;
    if (!db || !blob) throw Error("Local save unavailable");

    await new Promise((resolve,reject) => {
      const tx = db.transaction("drafts","readwrite");
      tx.objectStore("drafts").put({blob},id);
      tx.objectStore("drafts").put(id,"last");
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });
  });
  pending = job.catch(()=>{});
  return job;
}
