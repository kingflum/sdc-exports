const D=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(window.__x),c=>c.charCodeAt(0))));
/* Charts for the exports page. Plain SVG, no libraries. */
const C={o:'#E85D0C',a:'#E3A83C',b:'#1F6FB2',l:'#55A5E0',p:'#7A5BB5',g:'#cfc8b8',ink:'#2a2118',soft:'#6d5e46',grid:'#efe9dc',axis:'#b9ae97'};
const COL={price:[C.b,C.l,C.a,C.o],material:[C.o,C.a,C.b,C.l,C.p],movement:[C.o,C.b]};
const NAME={'CHF <200':'Under CHF 200','CHF 200-500':'CHF 200 to 500','CHF 500-3,000':'CHF 500 to 3,000','CHF >3,000':'Over CHF 3,000','Precious metals':'Gold and platinum','Bimetallic':'Two-tone'};
const nm=s=>NAME[s]||s, low=s=>/^CHF/.test(s)?s:s[0].toLowerCase()+s.slice(1), MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const N=D.n, ymi=i=>[D.start+Math.floor(i/12),i%12], mon=i=>{const[y,m]=ymi(i);return MON[m]+' '+y}, L12='12 months to '+mon(N-1);
const sum12=(a,i,j)=>{let s=0;for(let k=i-11;k<=i;k++)s+=j==null?a[k]:a[k][j];return s};
const f0=v=>Math.round(v).toLocaleString('en-GB'), f1=v=>v.toLocaleString('en-GB',{minimumFractionDigits:1,maximumFractionDigits:1});
const sg=(v,d=1)=>{const t=Math.abs(v).toFixed(d);return +t===0?'0':(v>0?'+':'−')+t}, millions=k=>k>=1000?f1(k/1000)+'m':k?f0(k)+'k':'0', bn=m=>m>=1000?'CHF '+f1(m/1000)+'bn':'CHF '+f0(m)+'m';
const SRC='Source: Federation of the Swiss Watch Industry',MSRC=SRC+(D.note?'. '+D.note:''), NS='http://www.w3.org/2000/svg';
const svgEl=(t,a,x)=>{const e=document.createElementNS(NS,t);for(const k in a||{})e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e};
const H=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const tip=document.getElementById('tip');let tipT=0;
function showTip(ev,head,rows){tip.textContent='';tip.append(H('span','h',head));
  rows.forEach(r=>{const d=H('div');if(r[2]){const i=H('i');i.style.background=r[2];d.append(i)}d.append(H('b','',r[1]),document.createTextNode(r[0]));tip.append(d)});
  const w=tip.offsetWidth,h=tip.offsetHeight;let x=ev.clientX+14,y=ev.clientY-h-12;if(x+w>innerWidth-8)x=ev.clientX-w-14;if(x<8)x=8;if(y<8)y=ev.clientY+18;
  tip.style.transform=`translate(${x}px,${y}px)`;tip.style.opacity=1;tipT=performance.now()}
const hideTip=()=>{tip.style.opacity=0};
addEventListener('scroll',()=>{if(performance.now()-tipT>250)hideTip()},{passive:true});
const ticks=(lo,hi,n)=>{const s=(hi-lo)/n,p=10**Math.floor(Math.log10(s)),q=[1,2,2.5,5,10].find(k=>k*p>=s)*p,o=[];for(let v=Math.ceil(lo/q-1e-9)*q;v<=hi+q*1e-6;v+=q)o.push(+v.toFixed(6));return o};
const meas=document.createElement('canvas').getContext('2d');const tw=(t,s,b)=>{meas.font=(b?'600 ':'')+s+'px system-ui,sans-serif';return meas.measureText(t).width};

/* A card: title, subtitle, legend, plot, then source / picture / link */
const cards={};
function card(id,o){cards[id]=o;const el=document.getElementById(id);el.textContent='';
  el.append(H('h3','',o.title));if(o.sub)el.append(H('p','s',o.sub));
  if(o.legend){const l=H('div','legend');o.legend.forEach(([n,c,ln])=>{const s=H('span'),i=H('i',ln?'ln':'');i.style.background=c;s.append(i,document.createTextNode(n));l.append(s)});el.append(l)}
  const plot=H('div','plot');el.append(plot);
  const foot=H('div','foot');foot.append(H('span','src',o.src||SRC));
  const btn=(t,f)=>{const b=H('button','',t);b.type='button';b.onclick=()=>f(b);foot.append(b)};
  btn('Save picture',()=>savePng(id));
  btn('Copy link',b=>{const u=D.url+'#'+id;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy link',1500)}).catch(()=>prompt('Link to this chart',u))});
  el.append(foot);
  o.render=()=>{const w=plot.clientWidth;if(!w)return;const s=o.draw(w);s.setAttribute('role','img');s.setAttribute('aria-label',o.title+'. '+(o.sub||''));plot.replaceChildren(s)};
  o.render();o.w=plot.clientWidth}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>Object.values(cards).forEach(o=>o.render()),120)});
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function wrapText(t,size,bold,max){const out=[];let l='';t.split(' ').forEach(w=>{const q=l?l+' '+w:w;if(tw(q,size,bold)>max&&l){out.push(l);l=w}else l=q});out.push(l);return out}
function savePng(id){const o=cards[id],W=900,P=28,s=o.draw(W-2*P),h=+s.getAttribute('height'),g=svgEl('svg',{xmlns:NS,width:W});let y=P;
  const add=(ls,sz,b,c,lh)=>ls.forEach(l=>{y+=lh;g.append(svgEl('text',{x:P,y,'font-size':sz,'font-weight':b?600:400,fill:c,'font-family':'system-ui,Arial,sans-serif'},l))});
  add(wrapText(o.title,23,1,W-2*P-20),23,1,C.ink,28);y+=4;if(o.sub)add(wrapText(o.sub,14,0,W-2*P-20),14,0,C.soft,19);
  if(o.legend){y+=22;let x=P;o.legend.forEach(([n,c])=>{const k=tw(n,13)+36;if(x+k>W-P){x=P;y+=20}g.append(svgEl('rect',{x,y:y-10,width:12,height:12,rx:2,fill:c}),svgEl('text',{x:x+18,y,'font-size':13,fill:C.ink,'font-family':'system-ui,Arial,sans-serif'},n));x+=k})}
  y+=16;s.setAttribute('x',P);s.setAttribute('y',y);s.setAttribute('width',W-2*P);s.setAttribute('font-family','system-ui,Arial,sans-serif');g.append(s);y+=h+30;
  g.append(svgEl('text',{x:P,y,'font-size':12,fill:C.soft,'font-family':'system-ui,Arial,sans-serif'},o.src||SRC),svgEl('text',{x:W-P,y,'text-anchor':'end','font-size':12,'font-weight':600,fill:'#B8480A','font-family':'system-ui,Arial,sans-serif'},D.url.replace(/^https?:\/\/|\/$/g,'')));
  y+=20;g.setAttribute('height',y);g.setAttribute('viewBox',`0 0 ${W} ${y}`);g.prepend(svgEl('rect',{width:W,height:y,fill:'#fff'}));
  const im=new Image;im.onload=()=>{const c=document.createElement('canvas');c.width=W*2;c.height=y*2;const x=c.getContext('2d');x.scale(2,2);x.drawImage(im,0,0);c.toBlob(b=>save(b,'swiss-watch-exports-'+id+'.png'))};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(g))}
function frame(w,h,m){const s=svgEl('svg',{width:w,height:h,viewBox:`0 0 ${w} ${h}`,'font-family':'system-ui,sans-serif','font-size':12,tabindex:0});s.m=m;return s}
const T=(s,x,y,t,a)=>{const e=svgEl('text',Object.assign({x,y,fill:C.soft},a),t);s.append(e);return e};
function yAxis(s,w,m,h,lo,hi,fmt,n=4){const Y=v=>m.t+(h-m.t-m.b)*(1-(v-lo)/(hi-lo));ticks(lo,hi,n).forEach(v=>{s.append(svgEl('line',{x1:m.l,x2:w-m.r,y1:Y(v),y2:Y(v),stroke:Math.abs(v)<1e-9?C.axis:C.grid,'stroke-width':1}));T(s,m.l-7,Y(v)+4,fmt(v),{'text-anchor':'end'})});return Y}
/* pointer and arrow-key reading for anything laid out left to right */
function reader(s,n,at,move,out){let i=n-1;const go=(ev,k)=>{i=Math.max(0,Math.min(n-1,k));move(ev,i)};
  s.addEventListener('pointermove',e=>{const r=s.getBoundingClientRect(),x=(e.clientX-r.left)*(+s.getAttribute('width')/r.width);let b=0,d=1e9;for(let k=0;k<n;k++){const q=Math.abs(at(k)-x);if(q<d){d=q;b=k}}go(e,b)});
  s.addEventListener('pointerleave',()=>{hideTip();out()});s.addEventListener('blur',()=>{hideTip();out()});
  s.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(!k)return;e.preventDefault();const r=s.getBoundingClientRect();i=Math.max(0,Math.min(n-1,i+k));go({clientX:r.left+at(i)*r.width/+s.getAttribute('width'),clientY:r.top+60},i)})}

/* Columns, one series: latest in orange, labelled first / highest / last */
function columns(data,{fmt,axis,h=290,label}){return w=>{const m={t:26,r:6,b:26,l:40},s=frame(w,h,m),hi=Math.max(...data.map(d=>d.v))*1.04,Y=yAxis(s,w,m,h,0,hi,axis),bw=(w-m.l-m.r)/data.length,B=Math.min(24,bw-2.5),top=data.reduce((a,d,i)=>d.v>data[a].v?i:a,0),L=data.length-1;
  const X=i=>m.l+bw*(i+.5),R=[];
  data.forEach((d,i)=>{const y=Y(d.v),r=Math.min(3,B/2),x=X(i)-B/2,p=svgEl('path',{d:`M${x},${Y(0)}V${y+r}q0,${-r} ${r},${-r}h${B-2*r}q${r},0 ${r},${r}V${Y(0)}z`,fill:i===L||(i===top&&X(L)-X(i)>=44)?C.o:C.g});R.push(p);s.append(p)});
  const step=Math.ceil(data.length/((w-m.l)/ (w<460?52:46)));data.forEach((d,i)=>{if(i===L)T(s,Math.min(X(i),w-m.r)+4,h-8,'Latest',{'text-anchor':'end','font-weight':600,fill:C.ink});else if(i%step===0&&X(i)<w-m.r-56)T(s,X(i),h-8,d.x,{'text-anchor':'middle'})});
  const lab=new Set([0,top,L]);[...lab].forEach(i=>{if(i===top&&i!==L&&X(L)-X(i)<44)return;const lx=i===0?Math.max(X(i),m.l+12):i===L?Math.min(X(i),w-m.r-14):X(i),lw=tw(label(data[i].v),13,1)/2,ly=Math.min(...data.map((q,k)=>Math.abs(X(k)-lx)<lw+B/2?Y(q.v):1e9));T(s,lx,ly-7,label(data[i].v),{'text-anchor':'middle','font-weight':600,fill:C.ink,'font-size':13})});
  reader(s,data.length,X,(e,i)=>{R.forEach((p,k)=>p.setAttribute('opacity',k===i?1:.55));showTip(e,data[i].full||String(data[i].x),[[data[i].what||'',fmt(data[i].v),C.o]].concat(data[i].extra||[]))},()=>R.forEach(p=>p.setAttribute('opacity',1)));return s}}

/* Lines over months. series: {n,c,v[]}; first index = i0 */
function lines(series,{i0,fmt,axis,h=340,zero,x=mon,every=24,xl}){return w=>{const n=series[0].v.length,small=w<560,ends=series.map(s=>({s,v:s.v[n-1]})),lw=small?0:Math.max(...series.map(s=>tw(s.n,13,1)))+tw('+00.0 ',13)+26,m={t:14,r:small?10:lw,b:26,l:44};
  const all=series.flatMap(s=>s.v),lo0=Math.min(...all,zero?0:1e9),hi0=Math.max(...all,zero?0:-1e9),pad=(hi0-lo0)*.05,lo=lo0<0?lo0-pad:Math.max(0,zero?0:lo0-pad),hi=hi0+pad,s=frame(w,h,m),Y=yAxis(s,w,m,h,lo,hi,axis,6),X=i=>m.l+(w-m.l-m.r)*i/(n-1);
  for(let i=0;i<n;i++){const t=xl?xl(i,w):(()=>{const[y,mo]=ymi(i+i0);return mo===11&&(y-2013)%(small?4:2)===0?'Dec '+y:null})();if(t&&X(i)<w-m.r-(small?0:-20))T(s,X(i),h-8,t,{'text-anchor':i===0?'start':'middle'})}
  const cross=svgEl('line',{y1:m.t,y2:h-m.b,stroke:C.axis,'stroke-width':1,opacity:0});s.append(cross);
  series.forEach(q=>s.append(svgEl('path',{d:'M'+q.v.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join('L'),fill:'none',stroke:q.c,'stroke-width':2.4,'stroke-linejoin':'round','stroke-linecap':'round'})));
  if(!small){ends.sort((a,b)=>b.v-a.v);let last=-99;const pos=ends.map(e=>{let y=Math.max(Y(e.v),last+17);last=y;return y});const over=pos[pos.length-1]-(h-m.b+4);if(over>0)for(let k=pos.length-1,lim=h-m.b+4;k>=0;k--){if(pos[k]>lim)pos[k]=lim;lim=pos[k]-17}
    ends.forEach((e,k)=>{const y=pos[k],xe=X(n-1);if(Math.abs(y-Y(e.v))>3)s.append(svgEl('path',{d:`M${xe+5},${Y(e.v)}L${xe+13},${y}`,stroke:C.axis,fill:'none'}));s.append(svgEl('circle',{cx:xe,cy:Y(e.v),r:4,fill:e.s.c,stroke:'#fff','stroke-width':2}));const t=T(s,xe+16,y+4,'',{'font-size':13,fill:C.ink});t.append(svgEl('tspan',{'font-weight':600},fmt(e.v)+' '),document.createTextNode(e.s.n))})}
  const dots=series.map(q=>{const c=svgEl('circle',{r:4.5,fill:q.c,stroke:'#fff','stroke-width':2,opacity:0});s.append(c);return c});
  reader(s,n,X,(e,i)=>{cross.setAttribute('x1',X(i));cross.setAttribute('x2',X(i));cross.setAttribute('opacity',1);dots.forEach((d,k)=>{d.setAttribute('cx',X(i));d.setAttribute('cy',Y(series[k].v[i]));d.setAttribute('opacity',1)});showTip(e,x(i+i0),series.map(q=>[q.n,fmt(q.v[i]),q.c]).sort((a,b)=>0))},()=>{cross.setAttribute('opacity',0);dots.forEach(d=>d.setAttribute('opacity',0))});return s}}

/* Stacked 100% columns on a true time axis, so missing years stay visible as gaps */
function stacked(years,segs,cols,get,fmtTip){return w=>{const h=360,m={t:8,r:8,b:26,l:44},s=frame(w,h,m),Y=yAxis(s,w,m,h,0,100,v=>v+'%',4),y0=years[0].y,slots=years[years.length-1].y-y0+1,bw=(w-m.l-m.r)/slots,B=Math.min(26,bw-2.5),X=d=>m.l+bw*(d.y-y0+.5),G=[];
  years.forEach(d=>{let acc=0;const g=svgEl('g');segs.forEach((q,k)=>{const v=get(d,q),y1=Y(acc),y2=Y(acc+v);g.append(svgEl('rect',{x:X(d)-B/2,y:y2+(k===segs.length-1?0:1),width:B,height:Math.max(0,y1-y2-1),fill:cols[k]}));if(B>=24&&w>700&&(d===years[0]||d===years[years.length-1])&&y1-y2>16)g.append(svgEl('text',{x:X(d),y:(y1+y2)/2+4,'text-anchor':'middle','font-size':12,'font-weight':600,fill:[C.a,C.l].includes(cols[k])?C.ink:'#fff'},Math.round(v)));acc+=v});s.append(g);G.push(g)});
  const step=w<520?5:w<800?4:2;for(let k=0;k<slots;k++){const y=y0+k;if(k===slots-1)T(s,w-m.r,h-8,'Latest',{'text-anchor':'end','font-weight':600,fill:C.ink});else if(k%step===0&&k<slots-2)T(s,m.l+bw*(k+.5),h-8,y,{'text-anchor':'middle'})}
  const miss=[];for(let k=0;k<slots;k++)if(!years.some(d=>d.y===y0+k))miss.push(k);let a=0;while(a<miss.length){let b=a;while(miss[b+1]===miss[b]+1)b++;if(bw*(b-a+1)>70){const cx=m.l+bw*((miss[a]+miss[b])/2+.5);T(s,cx,h/2-2,'No split',{'text-anchor':'middle'});T(s,cx,h/2+13,'published',{'text-anchor':'middle'})}a=b+1}
  reader(s,years.length,i=>X(years[i]),(e,i)=>{G.forEach((g,k)=>g.setAttribute('opacity',k===i?1:.5));showTip(e,years[i].full||String(years[i].y),segs.map((q,k)=>[nm(q),fmtTip(get(years[i],q)),cols[k]]).reverse())},()=>G.forEach(g=>g.setAttribute('opacity',1)));return s}}

/* Horizontal bars either side of zero */
function diverge(data,{fmt,unit,tipf,one}){return w=>{const rh=34,lab=Math.min(w*.36,Math.max(...data.map(d=>tw(d.n,13)))+14),h=data.length*rh+30,m={t:6,r:8,b:24,l:lab},s=frame(w,h,m),mx=Math.max(...data.map(d=>Math.abs(d.v)),.1),neg=data.some(d=>d.v<0),pos=data.some(d=>d.v>0),nl=one?74:Math.max(52,...data.map(d=>tw(fmt(d.v),13,1)+12)),x0=m.l+(neg?nl:4),x1=w-m.r-(pos?nl:4),lo=neg?Math.min(...data.map(d=>d.v)):0,hi=pos?Math.max(...data.map(d=>d.v)):0,X=v=>x0+(x1-x0)*(v-lo)/((hi-lo)||1);
  s.append(svgEl('line',{x1:X(0),x2:X(0),y1:m.t,y2:h-m.b,stroke:C.axis}));
  data.forEach((d,i)=>{const y=m.t+i*rh+7,a=X(Math.min(0,d.v)),b=X(Math.max(0,d.v)),r=Math.min(4,(b-a)/2),up=one?false:d.v>=0,p=svgEl('path',{d:up?`M${a},${y}H${b-r}q${r},0 ${r},${r}V${y+20-r}q0,${r} ${-r},${r}H${a}z`:`M${b},${y}H${a+r}q${-r},0 ${-r},${r}V${y+20-r}q0,${r} ${r},${r}H${b}z`,fill:d.c||(up?C.o:C.b)});
    T(s,m.l-10,y+14.5,d.n,{'text-anchor':'end','font-size':13,fill:C.ink});s.append(p);T(s,up?b+6:a-6,y+14.5,fmt(d.v),{'text-anchor':up?'start':'end','font-size':13,'font-weight':600,fill:C.ink});
    const hit=svgEl('rect',{x:0,y:m.t+i*rh,width:w,height:rh,fill:'transparent'});hit.addEventListener('pointermove',e=>{p.setAttribute('opacity',.75);showTip(e,d.n,tipf(d))});hit.addEventListener('pointerleave',()=>{p.setAttribute('opacity',1);hideTip()});s.append(hit)});
  T(s,X(0),h-6,unit,{'text-anchor':one?(neg?'end':'start'):'middle'});return s}}

/* Small line charts, one panel each */
function panels(series,{i0,fmt,axis,shared,per,note,ph=150}){return w=>{const cols=per(w),gap=18,pw=(w-gap*(cols-1))/cols,rows=Math.ceil(series.length/cols),HH=ph+40,h=rows*HH-6,s=frame(w,h,{}),n=series[0].v.length,ml=44,all=Math.max(...series.flatMap(q=>q.v)),G=[];
  series.forEach((q,k)=>{const ox=(k%cols)*(pw+gap),oy=Math.floor(k/cols)*HH,g=svgEl('g',{transform:`translate(${ox},${oy})`}),hi=(shared?all:Math.max(...q.v))*1.08,X=i=>ml+(pw-ml-6)*i/(n-1),Y=v=>30+(ph-30)*(1-v/hi);
    g.append(svgEl('text',{x:0,y:13,'font-size':13.5,'font-weight':600,fill:C.ink},q.n),svgEl('text',{x:pw-4,y:13,'text-anchor':'end','font-size':13,'font-weight':600,fill:C.ink},fmt(q.v[n-1])));
    ticks(0,hi,3).forEach(v=>{g.append(svgEl('line',{x1:ml,x2:pw-4,y1:Y(v),y2:Y(v),stroke:v?C.grid:C.axis}),svgEl('text',{x:ml-6,y:Y(v)+4,'text-anchor':'end','font-size':11,fill:C.soft},axis(v)))});
    const pts=q.v.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join('L');g.append(svgEl('path',{d:`M${X(0)},${Y(0)}L${pts}L${X(n-1)},${Y(0)}z`,fill:q.c,opacity:.1}),svgEl('path',{d:'M'+pts,fill:'none',stroke:q.c,'stroke-width':2,'stroke-linejoin':'round'}),svgEl('circle',{cx:X(n-1),cy:Y(q.v[n-1]),r:3.5,fill:q.c,stroke:'#fff','stroke-width':1.5}));
    [0,n-1].forEach(i=>g.append(svgEl('text',{x:X(i),y:ph+14,'text-anchor':i?'end':'start','font-size':11,fill:C.soft},mon(i+i0))));
    const dot=svgEl('circle',{r:4,fill:q.c,stroke:'#fff','stroke-width':2,opacity:0});g.append(dot);G.push({ox,oy,X,Y,q,dot});s.append(g)});
  const mv=e=>{const r=s.getBoundingClientRect(),f=w/r.width,x=(e.clientX-r.left)*f,y=(e.clientY-r.top)*f,p=G.find(p=>x>=p.ox-gap/2&&x<p.ox+pw+gap/2&&y>=p.oy&&y<p.oy+HH);if(!p){out();return}const i=Math.max(0,Math.min(n-1,Math.round((x-p.ox-ml)/(pw-ml-6)*(n-1))));G.forEach(z=>{z.dot.setAttribute('cx',z.X(i));z.dot.setAttribute('cy',z.Y(z.q.v[i]));z.dot.setAttribute('opacity',1)});showTip(e,'12 months to '+mon(i+i0),[[p.q.n,fmt(p.q.v[i]),p.q.c]])},out=()=>{hideTip();G.forEach(z=>z.dot.setAttribute('opacity',0))};
  s.addEventListener('pointermove',mv);s.addEventListener('pointerleave',out);return s}}

/* Then and now, two dots per row */
function dumbbell(data,{fmt,la,lb}){return w=>{const rh=29,lab=Math.min(w*.32,Math.max(...data.map(d=>tw(d.n,13)))+14),m={t:24,r:14,b:6,l:lab},h=data.length*rh+m.t+m.b,s=frame(w,h,m),hi=Math.max(...data.flatMap(d=>[d.a,d.b]))*1.03,X=v=>m.l+(w-m.l-m.r)*v/hi;
  ticks(0,hi,w<500?3:6).forEach(v=>{s.append(svgEl('line',{x1:X(v),x2:X(v),y1:m.t-4,y2:h-m.b,stroke:v?C.grid:C.axis}));T(s,X(v),14,v?fmt(v):'0',{'text-anchor':'middle'})});
  data.forEach((d,i)=>{const y=m.t+rh*(i+.5);T(s,m.l-10,y+4.5,d.n,{'text-anchor':'end','font-size':13,fill:C.ink});s.append(svgEl('line',{x1:X(d.a),x2:X(d.b),y1:y,y2:y,stroke:C.g,'stroke-width':3}),svgEl('circle',{cx:X(d.a),cy:y,r:5.5,fill:C.b,stroke:'#fff','stroke-width':2}),svgEl('circle',{cx:X(d.b),cy:y,r:6,fill:C.o,stroke:'#fff','stroke-width':2}));
    const hit=svgEl('rect',{x:0,y:y-rh/2,width:w,height:rh,fill:'transparent'});hit.addEventListener('pointermove',e=>showTip(e,d.n,[[la,fmt(d.a),C.b],[lb,fmt(d.b),C.o],['change',sg(100*(d.b/d.a-1),0)+'%']]));hit.addEventListener('pointerleave',hideTip);s.append(hit)});return s}}

/* Year by month grid of changes on the year before */
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const heatCol=v=>{const t=Math.min(1,Math.abs(v)/30);return v>=0?mix('#f4f1ea',C.o,t):mix('#f4f1ea',C.b,t)};
function heat(a,cur,fmt){return w=>{const m={t:22,r:0,b:4,l:44},y0=D.start+1,ys=Math.floor((N-1)/12)+D.start-y0+1,cw=(w-m.l)/12,rh=30,h=m.t+ys*rh+m.b,s=frame(w,h,m);MON.forEach((x,i)=>T(s,m.l+cw*(i+.5),14,w<520?x[0]:x,{'text-anchor':'middle'}));
  for(let r=0;r<ys;r++){const y=y0+ys-1-r;T(s,m.l-8,m.t+r*rh+19,y,{'text-anchor':'end',fill:C.ink});for(let k=0;k<12;k++){const i=(y-D.start)*12+k;if(i>=N)continue;const v=100*(a[i]/a[i-12]-1),x=m.l+cw*k,yy=m.t+r*rh,q=svgEl('rect',{x:x+1,y:yy+1,width:cw-2,height:rh-2,rx:2,fill:heatCol(v)});s.append(q);if(cw>42){const dark=Math.min(1,Math.abs(v)/30)>.8;s.append(svgEl('text',{x:x+cw/2,y:yy+19,'text-anchor':'middle','font-size':12,fill:dark?'#fff':C.ink,'pointer-events':'none'},sg(v,0)+'%'))}
    q.addEventListener('pointermove',e=>showTip(e,MON[k]+' '+y,[['on a year earlier',sg(v)+'%',heatCol(v)],[MON[k]+' '+y,fmt(a[i])],[MON[k]+' '+(y-1),fmt(a[i-12])]]));q.addEventListener('pointerleave',hideTip)}}return s}}

/* Filter rows */
function filters(id,sets,on){const el=document.getElementById(id),st={};sets.forEach(q=>{st[q.k]=q.v;const d=H('div','set');d.append(H('b','',q.t));if(q.sel){const s=H('select');s.setAttribute('aria-label',q.t);q.o.forEach(([v,t])=>{const o=H('option','',t);o.value=v;s.append(o)});s.value=q.v;s.onchange=()=>{st[q.k]=s.value;on(st)};d.append(s)}else{d.setAttribute('role','group');d.setAttribute('aria-label',q.t);q.o.forEach(([v,t])=>{const b=H('button','',t);b.type='button';b.setAttribute('aria-pressed',String(v===q.v));b.onclick=()=>{st[q.k]=v;d.querySelectorAll('button').forEach(z=>z.setAttribute('aria-pressed',String(z===b)));on(st)};d.append(b)})}el.append(d)});on(st)}
const move=(a,b)=>{const p=100*(b/a-1);return (p>=0?'up ':'down ')+Math.abs(p).toFixed(0)+'%'};

/* ---------- Since 2000 ---------- */
const AW=D.wm.price['All watches'],now=j=>sum12(AW,N-1,j),nowV=sum12(D.mm.World,N-1),t0=D.tot[0],best=D.tot.reduce((a,b)=>b[2]>a[2]?b:a);
const yr=(f,u,what)=>D.tot.map(t=>({x:t[0],v:f(t),what})).concat([{x:'Latest',full:L12,v:u,what}]);
{const d=yr(t=>t[1]/1000,nowV/1000,'');card('value',{title:`Money: ${move(t0[1],nowV)} since 2000`,sub:'Value of Swiss watch exports, CHF billion a year',draw:columns(d,{fmt:v=>'CHF '+v.toFixed(1)+'bn',axis:v=>f0(v),label:v=>v.toFixed(1)})})}
{const d=yr(t=>t[2]/1000,now(1)/1000,'');card('watches',{title:`Watches: ${move(best[2],now(1))} since ${best[0]}`,sub:'Number of Swiss watches exported, millions a year',draw:columns(d,{fmt:v=>v.toFixed(1)+' million',axis:v=>f0(v),label:v=>v.toFixed(1)})})}
{const d=yr(t=>t[3]*1000/t[2],now(0)*1000/now(1),''),a=d[0].v,b=d[d.length-1].v,P=D.wm.price,at=(q,i)=>1000*sum12(P[q],i,0)/sum12(P[q],i,1),ch=q=>100*(at(q,N-1)/at(q,N-13)-1),all=ch('All watches'),hi=ch('CHF >3,000');
 const dU=D.seg.price.map(q=>({n:nm(q),a:sum12(P[q],N-13,1),b:sum12(P[q],N-1,1)})).map(r=>({...r,v:r.b-r.a})),T=dU.reduce((x,r)=>x+r.v,0),low5=dU[0].v+dU[1].v,cheap=T>0&&low5>.5*T,ks=v=>(v>0?'+':'−')+f0(Math.abs(v))+'k';
 const why=all<0&&cheap&&hi>0?`Down ${Math.abs(all).toFixed(1)}% in a year because more cheap watches went out. The average one over CHF 3,000 got ${hi.toFixed(1)}% more expensive`:`${all>=0?'Up':'Down'} ${Math.abs(all).toFixed(1)}% in a year. Watches over CHF 3,000: ${hi>=0?'up':'down'} ${Math.abs(hi).toFixed(1)}%`;
 card('average',{title:`Average price: CHF ${f0(a)} in 2000, CHF ${f0(b)} now`,sub:'Average export price of a watch, CHF. '+why,draw:columns(d,{fmt:v=>'CHF '+f0(v),axis:f0,label:f0})});
 card('extra',{title:cheap?`Switzerland sent out ${millions(T)} more watches than a year earlier, and ${low5>=.98*T?'nearly all of them':Math.round(100*low5/T)+'% of them'} cost under CHF 500`:`Switzerland sent out ${millions(Math.abs(T))} ${T>=0?'more':'fewer'} watches than a year earlier`,sub:`Change in the number of watches exported, by export price: ${L12} against the 12 months before`,draw:diverge(dU,{fmt:ks,unit:'No change',tipf:r=>[['the year before',millions(r.a),C.g],['latest 12 months',millions(r.b),C.o],['change',sg(100*(r.b/r.a-1))+'%']]})})}

/* ---------- What kind of watch ---------- */
const DIM={price:'price',material:'metal',movement:'movement'};
filters('f-what',[{k:'d',t:'Split by',v:'price',o:[['price','Price'],['material','Metal'],['movement','Movement']]},{k:'j',t:'Count',v:'1',o:[['1','Watches'],['0','Francs']]}],({d,j})=>{j=+j;
  const segs=D.seg[d],cols=COL[d],W=D.wm[d],Y=D.wy[d],all=W['All watches'],of=j?'the number of watches':'export value',unit=j?millions:bn;
  const sh=(q,i)=>100*sum12(W[q],i,j)/sum12(all,i,j),big=segs.map(q=>({q,a:100*Y[q][2000][j]/Y['All watches'][2000][j],b:sh(q,N-1)}));
  const years=Object.keys(Y['All watches']).map(Number).sort((a,b)=>a-b).map(y=>({y})),ly=years[years.length-1].y+1;years.push({y:ly,full:L12,L:1});const get=(r,q)=>r.L?sh(q,N-1):100*Y[q][r.y][j]/Y['All watches'][r.y][j];
  const top=big.slice().sort((a,b)=>Math.abs(b.b-b.a)-Math.abs(a.b-a.a))[0],leg=segs.map((q,k)=>[nm(q),cols[k]]);
  const what={price:q=>'Watches '+nm(q).replace(/^Under/,'under').replace(/^Over/,'over').replace(/^CHF/,'at CHF'),material:q=>/^Other/.test(q)?'Watches in '+low(q):nm(q)+' watches',movement:q=>q+' watches'}[d];
  card('share',{title:`${what(top.q)}: ${top.a.toFixed(0)}% of ${of} in 2000, ${top.b.toFixed(0)}% now`,sub:`Share of ${of} by ${DIM[d]}. Export prices, finished watches only`,legend:leg,draw:stacked(years,segs,cols,get,v=>v.toFixed(1)+'%')});
  const i0=11,n=N-11,ser=segs.map((q,k)=>({n:nm(q),c:cols[k],v:Array.from({length:n},(_,i)=>sh(q,i+i0)-sh(q,i0))}));
  const up=ser.slice().sort((a,b)=>b.v[n-1]-a.v[n-1])[0],dn=ser.slice().sort((a,b)=>a.v[n-1]-b.v[n-1])[0];
  card('share-change',{title:`Who gained and who lost: ${low(up.n)} is up ${Math.abs(up.v[n-1]).toFixed(1)} points, ${low(dn.n)} is down ${Math.abs(dn.v[n-1]).toFixed(1)}`,sub:`Change in each group's share of ${of} since 2013, in percentage points. Every point covers 12 months, which takes out the Christmas rush`,legend:leg.map(l=>[l[0],l[1],1]),draw:lines(ser,{i0,fmt:v=>sg(v),axis:v=>sg(v,v%1?1:0),zero:1,x:i=>'12 months to '+mon(i)})});
  const dv=big.map((r,k)=>({n:nm(r.q),v:r.b-r.a,a:r.a,b:r.b}));
  card('share-since',{title:'Change in share since 2000',sub:`Percentage points of ${of}: 2000 against the ${L12}`,draw:diverge(dv,{fmt:v=>sg(v),unit:'No change',tipf:r=>[['of '+of+' in 2000',r.a.toFixed(1)+'%'],['now',r.b.toFixed(1)+'%']]})});
  const lv=segs.map((q,k)=>{const v=Array.from({length:n},(_,i)=>sum12(W[q],i+i0,j));const p=v.indexOf(Math.max(...v)),z=100*(1-v[n-1]/v[p]);return{q,n:nm(q),c:cols[k],v,p,z}}),w0=lv.slice().sort((a,b)=>b.z-a.z)[0];
  card('levels',{title:`${what(w0.q)}: ${w0.z.toFixed(0)}% below the high of ${mon(w0.p+i0)}`,sub:`${j?'Number of watches':'Export value'} by ${DIM[d]}, 12-month totals. Each panel has its own scale, starting at zero`,draw:panels(lv,{i0,fmt:unit,axis:j?(v=>v>=1000?+(v/1000).toFixed(1)+'m':v?f0(v)+'k':'0'):(v=>v>=1000?+(v/1000).toFixed(1)+'bn':v?f0(v)+'m':'0'),per:w=>w<520?1:segs.length===5&&w>820?3:2})})});

/* ---------- Where they go ---------- */
filters('f-where',[{k:'j',t:'Show',v:'share',o:[['share','Share of exports'],['chf','Francs']]},{k:'y',t:'Compare with',v:'2011',o:[['2000','2000'],['2011','2011'],['2019','2019']]}],({j,y})=>{
  const i0=11,n=N-11,W=D.mm.World,s=j==='share',val=(a,i)=>s?100*sum12(D.mm[a],i)/sum12(W,i):sum12(D.mm[a],i),fm=s?v=>v.toFixed(1)+'%':bn;
  const ser=D.mk.map(a=>({n:a,c:C.o,v:Array.from({length:n},(_,i)=>val(a,i+i0))})),us=ser[0].v,cn=100*(sum12(D.mm.China,N-1)+sum12(D.mm['Hong Kong'],N-1))/sum12(W,N-1),c11=100*(D.my.China[2011]+D.my['Hong Kong'][2011])/D.my.World[2011];
  card('markets',{src:MSRC,title:`China and Hong Kong took ${c11.toFixed(0)}% of exports in 2011. Now it's ${cn.toFixed(0)}%, and the US alone takes ${(100*sum12(D.mm.USA,N-1)/sum12(W,N-1)).toFixed(0)}%`,sub:`${s?'Share of the value of Swiss watch exports':'Value of Swiss watch exports'}, 12-month totals since 2013. Every panel has the same scale`,draw:panels(ser,{i0,fmt:fm,shared:1,ph:120,axis:s?v=>v+'%':v=>v>=1000?+(v/1000).toFixed(1)+'bn':v+'',per:w=>w<700?2:w<900?4:5})});
  const ch=D.mk.map(a=>{const o=D.my[a][y],oS=100*o/D.my.World[y],nV=sum12(D.mm[a],N-1),nS=100*nV/sum12(W,N-1);return{n:a,a:s?oS:o,b:s?nS:nV,v:s?nS-oS:100*(nV/o-1)}}).sort((a,b)=>b.v-a.v);
  card('market-change',{src:MSRC,title:`${ch[0].n} gained most since ${y}, ${ch[ch.length-1].n} lost most`,sub:s?`Change in share of exports, percentage points: ${y} against the ${L12}`:`Change in export value, percent: ${y} against the ${L12}`,draw:diverge(ch,{fmt:v=>s?sg(v):sg(v,0)+'%',unit:'No change',tipf:r=>[['in '+y,fm(r.a),C.g],['now',fm(r.b),C.o]]})});
  const pk=D.mk.concat('World').map(a=>{const v=Array.from({length:n},(_,i)=>sum12(D.mm[a],i+i0)),p=v.indexOf(Math.max(...v));return{n:a==='World'?'All markets':a,v:100*(v[n-1]/v[p]-1),pv:v[p],nv:v[n-1],p:p+i0,c:a==='World'?C.soft:undefined}}).sort((a,b)=>a.v-b.v);
  card('peaks',{src:MSRC,title:`${pk[0].n} is ${Math.abs(pk[0].v).toFixed(0)}% below its best 12 months`,sub:'How far each market is from its highest 12-month total since 2013, by value',draw:diverge(pk,{fmt:v=>v>-.05?'At its high':sg(v,0)+'%',unit:'At its high',one:1,tipf:r=>[['best, to '+mon(r.p),bn(r.pv),C.g],['now',bn(r.nv),C.b]]})})});
{const col=y=>D.ccHead.indexOf(String(y)),la=D.ccHead[D.ccHead.length-1],A=col(2011),B=D.ccHead.length-1,rows=D.cc.filter(r=>r[0]!=='World').map(r=>({n:r[0],a:+r[A],b:+r[B]})).sort((a,b)=>b.a-a.a).slice(0,16),g=n=>rows.find(r=>r.n===n),two={a:g('China').a+g('Hong Kong').a,b:g('China').b+g('Hong Kong').b};
 card('countries',{title:`China and Hong Kong took ${(two.a/1e6).toFixed(1)} million Swiss watches in 2011 and ${(two.b/1e6).toFixed(1)} million in the last year`,sub:`Number of Swiss watches sent to each country, 16 biggest in 2011. The federation doesn't publish this: it comes from Swiss customs records`,legend:[['2011',C.b],[la,C.o]],src:'Source: Swiss customs, through UN Comtrade',draw:dumbbell(rows,{fmt:v=>v>=1e6?(v/1e6).toFixed(1)+'m':f0(v/1e3)+'k',la:'in 2011',lb:la})})}

/* ---------- Month by month ---------- */
filters('f-months',[{k:'a',t:'Show',v:'World',sel:1,o:[['World','All exports, by value'],['units','All watches, by number'],['CHF <200','Watches under CHF 200, by number'],['CHF 200-500','Watches at CHF 200 to 500, by number'],['CHF 500-3,000','Watches at CHF 500 to 3,000, by number'],['CHF >3,000','Watches over CHF 3,000, by number'],...D.mk.map(a=>[a,a+', by value'])]}],({a})=>{
  const p=a==='units'?'All watches':a,isU=!!D.wm.price[p],v=isU?D.wm.price[p].map(x=>x[1]):D.mm[a],lbl={World:'All Swiss watch exports, by value',units:'All Swiss watches, by number'}[a]||(isU?`Watches ${nm(a).replace(/^Under/,'under').replace(/^Over/,'over').replace(/^CHF/,'at CHF')}, by number`:`Exports to ${a==='USA'?'the US':a==='United Kingdom'?'the UK':a==='UAE'?'the UAE':a}, by value`);
  const fmt=isU?millions:bn,l=100*(v[N-1]/v[N-13]-1);
  card('heat',{title:`${lbl}: ${l>=0?'up':'down'} ${Math.abs(l).toFixed(1)}% in ${mon(N-1)}`,sub:'Change on the same month a year earlier. Orange is up, blue is down, and the strongest colour means 30% or more',draw:heat(v,a,fmt)})});
if(location.hash)setTimeout(()=>document.querySelector(location.hash)?.scrollIntoView(),50);
