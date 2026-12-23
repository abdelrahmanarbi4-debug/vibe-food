(()=>{
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY),subs=[];
const ok=r=>{if(r.error)throw r.error;return r.data};
const snap=(id,d)=>({id,exists:!!d,data:()=>d});
const run=async w=>{try{await w.f()}catch(e){console.error(e)}};
const changed=()=>subs.forEach(run);
const listen=f=>{const w={f};subs.push(w);run(w)};
function doc(path){const [col,id]=path.split('/');return{
 async get(){
  if(col=='orders'){if(id=='new')return snap(id);const r=ok(await sb.from('orders').select('data').eq('no',id).maybeSingle());return snap(id,r&&{list:[r.data]})}
  const r=ok(await sb.from('docs').select('data').eq('path',path).maybeSingle());return snap(id,r?.data)},
 async set(d){
  if(col=='orders'){const o=d.list[0];
   if(id=='new')ok(await sb.from('orders').insert({no:o.no,data:o}));
   else if(!o)ok(await sb.from('orders').delete().eq('no',id).select().single());
   else ok(await sb.from('orders').update({data:o}).eq('no',id).select().single())}
  else ok(await sb.from('docs').upsert({path,data:d}));
  changed()},
 async delete(){ok(await sb.from('docs').delete().eq('path',path));changed()},
 onSnapshot(cb){listen(async()=>cb(await this.get()))}}}
const collection=col=>({onSnapshot(cb){listen(async()=>{
 const docs=col=='orders'
  ?ok(await sb.from('orders').select('no,data').order('created_at',{ascending:false}).limit(200)).map(r=>snap(r.no,{list:[r.data]}))
  :ok(await sb.from('docs').select('path,data').like('path',col+'/%')).map(r=>snap(r.path.split('/')[1],r.data));
 cb({docs})})}});
const assets={async upload(file){const name=Date.now()+'.'+file.name.split('.').pop();
 ok(await sb.storage.from('images').upload(name,file));
 return{id:sb.storage.from('images').getPublicUrl(name).data.publicUrl}}};
let admin;const isAdmin=()=>admin??=sb.rpc('is_admin').then(r=>r.data===true);
const user={id:async()=>'new',canEdit:isAdmin};
window.claude={use:async n=>n=='db'?{doc,collection}:n=='user'?user:n=='assets'?(await isAdmin()?assets:null):null};
// refresh orders every 15 s, only while the admin is looking at them
setInterval(async()=>{if(await isAdmin()&&typeof tab!='undefined'&&tab=='o')changed()},15000);
// admin login: open the site with #admin at the end of the address
addEventListener('load',async()=>{
 if(location.hash!='#admin'||await isAdmin())return;
 const d=document.createElement('dialog');
 d.innerHTML='<form><h2>Admin</h2><input type="email" placeholder="Email" required><input type="password" placeholder="Password" required><button class="p">Log in</button><p></p></form>';
 document.body.append(d);d.showModal();
 d.firstChild.onsubmit=async e=>{e.preventDefault();e.stopPropagation();const [m,p]=d.querySelectorAll('input');
  const r=await sb.auth.signInWithPassword({email:m.value,password:p.value});
  if(r.error)d.querySelector('p').textContent=r.error.message;else location.reload()}});
})();
