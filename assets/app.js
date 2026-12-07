{
const LBM=[['pcc','LB PCC','PCC (per-connection-classifier)'],['nth','LB NTH','NTH (koneksi bergiliran)'],['ecmp','ECMP','ECMP (route multi-gateway)']];
const cl=v=>v&&typeof v=='object'?JSON.parse(JSON.stringify(v)):v;
const QT=[['pcq','PCQ: bagi rata per IP'],['default-small','default-small: FIFO kecil (bawaan)'],['default','default: pfifo (bawaan)'],['sfq','SFQ: adil per koneksi'],['red','RED: buang dini saat padat'],['fq-codel','FQ-CoDel: latensi rendah (v7)'],['cake','CAKE: modern, adil (v7)']];
const TZ=['Asia/Jakarta','Asia/Makassar','Asia/Jayapura','Asia/Seoul'];
const M=[
{id:'basic',name:'Dasar',desc:'Identity, jam, WAN, bridge LAN, DHCP server, DNS dan NAT.',on:true,f:[
 ['identity','Nama router (identity)','text','Router-RTRW'],
 ['tz','Zona waktu','sel','Asia/Jakarta',TZ],
 ['wan_type','Tipe WAN','sel','dhcp',[['dhcp','DHCP client (dari modem)'],['static','IP statis'],['pppoe','PPPoE client']]],
 ['wan_if','Interface WAN','text','ether1'],
 ['wan_ip','IP WAN / CIDR','text','192.168.1.2/24','',s=>s.wan_type=='static'],
 ['wan_gw','Gateway WAN','text','192.168.1.1','',s=>s.wan_type=='static'],
 ['pp_user','User PPPoE ISP','text','','',s=>s.wan_type=='pppoe'],
 ['pp_pass','Password PPPoE ISP','text','','',s=>s.wan_type=='pppoe'],
 ['lan_br','Nama bridge LAN','text','bridge-lan'],
 ['lan_ports','Port masuk bridge','list','ether2,ether3',{add:'Tambah port',ph:'ether4'}],
 ['lan_ip','IP LAN / CIDR','text','192.168.88.1/24'],
 ['dns','DNS server','text','8.8.8.8,1.1.1.1'],
 ['dhcp','Buat DHCP server di LAN','chk',true],
 ['nat','NAT masquerade ke WAN','chk',true]]},
{id:'ipaddr',name:'IP Address',desc:'Tambah IP ke interface: ether, bridge, VLAN, atau lainnya.',on:false,f:[
 ['items','Daftar IP address','cards',[{address:'192.168.10.1/24',interface:'ether3',comment:'LAN-2'}],{add:'Tambah IP',title:'IP',cols:[['address','Address/CIDR','192.168.20.1/24'],['interface','Interface','ether4','ifc'],['comment','Komentar','opsional','w']]}]]},
{id:'route',name:'IP Route',desc:'Route statis: tujuan, gateway, distance, check-gateway dan routing table.',on:false,f:[
 ['items','Daftar route','cards',[{dst:'0.0.0.0/0',gw:'192.168.1.1',dist:'1',check:'ping',table:'',src:'',comment:'default ISP'}],{add:'Tambah route',title:'Route',cols:[['dst','Dst. address','10.20.0.0/24'],['gw','Gateway','IP atau ether1','ifc'],['dist','Distance','1','num'],['check','Check gateway','','sel',[['','Tidak'],['ping','ping'],['arp','arp'],['bfd','bfd']]],['table','Routing table','main'],['src','Pref. source','opsional'],['comment','Komentar','opsional','w']]}]]},
{id:'pppoe',name:'PPPoE Server',desc:'Pool, profil paket, server PPPoE, akun pelanggan massal, dan profil isolir.',on:true,f:[
 ['srv_if','Interface PPPoE server','text','ether4','Bisa juga bridge atau VLAN'],
 ['local','Local address (gateway)','text','10.10.10.1'],
 ['ranges','Range pool pelanggan','text','10.10.10.2-10.10.10.254'],
 ['dns','DNS untuk pelanggan','text','8.8.8.8,1.1.1.1'],
 ['mtu','MTU/MRU PPPoE','num',1480,'Umumnya 1480'],
 ['profiles','Profil paket','rows','PAKET-10M,10M/10M\nPAKET-20M,20M/20M\nPAKET-30M,30M/30M',{cols:[['Nama paket','PAKET-50M'],['Upload/Download','50M/50M']],add:'Tambah paket'}],
 ['gen','Buat akun pelanggan massal','chk',true],
 ['prefix','Awalan username','text','plg','',s=>s.gen],
 ['start','Nomor awal','num',1,'',s=>s.gen],
 ['count','Jumlah akun','num',10,'',s=>s.gen],
 ['digits','Jumlah digit nomor','num',3,'',s=>s.gen],
 ['prof','Profil untuk akun','text','PAKET-10M','',s=>s.gen],
 ['pwmode','Password','sel','random',[['random','Acak 8 karakter'],['same','Sama dengan username'],['fixed','Satu password untuk semua']],'',s=>s.gen],
 ['pwfixed','Password tetap','text','12345678','',s=>s.gen&&s.pwmode=='fixed'],
 ['isolir','Buat profil ISOLIR','chk',true],
 ['iso_ranges','Range pool isolir','text','10.99.99.2-10.99.99.254','',s=>s.isolir],
 ['iso_redir','Redirect HTTP isolir ke (IP:port)','text','','Kosongkan jika tanpa halaman isolir',s=>s.isolir]]},
{id:'hotspot',name:'Hotspot',desc:'Server hotspot, profil user, dan voucher acak.',on:false,f:[
 ['ifc','Interface hotspot','text','ether5','Jangan dimasukkan ke bridge lain'],
 ['ip','IP hotspot / CIDR','text','172.16.0.1/22'],
 ['dns_name','DNS name halaman login','text','login.wifi'],
 ['dns','DNS server','text','8.8.8.8,1.1.1.1'],
 ['profiles','Profil user','rows','1JAM,2M/2M,1\nHARIAN,3M/3M,1\nMINGGUAN,5M/5M,2',{cols:[['Nama','BULANAN'],['Rate','10M/10M'],['Shared','1',1]],add:'Tambah profil'}],
 ['vcount','Jumlah voucher','num',20],
 ['vlen','Panjang kode','num',6],
 ['charset','Karakter kode','sel','num',[['num','Angka'],['up','Huruf besar'],['mix','Huruf + angka']]],
 ['vprefix','Awalan kode','text',''],
 ['vprof','Profil voucher','text','1JAM'],
 ['uptime','Batas waktu (limit-uptime)','text','1h','Contoh: 1h, 1d, 7d'],
 ['vmode','Mode login','sel','same',[['same','Username = password'],['diff','Username dan password beda']]],
 ['price','Harga di kartu voucher','text','Rp3.000','Hanya untuk cetak voucher']]},
{id:'lb',name:'Load Balance',desc:'Bagi koneksi ke beberapa ISP dengan PCC, NTH atau ECMP, plus failover.',on:false,f:[
 ['method','Metode','sel','pcc',LBM.map(x=>[x[0],x[2]])],
 ['wans','WAN','rows','ether1,192.168.1.1,1\nether2,192.168.2.1,1',{cols:[['Interface','ether3',0,'ifc'],['Gateway','192.168.3.1'],['Bobot','1',1]],add:'Tambah WAN',hint:'Bobot 2 = dapat jatah koneksi 2x. Gateway harus IP.'}],
 ['local','Subnet lokal (tidak di-balance)','list','10.0.0.0/8,172.16.0.0/12,192.168.0.0/16',{add:'Tambah IP',ph:'100.64.0.0/10',hint:'IP tujuan jaringan sendiri: LAN, VLAN, pool PPPoE/hotspot. Tambah 100.64.0.0/10 jika lewat Tailscale/CGNAT.'},s=>s.method!='ecmp'],
 ['cls','Classifier PCC','sel','both-addresses-and-ports',['both-addresses-and-ports','both-addresses','src-address','src-address-and-port'],s=>s.method=='pcc'],
 ['failover','Route failover di tabel main','chk',true,'',s=>s.method!='ecmp']]},
{id:'fw',name:'Firewall',desc:'Proteksi router dari WAN, matikan layanan tak terpakai.',on:true,f:[
 ['wan','Interface WAN tambahan','list','',{add:'Tambah WAN',ph:'pppoe-out2',hint:'WAN dari modul Dasar dan Load Balance otomatis ikut. Isi jika ada WAN lain.'}],
 ['lan','Interface LAN','list','bridge-lan',{add:'Tambah LAN',ph:'vlan10',hint:'Untuk neighbor dan MAC-winbox'}],
 ['mgmt','Port management dibuka dari WAN','text','','Contoh: 8291. Kosongkan = tertutup'],
 ['winbox','Port Winbox','num',8291],
 ['dropdns','Blok DNS dari WAN (anti open resolver)','chk',true],
 ['dropwan','Drop semua input lain dari WAN','chk',true],
 ['fwd','Drop koneksi baru dari WAN (kecuali dst-nat)','chk',true],
 ['svc','Matikan telnet, ftp, www, api','chk',true],
 ['mac','Neighbor & MAC-winbox hanya di LAN','chk',true],
 ['fast','FastTrack','chk',false,'Mematikan efek queue/rate-limit PPPoE. Biarkan mati jika pakai limit.']]},
{id:'portfw',name:'Port Forwarding',desc:'Buka akses dari internet ke CCTV, NVR, server atau ONT di jaringan lokal (dst-nat).',on:false,f:[
 ['hairpin','Hairpin NAT','chk',false,'Agar perangkat di LAN juga bisa membuka lewat IP publik / domain'],
 ['pubip','IP publik (opsional)','text','','Isi jika IP publik statis. Kosong = semua IP milik router',s=>s.hairpin],
 ['lansub','Subnet LAN','list','192.168.88.0/24',{add:'Tambah subnet',ph:'10.10.10.0/24'},s=>s.hairpin],
 ['items','Daftar port forward','cards',[{name:'CCTV',proto:'tcp',port:'8080',ip:'192.168.88.20',toport:'80',wan:'',src:''},{name:'NVR',proto:'tcp+udp',port:'37777',ip:'192.168.88.21',toport:'',wan:'',src:''}],{add:'Tambah port forward',title:'Port',cols:[
  ['name','Nama','Server'],['proto','Protokol','','sel',[['tcp','TCP'],['udp','UDP'],['tcp+udp','TCP + UDP']]],
  ['port','Port luar','8080'],['toport','Port dalam (opsional)','sama dengan luar'],
  ['ip','IP tujuan','192.168.88.30'],['wan','Interface WAN (opsional)','otomatis','ifc'],
  ['src','Izinkan dari (opsional)','IP/subnet, kosong = semua','w']],
  hint:'Port luar boleh rentang, misal 5000-5010. Hindari port layanan router (80, 443, 8291, 22).'}]]},
{id:'vlan',name:'VLAN',desc:'Banyak VLAN sekaligus, lengkap dengan IP dan DHCP.',on:false,f:[
 ['parent','Interface induk','text','bridge-lan'],
 ['list','Daftar VLAN','rows','10,vlan10-kantor,192.168.10.1/24\n20,vlan20-pelanggan,192.168.20.1/24',{cols:[['ID','30',1],['Nama','vlan30'],['IP/CIDR','192.168.30.1/24']],add:'Tambah VLAN'}],
 ['dhcp','Buat DHCP server tiap VLAN','chk',true],
 ['lease','Lease time','text','1d','',s=>s.dhcp]]},
{id:'queue',name:'Simple Queue',desc:'Limit bandwidth per IP atau subnet, dengan parent untuk membagi jatah dari queue induk.',on:false,f:[
 ['items','Daftar queue','cards',[{name:'TOTAL',target:'192.168.88.0/24',max:'50M/100M',parent:''},{name:'PC-Kasir',target:'192.168.88.10',max:'5M/10M',parent:'TOTAL'},{name:'CCTV',target:'192.168.88.20',max:'2M/2M',parent:'TOTAL'}],{add:'Tambah queue',title:'Queue',cols:[['name','Nama','Server'],['target','Target','192.168.88.30'],['max','Max limit (up/down)','10M/10M'],['parent','Parent','','parent'],['limit','Limit-at (opsional)','2M/2M'],['prio','Priority','','sel',[['','Bawaan (8)'],['1','1 (tertinggi)'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6'],['7','7'],['8','8 (terendah)']]]],hint:'Parent: queue induk yang jatahnya dibagi ke queue ini. Buat dulu queue induk (misal TOTAL untuk satu subnet), lalu pilih sebagai parent di queue lain.'}]]},
{id:'qtree',name:'Queue Tree',desc:'Limit download dan upload terpisah lewat mangle + queue tree, dengan parent dan PCQ bagi rata per IP.',on:false,f:[
 ['total','Pakai induk TOTAL','chk',true,'Semua queue berada di bawah TOTAL-DOWN dan TOTAL-UP'],
 ['tdown','Total download','text','100M','',s=>s.total],
 ['tup','Total upload','text','50M','',s=>s.total],
 ['qtype','Queue type','sel','pcq',QT],
 ['prate','Limit per IP (pcq-rate)','text','','Kosongkan = tanpa batas per IP, cukup dibagi rata',s=>s.qtype=='pcq'],
 ['items','Daftar queue tree','cards',[{name:'Pelanggan',target:'10.10.10.0/24',down:'60M',up:'30M',parent:''},{name:'Kantor',target:'192.168.10.0/24',down:'30M',up:'15M',parent:''},{name:'CCTV',target:'192.168.88.20',down:'5M',up:'5M',parent:''}],{add:'Tambah queue',title:'Queue',cols:[['name','Nama','Server'],['target','Target IP/subnet','192.168.88.0/24'],['down','Max download','20M','num'],['up','Max upload','10M','num'],['parent','Parent','','parent'],['prio','Priority','','sel',[['','Bawaan (8)'],['1','1 (tertinggi)'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6'],['7','7'],['8','8 (terendah)']]],['qt','Queue type','','sel',[['','Ikuti pengaturan umum']].concat(QT)]],hint:'Queue yang dipilih sebagai parent menjadi induk dan jatahnya dibagi ke anak-anaknya. Sisa IP di target induk otomatis masuk queue "-lain".'}]]},
{id:'traffic',name:'Pisah Trafik',desc:'Pisahkan trafik game, sosmed, streaming dan lainnya lewat port atau domain, lalu beri queue sendiri atau arahkan ke ISP tertentu.',on:false,f:[
 ['method','Deteksi port','sel','raw',[['raw','RAW + address-list (ringan, IP server dikumpulkan)'],['mangle','Mangle port langsung']]],
 ['dest','Tujuan','sel','queue',[['queue','Queue Tree (limit dan prioritas)'],['route','Arahkan ke ISP tertentu'],['mark','Hanya tandai (connection-mark)']]],
 ['clients','Subnet klien','list','10.0.0.0/8,172.16.0.0/12,192.168.0.0/16',{add:'Tambah subnet',ph:'100.64.0.0/10',hint:'Jaringan pelanggan/LAN yang trafiknya dipisah'}],
 ['timeout','Timeout address-list','text','1h','Berapa lama IP server game diingat',s=>s.method=='raw'],
 ['total','Masuk ke TOTAL-DOWN / TOTAL-UP','chk',false,'Aktifkan jika modul Queue Tree memakai induk TOTAL',s=>s.dest=='queue'],
 ['quic','Blok QUIC (UDP 443)','chk',true,'Memaksa aplikasi memakai TCP agar domain sosmed/streaming terdeteksi'],
 ['items','Kategori trafik','cards',[{name:'GAME',mode:'port',tcp:'5000-5508,5551-5559,5601-5700,9000-9010,10003,30000-30300',udp:'5000-5508,5551-5559,5601-5700,7086-7995,8001-8130,10003,10010-10650,13000-13080,17000-17100,20000-20100,30000-30300',down:'10M',up:'5M',prio:'1',gw:'192.168.1.1'},{name:'SOSMED',mode:'domain',domains:'*facebook.com,*fbcdn.net,*instagram.com,*cdninstagram.com,*tiktok*,*whatsapp.net,*x.com,*twimg.com',down:'20M',up:'10M',prio:'4',gw:'192.168.1.1'},{name:'STREAMING',mode:'domain',domains:'*googlevideo.com,*youtube.com,*ytimg.com,*netflix.com,*nflxvideo.net',down:'30M',up:'5M',prio:'6',gw:'192.168.2.1'}],{add:'Tambah kategori',title:'Kategori',cols:[
  ['name','Nama','VIDEO-CALL'],['mode','Deteksi','','sel',[['port','Port'],['domain','Domain (tls-host)']]],
  ['tcp','Port TCP','80,443','w',null,(s,x)=>x.mode!='domain'],['udp','Port UDP','3478-3481','w',null,(s,x)=>x.mode!='domain'],
  ['domains','Domain (pisah koma, boleh *)','*zoom.us,*meet.google.com','w',null,(s,x)=>x.mode=='domain'],
  ['down','Max download','10M','num',null,s=>s.dest=='queue'],['up','Max upload','5M','num',null,s=>s.dest=='queue'],
  ['prio','Priority','','sel',[['','Bawaan (8)'],['1','1 (tertinggi)'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6'],['7','7'],['8','8 (terendah)']],s=>s.dest=='queue'],
  ['gw','Gateway ISP','192.168.1.1','ifc',null,s=>s.dest=='route']],
  hint:'Port game di atas contoh umum, sesuaikan dengan game yang dipakai pelanggan. Rentang port terlalu lebar bisa ikut menangkap trafik lain.'}]]},
{id:'netwatch',name:'Netwatch & Notifikasi',desc:'Pantau ISP, OLT atau server. Kirim pesan Telegram atau WhatsApp saat mati dan hidup lagi, bisa sekalian mematikan route.',on:false,f:[
 ['notif','Kirim notifikasi lewat','sel','telegram',[['telegram','Telegram bot'],['mpwa','WhatsApp (MPWA)'],['none','Tanpa notifikasi']]],
 ['tg_token','Token bot Telegram','text','','Dari @BotFather, contoh 123456789:AAH...',s=>s.notif=='telegram'],
 ['tg_chat','Chat ID','text','','ID akun atau grup penerima, contoh -1001234567890',s=>s.notif=='telegram'],
 ['wa_url','URL API kirim pesan MPWA','text','','Contoh https://mpwa.domainanda/send-message',s=>s.notif=='mpwa'],
 ['wa_key','API key','text','','',s=>s.notif=='mpwa'],
 ['wa_sender','Nomor pengirim','text','','Nomor WA yang terhubung di MPWA, contoh 62812...',s=>s.notif=='mpwa'],
 ['wa_to','Nomor tujuan','text','','Nomor atau ID grup penerima, contoh 62813...',s=>s.notif=='mpwa'],
 ['items','Daftar pantauan','cards',[{name:'ISP-1',host:'192.168.1.1',interval:'30s',timeout:'1s',route:''},{name:'Internet',host:'8.8.8.8',interval:'30s',timeout:'1s',route:''},{name:'OLT',host:'192.168.100.1',interval:'1m',timeout:'1s',route:''}],{add:'Tambah pantauan',title:'Pantauan',cols:[
  ['name','Nama','ISP-2'],['host','Host / IP','1.1.1.1'],['interval','Interval','30s'],['timeout','Timeout','1s'],
  ['route','Matikan route berkomentar (opsional)','contoh: default ISP','w']],
  hint:'Isi komentar route (dari modul IP Route) agar route itu dimatikan saat host mati dan dinyalakan lagi saat hidup.'}]]}
];
let S;
const def=()=>{const s={ros:'7',cmt:true,safe:true,tab:'basic',seed:Date.now()%1e9};for(const m of M){const o={on:m.on};for(const f of m.f)o[f[0]]=cl(f[3]);s[m.id]=o}return s};
try{S=JSON.parse(localStorage.getItem('mtgen1'))}catch(e){}
if(!S||!S.basic)S=def();
if(S.safe===undefined)S.safe=true;
if(S.wrap===undefined)S.wrap=true;
if(!S.view)S.view='mod';
for(const m of M){S[m.id]=S[m.id]||{on:m.on};for(const f of m.f)if(S[m.id][f[0]]===undefined)S[m.id][f[0]]=cl(f[3])}
const PK='mtgen-prof';let P=null;try{P=JSON.parse(localStorage.getItem(PK))}catch(e){}
if(!P||!P.list||!P.cur){P={cur:'Router Utama',list:{}}}
if(!P.list[P.cur])P.list[P.cur]=S;
const save=()=>{P.list[P.cur]=S;try{localStorage.setItem('mtgen1',JSON.stringify(S));localStorage.setItem(PK,JSON.stringify(P))}catch(e){}};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const q=t=>'"'+String(t).replace(/["\\$?]/g,'\\$&')+'"';
const nm=t=>/^[A-Za-z0-9._\-]+$/.test(t)?t:q(t);
const ip2n=s=>s.split('.').reduce((a,b)=>a*256+(+b),0);
const n2ip=n=>[24,16,8,0].map(k=>Math.floor(n/2**k)%256).join('.');
const isIP=s=>/^\d{1,3}(\.\d{1,3}){3}$/.test(s)&&s.split('.').every(x=>+x<256);
function cidrAny(s){const m=/^(\S+)\/(\d{1,2})$/.exec((s||'').trim());return !!m&&isIP(m[1])&&+m[2]<=32}
function cidr(s){const m=/^(\S+)\/(\d{1,2})$/.exec((s||'').trim());if(!m||!isIP(m[1])||+m[2]>30||+m[2]<8)return null;const p=+m[2],ipn=ip2n(m[1]),size=2**(32-p),net=Math.floor(ipn/size)*size;return{ip:m[1],p,ipn,net,size,netw:n2ip(net)+'/'+p}}
function pool(c){const a=c.net+1,b=c.net+c.size-2,g=c.ipn;if(g==a)return n2ip(a+1)+'-'+n2ip(b);if(g==b)return n2ip(a)+'-'+n2ip(b-1);return n2ip(a)+'-'+n2ip(g-1)+','+n2ip(g+1)+'-'+n2ip(b)}
const rows=t=>String(t||'').split('\n').map(l=>l.split(',').map(x=>x.trim())).filter(a=>a[0]);
const list=t=>String(t||'').split(',').map(x=>x.trim()).filter(Boolean);
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const code=(r,len,set)=>{let o='';for(let i=0;i<len;i++)o+=set[Math.floor(r()*set.length)];return o};
const CH={num:'0123456789',up:'ABCDEFGHJKLMNPQRSTUVWXYZ',mix:'abcdefghjkmnpqrstuvwxyz23456789'};
const lim=(n,a,b)=>Math.max(a,Math.min(b,Math.floor(+n||0)));
let X={pppoe:[],hs:[]};
const wanIf=()=>S.basic.wan_type=='pppoe'?'pppoe-out1':S.basic.wan_if;
const lbWans=()=>S.lb.on?rows(S.lb.wans).map(x=>x[0]):[];
const lbOwnsBasic=()=>S.basic.on&&S.lb.on&&S.basic.wan_type!='pppoe'&&lbWans().includes(S.basic.wan_if);
function safe(l){if(!S.safe||!l.startsWith('/')||!/ add /.test(l)||/^\/ip (firewall (filter|nat|mangle)|route) /.test(l))return l;
 const path=l.slice(0,l.indexOf(' add ')),m=/ (?:name|address|interface)=("[^"]*"|\S+)/.exec(l),lab=(path+' '+(m?m[1]:'')).replace(/["\\$]/g,'').trim();
 return `:do { ${l} } on-error={ :put "dilewati (sudah ada): ${lab}" }`}
function hl(l){if(l.startsWith('# ====='))return `<span class="h">${esc(l)}</span>`;if(l.startsWith('#'))return `<span class="c">${esc(l)}</span>`;
 let pre='',post='',b=l;const m=/^(:do \{ )(.*)( \} on-error=.*)$/.exec(l);if(m){pre=`<span class="c">${esc(m[1])}</span>`;b=m[2];post=`<span class="c">${esc(m[3])}</span>`}
 const k=/^(\/[a-z0-9\- ]+?)( (?:add|set|disable|enable|remove) )(.*)$/.exec(b);
 return pre+(k?`<span class="p">${esc(k[1])}</span><span class="v">${esc(k[2])}</span>${esc(k[3])}`:esc(b))+post}
const PRESET={pppoe:['basic','pppoe','fw'],hotspot:['basic','hotspot','fw'],lb:['basic','lb','fw'],vlan:['basic','vlan','pppoe','fw']};

const G={
basic(s,o,w){const v7=S.ros=='7',W=s.wan_type=='pppoe'?'pppoe-out1':s.wan_if;
 o.push('/system identity set name='+q(s.identity),'/system clock set time-zone-name='+s.tz);
 o.push(v7?'/system ntp client set enabled=yes servers=pool.ntp.org':'/system ntp client set enabled=yes primary-ntp=162.159.200.1 secondary-ntp=162.159.200.123');
 const lbo=lbOwnsBasic();if(lbo&&S.cmt)o.push('# default route dan NAT WAN diatur modul Load Balance');
 if(s.wan_type=='dhcp')o.push(`/ip dhcp-client add interface=${nm(s.wan_if)} add-default-route=${lbo?'no':'yes'} use-peer-dns=no disabled=no comment=WAN`);
 else if(s.wan_type=='static'){const c=cidr(s.wan_ip);if(!c)w.push('Dasar: IP WAN harus format IP/CIDR');if(!isIP(s.wan_gw))w.push('Dasar: gateway WAN bukan IP valid');
  o.push(`/ip address add address=${s.wan_ip} interface=${nm(s.wan_if)} comment=WAN`);if(!lbo)o.push(`/ip route add dst-address=0.0.0.0/0 gateway=${s.wan_gw} comment=WAN`)}
 else{if(!s.pp_user)w.push('Dasar: user PPPoE ISP masih kosong');o.push(`/interface pppoe-client add name=pppoe-out1 interface=${nm(s.wan_if)} user=${q(s.pp_user)} password=${q(s.pp_pass)} add-default-route=yes use-peer-dns=no disabled=no comment=WAN`)}
 const br=nm(s.lan_br),c=cidr(s.lan_ip);
 o.push(`/interface bridge add name=${br} comment=LAN`);
 for(const p of list(s.lan_ports))o.push(`/interface bridge port add bridge=${br} interface=${nm(p)}`);
 if(!c){w.push('Dasar: IP LAN harus format IP/CIDR, misal 192.168.88.1/24');}
 else{o.push(`/ip address add address=${s.lan_ip} interface=${br} comment=LAN`);
  if(s.dhcp)o.push(`/ip pool add name=pool-lan ranges=${pool(c)}`,`/ip dhcp-server add name=dhcp-lan interface=${br} address-pool=pool-lan lease-time=1d disabled=no`,`/ip dhcp-server network add address=${c.netw} gateway=${c.ip} dns-server=${c.ip}`)}
 o.push(`/ip dns set servers=${list(s.dns).join(',')} allow-remote-requests=yes`);
 if(s.nat&&!lbo)o.push(`/ip firewall nat add chain=srcnat out-interface=${nm(W)} action=masquerade comment="NAT WAN"`);
 if(list(s.lan_ports).length)w.push('Dasar: jika port LAN sudah ada di bridge default, hapus dulu dari bridge lama')},
ipaddr(s,o,w){const it=(s.items||[]).filter(x=>x.address||x.interface);if(!it.length){w.push('IP Address: belum ada IP');return}
 it.forEach((x,i)=>{const a=(x.address||'').trim(),f=(x.interface||'').trim();if(!cidrAny(a)){w.push(`IP Address ${i+1}: address harus IP/CIDR, misal 192.168.20.1/24`);return}if(!f){w.push(`IP Address ${i+1}: interface kosong`);return}
  o.push(`/ip address add address=${a} interface=${nm(f)}${x.comment?' comment='+q(x.comment):''}`)})},
route(s,o,w){const v7=S.ros=='7',it=(s.items||[]).filter(x=>x.dst||x.gw);if(!it.length){w.push('IP Route: belum ada route');return}const tb=new Set();
 it.forEach((x,i)=>{const d=(x.dst||'0.0.0.0/0').trim(),g=(x.gw||'').trim(),t=(x.table||'').trim();
  if(!cidrAny(d)){w.push(`Route ${i+1}: dst-address harus IP/CIDR, misal 0.0.0.0/0`);return}if(!g){w.push(`Route ${i+1}: gateway kosong`);return}
  if(t&&t!='main'&&v7&&!tb.has(t)){tb.add(t);o.push(`/routing table add name=${nm(t)} fib`)}
  if(x.src&&!isIP(x.src.trim()))w.push(`Route ${i+1}: pref. source harus IP`);
  o.push(`/ip route add dst-address=${d} gateway=${g.replace(/\s+/g,'')}${x.dist&&+x.dist!=1?' distance='+lim(x.dist,1,255):''}${x.check?' check-gateway='+x.check:''}${t&&t!='main'?(v7?' routing-table=':' routing-mark=')+nm(t):''}${x.src&&isIP(x.src.trim())?' pref-src='+x.src.trim():''}${x.comment?' comment='+q(x.comment):''}`)})},
pppoe(s,o,w){const v7=S.ros=='7',pr=rows(s.profiles);
 if(!isIP(s.local))w.push('PPPoE: local address bukan IP valid');
 o.push(`/ip pool add name=pool-pppoe ranges=${s.ranges}`);
 for(const p of pr)o.push(`/ppp profile add name=${nm(p[0])} local-address=${s.local} remote-address=pool-pppoe dns-server=${list(s.dns).join(',')}${p[1]?' rate-limit='+p[1]:''} only-one=yes`);
 if(s.isolir)o.push(`/ip pool add name=pool-isolir ranges=${s.iso_ranges}`,`/ppp profile add name=ISOLIR local-address=${s.local} remote-address=pool-isolir dns-server=${s.local} address-list=ISOLIR rate-limit=256k/256k only-one=yes`);
 const dp=pr[0]?nm(pr[0][0]):'default';
 o.push(`/interface pppoe-server server add service-name=pppoe-rtrw interface=${nm(s.srv_if)} default-profile=${dp} authentication=pap,chap,mschap1,mschap2 one-session-per-host=yes max-mtu=${lim(s.mtu,576,1500)} max-mru=${lim(s.mtu,576,1500)} keepalive-timeout=30 disabled=no`);
 if(s.gen){const r=rng(S.seed),n=lim(s.count,1,1000),st=lim(s.start,0,1e6),dg=lim(s.digits,1,6);
  if(!pr.some(p=>p[0]==s.prof))w.push('PPPoE: profil akun "'+s.prof+'" tidak ada di daftar profil');
  if(S.cmt)o.push('# akun pelanggan');
  for(let i=0;i<n;i++){const u=s.prefix+String(st+i).padStart(dg,'0'),pw=s.pwmode=='same'?u:s.pwmode=='fixed'?s.pwfixed:code(r,8,CH.mix);
   X.pppoe.push([u,pw,s.prof]);o.push(`/ppp secret add name=${q(u)} password=${q(pw)} service=pppoe profile=${nm(s.prof)}`)}}
 if(s.isolir){const rd=/^(\S+):(\d+)$/.exec(s.iso_redir.trim());
  if(S.cmt)o.push('# isolir: pindahkan rule filter ini ke atas rule forward lain');
  o.push(`/ip firewall filter add chain=forward src-address-list=ISOLIR protocol=udp dst-port=53 action=accept comment="ISOLIR dns"`);
  if(rd){o.push(`/ip firewall filter add chain=forward src-address-list=ISOLIR dst-address=${rd[1]} action=accept comment="ISOLIR halaman"`,`/ip firewall nat add chain=dstnat src-address-list=ISOLIR protocol=tcp dst-port=80 action=dst-nat to-addresses=${rd[1]} to-ports=${rd[2]} comment="ISOLIR redirect"`)}
  else if(s.iso_redir.trim())w.push('PPPoE: redirect isolir harus format IP:port');
  o.push(`/ip firewall filter add chain=forward src-address-list=ISOLIR action=drop comment="ISOLIR drop"`)}},
hotspot(s,o,w){const c=cidr(s.ip);if(!c){w.push('Hotspot: IP harus format IP/CIDR');return}
 const I=nm(s.ifc),pr=rows(s.profiles);
 o.push(`/ip address add address=${s.ip} interface=${I} comment=HOTSPOT`,`/ip pool add name=pool-hs ranges=${pool(c)}`,
 `/ip dhcp-server add name=dhcp-hs interface=${I} address-pool=pool-hs lease-time=1h disabled=no`,`/ip dhcp-server network add address=${c.netw} gateway=${c.ip} dns-server=${c.ip}`,
 `/ip hotspot profile add name=hsprof-rtrw hotspot-address=${c.ip} dns-name=${q(s.dns_name)} login-by=http-chap,cookie`,
 `/ip hotspot add name=hotspot1 interface=${I} address-pool=pool-hs profile=hsprof-rtrw disabled=no`);
 for(const p of pr)o.push(`/ip hotspot user profile add name=${nm(p[0])}${p[1]?' rate-limit='+p[1]:''} shared-users=${lim(p[2]||1,1,100)} address-pool=pool-hs`);
 if(!pr.some(p=>p[0]==s.vprof))w.push('Hotspot: profil voucher "'+s.vprof+'" tidak ada di daftar profil');
 const r=rng(S.seed+7),n=lim(s.vcount,0,2000),L=lim(s.vlen,3,16),set=CH[s.charset]||CH.num,seen=new Set();
 if(n&&S.cmt)o.push('# voucher');
 for(let i=0;i<n;i++){let u;do u=s.vprefix+code(r,L,set);while(seen.has(u));seen.add(u);const pw=s.vmode=='same'?u:code(r,L,CH.num);X.hs.push([u,pw,s.vprof,s.uptime]);
  o.push(`/ip hotspot user add server=hotspot1 name=${q(u)} password=${q(pw)} profile=${nm(s.vprof)}${s.uptime?' limit-uptime='+s.uptime:''} comment=vc-${new Date().toISOString().slice(0,10)}`)}},
lb(s,o,w){const v7=S.ros=='7',ws=rows(s.wans),me=s.method||'pcc',RM=v7?'routing-table':'routing-mark';if(ws.length<2){w.push('Load balance: minimal 2 WAN');return}
 for(const x of ws)if(!isIP(x[1]||''))w.push('Load balance: gateway '+x[0]+' harus IP');
 const T=i=>'to-'+ws[i][0],C=i=>ws[i][0]+'-conn',wt=x=>lim(x[2]||1,1,10),MG='/ip firewall mangle add ',SRC='in-interface-list=!WAN-LB';
 if(S.cmt)o.push('# metode: '+LBM.find(x=>x[0]==me)[2]);
 o.push('/interface list add name=WAN-LB');for(const x of ws)o.push(`/interface list member add list=WAN-LB interface=${nm(x[0])}`);
 if(me!='ecmp')for(const a of list(s.local))o.push(`/ip firewall address-list add list=LOKAL address=${a}`);
 if(v7)ws.forEach((x,i)=>o.push(`/routing table add name=${T(i)} fib`));
 ws.forEach((x,i)=>o.push(MG+`chain=prerouting in-interface=${nm(x[0])} connection-mark=no-mark action=mark-connection new-connection-mark=${C(i)} passthrough=yes comment="koneksi masuk ${x[0]}"`));
 if(me!='ecmp'){o.push(MG+`chain=prerouting ${SRC} dst-address-list=LOKAL action=accept comment="lokal tidak di-balance"`);
  const slots=[];ws.forEach((x,i)=>{for(let k=0;k<wt(x);k++)slots.push(i)});const K=slots.length;
  if(me=='pcc')slots.forEach((wi,k)=>o.push(MG+`chain=prerouting ${SRC} dst-address-type=!local connection-mark=no-mark per-connection-classifier=${s.cls}:${K}/${k} action=mark-connection new-connection-mark=${C(wi)} passthrough=yes`));
  else slots.forEach((wi,k)=>o.push(MG+`chain=prerouting ${SRC} dst-address-type=!local connection-state=new connection-mark=no-mark nth=${K-k},1 action=mark-connection new-connection-mark=${C(wi)} passthrough=yes`))}
 ws.forEach((x,i)=>o.push(MG+`chain=prerouting ${SRC} connection-mark=${C(i)} action=mark-routing new-routing-mark=${T(i)} passthrough=no`,MG+`chain=output connection-mark=${C(i)} action=mark-routing new-routing-mark=${T(i)} passthrough=no`));
 ws.forEach((x,i)=>{o.push(`/ip route add dst-address=0.0.0.0/0 gateway=${x[1]} ${RM}=${T(i)} check-gateway=ping`);if(me!='ecmp')ws.forEach((y,j)=>{if(j!=i)o.push(`/ip route add dst-address=0.0.0.0/0 gateway=${y[1]} ${RM}=${T(i)} distance=2 check-gateway=ping comment="cadangan ${T(i)}"`)})});
 if(me=='ecmp'){if(v7){ws.forEach(x=>o.push(`/ip route add dst-address=0.0.0.0/0 gateway=${x[1]} distance=1 check-gateway=ping comment="ECMP"`));if(ws.some(x=>wt(x)>1))w.push('ECMP v7: bobot tidak berlaku, semua gateway dapat bagian sama')}
  else o.push(`/ip route add dst-address=0.0.0.0/0 gateway=${ws.flatMap(x=>Array(wt(x)).fill(x[1])).join(',')} check-gateway=ping comment="ECMP"`)}
 else if(s.failover)ws.forEach((x,i)=>o.push(`/ip route add dst-address=0.0.0.0/0 gateway=${x[1]} distance=${i+1} check-gateway=ping comment="failover main"`));
 ws.forEach(x=>o.push(`/ip firewall nat add chain=srcnat out-interface=${nm(x[0])} action=masquerade comment="NAT ${x[0]}"`));
 if(me=='nth')w.push('NTH: koneksi dibagi bergiliran, situs yang butuh IP tetap (bank, game) bisa terputus. PCC lebih stabil untuk RT/RW');
 if(S.basic.on&&S.basic.wan_type=='dhcp'&&lbOwnsBasic())w.push('Load balance: WAN '+S.basic.wan_if+' pakai DHCP, pastikan gateway yang diisi sama dengan gateway dari modem');
 if(S.basic.on&&S.basic.nat&&!lbOwnsBasic())w.push('Load balance: WAN modul Dasar ('+wanIf()+') tidak ada di daftar WAN load balance')},
fw(s,o,w){const v7=S.ros=='7',F='/ip firewall filter ';
 const wans=[...new Set([...(S.basic.on?[wanIf()]:[]),...lbWans(),...list(s.wan)])];
 if(!wans.length)w.push('Firewall: belum ada interface WAN');
 o.push('/interface list add name=WAN','/interface list add name=LAN');
 for(const x of wans)o.push(`/interface list member add list=WAN interface=${nm(x)}`);
 for(const x of list(s.lan))o.push(`/interface list member add list=LAN interface=${nm(x)}`);
 o.push(F+'add chain=input action=accept connection-state=established,related,untracked comment="input: koneksi lama"',
 F+'add chain=input action=drop connection-state=invalid',F+'add chain=input action=accept protocol=icmp comment="ping"');
 const mp=list(s.mgmt).filter(p=>/^\d+$/.test(p));if(mp.length)o.push(F+`add chain=input action=accept in-interface-list=WAN protocol=tcp dst-port=${mp.join(',')} comment="management dari WAN"`);
 if(s.dropdns)o.push(F+'add chain=input action=drop in-interface-list=WAN protocol=udp dst-port=53 comment="blok DNS dari WAN"',F+'add chain=input action=drop in-interface-list=WAN protocol=tcp dst-port=53');
 if(s.dropwan)o.push(F+'add chain=input action=drop in-interface-list=WAN comment="drop sisa input WAN"');
 if(s.fast)o.push(F+`add chain=forward action=fasttrack-connection connection-state=established,related${v7?' hw-offload=yes':''} comment=fasttrack`);
 o.push(F+'add chain=forward action=accept connection-state=established,related,untracked',F+'add chain=forward action=drop connection-state=invalid');
 if(s.fwd)o.push(F+'add chain=forward action=drop connection-state=new connection-nat-state=!dstnat in-interface-list=WAN comment="drop baru dari WAN"');
 if(s.svc)o.push('/ip service disable telnet,ftp,www,api,api-ssl');
 o.push(`/ip service set winbox port=${lim(s.winbox,1,65535)}`);
 if(s.mac)o.push('/ip neighbor discovery-settings set discover-interface-list=LAN','/tool mac-server set allowed-interface-list=LAN','/tool mac-server mac-winbox set allowed-interface-list=LAN');
 if(s.fast&&S.pppoe.on)w.push('Firewall: FastTrack aktif bersama PPPoE, rate-limit paket bisa tidak jalan');
 if(s.dropwan&&!mp.length)w.push('Firewall: akses dari WAN ditutup. Aktifkan Safe Mode di Winbox (Ctrl+X) sebelum menjalankan, agar perubahan dibatalkan otomatis jika koneksi Anda terputus')},
vlan(s,o,w){for(const x of rows(s.list)){const id=lim(x[0],1,4094),n=nm(x[1]||'vlan'+id),c=cidr(x[2]);
 o.push(`/interface vlan add name=${n} vlan-id=${id} interface=${nm(s.parent)}`);
 if(!c){w.push('VLAN '+id+': IP harus format IP/CIDR');continue}
 o.push(`/ip address add address=${x[2]} interface=${n}`);
 if(s.dhcp)o.push(`/ip pool add name=pool-${n} ranges=${pool(c)}`,`/ip dhcp-server add name=dhcp-${n} interface=${n} address-pool=pool-${n} lease-time=${s.lease} disabled=no`,`/ip dhcp-server network add address=${c.netw} gateway=${c.ip} dns-server=${c.ip}`)}},
queue(s,o,w){const it=(s.items||[]).filter(x=>x.name||x.target);if(!it.length){w.push('Queue: belum ada queue');return}
 const names=new Set(it.map(x=>(x.name||'').trim())),done=new Set(),out=[];
 it.forEach((x,i)=>{if(!x.name)w.push(`Queue ${i+1}: nama kosong`);if(!x.target)w.push(`Queue ${x.name||i+1}: target kosong`);if(x.parent&&!names.has(x.parent))w.push(`Queue ${x.name}: parent "${x.parent}" tidak ada di daftar, pastikan sudah ada di router`);if(x.parent&&x.parent==x.name)w.push(`Queue ${x.name}: parent tidak boleh dirinya sendiri`)});
 let left=it.filter(x=>x.name&&x.target&&x.parent!=x.name),guard=0;
 while(left.length&&guard++<50){const nx=[];for(const x of left){if(!x.parent||!names.has(x.parent)||done.has(x.parent)){out.push(x);done.add(x.name)}else nx.push(x)}if(nx.length==left.length){w.push('Queue: parent saling melingkar: '+nx.map(x=>x.name).join(', '));break}left=nx}
 for(const x of out){const tg=list(x.target).map(t=>t.includes('/')?t:t+'/32').join(','),pr=+x.prio;
  o.push(`/queue simple add name=${q(x.name.trim())} target=${tg} max-limit=${(x.max||'1M/1M').trim()}${x.limit?' limit-at='+x.limit.trim():''}${pr?` priority=${pr}/${pr}`:''}${x.parent?' parent='+q(x.parent):''}`)}},
qtree(s,o,w){const it=(s.items||[]).filter(x=>x.name||x.target);if(!it.length){w.push('Queue Tree: belum ada queue');return}
 const names=new Set(it.map(x=>(x.name||'').trim())),par=new Set(it.map(x=>x.parent).filter(Boolean)),done=new Set(),out=[];
 const sp=v=>String(v||'').trim(),nmq=x=>sp(x.name).replace(/\s+/g,'-');
 it.forEach((x,i)=>{if(!x.name)w.push(`Queue Tree ${i+1}: nama kosong`);if(!par.has(x.name)&&!x.target)w.push(`Queue Tree ${x.name||i+1}: target kosong`);if(!x.down||!x.up)w.push(`Queue Tree ${x.name||i+1}: isi max download dan upload`);if(x.parent&&!names.has(x.parent))w.push(`Queue Tree ${x.name}: parent "${x.parent}" tidak ada di daftar`);if(x.parent&&x.parent==x.name)w.push(`Queue Tree ${x.name}: parent tidak boleh dirinya sendiri`)});
 let left=it.filter(x=>x.name&&x.parent!=x.name),g=0;
 while(left.length&&g++<50){const nx=[];for(const x of left){if(!x.parent||!names.has(x.parent)||done.has(x.parent)){out.push(x);done.add(x.name)}else nx.push(x)}if(nx.length==left.length){w.push('Queue Tree: parent saling melingkar: '+nx.map(x=>x.name).join(', '));break}left=nx}
 const v7=S.ros=='7',used=new Set(),kindOf=x=>{let k=x.qt||s.qtype||'pcq';if(!v7&&(k=='fq-codel'||k=='cake')){w.push(`Queue Tree ${x.name||''}: ${k} hanya ada di RouterOS v7, diganti default-small`);k='default-small'}used.add(k);return k};
 const qn=(k,d)=>k=='pcq'?'pcq-'+d:k=='default-small'||k=='default'?k:k+'-qt';
 const KIND={};for(const x of out)KIND[x.name]=kindOf(x);
 const pr8=sp(s.prate);
 if(used.has('pcq'))o.push(`/queue type add name=pcq-down kind=pcq pcq-classifier=dst-address pcq-rate=${pr8||0}`,`/queue type add name=pcq-up kind=pcq pcq-classifier=src-address pcq-rate=${pr8||0}`);
 for(const k of ['sfq','red','fq-codel','cake'])if(used.has(k))o.push(`/queue type add name=${k}-qt kind=${k}`);
 if(S.cmt)o.push('# tanda paket: upload = src-address, download = dst-address');
 for(const x of [...out].reverse()){if(!x.target)continue;const n=nmq(x)+(par.has(x.name)?'-lain':'');
  for(const t of list(x.target)){o.push(`/ip firewall mangle add chain=forward src-address=${t} action=mark-packet new-packet-mark=${n}-up passthrough=no comment="QT ${x.name} upload"`,`/ip firewall mangle add chain=forward dst-address=${t} action=mark-packet new-packet-mark=${n}-down passthrough=no comment="QT ${x.name} download"`)}}
 if(s.total)o.push(`/queue tree add name=TOTAL-DOWN parent=global max-limit=${sp(s.tdown)||'100M'}`,`/queue tree add name=TOTAL-UP parent=global max-limit=${sp(s.tup)||'50M'}`);
 for(const x of out){const n=nmq(x),leaf=!par.has(x.name),pr=+x.prio;
  for(const [d,mx,root] of [['down',x.down,'TOTAL-DOWN'],['up',x.up,'TOTAL-UP']]){const pa=x.parent&&names.has(x.parent)?nmq({name:x.parent})+'-'+d:(s.total?root:'global');
   o.push(`/queue tree add name=${n}-${d} parent=${pa}${leaf?` packet-mark=${n}-${d}`:''} max-limit=${sp(mx)||'1M'}${pr?' priority='+pr:''}${leaf?' queue='+qn(KIND[x.name],d):''}`);
   if(!leaf&&x.target)o.push(`/queue tree add name=${n}-lain-${d} parent=${n}-${d} packet-mark=${n}-lain-${d} max-limit=${sp(mx)||'1M'} queue=${qn(KIND[x.name],d)}`)}}
 if(S.fw.on&&S.fw.fast)w.push('Queue Tree: FastTrack di modul Firewall aktif, paket yang di-fasttrack tidak melewati queue tree. Matikan FastTrack');
 if(S.queue.on)w.push('Queue Tree: Simple Queue juga aktif. Jangan pakai keduanya untuk IP yang sama, limit bisa dobel')},
traffic(s,o,w){const v7=S.ros=='7',it=(s.items||[]).filter(x=>x.name);if(!it.length){w.push('Pisah Trafik: belum ada kategori');return}
 const cl=list(s.clients);if(!cl.length){w.push('Pisah Trafik: isi subnet klien');return}
 const N=x=>String(x.name).toUpperCase().replace(/[^A-Z0-9_-]+/g,'-'),chunks=t=>{const a=list(String(t||'').replace(/\s+/g,''));const r=[];for(let i=0;i<a.length;i+=15)r.push(a.slice(i,i+15).join(','));return r};
 const MG='/ip firewall mangle add ',K='src-address-list=KLIEN';
 for(const c of cl)o.push(`/ip firewall address-list add list=KLIEN address=${c}`);
 if(s.dest=='queue')o.push('/queue type add name=pcq-down kind=pcq pcq-classifier=dst-address pcq-rate=0','/queue type add name=pcq-up kind=pcq pcq-classifier=src-address pcq-rate=0');
 let dom=false;
 for(const x of it){const n=N(x),cm=n+'-conn';if(S.cmt)o.push(`# ${n}`);
  if(x.mode=='domain'){const ds=list(x.domains);if(!ds.length)w.push(`Pisah Trafik ${n}: domain kosong`);dom=dom||ds.length>0;
   for(const d of ds)o.push(MG+`chain=prerouting ${K} protocol=tcp dst-port=443 tls-host=${d} connection-mark=no-mark action=mark-connection new-connection-mark=${cm} passthrough=yes comment="${n} ${d}"`)}
  else{const P=[['tcp',chunks(x.tcp)],['udp',chunks(x.udp)]];if(!P[0][1].length&&!P[1][1].length)w.push(`Pisah Trafik ${n}: port TCP/UDP kosong`);
   if(s.method=='raw'){for(const [pr,cs] of P)for(const c of cs)o.push(`/ip firewall raw add chain=prerouting ${K} dst-address-list=!KLIEN protocol=${pr} dst-port=${c} action=add-dst-to-address-list address-list=${n} address-list-timeout=${(s.timeout||'1h').trim()} comment="${n} ${pr}"`);
    o.push(MG+`chain=prerouting ${K} dst-address-list=${n} connection-mark=no-mark action=mark-connection new-connection-mark=${cm} passthrough=yes comment="${n}"`)}
   else for(const [pr,cs] of P)for(const c of cs)o.push(MG+`chain=prerouting ${K} dst-address-list=!KLIEN protocol=${pr} dst-port=${c} connection-mark=no-mark action=mark-connection new-connection-mark=${cm} passthrough=yes comment="${n} ${pr}"`)}
  if(s.dest=='queue'){o.push(MG+`chain=forward connection-mark=${cm} ${K} action=mark-packet new-packet-mark=${n}-up passthrough=no`,MG+`chain=forward connection-mark=${cm} dst-address-list=KLIEN action=mark-packet new-packet-mark=${n}-down passthrough=no`);
   const pr=+x.prio;for(const [d,mx,root] of [['down',x.down,'TOTAL-DOWN'],['up',x.up,'TOTAL-UP']])o.push(`/queue tree add name=${n}-${d} parent=${s.total?root:'global'} packet-mark=${n}-${d} max-limit=${(mx||'1M').trim()}${pr?' priority='+pr:''} queue=pcq-${d}`)}
  else if(s.dest=='route'){const g=(x.gw||'').trim();if(!g){w.push(`Pisah Trafik ${n}: gateway kosong`);continue}
   if(v7)o.push(`/routing table add name=to-${n} fib`);
   o.push(MG+`chain=prerouting connection-mark=${cm} ${K} action=mark-routing new-routing-mark=to-${n} passthrough=no`,`/ip route add dst-address=0.0.0.0/0 gateway=${g} ${v7?'routing-table':'routing-mark'}=to-${n} check-gateway=ping comment="${n}"`)}}
 if(s.quic&&dom)o.push(`/ip firewall filter add chain=forward ${K} protocol=udp dst-port=443 action=drop comment="blok QUIC agar tls-host terdeteksi"`);
 if(dom&&!s.quic)w.push('Pisah Trafik: tanpa blok QUIC, YouTube/sosmed sering lewat UDP 443 dan tidak terdeteksi tls-host');
 if(s.dest=='queue'&&S.fw.on&&S.fw.fast)w.push('Pisah Trafik: FastTrack aktif, trafik yang di-fasttrack tidak masuk queue tree');
 if(s.dest=='queue'&&S.qtree.on)w.push('Pisah Trafik: modul Queue Tree juga menandai paket di chain forward. Taruh rule Pisah Trafik di atas rule Queue Tree agar tidak tertimpa');
 if(s.dest=='route'&&S.lb.on)w.push('Pisah Trafik: Load Balance juga memberi connection-mark. Taruh rule Pisah Trafik di atas mangle load balance');
 if(s.total&&!(S.qtree.on&&S.qtree.total))w.push('Pisah Trafik: TOTAL-DOWN/UP belum dibuat. Aktifkan modul Queue Tree dengan induk TOTAL, atau matikan opsi ini')},
portfw(s,o,w){const it=(s.items||[]).filter(x=>x.port||x.ip);if(!it.length){w.push('Port Forwarding: belum ada port');return}
 const used={},svc=/^(21|22|23|80|443|8291|8728|8729)$/;
 const auto=S.lb.on?'in-interface-list=WAN-LB':S.basic.on?`in-interface=${nm(wanIf())}`:'';
 if(!s.hairpin&&!auto&&it.some(x=>!x.wan))w.push('Port Forwarding: isi Interface WAN, atau aktifkan modul Dasar/Load Balance');
 it.forEach((x,i)=>{const n=(x.name||'PF'+(i+1)).trim(),port=String(x.port||'').replace(/\s/g,''),ip=String(x.ip||'').trim(),tp=String(x.toport||'').replace(/\s/g,'');
  if(!port){w.push(`Port Forwarding ${n}: port luar kosong`);return}if(!isIP(ip)){w.push(`Port Forwarding ${n}: IP tujuan harus IP`);return}
  if(svc.test(port))w.push(`Port Forwarding ${n}: port ${port} juga dipakai layanan router, pilih port luar lain`);
  const ps=x.proto=='tcp+udp'?['tcp','udp']:[x.proto||'tcp'];
  for(const pr of ps){const k=pr+':'+port;if(used[k])w.push(`Port ${pr} ${port} dipakai dua kali: ${used[k]} dan ${n}`);used[k]=n}
  const m=s.hairpin?(s.pubip&&s.pubip.trim()?`dst-address=${s.pubip.trim()}`:'dst-address-type=local'):(x.wan&&x.wan.trim()?`in-interface=${nm(x.wan.trim())}`:auto||'dst-address-type=local');
  for(const pr of ps)o.push(`/ip firewall nat add chain=dstnat ${m} protocol=${pr} dst-port=${port}${x.src&&x.src.trim()?' src-address='+x.src.trim():''} action=dst-nat to-addresses=${ip}${tp?' to-ports='+tp:''} comment=${q('PF '+n)}`)});
 if(s.hairpin){const ls=list(s.lansub);if(!ls.length)w.push('Hairpin NAT: isi subnet LAN');for(const c of ls)o.push(`/ip firewall nat add chain=srcnat src-address=${c} dst-address=${c} action=masquerade comment="hairpin NAT"`);
  if(!(s.pubip&&s.pubip.trim()))w.push('Hairpin tanpa IP publik: rule berlaku untuk semua IP router. Pastikan port luar tidak bentrok dengan layanan router')}},
netwatch(s,o,w){const v7=S.ros=='7',it=(s.items||[]).filter(x=>x.host||x.name);if(!it.length){w.push('Netwatch: belum ada pantauan');return}
 const R=S.basic.identity||'Router',out=v7?'output=none':'keep-result=no',E=encodeURIComponent,T=v=>String(v||'').trim();
 let can=s.notif!='none';
 if(s.notif=='telegram'&&(!T(s.tg_token)||!T(s.tg_chat))){w.push('Netwatch: isi token bot dan chat ID Telegram');can=false}
 if(s.notif=='mpwa'&&(!T(s.wa_url)||!T(s.wa_key)||!T(s.wa_sender)||!T(s.wa_to))){w.push('Netwatch: isi URL, API key, nomor pengirim dan tujuan MPWA');can=false}
 const send=msg=>!can?'':s.notif=='telegram'?`/tool fetch url="https://api.telegram.org/bot${T(s.tg_token)}/sendMessage?chat_id=${E(T(s.tg_chat))}&text=${E(msg)}" ${out}`
  :`/tool fetch url="${T(s.wa_url)}${T(s.wa_url).includes('?')?'&':'?'}api_key=${E(T(s.wa_key))}&sender=${E(T(s.wa_sender))}&number=${E(T(s.wa_to))}&message=${E(msg)}" ${out}`;
 for(const x of it){const h=T(x.host),n=T(x.name)||h;if(!isIP(h)){w.push(`Netwatch ${n}: host harus IP`);continue}
  const rt=T(x.route),dn=[rt?`/ip route disable [find comment="${rt.replace(/"/g,'')}"]`:'',send(`[${R}] DOWN: ${n} (${h}) tidak merespons`)].filter(Boolean).join('; '),
   up=[rt?`/ip route enable [find comment="${rt.replace(/"/g,'')}"]`:'',send(`[${R}] UP: ${n} (${h}) normal kembali`)].filter(Boolean).join('; ');
  o.push(`/tool netwatch add host=${h} interval=${T(x.interval)||'30s'} timeout=${T(x.timeout)||'1s'} comment=${q(n)}${dn?' down-script='+q(dn):''}${up?' up-script='+q(up):''}`)}
 if(can&&S.fw.on&&S.fw.dropdns===false)0;
 if(can)w.push('Netwatch: router harus bisa resolve DNS dan akses internet agar notifikasi terkirim. Coba kirim tes dulu dari Terminal')}
};

function ifs(){const a=[...Array(12)].map((_,i)=>'ether'+(i+1)).concat(['sfp1','sfp-sfpplus1','wlan1','wlan2']);
 if(S.basic.lan_br)a.push(S.basic.lan_br);if(S.basic.wan_type=='pppoe')a.push('pppoe-out1');rows(S.vlan.list).forEach(x=>x[1]&&a.push(x[1]));a.push(S.pppoe.srv_if,S.hotspot.ifc);
 return [...new Set(a.filter(Boolean))]}
let subOpen=S.tab=='lb';
function renderTabs(){const cm=M.find(m=>m.id==S.tab),lm=LBM.find(x=>x[0]==S.lb.method)||LBM[0];$('#curMod').textContent=cm.id=='lb'?lm[1]:cm.name;$('#onCount').textContent=M.filter(m=>S[m.id].on).length+' aktif';
 $('#tabs').innerHTML=M.map(m=>{const b=`<button role="tab" data-t="${m.id}" aria-selected="${S.tab==m.id}"${m.id=='lb'?` aria-expanded="${subOpen}" aria-controls="lbsub"`:''}><span class="dot${S[m.id].on?' on':''}"></span><span class="tn">${esc(m.name)}${m.id=='lb'?`<small>${esc(lm[1])}</small>`:''}</span>${m.id=='lb'?'<svg class="chev" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</button>`;
  return m.id!='lb'?b:b+`<div class="sub" id="lbsub"${subOpen?'':' hidden'}>${LBM.map(x=>`<button data-lbm="${x[0]}" aria-pressed="${S.lb.method==x[0]}">${esc(x[1])}</button>`).join('')}</div>`}).join('');
 document.querySelectorAll('[data-ros]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ros==S.ros));$('#cmt').checked=S.cmt;$('#safe').checked=S.safe}
function renderForm(){const m=M.find(x=>x.id==S.tab),s=S[m.id];
 const fl=m.f.filter(f=>!f[5]||f[5](s)).map(([id,lab,t,d,o,h])=>{const fid=`f-${m.id}-${id}`,hint=typeof o=='string'&&o?`<span class="hint">${esc(o)}</span>`:'',v=s[id];
  if(t=='chk')return `<div class="f w"><label class="chk"><input type="checkbox" id="${fid}" data-k="${id}"${v?' checked':''}> ${esc(lab)}</label>${hint}</div>`;
  if(t=='sel')return `<div class="f"><label for="${fid}">${esc(lab)}</label><select id="${fid}" data-k="${id}">${o.map(x=>{const[a,b]=Array.isArray(x)?x:[x,x];return `<option value="${esc(a)}"${a==v?' selected':''}>${esc(b)}</option>`}).join('')}</select></div>`;
  if(t=='cards'){const A=Array.isArray(v)&&v.length?v:[{}];
   return `<div class="f w cf" data-ck="${id}"><div class="lh"><span class="lab">${esc(lab)}</span><button type="button" class="addb" data-cadd="${id}">+ ${esc(o.add)}</button></div>${A.map((it,i)=>`<div class="card2" data-ci="${i}"><div class="ch"><b>${esc(it.name?it.name:o.title+' '+(i+1))}</b><button type="button" class="del" data-cdel="${i}" aria-label="Hapus ${esc(o.title)} ${i+1}">&times;</button></div><div class="cg">${o.cols.filter(c=>!c[5]||c[5](s,it)).map(([k,l,ph,kind,opt])=>{const val=it[k]??'',fid=`c-${id}-${i}-${k}`;
     const pn=kind=='parent'?[...new Set(A.map(z=>(z.name||'').trim()).filter(n=>n&&n!=(it.name||'').trim()).concat(val?[val]:[]))]:[];
     const inp=kind=='parent'?`<select id="${fid}" data-c="${k}"><option value="">Tidak ada</option>${pn.map(n=>`<option value="${esc(n)}"${n==val?' selected':''}>${esc(n)}</option>`).join('')}</select>`:kind=='sel'?`<select id="${fid}" data-c="${k}">${opt.map(([a,b])=>`<option value="${esc(a)}"${a==val?' selected':''}>${esc(b)}</option>`).join('')}</select>`:`<input type="text" id="${fid}" data-c="${k}" value="${esc(val)}" placeholder="${esc(ph)}" spellcheck="false" autocapitalize="off"${kind=='ifc'?' list="iflist"':''}${kind=='num'?' inputmode="numeric"':''}>`;
     const lb2=k=='table'?(S.ros=='6'?'Routing mark':'Routing table'):l;return `<div class="cfld${kind=='w'?' w':''}"><label for="${fid}">${esc(lb2)}</label>${inp}</div>`}).join('')}</div></div>`).join('')}${o.hint?`<span class="hint">${esc(o.hint)}</span>`:''}</div>`}
  if(t=='rows'){const R=String(v||'').split('\n');if(!R.length||R.every(x=>!x))R.splice(0,R.length,'');const tpl=o.cols.map(c=>c[2]?'72px':'minmax(0,1fr)').join(' ')+' 44px';
   return `<div class="f w rf" data-fk="${id}"><div class="lh"><span class="lab">${esc(lab)}</span><button type="button" class="addb" data-add="${id}">+ ${esc(o.add)}</button></div><div class="rhead" style="grid-template-columns:${tpl}">${o.cols.map(c=>`<span>${esc(c[0])}</span>`).join('')}<span></span></div>${R.map((r,ri)=>{const c=r.split(',');return `<div class="rrow" style="grid-template-columns:${tpl}">${o.cols.map((cc,ci)=>`<input type="text"${cc[3]=='ifc'?' list="iflist"':''} value="${esc((c[ci]||'').trim())}" placeholder="${esc(cc[1])}" aria-label="${esc(cc[0])} baris ${ri+1}" spellcheck="false" autocapitalize="off"${cc[2]?' inputmode="numeric"':''}>`).join('')}<button type="button" class="del" data-del="${ri}" aria-label="Hapus baris ${ri+1}">&times;</button></div>`}).join('')}${o.hint?`<span class="hint">${esc(o.hint)}</span>`:''}</div>`}
  if(t=='list'){const L=String(v||'').split(',');
   return `<div class="f w lf" data-fk="${id}"><div class="lh"><span class="lab">${esc(lab)}</span><button type="button" class="addb" data-add="${id}">+ ${esc(o.add)}</button></div>${L.map((x,li)=>`<div class="lrow"><input type="text" value="${esc(x.trim())}" placeholder="${esc(o.ph||'')}" aria-label="${esc(lab)} ${li+1}" spellcheck="false" autocapitalize="off"><button type="button" class="del" data-del="${li}" aria-label="Hapus ${li+1}">&times;</button></div>`).join('')}${o.hint?`<span class="hint">${esc(o.hint)}</span>`:''}</div>`}
  if(t=='area')return `<div class="f w"><label for="${fid}">${esc(lab)}</label><textarea id="${fid}" data-k="${id}" spellcheck="false">${esc(v)}</textarea>${hint}</div>`;
  return `<div class="f"><label for="${fid}">${esc(lab)}</label><input type="${t=='num'?'number':'text'}" id="${fid}" data-k="${id}" value="${esc(v)}" spellcheck="false" autocapitalize="off">${hint}</div>`}).join('');
 const bt=[];if((m.id=='pppoe'&&s.gen&&s.pwmode=='random')||m.id=='hotspot')bt.push('<button class="btn" id="reseed">Acak ulang kode</button>');
 if(m.id=='pppoe'&&s.gen)bt.push('<button class="btn" data-csv="pppoe">Unduh daftar akun (.csv)</button>');
 if(m.id=='hotspot'&&+s.vcount>0)bt.push('<button class="btn" data-csv="hs">Unduh voucher (.csv)</button>','<button class="btn" id="print">Cetak kartu voucher</button>');
 bt.push('<button class="btn" id="reset">Kembalikan default</button>');
 $('#form').innerHTML=`<div class="mhead"><div><h2>${esc(m.name)}</h2><p>${esc(m.desc)}</p></div><label class="chk sw"><input type="checkbox" id="on"${s.on?' checked':''}> Sertakan</label></div><div class="grid">${fl}</div><div class="tools">${bt.join('')}</div><datalist id="iflist">${ifs().map(x=>`<option value="${esc(x)}"></option>`).join('')}</datalist>`}
let SECS=[];
const fname=()=>((S.basic.identity||'mikrotik')+(S.view!='all'?'-'+(S.tab=='lb'?S.lb.method:S.tab):'')).replace(/[^A-Za-z0-9_-]+/g,'-')+'-v'+S.ros+'.rsc';
const CPI='<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
const lines=L=>L.map(l=>`<span class="ln">${hl(l)||' '}</span>`).join('');
function renderOut(){const on=M.filter(m=>S[m.id].on),cm=M.find(m=>m.id==S.tab),one=S.view!='all';
 const cnt=L=>L.filter(l=>l&&!l.startsWith('#')).length;
 const gen=m=>{const L=[],w=[];if(S.cmt)L.push(`# ===== ${m.name.toUpperCase()}${m.id=='lb'?' ('+LBM.find(x=>x[0]==S.lb.method)[1]+')':''} =====`);G[m.id](S[m.id],L,w);return{name:m.id=='lb'?LBM.find(x=>x[0]==S.lb.method)[1]:m.name,lines:L.map(safe),w}};
 X={pppoe:[],hs:[]};const all=on.map(gen);X={pppoe:[],hs:[]};const cur=gen(cm);
 SECS=one?[cur]:all;
 const head=S.cmt?[`# Skrip MikroTik RouterOS v${S.ros} — dibuat ${new Date().toLocaleString('id-ID')}`,`# Modul: ${one?SECS[0].name:on.map(m=>m.name).join(', ')||'-'}`]:[];
 let o=[...head];SECS.forEach(s=>{if(o.length&&S.cmt)o.push('');o.push(...s.lines)});
 const w=SECS.flatMap(s=>s.w);
 if(!one&&!on.length)o.push('# Belum ada modul yang disertakan');
 if(one&&!S[cm.id].on)w.unshift(`Modul ${cm.name} belum dicentang Sertakan, jadi tidak ikut di "Semua aktif". Skrip di bawah tetap bisa disalin.`);
 $('#pre').innerHTML=(head.length||(!one&&!on.length)?`<pre class="info">${lines(!one&&!on.length?o:head)}</pre>`:'')+SECS.map((s,i)=>`<section class="blk"><div class="sh"><div><b>${esc(s.name)}</b><span>${cnt(s.lines)} baris</span></div><button class="cp" data-i="${i}" aria-label="Salin bagian ${esc(s.name)}">${CPI}<span>Salin</span></button></div><pre>${lines(s.lines)}</pre></section>`).join('');
 const tot=cnt(o);if(tot>200)w.unshift(`Skrip ${tot} baris: terlalu panjang untuk ditempel di terminal. Pakai Unduh .rsc lalu import (lihat perintah di atas).`);
 $('#impcmd').textContent=`/import file-name=${fname()} verbose=yes`;
 $('#pre').dataset.txt=o.join('\n');$('#warn').innerHTML=w.map(x=>`<li>${esc(x)}</li>`).join('');
 $('#meta').textContent=`${tot} baris · v${S.ros}`;$('#fabn').textContent=tot+' baris';
 document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.v=='all')==!one));
 $('#copy').textContent=one?'Salin modul':'Salin semua';$('#otitle').textContent=one?'Skrip '+SECS[0].name:'Skrip semua modul';
 const act=M.filter(m=>S[m.id].on).map(m=>m.id).join();
 document.querySelectorAll('[data-p]').forEach(b=>b.setAttribute('aria-pressed',M.map(m=>m.id).filter(id=>PRESET[b.dataset.p].includes(id)).join()==act));save()}

const drw=$('#drawer'),scr=$('#scrim'),mb=$('#menuBtn');
function menu(open){drw.classList.toggle('open',open);scr.hidden=!open;mb.setAttribute('aria-expanded',open);if(open)drw.querySelector('[aria-selected=true]')?.focus();else if(matchMedia('(max-width:900px)').matches)mb.focus()}
mb.addEventListener('click',()=>menu(!drw.classList.contains('open')));
$('#closeBtn').addEventListener('click',()=>menu(false));scr.addEventListener('click',()=>menu(false));
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&drw.classList.contains('open'))menu(false)});
$('#tabs').addEventListener('click',e=>{const sb=e.target.closest('[data-lbm]');
 if(sb){S.lb.method=sb.dataset.lbm;S.tab='lb';subOpen=true;renderTabs();renderForm();renderOut();if(drw.classList.contains('open')){menu(false);$('#form').scrollIntoView({block:'start'})}return}
 const b=e.target.closest('[data-t]');if(!b)return;
 if(b.dataset.t=='lb'){subOpen=S.tab=='lb'?!subOpen:true;S.tab='lb';renderTabs();renderForm();renderOut();$('#tabs [data-t=lb]').focus();return}
 S.tab=b.dataset.t;renderTabs();renderForm();renderOut();if(drw.classList.contains('open')){menu(false);$('#form').scrollIntoView({block:'start'})}});
document.querySelectorAll('[data-ros]').forEach(b=>b.addEventListener('click',()=>{S.ros=b.dataset.ros;renderTabs();renderForm();renderOut()}));
$('#cmt').addEventListener('change',e=>{S.cmt=e.target.checked;renderOut()});
$('#safe').addEventListener('change',e=>{S.safe=e.target.checked;renderOut()});
const ob=$('#optBtn'),op=$('#optPop'),optSet=v=>{op.hidden=!v;ob.setAttribute('aria-expanded',v)};
ob.addEventListener('click',e=>{e.stopPropagation();optSet(op.hidden)});
document.addEventListener('click',e=>{if(!op.hidden&&!e.target.closest('.optw'))optSet(false)});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!op.hidden){optSet(false);ob.focus()}});
$('#vseg').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;S.view=b.dataset.v;renderOut()});
$('#presets').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=PRESET[b.dataset.p];for(const m of M)S[m.id].on=p.includes(m.id);S.tab=p[1]||p[0];renderTabs();renderForm();renderOut()});
function dl(name,text,type){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
const csv=r=>r.map(x=>x.map(v=>/[",;\n]/.test(v)?'"'+String(v).replace(/"/g,'""')+'"':v).join(',')).join('\r\n');
function printVc(){const s=S.hotspot,d=esc(s.dns_name),same=s.vmode=='same';
 const cards=X.hs.map(([u,p,pr,up])=>`<div class="v"><div class="t"><b>${d}</b><span>${esc(s.price)}</span></div><div class="k">${same?'Kode':'User'}</div><div class="c">${esc(u)}</div>${same?'':`<div class="k">Password</div><div class="c s">${esc(p)}</div>`}<div class="f">${esc(pr)}${up?' · '+esc(up):''}</div></div>`).join('');
 const html=`<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>Voucher ${d}</title><style>body{margin:12px;font:13px Arial,sans-serif;color:#111}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.v{border:1px dashed #555;padding:8px;break-inside:avoid}.t{display:flex;justify-content:space-between;border-bottom:2px solid #e8251a;padding-bottom:4px;margin-bottom:6px}.k{font-size:10px;color:#555}.c{font:bold 20px 'Courier New',monospace;letter-spacing:2px}.c.s{font-size:15px}.f{margin-top:4px;font-size:11px;color:#333}@media print{body{margin:0}}</style></head><body><div class="g">${cards}</div><script>onload=()=>print()<\/script></body></html>`;
 const u=URL.createObjectURL(new Blob([html],{type:'text/html'})),a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
const fm=$('#form');
function collect(w){const clean=i=>i.value.replace(/,/g,'').trim();
 return w.classList.contains('rf')?[...w.querySelectorAll('.rrow')].map(r=>[...r.querySelectorAll('input')].map(clean).join(',')).join('\n'):[...w.querySelectorAll('.lrow input')].map(clean).join(',')}
fm.addEventListener('input',e=>{const t=e.target,s=S[S.tab];if(t.id=='on')return;const cc=t.closest('.card2');if(cc&&t.dataset.c){const k=cc.closest('[data-ck]').dataset.ck,i=+cc.dataset.ci;if(!Array.isArray(s[k])||!s[k].length)s[k]=[{}];s[k][i]=s[k][i]||{};s[k][i][t.dataset.c]=t.value;renderOut();return}
 const fw=t.closest('[data-fk]');if(fw){s[fw.dataset.fk]=collect(fw);renderOut();return}if(!t.dataset.k)return;s[t.dataset.k]=t.type=='checkbox'?t.checked:t.value;renderOut()});
fm.addEventListener('change',e=>{const t=e.target;if(t.id=='on'){S[S.tab].on=t.checked;renderTabs();renderOut();return}if(t.closest('.cf')){if(t.dataset.c=='mode'){renderForm();return}if(t.dataset.c=='name'){const id=document.activeElement?.id;renderForm();if(id)document.getElementById(id)?.focus()}return}if(t.tagName=='SELECT'||t.type=='checkbox'){const id=t.id;if(t.dataset.k=='method')renderTabs();renderForm();document.getElementById(id)?.focus()}});
fm.addEventListener('click',e=>{const t=e.target;const cb=t.closest('[data-cadd],[data-cdel]');
 if(cb){const k=cb.closest('[data-ck]').dataset.ck,s=S[S.tab];let a=Array.isArray(s[k])?s[k]:[];if(!a.length)a=[{}];
  if(cb.dataset.cadd!==undefined){a.push({});s[k]=a;renderForm();renderOut();const cs=document.querySelectorAll(`[data-ck="${k}"] .card2`);cs[cs.length-1].querySelector('input,select').focus()}
  else{a.splice(+cb.dataset.cdel,1);s[k]=a.length?a:[{}];renderForm();renderOut()}return}
 const ab=t.closest('[data-add],[data-del]');
 if(ab){const w=ab.closest('[data-fk]'),k=w.dataset.fk,s=S[S.tab],isR=w.classList.contains('rf'),sep=isR?'\n':',';let a=collect(w).split(sep);
  if(ab.dataset.add){a.push(isR?'':'');s[k]=a.join(sep);renderForm();const ws=$(`[data-fk="${k}"]`),ins=ws.querySelectorAll(isR?'.rrow':'.lrow');ins[ins.length-1].querySelector('input').focus()}
  else{a.splice(+ab.dataset.del,1);if(!a.length)a=[''];s[k]=a.join(sep);renderForm();renderOut()}return}if(t.id=='reseed'){S.seed=(S.seed*7919+13)%1e9;renderOut()}
 if(t.dataset.csv=='pppoe')dl('akun-pppoe.csv',csv([['username','password','profil'],...X.pppoe]),'text/csv');
 if(t.dataset.csv=='hs')dl('voucher-hotspot.csv',csv([['username','password','profil','limit-uptime'],...X.hs]),'text/csv');
 if(t.id=='print')printVc();
 if(t.id=='reset'){const m=M.find(x=>x.id==S.tab),on=S[m.id].on;S[m.id]={on};for(const f of m.f)S[m.id][f[0]]=cl(f[3]);renderForm();renderOut()}});
async function clip(t){try{await navigator.clipboard.writeText(t);return}catch(e){}
 const ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(x){}ta.remove()}
$('#copy').addEventListener('click',async()=>{const b=$('#copy');await clip($('#pre').dataset.txt);b.textContent='Tersalin';setTimeout(()=>b.textContent=S.view!='all'?'Salin modul':'Salin semua',1500)});
$('#pre').addEventListener('click',async e=>{const ln=e.target.closest('.ln');
 if(ln&&!e.target.closest('.cp')){const sel=getSelection();if(sel&&String(sel).trim())return;const t=ln.textContent.trim();if(!t)return;await clip(t);
  document.querySelectorAll('.ln.ok').forEach(x=>x.classList.remove('ok'));ln.classList.add('ok');clearTimeout(ln._h);ln._h=setTimeout(()=>ln.classList.remove('ok'),1400);
  let tt=document.getElementById('lnToast');if(!tt){tt=document.createElement('div');tt.id='lnToast';tt.className='pwa-toast';tt.setAttribute('role','status');document.body.appendChild(tt)}
  tt.textContent='1 baris disalin';tt.hidden=false;clearTimeout(tt._h);tt._h=setTimeout(()=>tt.hidden=true,1500);return}
 const b=e.target.closest('.cp');if(!b)return;const s=SECS[+b.dataset.i];if(!s)return;await clip(s.lines.join('\n'));
 b.classList.add('ok');b.lastChild.textContent='Tersalin';setTimeout(()=>{b.classList.remove('ok');b.lastChild.textContent='Salin'},1500)});
$('#impcp').addEventListener('click',async e=>{const b=e.currentTarget;await clip($('#impcmd').textContent);b.classList.add('ok');b.lastChild.textContent='Tersalin';setTimeout(()=>{b.classList.remove('ok');b.lastChild.textContent='Salin'},1500)});
const wb=$('#wrap'),setWrap=()=>{$('#pre').classList.toggle('wrap',S.wrap);wb.setAttribute('aria-pressed',S.wrap)};
wb.addEventListener('click',()=>{S.wrap=!S.wrap;setWrap();save()});
$('#dl').addEventListener('click',()=>dl(fname(),$('#pre').dataset.txt.replace(/\n/g,'\r\n'),'text/plain'));
const fab=$('#fab'),fio=new IntersectionObserver(es=>{fab.hidden=es[0].isIntersecting});fio.observe($('#hasil'));
function norm(s){if(!s||!s.basic)s=def();if(s.safe===undefined)s.safe=true;if(s.wrap===undefined)s.wrap=true;if(!s.view)s.view='mod';if(!s.tab||!M.some(m=>m.id==s.tab))s.tab='basic';if(!s.seed)s.seed=Date.now()%1e9;if(!s.ros)s.ros='7';
 for(const m of M){s[m.id]=s[m.id]||{on:m.on};for(const f of m.f)if(s[m.id][f[0]]===undefined)s[m.id][f[0]]=cl(f[3])}
 if(s.queue&&typeof s.queue.list=='string'&&!s.queue._mig){const it=[];if(s.queue.parent)it.push({name:'TOTAL',target:s.queue.ptarget||'',max:s.queue.plimit||'',parent:''});rows(s.queue.list).forEach(x=>it.push({name:x[0],target:x[1]||'',max:x[2]||'',parent:s.queue.parent?'TOTAL':''}));if(it.length)s.queue.items=it;s.queue._mig=1}
 if(s.qtree&&s.qtree.pcq===false&&!s.qtree._qm){s.qtree.qtype='default-small';s.qtree._qm=1}
 return s}
S=norm(S);P.list[P.cur]=S;
const pd=$('#profDlg');
function renderProf(){$('#profName').textContent=P.cur;const ns=Object.keys(P.list);
 $('#profList').innerHTML=ns.map(n=>`<div class="prow${n==P.cur?' cur':''}"><div><b>${esc(n)}</b><span>${n==P.cur?'Sedang dipakai':M.filter(m=>P.list[n][m.id]&&P.list[n][m.id].on).length+' modul aktif'}</span></div><div class="pacts">${n==P.cur?'':`<button class="btn" data-puse="${esc(n)}">Pakai</button>`}<button class="btn" data-pren="${esc(n)}">Ganti nama</button>${ns.length>1?`<button class="btn del2" data-pdel="${esc(n)}">Hapus</button>`:''}</div></div>`).join('')}
function useProf(n){save();P.cur=n;S=norm(cl(P.list[n]));P.list[n]=S;subOpen=S.tab=='lb';setWrap();renderTabs();renderForm();renderOut();renderProf()}
const uniq=n=>{let b=n.trim()||'Router',k=b,i=2;while(P.list[k])k=`${b} (${i++})`;return k};
$('#profBtn').addEventListener('click',()=>{renderProf();pd.hidden=false;$('#profNew').focus()});
$('#profClose').addEventListener('click',()=>pd.hidden=true);
pd.addEventListener('click',e=>{if(e.target==pd)pd.hidden=true});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!pd.hidden)pd.hidden=true});
$('#profAdd').addEventListener('click',()=>{const v=$('#profNew').value;if(!v.trim()){$('#profNew').focus();return}const n=uniq(v);save();P.list[n]=$('#profCopy').checked?cl(S):def();$('#profNew').value='';useProf(n);pd.hidden=true});
$('#profNew').addEventListener('keydown',e=>{if(e.key=='Enter')$('#profAdd').click()});
$('#profList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.puse){useProf(b.dataset.puse);pd.hidden=true}
 if(b.dataset.pren){const o=b.dataset.pren,v=prompt('Nama baru untuk '+o,o);if(!v||!v.trim()||v.trim()==o)return;const n=uniq(v);P.list[n]=P.list[o];delete P.list[o];if(P.cur==o)P.cur=n;save();renderProf()}
 if(b.dataset.pdel){const n=b.dataset.pdel;if(!confirm('Hapus profil "'+n+'"? Isiannya hilang dari perangkat ini.'))return;delete P.list[n];if(P.cur==n)useProf(Object.keys(P.list)[0]);else{save();renderProf()}}});
$('#profExp').addEventListener('click',()=>{save();dl('skrip-generat-profil.json',JSON.stringify({app:'skrip-generat',ver:1,list:P.list},null,2),'application/json')});
$('#profImp').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const d=JSON.parse(await f.text()),L=d&&d.list?d.list:d;let c=0;for(const [k,v] of Object.entries(L||{}))if(v&&typeof v=='object'&&v.basic){P.list[uniq(k)]=norm(v);c++}
  save();renderProf();$('#profMsg').textContent=c?`${c} profil diimpor`:'Tidak ada profil yang dikenali di file itu'}catch(x){$('#profMsg').textContent='File tidak bisa dibaca sebagai profil Skrip Generat'}});
renderProf();
setWrap();renderTabs();renderForm();renderOut();
function $(s){return document.querySelector(s)}
}
