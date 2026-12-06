'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const rp=n=>'Rp '+Math.round(n||0).toLocaleString('id-ID');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>parseInt(String(v).replace(/\D/g,''),10)||0;
const KEY='irzhan_pe_warong_v1';
let db;
try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!db){db={p:[
 {id:1,nama:'Indomie Goreng',kat:'Makanan',beli:2800,jual:3500,stok:40},
 {id:2,nama:'Teh Botol',kat:'Minuman',beli:3500,jual:5000,stok:24},
 {id:3,nama:'Kopi Sachet',kat:'Minuman',beli:1200,jual:2000,stok:60},
 {id:4,nama:'Gula 1 kg',kat:'Sembako',beli:14500,jual:17000,stok:12},
 {id:5,nama:'Telur (butir)',kat:'Sembako',beli:2200,jual:2800,stok:30}],t:[],seq:6}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
let cart={}, period='d', sel=null, editId=null;

/* ---------- navigasi ---------- */
$('#nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 $$('#nav button').forEach(x=>x.classList.toggle('on',x===b));
 $$('.view').forEach(v=>v.classList.toggle('on',v.id===b.dataset.v));
 if(b.dataset.v==='laporan')report();if(b.dataset.v==='riwayat')hist();window.scrollTo({top:0,behavior:'smooth'})};
setInterval(()=>$('#clock').textContent=new Date().toLocaleString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}),1000);

/* ---------- kasir ---------- */
function grid(){
 const q=$('#cari').value.toLowerCase();
 const l=db.p.filter(p=>(p.nama+p.kat).toLowerCase().includes(q));
 $('#grid').innerHTML=l.map(p=>`<button class="item ${p.stok<1?'out':''}" data-id="${p.id}"><b>${esc(p.nama)}</b><em>${rp(p.jual)}</em><small class="${p.stok<=5?'low':''}">Stok ${p.stok}</small></button>`).join('')||'<p class="empty">Barang tidak ditemukan.</p>'}
$('#cari').oninput=grid;
$('#grid').onclick=e=>{const b=e.target.closest('.item');if(!b)return;const id=+b.dataset.id,p=db.p.find(x=>x.id===id);
 if((cart[id]||0)<p.stok)cart[id]=(cart[id]||0)+1;drawCart()};
const total=()=>Object.entries(cart).reduce((s,[id,q])=>s+q*db.p.find(p=>p.id==id).jual,0);
function drawCart(){
 const e=Object.entries(cart);
 $('#cart').innerHTML=e.map(([id,q])=>{const p=db.p.find(x=>x.id==id);
  return `<div class="row"><div><b>${esc(p.nama)}</b><small>${rp(p.jual)} × ${q} = ${rp(p.jual*q)}</small></div><div class="qty"><button data-a="-" data-id="${id}">−</button>${q}<button data-a="+" data-id="${id}">+</button></div></div>`}).join('')||'<p class="empty">Ketuk barang untuk menambah ke keranjang.</p>';
 const t=total();$('#total').textContent=rp(t);
 const ch=[...new Set([t,...[5000,10000,20000,50000,100000].filter(v=>v>=t)].filter(Boolean))].slice(0,4);
 $('#chips').innerHTML=ch.map((v,i)=>`<button data-v="${v}">${i?rp(v):'Uang pas'}</button>`).join('');kembali()}
function kembali(){const k=num($('#bayar').value)-total();$('#kembali').textContent=rp(Math.max(k,0))}
$('#bayar').oninput=e=>{const n=num(e.target.value);e.target.value=n?n.toLocaleString('id-ID'):'';kembali()};
$('#chips').onclick=e=>{const b=e.target.closest('button');if(b){$('#bayar').value=(+b.dataset.v).toLocaleString('id-ID');kembali()}};
$('#cart').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.id,p=db.p.find(x=>x.id==id);
 if(b.dataset.a==='+'){if(cart[id]<p.stok)cart[id]++}else if(--cart[id]<1)delete cart[id];drawCart()};
$('#selesai').onclick=()=>{
 const t=total(),bayar=num($('#bayar').value);
 if(!t)return alert('Keranjang masih kosong.');
 if(bayar<t)return alert('Uang diterima kurang dari total belanja.');
 const items=Object.entries(cart).map(([id,q])=>{const p=db.p.find(x=>x.id==id);p.stok-=q;return{id:p.id,nama:p.nama,q,jual:p.jual,beli:p.beli}});
 const tr={id:db.seq++,ts:Date.now(),items,total:t,profit:items.reduce((s,i)=>s+(i.jual-i.beli)*i.q,0),bayar};
 db.t.push(tr);save();cart={};$('#bayar').value='';drawCart();grid();list();struk(tr)};
function struk(t){
 const d=$('#dlg');
 d.innerHTML=`<h2>Transaksi berhasil</h2><div class="paper"><b>IRZHAN PE WARONG</b><small>${new Date(t.ts).toLocaleString('id-ID')}<br>No. ${t.id} · Kasir: ${esc(me)}</small><hr>
 ${t.items.map(i=>`<div class="ln"><span>${esc(i.nama)}<small>${i.q} × ${rp(i.jual)}</small></span><span>${rp(i.jual*i.q)}</span></div>`).join('')}<hr>
 <div class="ln"><b>Total</b><b>${rp(t.total)}</b></div><div class="ln"><span>Tunai</span><span>${rp(t.bayar)}</span></div><div class="ln"><span>Kembali</span><span>${rp(t.bayar-t.total)}</span></div><hr><small>Terima kasih sudah berbelanja!</small></div>
 <p class="ask">Cetak struk?</p><div class="two"><button class="ghost" onclick="$('#dlg').close()">Tidak</button><button class="gold" onclick="window.print()">Cetak struk</button></div>`;d.showModal()}
addEventListener('afterprint',()=>{const d=$('#dlg');if(d.open)d.close()});

/* ---------- stok ---------- */
function list(){
 $('#list').innerHTML=db.p.map(p=>`<div class="row"><div><b>${esc(p.nama)}</b><small>${esc(p.kat||'-')} · Beli ${rp(p.beli)} · Jual ${rp(p.jual)} · <span class="${p.stok<=5?'low':''}">Stok ${p.stok}</span></small></div>
 <div class="act"><button data-a="add" data-id="${p.id}">+ Stok</button><button data-a="edit" data-id="${p.id}">Ubah</button><button data-a="del" data-id="${p.id}">Hapus</button></div></div>`).join('')||'<p class="empty">Belum ada barang. Isi formulir untuk menambah.</p>'}
$('#list').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=db.p.find(x=>x.id==b.dataset.id);
 if(b.dataset.a==='add'){const n=num(prompt(`Tambah stok "${p.nama}" sebanyak:`));if(!n)return;
  const h=num(prompt('Harga beli baru per item (kosongkan jika tetap):',p.beli));p.stok+=n;if(h)p.beli=h}
 else if(b.dataset.a==='del'){if(!confirm(`Hapus "${p.nama}"?`))return;db.p=db.p.filter(x=>x!==p);delete cart[p.id]}
 else{editId=p.id;const f=$('#form');f.nama.value=p.nama;f.kat.value=p.kat;f.beli.value=p.beli;f.jual.value=p.jual;f.stok.value=p.stok;$('#ftitle').textContent='Ubah barang';f.scrollIntoView({behavior:'smooth'});return}
 save();list();grid();drawCart()};
$('#form').onsubmit=e=>{e.preventDefault();const f=e.target;
 const d={nama:f.nama.value.trim(),kat:f.kat.value.trim(),beli:num(f.beli.value),jual:num(f.jual.value),stok:num(f.stok.value)};
 if(d.jual<d.beli&&!confirm('Harga jual lebih rendah dari harga beli. Tetap simpan?'))return;
 if(editId)Object.assign(db.p.find(p=>p.id===editId),d);else db.p.push({id:db.seq++,...d});
 save();resetForm();list();grid()};
function resetForm(){editId=null;$('#form').reset();$('#ftitle').textContent='Tambah barang'}
$('#batal').onclick=resetForm;

/* ---------- riwayat ---------- */
function hist(){
 $('#hist').innerHTML=[...db.t].reverse().slice(0,100).map(t=>`<div class="row"><div><b>#${t.id} · ${rp(t.total)}</b><small>${new Date(t.ts).toLocaleString('id-ID')} · ${t.items.map(i=>esc(i.nama)+' ×'+i.q).join(', ')}</small></div>
 <div class="act"><span class="low" style="color:var(--gold2)!important">+${rp(t.profit)}</span><button data-id="${t.id}">Batalkan</button></div></div>`).join('')||'<p class="empty">Belum ada transaksi.</p>'}
$('#hist').onclick=e=>{const b=e.target.closest('button');if(!b||!confirm('Batalkan transaksi ini? Stok akan dikembalikan.'))return;
 const t=db.t.find(x=>x.id==b.dataset.id);t.items.forEach(i=>{const p=db.p.find(x=>x.id===i.id);if(p)p.stok+=i.q});
 db.t=db.t.filter(x=>x!==t);save();hist();grid();list()};

/* ---------- laporan ---------- */
$('#seg').onclick=e=>{const b=e.target.closest('button');if(!b)return;period=b.dataset.p;sel=null;$$('#seg button').forEach(x=>x.classList.toggle('on',x===b));report()};
function buckets(){
 const n=new Date(),d0=new Date(n.getFullYear(),n.getMonth(),n.getDate()),mon=new Date(d0);mon.setDate(d0.getDate()-((d0.getDay()+6)%7));
 const N={d:7,w:8,m:6}[period],out=[];
 for(let i=N-1;i>=0;i--){let s,e,l;
  if(period==='d'){s=new Date(d0);s.setDate(s.getDate()-i);e=new Date(s);e.setDate(e.getDate()+1);l=s.toLocaleDateString('id-ID',{weekday:'short'})}
  else if(period==='w'){s=new Date(mon);s.setDate(s.getDate()-7*i);e=new Date(s);e.setDate(e.getDate()+7);l=s.getDate()+'/'+(s.getMonth()+1)}
  else{s=new Date(n.getFullYear(),n.getMonth()-i,1);e=new Date(n.getFullYear(),n.getMonth()-i+1,1);l=s.toLocaleDateString('id-ID',{month:'short'})}
  const tr=db.t.filter(t=>t.ts>=+s&&t.ts<+e);
  out.push({s,e,l,tr,omzet:tr.reduce((a,t)=>a+t.total,0),profit:tr.reduce((a,t)=>a+t.profit,0)})}
 return out}
function report(){
 const b=buckets();if(sel===null||sel>=b.length)sel=b.length-1;const c=b[sel],max=Math.max(...b.map(x=>x.profit),1);
 const fmt=o=>c.s.toLocaleDateString('id-ID',o);
 $('#rlabel').textContent=period==='d'?fmt({weekday:'long',day:'numeric',month:'long',year:'numeric'}):period==='w'?`Minggu ${fmt({day:'numeric',month:'short'})} – ${new Date(+c.e-864e5).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}`:fmt({month:'long',year:'numeric'});
 const qty=c.tr.reduce((a,t)=>a+t.items.reduce((x,i)=>x+i.q,0),0);
 $('#stats').innerHTML=`<div class="stat pro"><span>Profit</span><strong>${rp(c.profit)}</strong></div><div class="stat"><span>Omzet</span><strong>${rp(c.omzet)}</strong></div><div class="stat"><span>Transaksi</span><strong>${c.tr.length}</strong></div><div class="stat"><span>Barang terjual</span><strong>${qty}</strong></div>`;
 $('#bars').innerHTML=b.map((x,i)=>`<button class="bar ${i===sel?'on':''}" data-i="${i}" title="${rp(x.profit)}"><i style="height:${Math.max(x.profit/max*78,2)}%"></i>${x.l}</button>`).join('');
 const m={};c.tr.forEach(t=>t.items.forEach(i=>{m[i.nama]=m[i.nama]||{q:0,p:0};m[i.nama].q+=i.q;m[i.nama].p+=(i.jual-i.beli)*i.q}));
 $('#top').innerHTML=Object.entries(m).sort((a,b)=>b[1].q-a[1].q).slice(0,5).map(([n,v])=>`<div class="row"><b>${esc(n)}</b><span>${v.q} terjual · profit ${rp(v.p)}</span></div>`).join('')||'<p class="empty">Belum ada penjualan pada periode ini.</p>';
 $('#plist').innerHTML=[...c.tr].reverse().map(t=>`<div class="row"><div><b>#${t.id} · ${rp(t.total)}</b><small>${new Date(t.ts).toLocaleString('id-ID')} · profit ${rp(t.profit)}</small></div><div class="act"><button data-id="${t.id}">Hapus</button></div></div>`).join('')||'<p class="empty">Tidak ada transaksi.</p>';
 $('#hapusall').hidden=!c.tr.length;cur=c}
let cur=null;
const NOTE='Data laporan dihapus permanen dan stok barang tidak berubah.';
$('#plist').onclick=e=>{const b=e.target.closest('button');if(!b||!confirm('Hapus transaksi #'+b.dataset.id+'? '+NOTE))return;
 db.t=db.t.filter(t=>t.id!=b.dataset.id);save();report()};
$('#hapusall').onclick=()=>{if(!cur||!cur.tr.length||!confirm(`Hapus ${cur.tr.length} transaksi pada periode ini? ${NOTE}`))return;
 const ids=new Set(cur.tr.map(t=>t.id));db.t=db.t.filter(t=>!ids.has(t.id));save();report()};
$('#bars').onclick=e=>{const b=e.target.closest('.bar');if(b){sel=+b.dataset.i;report()}};

/* ---------- login & daftar ---------- */
const UK='irzhan_users_v1',SK='irzhan_sess';let users=[],me='';
try{users=JSON.parse(localStorage.getItem(UK))||[]}catch(e){}
async function hash(s){s='irzhan|'+s;const c=self.crypto&&self.crypto.subtle;
 if(c){const b=await c.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
 let h=5381;for(const ch of s)h=(h*33)^ch.charCodeAt(0);return 'x'+(h>>>0)}
function enter(u){me=u;sessionStorage.setItem(SK,u);$('#user').textContent=u;document.body.classList.remove('locked');window.scrollTo(0,0)}
function show(id){['fl','fr'].forEach(f=>{$('#'+f).hidden=f!==id;$('.err',$('#'+f)).textContent=''})}
$$('[data-to]').forEach(b=>b.onclick=()=>show(b.dataset.to));
$('#fl').onsubmit=async e=>{e.preventDefault();const f=e.target,u=f.u.value.trim().toLowerCase(),x=users.find(z=>z.u===u);
 if(!x||x.h!==await hash(f.p.value)){$('.err',f).textContent='Username atau password salah.';return}
 f.reset();enter(x.u)};
$('#fr').onsubmit=async e=>{e.preventDefault();const f=e.target,u=f.u.value.trim().toLowerCase(),er=$('.err',f);
 if(!/^[a-z0-9_.]{3,}$/.test(u))return er.textContent='Username minimal 3 karakter: huruf, angka, titik, atau garis bawah.';
 if(f.p.value.length<6)return er.textContent='Password minimal 6 karakter.';
 if(f.p.value!==f.c.value)return er.textContent='Ulangi password tidak cocok.';
 if(users.some(z=>z.u===u))return er.textContent='Username sudah dipakai.';
 users.push({u,h:await hash(f.p.value)});localStorage.setItem(UK,JSON.stringify(users));f.reset();enter(u)};
$('#logout').onclick=()=>{sessionStorage.removeItem(SK);cart={};drawCart();document.body.classList.add('locked');show('fl')};
{const s=sessionStorage.getItem(SK);if(s&&users.some(z=>z.u===s))enter(s);else show(users.length?'fl':'fr')}

/* ---------- latar animasi + paralaks ---------- */
const cv=$('#bg'),cx=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let W,H,P=[],mx=0,my=0,sy=0;
function size(){W=cv.width=innerWidth;H=cv.height=innerHeight;P=Array.from({length:Math.min(130,W/9|0)},()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random()*.9+.1,g:Math.random()<.45,t:Math.random()*6}))}
addEventListener('resize',size);size();
addEventListener('pointermove',e=>{mx=e.clientX/W-.5;my=e.clientY/H-.5});
addEventListener('scroll',()=>sy=scrollY,{passive:true});
function frame(){
 cx.clearRect(0,0,W,H);
 P.forEach(p=>{p.y-=.12+p.z*.45;p.x+=Math.sin(p.t+=.01)*.2;if(p.y<-10){p.y=H+10;p.x=Math.random()*W}
  const x=((p.x-mx*60*p.z)%W+W)%W,y=((p.y+sy*.25*p.z-my*40*p.z)%H+H)%H,r=p.z*2.4,a=.35+.4*Math.sin(p.t*3)**2;
  cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle=p.g?`rgba(246,227,161,${a})`:`rgba(120,160,255,${a*.8})`;cx.shadowBlur=p.g?12*p.z:6;cx.shadowColor=p.g?'#d4af37':'#2b5cff';cx.fill()});
 $$('.orb').forEach(o=>{const d=+o.dataset.d;o.style.transform=`translate(${mx*-d*600}px,${my*-d*400+sy*-d}px)`});
 if(!still)requestAnimationFrame(frame)}
frame();

grid();drawCart();list();
