/* A small stand-in for IndexedDB, for the node checks of what is kept in
   the browser's databases (engine/texts-db.js, engine/custom-store.js).
   Written for this site's own use of the API, and no more: open with an
   upgrade, object stores with a key path, a transaction over one or more
   stores, and put, get, getAll, getAllKeys, delete and clear, each with
   its request. A transaction completes after its requests have run, and a
   write is applied only when it completes, so a refused one leaves
   nothing.

   One world for each "browser": use(name) switches which one every open
   database handle reads and writes, so two browsers in one node process
   share module state (the handles the engine caches) and not data.

     import { installFakeIdb } from "./lib/fake-idb.mjs";
     const idb = installFakeIdb();
     idb.use("laptop");
     idb.refuse = (store, value) => true;   // the next writes abort

   `refuse(storeName, value)` returning true aborts the transaction that
   made the write, with an error, and nothing in it is kept. */

const clone = (v) => (v === undefined ? v : structuredClone(v));

export function installFakeIdb() {
  const worlds = new Map();   // browser -> Map(db name -> { version, stores: Map(name -> { keyPath, data: Map }) })
  let cur = "default";
  const world = () => { if (!worlds.has(cur)) worlds.set(cur, new Map()); return worlds.get(cur); };
  const api = {
    refuse: null,
    use(name) { cur = name; },
    reset(name = cur) { worlds.delete(name); },
    count(dbName, store, browser = cur) { const w = worlds.get(browser); const d = w && w.get(dbName); const s = d && d.stores.get(store); return s ? s.data.size : 0; },
  };

  class Request {
    constructor() { this.result = undefined; this.error = null; this.onsuccess = null; this.onerror = null; }
  }

  const schemas = new Map();   // db name -> Map(store -> keyPath), as the first upgrade made them
  const handles = new Map();   // db name -> the one handle given to every opener
  const handleFor = (name) => {
    if (handles.has(name)) return handles.get(name);
    /* A world that has not opened this database yet has it empty, with the
       stores the upgrade made: the handle is shared, the data is not. */
    const rec = () => {
      let r = world().get(name);
      if (!r) {
        r = { version: 1, stores: new Map() };
        for (const [n, kp] of schemas.get(name) || []) r.stores.set(n, { keyPath: kp, data: new Map() });
        world().set(name, r);
      }
      return r;
    };
    const db = {
      objectStoreNames: { contains: (n) => !!rec() && rec().stores.has(n) },
      createObjectStore(n, opts = {}) {
        const keyPath = opts.keyPath || "id";
        rec().stores.set(n, { keyPath, data: new Map() });
        if (!schemas.has(name)) schemas.set(name, new Map());
        schemas.get(name).set(n, keyPath);
      },
      close() {},
      __rec: () => rec(),
      transaction(names, mode = "readonly") {
        const list = Array.isArray(names) ? names : [names];
        const tx = { oncomplete: null, onabort: null, onerror: null, error: null, staged: [], pending: 0, failed: false };
        const stage = new Map();   // store -> Map(key -> value | DELETED)
        const DELETED = Symbol("deleted");
        const cleared = new Set();
        const storeOf = (n) => { const s = rec().stores.get(n); if (!s) throw new Error("NotFoundError: " + n); return s; };
        const read = (n, key) => {
          const s = storeOf(n);
          const m = stage.get(n);
          if (m && m.has(key)) return m.get(key) === DELETED ? undefined : clone(m.get(key));
          if (cleared.has(n)) return undefined;
          return clone(s.data.get(key));
        };
        const keysOf = (n) => {
          const s = storeOf(n);
          const keys = new Set(cleared.has(n) ? [] : s.data.keys());
          const m = stage.get(n);
          if (m) for (const [k, v] of m) { if (v === DELETED) keys.delete(k); else keys.add(k); }
          return [...keys];
        };
        const request = (fn) => {
          const req = new Request();
          tx.pending++;
          try { req.result = fn(); } catch (e) { req.error = e; tx.failed = true; tx.error = e; }
          setTimeout(() => {
            try { if (!req.error && req.onsuccess) req.onsuccess({ target: req }); } catch (e) { tx.failed = true; tx.error = e; }
            tx.pending--;
          }, 0);
          return req;
        };
        const objectStore = (n) => {
          if (!list.includes(n)) throw new Error("NotFoundError: " + n);
          return {
            put: (v) => request(() => {
              if (mode === "readonly") throw new Error("ReadOnlyError");
              if (api.refuse && api.refuse(n, v)) throw new Error("QuotaExceededError");
              const s = storeOf(n);
              const key = v[s.keyPath];
              if (!stage.has(n)) stage.set(n, new Map());
              stage.get(n).set(key, clone(v));
              return key;
            }),
            get: (k) => request(() => read(n, k)),
            getAll: () => request(() => keysOf(n).map((k) => read(n, k))),
            getAllKeys: () => request(() => keysOf(n)),
            delete: (k) => request(() => {
              if (mode === "readonly") throw new Error("ReadOnlyError");
              if (!stage.has(n)) stage.set(n, new Map());
              stage.get(n).set(k, DELETED);
              return undefined;
            }),
            clear: () => request(() => {
              if (mode === "readonly") throw new Error("ReadOnlyError");
              cleared.add(n);
              stage.set(n, new Map());
              return undefined;
            }),
          };
        };
        tx.objectStore = objectStore;
        const finish = () => {
          if (tx.pending) { setTimeout(finish, 0); return; }
          if (tx.failed) {
            tx.error = tx.error || new Error("AbortError");
            if (tx.onabort) tx.onabort({ target: tx });
            else if (tx.onerror) tx.onerror({ target: tx });
            return;
          }
          for (const n of list) {
            const s = storeOf(n);
            if (cleared.has(n)) s.data.clear();
            const m = stage.get(n);
            if (m) for (const [k, v] of m) { if (v === DELETED) s.data.delete(k); else s.data.set(k, v); }
          }
          if (tx.oncomplete) tx.oncomplete({ target: tx });
        };
        setTimeout(finish, 0);
        return tx;
      },
    };
    handles.set(name, db);
    return db;
  };

  globalThis.indexedDB = {
    open(name, version = 1) {
      const req = new Request();
      setTimeout(() => {
        const w = world();
        const had = w.get(name);
        const fresh = !had && !schemas.has(name);
        req.result = handleFor(name);
        const rec = req.result.__rec();
        if (fresh) { try { if (req.onupgradeneeded) req.onupgradeneeded({ target: req }); } catch (e) { req.error = e; } rec.version = version; }
        if (req.error && req.onerror) req.onerror({ target: req }); else if (req.onsuccess) req.onsuccess({ target: req });
      }, 0);
      return req;
    },
    deleteDatabase(name) { world().delete(name); const r = new Request(); setTimeout(() => r.onsuccess && r.onsuccess(), 0); return r; },
  };
  return api;
}
