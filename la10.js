(()=>{
const OLD=document.getElementById('l10');if(OLD){OLD.remove();return}
const pe=document.querySelector('[data-page]');
if(!pe){alert('Entra al sistema La 10 (con tu sesión abierta) y vuelve a tocar el botón.');return}
const ver=JSON.parse(pe.dataset.page).version;

/* ---------- datos ---------- */
const A=(d,n,p)=>[[6,18,d,'Día'],[18,20,n,'Noche'],[20,23,p,'Hora punta']];
const B=(d,n,e)=>[[6,18,d,'Día'],[18,e,n,'Noche']];
const C=(p,k,s,b,ids)=>ids.map((id,i)=>({n:p+' '+(i+1),s,b,id}));
const S=[
 {n:'Angamos',code:'ANG',a:'Calle Pablo Neruda 110, Surquillo',i:'El ingreso es por la calle Pablo Neruda 110.',x:'Contamos con cochera.',map:'https://maps.app.goo.gl/xAHZH1SWSvkK4BJj7',
  c:[{n:'A1',s:'7x7',b:A(160,180,200),id:45},{n:'B3',s:'9x9',b:A(250,300,320),id:7},{n:'C2',s:'7x7',b:A(160,180,200),id:8},{n:'D4',s:'6x6',b:A(150,170,190),id:9}]},
 {n:'Marsano',code:'MAR',a:'Av. Tomás Marsano 1411, Surquillo',x:'No contamos con estacionamiento.',map:'https://maps.app.goo.gl/zs2WrQi59giRySvZ9',c:[{n:'MARSN',s:'7x7',b:B(120,140,23),id:10}]},
 {n:'Surco',code:'SUR',a:'Jr. Doña Delmira 228, Santiago de Surco',c:C('SURCO',2,'7x7',B(120,140,23),[18,17])},
 {n:'San Miguel',code:'SMG',a:'Av. De La Marina 3599, Urb. Maranga, San Miguel',c:C('SMG',4,'7x7',B(130,150,23),[35,34,33,32])},
 {n:'Labarthe',code:'LBT',a:'Av. México 2048, portón del estadio del Colegio Labarthe, La Victoria',c:C('LBT',4,'8x8',B(90,120,25),[39,38,37,36])},
 {n:'Gilda',code:'GIL',a:'Av. Vargas Machuca 211, Urb. Pamplona de San Juan, SJM',x:'Contamos con cochera.',p:{days:[0,1],from:18,price:100,start:'2026-01-03',end:'2026-12-31'},c:C('GILD',4,'7x7',B(100,120,25),[31,30,29,28])},
 {n:'Pachacútec',code:'PAC',a:'Av. De Los Héroes 921, Colegio Inca Pachacútec, SJM',x:'Contamos con cochera.',c:[{n:'PACH 1',s:'7x7',b:B(70,100,25),id:27},...C('PACH',4,'7x7',B(70,100,24),[27,26,25,24]).slice(1)]},
 {n:'Lurigancho',code:'SJL',a:'Calle Los Naranjos 160, Canto Grande, SJL',c:C('SJL',2,'6x6',B(50,80,24),[20,19])},
 {n:'Piura',code:'PIU',a:'Av. Don Bosco 2132, Piura',c:C('PIU',4,'7x7',B(40,90,24),[43,42,41,40])}
];
const MSG=[['saludo','Saludo'],['precio','Precio'],['separar','Separar'],['nohay','No hay'],['ticket','Ticket'],['ubicacion','Ubicación'],['recordatorio','Recordatorio'],['fijo','Horario fijo'],['gracias','Gracias'],['llamada','Llamada perdida']];

/* ---------- utilidades ---------- */
const DE=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],ME=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DS=['DOM','LUN','MAR','MIÉ','JUE','VIE','SÁB'],DL=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],MS=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const fmt=d=>`${DE[d.getDay()]}, ${String(d.getDate()).padStart(2,'0')} ${ME[d.getMonth()]}, ${d.getFullYear()}`;
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hl=h=>{const H=Math.floor(h)%24,m=h%1?':30':'';return (H%12||12)+m+(H<12?' am':' pm')};
const h24=h=>String(Math.floor(h)%24).padStart(2,'0')+(h%1?':30':':00');
const money=n=>Number.isInteger(n)?String(n):n.toFixed(2);
const sede=()=>S.find(x=>x.n===st.sede)||S[0];
const cache={};
async function day(d,s){const k=iso(d)+'|'+s.n;if(cache[k])return cache[k];
 const r=await fetch('/admin/reservations-calendar?'+new URLSearchParams({date:fmt(d),filter_courts:s.c.map(c=>c.id).join(',')}),{headers:{'X-Inertia':'true','X-Inertia-Version':ver,'X-Requested-With':'XMLHttpRequest'},credentials:'same-origin'});
 if(!r.ok)throw new Error('el sistema respondió '+r.status);
 const j=await r.json();const m={};
 j.props.list_data.items.courts.forEach(c=>c.hours.forEach(h=>{if(!('is_reserved' in h))return;const n=parseInt(h.time_start,10);const kk=n<6?n+24:n;(m[kk]=m[kk]||{})[c.court.name]=cell(h)}));
 return cache[k]=m;}
const num=v=>parseFloat(String(v||'0').replace(/,/g,''))||0;
function cell(h){
 if(h.is_blocked)return{t:'b',desc:(h.blocked_hour_data&&h.blocked_hour_data.description)||'Bloqueado'};
 if(!h.is_reserved)return{t:'f'};
 const R=(h.reserved_hours_data||[])[0]||{},P=R.reservation_payment_details||{};
 const pays=R.reservation_payments_data||{},tk=Object.keys(pays)[0]||'';
 const tot=num(P.formatted_gross_total_amount),paid=num(P.paid_amount_data&&P.paid_amount_data.formatted_payments_paid_amount),sal=num(P.pending_account_status_data&&P.pending_account_status_data.formatted_remaining_balance);
 return{t:'r',rid:R.reservation_id,name:(R.client&&R.client.full_name)||'Reservado',col:(R.account_status_data&&R.account_status_data.background_hex_color)||'#c9c9cf',tk,pm:tk&&pays[tk][0]?pays[tk][0].payment_method:'',tot,paid,sal,ini:R.formatted_time_start||'',fin:R.formatted_time_end||'',url:R.reservation_edit_route||'',n:(h.reserved_hours_data||[]).length}}
const isF=v=>v&&v.t==='f';
const pay=v=>v.t!=='r'?'':v.sal<=0?'ok':v.paid>0?'debe':'nada';
const shortN=n=>{const p=String(n).trim().split(/\s+/);return p.length>2?p[0]+' '+p[2]:p.join(' ')};
const lab=n=>/^[A-Z]\d$/.test(n)?n:(n.match(/\d+$/)||[n])[0];
function price(s,co,d,h,du){let tot=0,lab=[],promo=false;const w=d.getDay(),f=iso(d);
 for(let t=h;t<h+du-1e-9;t+=.5){const b=co.b.find(b=>t>=b[0]&&t<b[1]);if(!b)return null;let p=b[2],l=b[3];const P=s.p;
  if(P&&t>=P.from&&P.days.includes(w)&&f>=P.start&&f<=P.end){p=P.price;l='Promo';promo=true}
  tot+=p/2;if(!lab.includes(l))lab.push(l)}
 return{tot,lab,promo}}

/* ---------- estado ---------- */
let saved={};try{saved=JSON.parse(localStorage.getItem('l10-st')||'{}')}catch(e){}
const st={day:null,sede:S.some(s=>s.n===saved.sede)?saved.sede:'Angamos',off:0,sel:null,du:1,nom:'',cel:'',ad:'',pg:saved.pg||'Yape',tk:'',m:'precio',alt:[],other:null,week:null};
const save=()=>{try{localStorage.setItem('l10-st',JSON.stringify({sede:st.sede,pg:st.pg}))}catch(e){}};

/* ---------- interfaz ---------- */
const w=document.createElement('div');w.id='l10';
w.innerHTML=`<style>
#l10{position:fixed;inset:0;z-index:99999;background:#fff;color:#0b0b0c;font:14px/1.45 -apple-system,"SF Pro Text","Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased;display:flex;flex-direction:column}
#l10 *{box-sizing:border-box;min-width:0}
#l10 button,#l10 input,#l10 select,#l10 textarea{font:inherit;color:inherit}
#l10 button{cursor:pointer;border:0;background:none}
#l10 :focus-visible{outline:2px solid #0b0b0c;outline-offset:2px}
#l10 .top{display:flex;align-items:center;gap:20px;padding:14px 24px 0;border-bottom:1px solid #ececef}
#l10 .logo{font-weight:900;font-size:20px;letter-spacing:-.03em;padding-bottom:12px}
#l10 .logo i{font-style:normal;background:#b6f22e;border-radius:6px;padding:0 5px;margin-left:2px}
#l10 .tabs{display:flex;gap:2px;overflow-x:auto;flex:1;scrollbar-width:none}
#l10 .tabs button{flex:none;padding:8px 11px 12px;font-weight:600;color:#9a9aa0;border-bottom:2px solid transparent;white-space:nowrap}
#l10 .tabs button[aria-pressed=true]{color:#0b0b0c;border-color:#0b0b0c}
#l10 .xx{width:34px;height:34px;border-radius:50%;background:#f3f3f5;font-size:18px;margin-bottom:10px}
#l10 .main{flex:1;display:grid;grid-template-columns:minmax(0,1fr) 380px;overflow:hidden}
#l10 .cal{overflow:auto;padding:16px 20px 24px 24px}
#l10 .side{overflow:auto;border-left:1px solid #ececef;padding:18px 22px 24px;background:#fafafa}
@media(max-width:980px){#l10 .main{grid-template-columns:1fr;overflow:auto}#l10 .cal,#l10 .side{overflow:visible}#l10 .side{border-left:0;border-top:1px solid #ececef}}
#l10 .nav{display:flex;align-items:center;gap:6px;margin-bottom:10px}
#l10 .nav b{min-width:120px;text-align:center;font-weight:700}
#l10 .ar{width:32px;height:32px;border-radius:50%;background:#f3f3f5;font-size:16px}
#l10 .pill{padding:5px 12px;border-radius:999px;background:#f3f3f5;font-weight:600;font-size:13px}
#l10 .hint{margin-left:auto;color:#9a9aa0;font-size:12px;display:flex;align-items:center;gap:5px;flex-wrap:wrap}
#l10 .lg{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:24px;height:18px;border-radius:5px;font-size:10px;margin-left:8px;position:relative}
#l10 table{border-collapse:collapse;width:100%;table-layout:fixed}
#l10 th{font-size:11px;font-weight:700;letter-spacing:.05em;color:#9a9aa0;padding:4px 2px 8px;text-align:center}
#l10 th em{display:block;font-style:normal;font-size:19px;letter-spacing:-.02em;color:#0b0b0c}
#l10 .dh{width:100%;padding:2px 0;border-radius:10px;font-size:11px;font-weight:700;letter-spacing:.05em;color:#9a9aa0}
#l10 .dh:hover{background:#f3f3f5}
#l10 .o{background:#f3f3f5;color:#9a9aa0;font-weight:600}
#l10 .dayhd{display:flex;align-items:center;gap:8px;margin:0 0 12px}
#l10 .dayhd b{font-size:18px;text-transform:capitalize;margin-right:auto;margin-left:6px}
#l10 .ar[disabled]{opacity:.3;cursor:default}
#l10 th.t em{background:#b6f22e;border-radius:9px;width:34px;margin:0 auto}
#l10 td{padding:2px;border-top:1px solid #f3f3f5;height:40px;text-align:center}
#l10 td.h{width:56px;text-align:left;color:#9a9aa0;font-weight:600;font-size:12px;font-variant-numeric:tabular-nums}
#l10 .c{width:100%;height:34px;border-radius:8px;font-size:12px;font-weight:700;display:flex;flex-direction:column;justify-content:center;line-height:1.15}
#l10 .c small{font-size:10px;font-weight:500;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 3px}
#l10 .f{background:#b6f22e}#l10 .p{background:#fff;box-shadow:0 0 0 1.5px #b6f22e inset;font-weight:700;letter-spacing:.02em}
#l10 .x{color:#d4d4d8;cursor:default}
#l10 .f:hover,#l10 .p:hover{filter:brightness(.95)}
#l10 .on,#l10 .p.on{box-shadow:0 0 0 2px #0b0b0c inset}
#l10 .ms{padding:40px;text-align:center;color:#9a9aa0}
#l10 .wk td{height:58px;padding:3px 2px;vertical-align:top}
#l10 .cnt{font-size:11px;color:#8a8a92;text-align:left;padding:2px 3px 3px;white-space:nowrap}
#l10 .cnt b{color:#0b0b0c;font-weight:800}#l10 .cnt b.no{color:#b4b4ba;font-weight:600}
#l10 .cnt.past{opacity:.35}
#l10 .strip{display:flex;gap:3px;height:28px}
#l10 .strip.past{opacity:.25}
#l10 .k{flex:1;display:flex;align-items:center;justify-content:center;border-radius:7px;font-size:11px;white-space:nowrap;overflow:hidden;padding:0 2px;position:relative}
#l10 .kf{background:#dff6a0;color:#0b0b0c;font-weight:800}
#l10 .kr{background:transparent;color:#b4b4ba;font-weight:400;box-shadow:inset 0 0 0 1px #efeff1}
#l10 .kr.debe::after,#l10 .kr.nada::after{content:"";position:absolute;top:4px;right:4px;width:6px;height:6px;border-radius:50%;background:#e5484d}
#l10 .kr.nada{box-shadow:inset 0 0 0 1.2px #f0a0a2;color:#d13438}
#l10 .kb{background:repeating-linear-gradient(135deg,#f1f1f3 0 3px,#fff 3px 6px);color:#b4b4ba}
#l10 .k.on{box-shadow:0 0 0 2px #0b0b0c inset}
#l10 .kf:hover{filter:brightness(.94)}#l10 .kr:hover{background:#f6f6f7}
#l10 .stats{display:flex;gap:18px;margin:-4px 0 12px;color:#9a9aa0;font-size:13px}
#l10 .stats b{color:#0b0b0c;font-size:16px}
#l10 .dy td{height:66px;padding:3px;vertical-align:top}
#l10 .lc{text-align:left;padding:10px 6px!important;font-size:12px;color:#8a8a92}
#l10 .lc b{display:block;font-size:17px;font-weight:800;color:#0b0b0c;letter-spacing:-.02em}#l10 .lc b.no{font-size:14px;color:#b4b4ba}
#l10 .lc span{display:block}#l10 .lc.past{opacity:.35}
#l10 .ri{font-size:10px!important;font-weight:700;letter-spacing:.05em;opacity:.5!important}
#l10 .nm{text-transform:capitalize;white-space:normal!important;line-height:1.2;font-size:12.5px!important;font-weight:700!important}
#l10 .slot{display:flex;flex-direction:column;gap:4px;margin-bottom:6px}
#l10 .sl{display:grid;grid-template-columns:30px auto 1fr;align-items:center;gap:8px;text-align:left;padding:7px 8px;border-radius:10px;background:#fff;box-shadow:0 0 0 1px #ececef}
#l10 .sl span{color:#8a8a92;font-size:12px;text-align:right}
#l10 .sl.on{box-shadow:0 0 0 2px #0b0b0c}
#l10 .sl .lg{margin:0}
#l10 .guide p{margin:0 0 10px;color:#55555c;font-size:13px;line-height:1.5}
#l10 .guide .lg{margin:0 2px 0 0;vertical-align:-3px}
#l10 .blk{width:100%;height:60px;border-radius:10px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-align:left;padding:4px 10px;overflow:hidden;gap:1px}
#l10 .blk b{font-size:12px;font-weight:800;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#l10 .blk span{font-size:11px;font-weight:400;color:inherit;opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#l10 .blk>*{flex-shrink:0}
#l10 .br{overflow-y:auto!important;scrollbar-width:none}
#l10 .pg{white-space:nowrap}
#l10 .br span{white-space:normal!important;line-height:1.3}
#l10 .bf{background:#eefbc9;color:#0b0b0c;box-shadow:inset 3px 0 0 #9fdc12}
#l10 .bf b{font-size:13px}
#l10 .bf.past{opacity:.2}
#l10 .br{background:#fff;color:#0b0b0c;box-shadow:inset 3px 0 0 var(--sc),inset 0 0 0 1px #efeff1;justify-content:center;padding:6px 10px 6px 13px}
#l10 .br b{font-weight:700;text-transform:capitalize}
#l10 .br.past{opacity:.45}
#l10 .br.on{box-shadow:inset 3px 0 0 var(--sc),inset 0 0 0 2px #0b0b0c}
#l10 .pg{font-style:normal;font-size:10px;font-weight:600;border-radius:999px;padding:0 7px;margin-top:3px;line-height:16px}
#l10 .pg.ok{background:#f1f1f3;color:#55555c}
#l10 .pg.debe{background:#fdecec;color:#d13438}
#l10 .pg.nada{box-shadow:inset 0 0 0 1.5px #e5484d;color:#e5484d}
#l10 .bb{background:repeating-linear-gradient(135deg,#f1f1f3 0 4px,#fff 4px 8px);color:#9a9aa0;align-items:center;justify-content:center}
#l10 .rcard{background:#fff;border-radius:14px;padding:14px 16px;box-shadow:inset 5px 0 0 var(--sc),0 0 0 1px #ececef}
#l10 .rn{font-size:20px;font-weight:800;letter-spacing:-.02em;text-transform:capitalize}
#l10 dl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px;margin:12px 0 10px;font-size:13px}
#l10 dt{color:#9a9aa0}#l10 dd{margin:0;font-weight:600}
#l10 dd.debe,#l10 dd.nada{color:#e5484d}
#l10 .lbl{font-size:11px;font-weight:700;letter-spacing:.05em;color:#9a9aa0;margin:18px 0 8px}
#l10 .lbl:first-child{margin-top:0}
#l10 .big{font-size:44px;font-weight:900;letter-spacing:-.04em;line-height:1}
#l10 .sub{color:#55555c;margin-top:6px}
#l10 .tags{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
#l10 .tag{font-size:11px;font-weight:700;border-radius:999px;padding:2px 8px;background:#ececef}
#l10 .tag.g{background:#b6f22e}
#l10 .warn{color:#b42318;font-weight:600;margin-top:8px;font-size:13px}
#l10 .chips{display:flex;flex-wrap:wrap;gap:6px}
#l10 .chip{border:1px solid #e2e2e6;background:#fff;border-radius:999px;padding:6px 11px;font-weight:600;font-size:13px}
#l10 .chip small{font-weight:500;color:#9a9aa0;margin-left:3px}
#l10 .chip[aria-pressed=true]{background:#0b0b0c;border-color:#0b0b0c;color:#fff}
#l10 .chip[aria-pressed=true] small{color:#bdbdc4}
#l10 .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#l10 label{font-size:12px;color:#9a9aa0;font-weight:600}
#l10 input,#l10 select,#l10 textarea{display:block;width:100%;margin-top:3px;border:1px solid #e2e2e6;background:#fff;border-radius:10px;padding:8px 10px;font-size:15px;min-height:40px}
#l10 input:focus,#l10 select:focus,#l10 textarea:focus{outline:none;border-color:#0b0b0c}
#l10 textarea{min-height:190px;resize:vertical;font-size:14px;line-height:1.5}
#l10 .copy{width:100%;margin-top:8px;min-height:46px;border-radius:12px;background:#0b0b0c;color:#fff;font-weight:700;font-size:15px}
#l10 .copy.ok{background:#b6f22e;color:#0b0b0c}
#l10 .link{color:#0b0b0c;font-weight:600;text-decoration:underline;font-size:13px}

#l10 .wk td,#l10 .dy td{border-top:1px solid #f4f4f6}
#l10 .wk td{height:50px;padding:0}
#l10 .wc{width:100%;height:100%;min-height:48px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;text-align:left;padding:4px 8px;border-radius:8px;position:relative;gap:1px}
#l10 .wc:hover{background:#f7f7f8}
#l10 .wc .n{font-size:12.5px;font-weight:700;color:#0b0b0c;display:flex;align-items:center;gap:6px;white-space:nowrap}
#l10 .wc .w{font-size:11px;color:#9a9aa0;font-weight:400;padding-left:13px;letter-spacing:.02em}
#l10 .wc.full .n{color:#c4c4ca;font-weight:500}
#l10 .wc.past{display:block;padding:4px 8px;font-size:11px;color:#d4d4d8;text-align:left}
#l10 .wc.on{background:#f3f3f5;box-shadow:none}
#l10 .gd{display:inline-block;width:7px;height:7px;border-radius:50%;background:#7ccf00;flex:none}
#l10 .od{position:absolute;top:8px;right:8px;width:5px;height:5px;border-radius:50%;background:#e5484d}
#l10 .dy td{height:58px;padding:0}
#l10 .blk{height:auto!important;min-height:56px;border-radius:8px;padding:6px 10px!important;background:none!important;box-shadow:none!important;overflow:visible!important;justify-content:center!important}
#l10 .blk:hover{background:#f7f7f8!important}
#l10 .blk.on{background:#f3f3f5!important}
#l10 .bf b{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:#0b0b0c}
#l10 .bf span{color:#9a9aa0!important;opacity:1!important;padding-left:13px}
#l10 .bf.past{opacity:.15}
#l10 td[rowspan]{position:relative}
#l10 .br{border-left:2px solid var(--sc)!important;border-radius:0 8px 8px 0!important;padding-left:12px!important;height:100%!important}
#l10 .br .nm{font-size:12.5px!important}
#l10 .br span{color:#8a8a92!important;opacity:1!important;font-size:11px!important}
#l10 .pg{background:none!important;box-shadow:none!important;padding:0!important;margin-top:2px;font-size:11px;font-weight:600}
#l10 .pg.ok{color:#8a8a92}
#l10 .pg.debe,#l10 .pg.nada{color:#e5484d}
#l10 .bb{background:none!important;color:#c4c4ca}
#l10 .lc{border-left:1px solid #f4f4f6}
#l10 .lc b{font-size:15px!important}
#l10 .lg{box-shadow:none}
#l10 i.lg.kf{background:#7ccf00;width:8px;height:8px;border-radius:50%;font-size:0;margin:0 6px 0 2px}
#l10 i.lg.kr{background:none;box-shadow:inset 0 0 0 1px #d4d4d8;width:8px;height:8px;border-radius:50%;font-size:0;margin:0 6px 0 2px}
#l10 i.lg.kr.debe,#l10 i.lg.kr.nada{background:#e5484d;box-shadow:none}
#l10 i.lg.kb{width:8px;height:8px;border-radius:50%;font-size:0;margin:0 6px 0 2px;background:repeating-linear-gradient(135deg,#d4d4d8 0 2px,#fff 2px 4px)}
#l10 .sl{box-shadow:none;background:none;border-bottom:1px solid #f0f0f2;border-radius:0;grid-template-columns:16px auto 1fr}
#l10 .sl.on{background:#f3f3f5;border-radius:8px}
</style>
<div class="top"><div class="logo">LA<i>10</i></div><div class="tabs" id="l10t"></div><button class="xx" data-k="x" aria-label="Cerrar">×</button></div>
<div class="main"><div class="cal"><div class="nav"><button class="ar" data-k="p" aria-label="Semana anterior">‹</button><b id="l10r"></b><button class="ar" data-k="n" aria-label="Semana siguiente">›</button><button class="pill" data-k="h">Hoy</button><span class="hint"><i class="lg kf"></i>Libre <i class="lg kr"></i>Reservado <i class="lg kr debe"></i>Debe saldo</span></div><div id="l10g"></div></div>
<div class="side" id="l10s"></div></div>`;
document.body.appendChild(w);
const $=s=>w.querySelector(s);

let seq=0;
async function load(){
 const my=++seq;st.week=null;st.sel=null;st.other=null;st.alt=[];
 const t0=new Date();t0.setHours(0,0,0,0);
 const ds=Array.from({length:7},(_,i)=>{const d=new Date(t0);d.setDate(t0.getDate()+st.off*7+i);return d});
 $('#l10r').textContent=`${ds[0].getDate()} ${MS[ds[0].getMonth()]} – ${ds[6].getDate()} ${MS[ds[6].getMonth()]}`;
 $('#l10g').innerHTML='<p class="ms">Cargando…</p>';side();
 try{const data=await Promise.all(ds.map(d=>day(d,sede())));if(my!==seq)return;st.week={ds,data,t0};grid()}
 catch(e){if(my===seq)$('#l10g').innerHTML='<p class="ms">No pude leer el calendario ('+esc(e.message)+'). Revisa que tu sesión siga abierta.</p>'}
}
function tabs(){$('#l10t').innerHTML=S.map(s=>`<button data-s="${esc(s.n)}" aria-pressed="${s.n===st.sede}">${esc(s.n)}</button>`).join('')}
function grid(){
 const W=st.week;if(!W)return;const s=sede(),now=new Date();
 if(st.day!=null)return dayGrid(W,s,now);
 const H=[...new Set(W.data.flatMap(m=>Object.keys(m).map(Number)))].sort((a,b)=>a-b);
 let h='<table class="wk"><thead><tr><th style="width:56px"></th>'+W.ds.map((d,i)=>`<th class="${d.getTime()===W.t0.getTime()?'t':''}"><button class="dh" data-day="${i}" title="Ver cancha por cancha">${DS[d.getDay()]}<em>${d.getDate()}</em></button></th>`).join('')+'</tr></thead><tbody>';
 for(const k of H){h+=`<tr><td class="h">${hl(k)}</td>`;
  W.ds.forEach((d,i)=>{const m=W.data[i][k];const t=new Date(d);t.setHours(k,0,0,0);
   if(!m){h+='<td></td>';return}
   const past=t<now;
   const L=s.c.filter(c=>m[c.n]),F=L.filter(c=>isF(m[c.n])),R=L.filter(c=>m[c.n].t==='r');
   const owe=R.some(c=>pay(m[c.n])!=='ok');
   const on=st.sel&&st.sel.i===i&&st.sel.k===k?' on':'';
   const tip=L.map(c=>{const v=m[c.n];return c.n+': '+(v.t==='f'?'libre':v.t==='b'?'bloqueada':v.name+(pay(v)==='ok'?' (pagado)':pay(v)==='debe'?' (debe S/ '+money(v.sal)+')':' (sin pago)'))}).join('\n');
   if(past){h+=`<td><span class="wc past">${F.length?F.length+' libre'+(F.length>1?'s':''):'—'}</span></td>`;return}
   if(!F.length){h+=`<td><button class="wc full${on}" data-i="${i}" data-h="${k}" data-cc="${esc(L[0].n)}" title="${esc(tip)}"><span class="n">Lleno</span>${owe?'<i class="od"></i>':''}</button></td>`;return}
   h+=`<td><button class="wc${on}" data-i="${i}" data-h="${k}" data-cc="${esc(F[0].n)}" title="${esc(tip)}"><span class="n"><i class="gd"></i>${L.length===1?'Libre':F.length===L.length?'Todas libres':F.length+' de '+L.length+' libres'}</span>${L.length>1&&F.length<L.length?`<span class="w">${esc(F.map(c=>lab(c.n)).join(' · '))}</span>`:''}${owe?'<i class="od" title="Hay saldo pendiente"></i>':''}</button></td>`});
  h+='</tr>'}
 $('#l10g').innerHTML=H.length?h+'</tbody></table>':'<p class="ms">Sin horarios para esta sede.</p>';
}
function dayGrid(W,s,now){
 const i=st.day,d=W.ds[i],m0=W.data[i];
 const H=Object.keys(m0).map(Number).sort((a,b)=>a-b);
 let h=`<div class="dayhd"><button class="pill" data-k="w">‹ Semana</button><b>${DL[d.getDay()]} ${d.getDate()} ${MS[d.getMonth()]}</b><button class="ar" data-k="dp" aria-label="Día anterior"${i===0?' disabled':''}>‹</button><button class="ar" data-k="dn" aria-label="Día siguiente"${i===6?' disabled':''}>›</button></div>`;
 const free=H.reduce((a,k)=>a+s.c.filter(c=>isF(m0[k][c.n])).length,0),res=new Set();H.forEach(k=>s.c.forEach(c=>{const v=m0[k][c.n];v&&v.t==='r'&&res.add(v.rid)}));
 h+=`<div class="stats"><span><b>${free}</b> horas libres</span><span><b>${res.size}</b> reservas</span></div>`;
 h+='<table class="dy"><thead><tr><th style="width:56px"></th>'+s.c.map(c=>`<th>${esc(c.s)}<em>${esc(c.n)}</em></th>`).join('')+'<th style="width:78px">LIBRES</th></tr></thead><tbody>';const RH=66;
 const skip={};
 H.forEach((k,ri)=>{const m=m0[k];const t=new Date(d);t.setHours(k,0,0,0);const past=t<now;h+=`<tr><td class="h">${hl(k)}</td>`;
  s.c.forEach(c=>{if(skip[c.n]>0){skip[c.n]--;return}
   const v=m[c.n];const on=st.sel&&st.sel.i===i&&st.sel.k===k&&st.sel.c===c.n?' on':'';
   if(!v){h+='<td></td>';return}
   if(v.t==='f'){const r=price(s,c,d,k,1);h+=past?'<td><div class="blk bf past" style="height:'+(RH-6)+'px"></div></td>':`<td><button class="blk bf${on}" style="height:${RH-6}px" data-i="${i}" data-h="${k}" data-cc="${esc(c.n)}"><b><i class="gd"></i>Libre</b><span>S/ ${r?money(r.tot):'—'}${r?' · '+r.lab.join(', ').toLowerCase():''}</span></button></td>`;return}
   let n=1;if(v.t==='r'){while(ri+n<H.length){const nx=m0[H[ri+n]][c.n];if(nx&&nx.t==='r'&&nx.rid===v.rid)n++;else break}}
   skip[c.n]=n-1;
   if(v.t==='b'){h+=`<td rowspan="${n}"><div class="blk bb" style="height:${n*RH-6}px"><b>Bloqueado</b><span>${esc(v.desc)}</span></div></td>`;return}
   const pp=pay(v);
   h+=`<td rowspan="${n}"><button class="blk br ${pp}${past?' past':''}${on}" style="height:${n*RH-6}px;--sc:${esc(v.col)}" data-i="${i}" data-h="${k}" data-cc="${esc(c.n)}">
     <b class="nm">${esc(v.name.toLowerCase())}</b>
     <span>${esc(v.ini&&v.fin?v.ini+' – '+v.fin:hl(k))}${v.tk?' · '+esc(v.tk):''}${v.pm?' · '+esc(v.pm):''}</span>
     ${pp==='ok'?`<i class="pg ok">Pagado S/ ${money(v.paid)}</i>`:pp==='debe'?`<i class="pg debe">Debe S/ ${money(v.sal)} de S/ ${money(v.tot)}</i>`:`<i class="pg nada">Sin pago · S/ ${money(v.tot)}</i>`}</button></td>`});
  {const tot=s.c.filter(c=>m[c.n]).length,nf=s.c.filter(c=>isF(m[c.n])).length;h+=`<td class="lc${past?' past':''}">${nf===0?'<b class="no">Lleno</b>':`<b>${nf}</b> de ${tot}`}<span>${tot-nf} ocupada${tot-nf===1?'':'s'}</span></td>`}
  h+='</tr>'});
 $('#l10g').innerHTML=H.length?h+'</tbody></table>':'<p class="ms">Sin horarios para este día.</p>';
}
function freeAt(i,k){const m=st.week&&st.week.data[i][k]||{};return sede().c.filter(c=>isF(m[c.n]))}
function at(i,k,n){const m=st.week&&st.week.data[i][k];return m&&m[n]}
function cur(){const s=sede();if(!st.sel)return null;const co=s.c.find(c=>c.n===st.sel.c);const d=st.week.ds[st.sel.i];return{s,co,d,k:st.sel.k}}
function freeRun(i,k,n,du){for(let t=k;t<k+du-1e-9;t+=1){const m=st.week.data[i][Math.floor(t)];if(!m||!isF(m[n]))return false}return true}
function msg(){
 const x=cur(),N=st.nom.trim(),hola=N?', '+N:'';
 const s=sede();
 if(st.m==='saludo')return`¡Hola${hola}! 😊 Gracias por escribir a *Cancha La 10* ⚽\nCon gusto le ayudo. ¿Para qué día, a qué hora y cuántos jugadores serían?`;
 if(st.m==='llamada')return`¡Hola! Vimos que nos llamó y no pudimos contestar, mil disculpas 🙏 ¿En qué le podemos ayudar?`;
 if(st.m==='gracias')return`¡Hola${hola}! Gracias por jugar con nosotros en *La 10* ⚽ ¿Qué tal estuvo todo?\nCuando quieran volver, con gusto les separo su horario 😊`;
 if(st.m==='ubicacion')return`📍 Nuestra sede *${s.n}* está en ${s.a}.${s.i?'\n'+s.i:''}${s.x?'\n'+s.x:''}${s.map?'\n'+s.map:''}`;
 if(!x||!x.co)return st.m==='nohay'&&x?nohay(x):'Elige una hora libre en el calendario.';
 const r=price(x.s,x.co,x.d,x.k,st.du),tot=r?r.tot:0,ad=parseFloat(st.ad)||0,sal=Math.max(tot-ad,0);
 const fl=`${DL[x.d.getDay()]} ${x.d.getDate()} de ${['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][x.d.getMonth()]}`;
 const hi=hl(x.k),hf=hl(x.k+st.du);
 switch(st.m){
 case'precio':return`Le comento 😊\n📍 *${x.s.n}* · cancha *${x.co.n}* (${x.co.s})\n📅 ${fl} · de ${hi} a ${hf}\n💰 *S/ ${money(tot)}*${r&&r.promo?' (precio de promoción)':''}\n\n¿Se la separo?`;
 case'separar':return`Para asegurar su horario solo necesita un adelanto de *S/ ${st.ad||'___'}* por ${st.pg}. Apenas me envíe la captura del pago, se lo confirmo ✅`;
 case'nohay':return nohay(x);
 case'ticket':return`🎟️TICKET DE RESERVA #: ${st.tk||'___'}\n\n✅RESERVA CONFIRMADA A NOMBRE DE: ${(N||'___').toUpperCase()}\n\n📍SEDE: ${x.s.n.toUpperCase()}\n\n📆DIA: ${String(x.d.getDate()).padStart(2,'0')}/${String(x.d.getMonth()+1).padStart(2,'0')}\n\n⏰HORA: ${h24(x.k)} a ${h24(x.k+st.du)}\n\n⚽CAMPO: ${x.co.n}\n\n💰TOTAL: S/ ${money(tot)}${ad?` · ADELANTO: S/ ${money(ad)} · SALDO: S/ ${money(sal)}`:''}\n\n1. INFORMAR A TODO SU EQUIPO EL NOMBRE DE SU RESERVA PARA EL INGRESO.\n2. ENTREGAMOS UN JUEGO DE CAMISETAS, EN CASO DESEE RESERVARLOS SOLICITARLO POR ESTE MEDIO CON ANTICIPACION (SI LO SOLICITA EL MISMO DIA NO SE LE ENTREGARA).`;
 case'recordatorio':return`Buenos días${hola} 😊 Le recordamos su reserva de hoy en *${x.s.n}*, cancha ${x.co.n}, de ${hi} a ${hf}.${sal>0&&ad?` El saldo a pagar es S/ ${money(sal)}.`:''} ¡Le esperamos! ⚽`;
 case'fijo':return`Si juegan seguido, le puedo dejar los *${DL[x.d.getDay()]}* de ${hi} a ${hf} como horario fijo todas las semanas, así ya tiene su cancha asegurada. ¿Le interesa? 😉`;
 }return''}
function nohay(x){const hi=hl(x.k);const L=st.alt.map(a=>`• ${a}`);
 return`Lamentablemente a las ${hi} ya no tengo esa cancha 🙏 Pero le puedo ofrecer:\n${L.length?L.join('\n'):'• (elige opciones abajo)'}\n\n¿Le funciona alguna?`}
function altOptions(){const x=cur();if(!x)return[];const out=[],s=x.s;
 freeAt(st.sel.i,x.k).filter(c=>!x.co||c.n!==x.co.n).forEach(c=>{const r=price(s,c,x.d,x.k,st.du);r&&out.push(`${s.n}, cancha ${c.n} (${c.s}) a las ${hl(x.k)} · S/ ${money(r.tot)}`)});
 const co=x.co||s.c[0];[-2,-1,1,2].forEach(dh=>{const k=x.k+dh;if(freeAt(st.sel.i,k).some(c=>c.n===co.n)){const r=price(s,co,x.d,k,st.du);r&&out.push(`${s.n}, cancha ${co.n} a las ${hl(k)} · S/ ${money(r.tot)}`)}});
 (st.other||[]).forEach(o=>out.push(o));return out}
async function loadOther(){const x=cur();if(!x)return;st.other=['…'];side();
 const res=[];await Promise.all(S.filter(s=>s.n!==x.s.n).map(async s=>{try{const m=await day(x.d,s);const mm=m[x.k]||{};const fc=s.c.filter(c=>isF(mm[c.n]));if(fc.length){const r=price(s,fc[0],x.d,x.k,st.du);r&&res.push(`${s.n} a las ${hl(x.k)}: ${fc.map(c=>c.n).join(', ')} (${[...new Set(fc.map(c=>c.s))].join('/')}) · S/ ${money(r.tot)}`)}}catch(e){}}));
 st.other=S.map(z=>res.find(t=>t.startsWith(z.n+' a las'))).filter(Boolean);side()}
function slot(i,k){const s=sede(),m=st.week.data[i][k]||{};const L=s.c.filter(c=>m[c.n]);const nf=L.filter(c=>isF(m[c.n])).length;const d=st.week.ds[i];
 return`<div class="lbl">A LAS ${hl(k).toUpperCase()} EN ${s.n.toUpperCase()} · ${nf} DE ${L.length} LIBRES</div><div class="slot">`+L.map(c=>{const v=m[c.n],pp=pay(v);const r=price(s,c,d,k,1);
  return v.t==='f'?`<button class="sl${st.sel.c===c.n?' on':''}" data-i="${i}" data-h="${k}" data-cc="${esc(c.n)}"><i class="lg kf">${esc(lab(c.n))}</i><b>Libre</b><span>${esc(c.s)} · S/ ${r?money(r.tot):'—'}</span></button>`
  :v.t==='b'?`<div class="sl"><i class="lg kb">${esc(lab(c.n))}</i><b>Bloqueado</b><span>${esc(v.desc)}</span></div>`
  :`<button class="sl${st.sel.c===c.n?' on':''}" data-i="${i}" data-h="${k}" data-cc="${esc(c.n)}"><i class="lg kr ${pp}">${esc(lab(c.n))}</i><b class="nm">${esc(v.name.toLowerCase())}</b><span>${esc(v.ini&&v.fin?v.ini+' a '+v.fin:'')} · ${pp==='ok'?'Pagado':pp==='debe'?'Debe S/ '+money(v.sal):'Sin pago'}</span></button>`}).join('')+'</div>'}
function side(){
 const x=cur();let h='';
 if(!x){h+=`<div class="lbl">CÓMO LEER EL CALENDARIO</div><div class="guide">
 <p><i class="lg kf"></i><b>Punto verde:</b> hay canchas libres. Debajo ves cuáles (A1 · B3…).</p>
 <p><b>Lleno</b> en gris: no queda ninguna a esa hora.</p>
 <p><i class="lg kr debe"></i><b>Punto rojo</b> en la esquina: alguna reserva de esa hora debe saldo.</p>
 <p>Pasa el mouse sobre una hora para ver <b>quién tiene cada cancha</b>.</p>
 <p>Toca el <b>día</b> (ej. JUE 17) para verlo cancha por cancha: nombre, horario, ticket y pago.</p></div>`}
 else if(at(st.sel.i,x.k,st.sel.c)&&at(st.sel.i,x.k,st.sel.c).t==='r'){const v=at(st.sel.i,x.k,st.sel.c),pp=pay(v);
  h+=slot(st.sel.i,x.k)+`<div class="lbl">${DS[x.d.getDay()]} ${x.d.getDate()} ${MS[x.d.getMonth()]} · ${esc(st.sel.c)}</div><div class="rcard" style="--sc:${esc(v.col)}"><div class="rn">${esc(v.name.toLowerCase())}</div><div class="sub">${esc(v.ini&&v.fin?v.ini+' – '+v.fin:hl(x.k))}</div>
  <dl><dt>Ticket</dt><dd>${esc(v.tk||'—')}</dd><dt>Total</dt><dd>S/ ${money(v.tot)}</dd><dt>Pagado</dt><dd>S/ ${money(v.paid)}${v.pm?' · '+esc(v.pm):''}</dd><dt>Saldo</dt><dd class="${pp}">${pp==='ok'?'Pagado ✓':'S/ '+money(v.sal)}</dd></dl>${v.url?`<a class="link" href="${esc(v.url)}" target="_blank" rel="noopener">Abrir reserva en el sistema ↗</a>`:''}</div><p class="sub" style="margin-top:10px">Para recordatorio o gracias, elige el mensaje abajo.</p>`}
 else{const fr=freeAt(st.sel.i,x.k);
  h+=slot(st.sel.i,x.k)+`<div class="lbl">${DS[x.d.getDay()]} ${x.d.getDate()} ${MS[x.d.getMonth()]} · ${hl(x.k)}</div><div class="chips">${x.s.c.map(c=>{const f=fr.some(z=>z.n===c.n);return f?`<button class="chip" data-c="${esc(c.n)}" aria-pressed="${x.co&&x.co.n===c.n}">${esc(c.n)}<small>${c.s}</small></button>`:''}).join('')||'<span class="sub">Sin canchas libres</span>'}</div>`;
  if(x.co){const r=price(x.s,x.co,x.d,x.k,st.du);
   h+=`<div style="margin-top:16px">${r?`<div class="big">S/ ${money(r.tot)}</div><div class="sub">${esc(x.s.n)} · ${esc(x.co.n)} (${x.co.s}) · ${hl(x.k)} a ${hl(x.k+st.du)}</div><div class="tags">${r.lab.map(l=>`<span class="tag${l==='Promo'?' g':''}">${l}</span>`).join('')}</div>`:'<div class="warn">Fuera del horario de la cancha.</div>'}${r&&!freeRun(st.sel.i,x.k,x.co.n,st.du)?'<div class="warn">Ojo: la cancha no está libre todo ese tiempo.</div>':''}</div>`}}
 h+=`<div class="lbl">CLIENTE</div><div class="grid">
 <label>Nombre<input id="l10nom" value="${esc(st.nom)}" autocomplete="off"></label>
 <label>Celular<input id="l10cel" value="${esc(st.cel)}" inputmode="tel" autocomplete="off"></label>
 <label>Duración<select id="l10du">${[1,1.5,2,3].map(v=>`<option value="${v}"${v===st.du?' selected':''}>${v===1?'1 hora':v===1.5?'1 h 30':v+' horas'}</option>`).join('')}</select></label>
 <label>Adelanto S/<input id="l10ad" value="${esc(st.ad)}" inputmode="decimal" autocomplete="off"></label>
 <label>Pago<select id="l10pg">${['Yape','Plin','Transferencia','Efectivo'].map(v=>`<option${v===st.pg?' selected':''}>${v}</option>`).join('')}</select></label>
 <label>N° ticket (sistema)<input id="l10tk" value="${esc(st.tk)}" placeholder="${sede().code==='ANG'?'ANG':'…'}-2026-" autocomplete="off"></label></div>`;
 h+=`<div class="lbl">MENSAJE</div><div class="chips">${MSG.map(([k,l])=>`<button class="chip" data-m="${k}" aria-pressed="${k===st.m}">${l}</button>`).join('')}</div>`;
 if(st.m==='nohay'&&x){const o=altOptions();
  h+=`<div class="lbl">OFRECER</div><div class="chips">${o.filter(a=>a!=='…').map(a=>`<button class="chip" data-a="${esc(a)}" aria-pressed="${st.alt.includes(a)}" style="text-align:left">${esc(a)}</button>`).join('')||'<span class="sub">Nada libre cerca en esta sede.</span>'}</div>
  <p style="margin:8px 0 0">${st.other&&st.other[0]==='…'?'<span class="sub">Buscando en otras sedes…</span>':st.other?(st.other.length?'':'<span class="sub">No hay canchas libres en otras sedes a esa hora.</span>'):'<button class="link" data-k="o">Buscar en otras sedes a la misma hora</button>'}</p>`}
 h+=`<textarea id="l10txt" style="margin-top:12px" aria-label="Mensaje">${esc(msg())}</textarea><button class="copy" data-k="c">Copiar mensaje</button>`;
 $('#l10s').innerHTML=h;
}
function refresh(){grid();side()}
async function copy(btn){const t=$('#l10txt').value;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=$('#l10txt');a.select();try{ok=document.execCommand('copy')}catch(_){}}
 if(btn){btn.textContent=ok?'Copiado ✓  ·  pégalo en WhatsApp':'Selecciónalo y copia con Cmd + C';btn.classList.toggle('ok',ok)}}

w.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.s){st.sede=d.s;save();tabs();load()}
 else if(d.day!==undefined){st.day=+d.day;grid()}
 else if(d.k==='w'){st.day=null;grid()}
 else if(d.k==='dp'||d.k==='dn'){st.day=Math.min(6,Math.max(0,st.day+(d.k==='dn'?1:-1)));grid()}
 else if(d.i!==undefined){const i=+d.i,k=+d.h;const fr=freeAt(i,k);const v=d.cc&&at(i,k,d.cc);if(v&&v.t==='r'){st.sel={i,k,c:d.cc};st.nom=shortN(v.name).split(' ')[0].replace(/^./,c=>c)+'';st.nom=st.nom.charAt(0)+st.nom.slice(1).toLowerCase();st.tk=v.tk;st.du=Math.max(1,(parseInt(v.fin)||k+1)-(parseInt(v.ini)||k)||1);if(!['recordatorio','gracias','ubicacion','ticket','fijo'].includes(st.m))st.m='recordatorio';refresh();return}
 const keep=d.cc?fr.find(c=>c.n===d.cc):st.sel&&fr.find(c=>c.n===st.sel.c);st.sel={i,k,c:keep?keep.n:(fr[0]&&fr[0].n)};st.other=null;st.alt=[];if(['saludo','llamada','recordatorio','gracias'].includes(st.m))st.m='precio';refresh()}
 else if(d.c){st.sel.c=d.c;st.alt=[];side()}
 else if(d.m){st.m=d.m;side();copy($('#l10 .copy'))}
 else if(d.a){st.alt=st.alt.includes(d.a)?st.alt.filter(z=>z!==d.a):[...st.alt,d.a];side()}
 else if(d.k==='x')w.remove();
 else if(d.k==='p'){st.off--;load()}else if(d.k==='n'){st.off++;load()}else if(d.k==='h'){st.off=0;load()}
 else if(d.k==='o')loadOther();
 else if(d.k==='c')copy(b);
});
w.addEventListener('input',e=>{const id=e.target.id;const map={l10nom:'nom',l10cel:'cel',l10ad:'ad',l10tk:'tk'};
 if(map[id]){st[map[id]]=e.target.value;$('#l10txt').value=msg()}});
w.addEventListener('change',e=>{const id=e.target.id;
 if(id==='l10du'){st.du=parseFloat(e.target.value);side()}
 if(id==='l10pg'){st.pg=e.target.value;save();$('#l10txt').value=msg()}});
document.addEventListener('keydown',function k(e){if(!document.getElementById('l10')){document.removeEventListener('keydown',k);return}if(e.key==='Escape')w.remove()});
tabs();load();
})();
