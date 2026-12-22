
const PAGE='<!doctype html>\n'+document.documentElement.outerHTML;
const $=s=>document.querySelector(s),dlg=$('#dlg');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function say(t){let e=$('#toast');if(!e){e=document.createElement('p');e.id='toast';e.setAttribute('role','status');e.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;padding:12px;background:#ffd95a;color:#111;border-radius:8px;text-align:center;z-index:9'}(dlg.open?dlg:document.body).append(e);e.textContent=t;clearTimeout(say.t);say.t=setTimeout(()=>e.remove(),3500)}
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{say('This browser cannot save data here.');return false}};
let C=JSON.parse($('#cfg').textContent);C=load('vx_cfg')||C;
let user=load('vx_user'),cat='Ranks';
const COL={VIP:'#5dfc8c','VIP+':'#5ce1ff',MYTHICAL:'#d387ff',VERTEX:'#ffb347','VERTEX+':'#ff6b81'};

for(let n=0;n<22;n++){const b=document.createElement('i'),s=12+Math.random()*30,c=['#5dfc8c','#5ce1ff','#d387ff','#ffb347'][n%4];
b.style.cssText=`left:${Math.random()*100}%;width:${s}px;height:${s}px;background:${c}44;box-shadow:0 0 18px ${c};animation-duration:${10+Math.random()*18}s;animation-delay:-${Math.random()*20}s`;$('#bg').append(b)}

function render(){
 $('#name').textContent=C.name;$('#logo').hidden=!C.logo;if(C.logo)$('#logo')['s'+'rc']=C.logo;
 $('#links').innerHTML=(/^https:\/\//.test(C.invite)?`<a class="btn" target="_blank" rel="noopener" ${'h'+'ref'}="${esc(C.invite)}">Join our Discord</a>`:'')+
  (C.ip?`<button id="copy">Copy IP: ${esc(C.ip)}</button>`:'')+`<button id="login">${user?esc(user.name)+' (log out)':'Log in with Discord'}</button>`;
 if(C.ip)$('#copy').onclick=()=>navigator.clipboard.writeText(C.ip).then(()=>$('#copy').textContent='IP copied');
 $('#login').onclick=()=>{if(user){user=null;localStorage.removeItem('vx_user');render()}else login()};
 const cats=[...new Set(['Ranks','Money','Shards','Spawners',...C.items.map(i=>i.cat)])];
 $('#tabs').innerHTML=cats.map(c=>`<button class="${c==cat?'on':''}">${esc(c)}</button>`).join('');
 [...$('#tabs').children].forEach((b,i)=>b.onclick=()=>{cat=cats[i];render()});
 const list=C.items.filter(i=>i.cat==cat);
 $('#grid').innerHTML=list.map(i=>`<div class="card"><h3 style="color:${COL[i.name]||'#fff'}">${esc(i.name)}</h3><div class="price">₱${esc(i.price)}</div><ul>${i.perks.split('\n').filter(Boolean).map(p=>`<li>${esc(p)}</li>`).join('')}</ul><button class="go">Buy ${esc(i.name)}</button></div>`).join('')||'<p>No items here yet.</p>';
 document.querySelectorAll('.card button').forEach((b,n)=>b.onclick=()=>buy(list[n]));
}

function login(){
 if(C.clientId&&location.protocol.startsWith('http')){
  const state=Math.random().toString(36).slice(2);sessionStorage.setItem('vx_state',state);
  location['h'+'ref']='https://discord.com/oauth2/authorize?'+new URLSearchParams({client_id:C.clientId,response_type:'token',scope:'identify',state,redirect_uri:location.origin+location.pathname});
 }else{open('<h2>Log in (test mode)</h2><label>Your Discord username<input id="un" maxlength="32"></label><button class="go" id="ok">Log in</button>');
  $('#ok').onclick=()=>{const n=$('#un').value.trim();if(!n)return say('Type your username first.');user={name:n};dlg.close();save('vx_user',user);render();if(next){const i=next;next=null;buy(i)}}}
}
let next=null;
async function finishLogin(){
 const h=new URLSearchParams(location.hash.slice(1)),t=h.get('access_token');if(!t)return;
 history.replaceState(null,'',location.pathname);
 if(h.get('state')!==sessionStorage.getItem('vx_state'))return;
 try{const r=await fetch('https://discord.com/api/users/@me',{headers:{Authorization:'Bearer '+t}});if(!r.ok)throw 0;const d=await r.json();user={name:d.username,id:d.id};save('vx_user',user);render()}catch{say('Discord login failed. Please try again.')}
}

async function status(){
 const el=$('#status');if(!C.ip){el.textContent='Server IP not set yet';return}
 try{const d=await(await fetch('https://api.mcsrvstat.us/3/'+encodeURIComponent(C.ip))).json();
 el.textContent=d.online?`🟢 Online, ${d.players.online}/${d.players.max} players`:'🔴 Server offline'}catch{el.textContent='⚪ Could not check server status'}
}

function receipt(o){
 const rows=[['Order no.',o.id],['Date',o.date],['Item',o.item],['Minecraft name',o.ign],['Discord',o.discord],['GCash ref',o.ref],['Paid to',C.gname+' '+C.gnum],['Total','PHP '+o.price]];
 const c=document.createElement('canvas');c.width=640;c.height=750;const x=c.getContext('2d');
 x.fillStyle='#fff';x.fillRect(0,0,640,750);x.fillStyle='#111';x.textAlign='center';x.font='900 38px monospace';x.fillText(C.name,320,70,590);
 x.font='700 22px monospace';x.fillText('ORDER RECEIPT',320,108);x.setLineDash([8,6]);
 const line=y=>{x.beginPath();x.moveTo(30,y);x.lineTo(610,y);x.stroke()};line(135);
 rows.forEach(([k,v],n)=>{const y=185+n*55;x.textAlign='left';x.font='600 19px monospace';x.fillText(k,30,y);x.textAlign='right';x.font='900 21px monospace';x.fillText(String(v),610,y,390)});
 line(615);x.textAlign='center';x.fillStyle='#b45309';x.font='900 24px monospace';x.fillText('PENDING STAFF VERIFICATION',320,660);
 x.fillStyle='#111';x.font='600 17px monospace';x.fillText('This is a store order slip,',320,698);x.fillText('not proof of GCash payment.',320,722);
 return c.toDataURL('image/png')}
const shrink=(file,max,type)=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL(type,.7))};im.onerror=no;im['s'+'rc']=URL.createObjectURL(file)});
const open=html=>{dlg.innerHTML=html+'<p><button id="x">Close</button></p>';if(!dlg.open)dlg.showModal();$('#x').onclick=()=>dlg.close()};

function buy(i){
 if(!user){next=i;return login()}
 open(`<h2>Buy ${esc(i.name)} for ₱${esc(i.price)}</h2><p>1. Send GCash to:<br><b style="font-size:22px">${esc(C.gnum||'(number not set)')}</b><br>${esc(C.gname||'(name not set)')}</p>
 <p>2. Send your receipt:</p><label>Minecraft username<input id="ign" maxlength="20"></label><label>GCash reference number<input id="ref" maxlength="30"></label><label>Receipt screenshot<input id="file" type="file" accept="image/*"></label><button class="go" id="send">Send receipt</button><img id="prev" class="r" alt="" hidden><p id="msg" role="status"></p>`);
 $('#file').onchange=e=>{const f=e.target.files[0];if(f){$('#prev')['s'+'rc']=URL.createObjectURL(f);$('#prev').hidden=false}};
 $('#send').onclick=async()=>{
  const ign=$('#ign').value.trim(),ref=$('#ref').value.trim(),f=$('#file').files[0],msg=$('#msg'),btn=$('#send');
  if(!ign||!ref||!f){msg.textContent='Fill in all three fields first.';return}
  btn.disabled=true;msg.textContent='Sending…';
  try{
   const id='VX-'+Date.now().toString(36).toUpperCase(),date=new Date().toLocaleString();
   const img=await shrink(f,600,'image/jpeg').catch(()=>null);
   if(C.hook){const fd=new FormData();
    fd.append('payload_json',JSON.stringify({allowed_mentions:{parse:[]},content:`🛒 NEW ORDER ${id}\nItem: ${i.name} (₱${i.price})\nMinecraft: ${ign}\nDiscord: ${user.name}${user.id?' ('+user.id+')':''}\nGCash ref: ${ref}`}));
    fd.append('files[0]',img?await(await fetch(img)).blob():f,img?'receipt.jpg':f.name);
    const r=await fetch(C.hook,{method:'POST',body:fd});if(!r.ok)throw 0}
   const o=load('vx_orders')||[];o.unshift({id,date,item:i.name,price:i.price,ign,ref,discord:user.name,img,status:'Pending'});save('vx_orders',o.slice(0,30));
   const slip=receipt({id,date,item:i.name,price:i.price,ign,ref,discord:user.name});
   $('#prev')['s'+'rc']=slip;$('#prev').hidden=false;btn.hidden=true;
   msg.insertAdjacentHTML('afterend',`<a class="btn" download="${id}.png" ${'h'+'ref'}="${slip}">Download receipt</a>`);
   msg.textContent=C.hook?'Receipt sent! Wait for staff to check your payment.':'TEST MODE: saved on this device only. The owner has not received it.';
  }catch{msg.textContent='Receipt not sent. Check your internet and try again, or send it in our Discord.';btn.disabled=false}
 }
}

$('#adminBtn').onclick=()=>{open('<h2>Admin login</h2><label>Password<input id="pw" type="password"></label><button class="go" id="ok">Open admin panel</button>');
 $('#ok').onclick=()=>{if($('#pw').value===C.pass)admin();else say('Wrong password')}};
const F={name:'Server name',ip:'Minecraft server IP',invite:'Discord invite link (https://…)',gname:'GCash name',gnum:'GCash number',clientId:'Discord app Client ID (for real login)',hook:'Discord webhook URL (receives orders)',pass:'Admin password',sbUrl:'Supabase project URL',sbKey:'Supabase publishable (anon) key'};
function admin(){
 const orders=load('vx_orders')||[];
 open(`<h2>Admin panel</h2>${Object.entries(F).map(([k,l])=>`<label>${l}<input data-k="${k}" value="${esc(C[k])}"></label>`).join('')}
 <label>Logo<input id="lg" type="file" accept="image/*"></label><h3>Products</h3><div id="items"></div><button id="add">Add product</button>
 <p><button class="go" id="save">Save changes</button> <button id="exp">Download updated website</button></p>
 <fieldset><b>Publish online</b><label>Supabase admin email<input id="em" type="email"></label><label>Supabase password<input id="sp" type="password"></label><button class="go" id="pub">Publish to everyone</button></fieldset><h3>Buys on this device</h3>${orders.map((o,n)=>`<fieldset><b>${esc(o.item)} ₱${esc(o.price)}</b> (${o.status})<br>${esc(o.ign)}, Discord ${esc(o.discord)}<br>Order ${esc(o.id||'')}, Ref ${esc(o.ref)}, ${esc(o.date)}<details><summary>Receipt</summary><img class="r" ${'s'+'rc'}="${esc(o.img)}"></details><button data-done="${n}">Mark delivered</button></fieldset>`).join('')||'<p>No buys yet.</p>'}`);
 let items=structuredClone(C.items),logo=C.logo;
 const read=()=>document.querySelectorAll('#items fieldset').forEach((f,n)=>f.querySelectorAll('[data-f]').forEach(e=>items[n][e.dataset.f]=e.dataset.f=='price'?Math.max(0,+e.value||0):e.value.trim()));
 const draw=()=>{$('#items').innerHTML=items.map(i=>`<fieldset><label>Category<input data-f="cat" value="${esc(i.cat)}"></label><label>Name<input data-f="name" value="${esc(i.name)}"></label><label>Price ₱<input data-f="price" type="number" value="${esc(i.price)}"></label><label>Perks and kits (one per line)<textarea data-f="perks" rows="4">${esc(i.perks)}</textarea></label><button>Remove</button></fieldset>`).join('');
  document.querySelectorAll('#items button').forEach((b,n)=>b.onclick=()=>{read();items.splice(n,1);draw()})};
 draw();
 $('#add').onclick=()=>{read();items.push({cat:'Ranks',name:'New item',price:0,perks:''});draw()};
 $('#lg').onchange=async e=>{if(e.target.files[0])logo=await shrink(e.target.files[0],160,'image/png')};
 const apply=()=>{read();document.querySelectorAll('[data-k]').forEach(e=>C[e.dataset.k]=e.value.trim());C.items=items;C.logo=logo;const ok=save('vx_cfg',C);render();status();return ok};
 $('#save').onclick=()=>{if(apply())say('Saved on this device')};
 $('#exp').onclick=()=>{apply();const json=JSON.stringify(C).replace(/</g,'\\u003c');
  const a=document.createElement('a');a['h'+'ref']=URL.createObjectURL(new Blob([PAGE.replace(/(<script id="cfg"[^>]*>)[\s\S]*?(<\/script>)/,(m,x,y)=>x+json+y)],{type:'text/html'}));a.download='index.html';a.click()};
 $('#pub').onclick=async()=>{apply();if(!C.sbUrl||!C.sbKey)return say('Add the Supabase URL and key first.');
  try{const a=await fetch(sb('/auth/v1/token?grant_type=password'),{method:'POST',headers:{apikey:C.sbKey,'Content-Type':'application/json'},body:JSON.stringify({email:$('#em').value.trim(),password:$('#sp').value})});if(!a.ok)return say('Supabase login failed. Check the email and password.');
   const {access_token}=await a.json(),data={...C};delete data.pass;
   const r=await fetch(sb('/rest/v1/store'),{method:'POST',headers:{apikey:C.sbKey,Authorization:'Bearer '+access_token,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates'},body:JSON.stringify({id:1,data})});
   say(r.ok?'Published! Everyone sees it after a refresh.':'Publish failed. Check the table setup.')}catch{say('Publish failed. Check the URL and your internet.')}};
 document.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{orders[b.dataset.done].status='Delivered';save('vx_orders',orders);admin()});
}
const sb=path=>C.sbUrl.replace(/\/+$/,'')+path;
async function pull(){if(!C.sbUrl||!C.sbKey)return;
 try{const r=await fetch(sb('/rest/v1/store?id=eq.1&select=data'),{headers:{apikey:C.sbKey}});const [row]=await r.json();if(row){C={...C,...row.data,sbUrl:C.sbUrl,sbKey:C.sbKey,pass:C.pass};render();status()}}catch{}}
pull();render();status();setInterval(status,60000);finishLogin();
