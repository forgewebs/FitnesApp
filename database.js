const DB=(()=>{let db;
const open=()=>new Promise((ok,no)=>{const q=indexedDB.open('controle-alimentar',1);q.onupgradeneeded=()=>{const d=q.result;d.createObjectStore('foods',{keyPath:'id',autoIncrement:true});d.createObjectStore('entries',{keyPath:'id',autoIncrement:true}).createIndex('date','date');d.createObjectStore('kv')};q.onsuccess=()=>{db=q.result;ok()};q.onerror=()=>no(q.error)});
const rq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const st=(n,m='readonly')=>db.transaction(n,m).objectStore(n);
// Restauração atômica: se algo falhar, a transação é abortada e os dados atuais permanecem.
const replace=d=>new Promise((ok,no)=>{const t=db.transaction(['foods','entries','kv'],'readwrite');t.objectStore('foods').clear();t.objectStore('entries').clear();d.foods.forEach(x=>t.objectStore('foods').put(x));d.entries.forEach(x=>t.objectStore('entries').put(x));t.objectStore('kv').put(d.profile,'profile');t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)});
return{open,replace,all:n=>rq(st(n).getAll()),put:(n,v)=>rq(st(n,'readwrite').put(v)),del:(n,k)=>rq(st(n,'readwrite').delete(k)),get:k=>rq(st('kv').get(k)),set:(k,v)=>rq(st('kv','readwrite').put(v,k))}})();
