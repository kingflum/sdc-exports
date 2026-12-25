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
const isMob=()=>innerWidth<=960;
const hideTip=()=>{tip.style.opacity=0};
addEventListener('scroll',()=>{if(performance.now()-tipT>250)hideTip()},{passive:true});
const ticks=(lo,hi,n)=>{const s=(hi-lo)/n,p=10**Math.floor(Math.log10(s)),q=[1,2,2.5,5,10].find(k=>k*p>=s)*p,o=[];for(let v=Math.ceil(lo/q-1e-9)*q;v<=hi+q*1e-6;v+=q)o.push(+v.toFixed(6));return o};
const meas=document.createElement('canvas').getContext('2d');const tw=(t,s,b)=>{meas.font=(b?'600 ':'')+s+'px system-ui,sans-serif';return meas.measureText(t).width};

/* A card: title, subtitle, legend, plot, then source / picture / link */
const cards={};
function card(id,o){cards[id]=o;const el=document.getElementById(id);el.textContent='';
  el.append(H('h3','',o.title));if(o.sub)el.append(H('p','s',o.sub));
  if(o.legend){const l=H('div','legend');o.legend.forEach(([n,c,ln])=>{const s=H('span'),i=H('i',ln?'ln':'');i.style.background=c;s.append(i,document.createTextNode(n));l.append(s)});el.append(l)}
  const plot=H('div','plot');if(o.play){const b=H('button','play');b.type='button';b.append(H('span','','▶'),document.createTextNode(' '+o.play));b.onclick=()=>plot.firstChild.play();el.append(b);
    if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const ob=new IntersectionObserver(e=>{if(e[0].isIntersecting){ob.disconnect();plot.firstChild.play()}},{threshold:.6});setTimeout(()=>ob.observe(plot),400)}}
  el.append(plot);
  if(o.detail)el.append(H('p','turn','Turn your phone sideways for more detail'));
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
  wrapText(o.src||SRC,12,0,W-2*P-230).forEach((l,i)=>{if(i)y+=16;g.append(svgEl('text',{x:P,y,'font-size':12,fill:C.soft,'font-family':'system-ui,Arial,sans-serif'},l))});g.append(svgEl('text',{x:W-P,y,'text-anchor':'end','font-size':12,'font-weight':600,fill:'#B8480A','font-family':'system-ui,Arial,sans-serif'},D.url.replace(/^https?:\/\/|\/$/g,'')));
  y+=20;g.setAttribute('height',y);g.setAttribute('viewBox',`0 0 ${W} ${y}`);g.prepend(svgEl('rect',{width:W,height:y,fill:'#fff'}));
  const im=new Image;im.onload=()=>{const c=document.createElement('canvas');c.width=W*2;c.height=y*2;const x=c.getContext('2d');x.scale(2,2);x.drawImage(im,0,0);c.toBlob(b=>save(b,'swiss-watch-exports-'+id+'.png'))};
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(g))}
function frame(w,h,m){const s=svgEl('svg',{width:w,height:h,viewBox:`0 0 ${w} ${h}`,'font-family':'system-ui,sans-serif','font-size':12,tabindex:0});s.m=m;return s}
const FULL=N%12===0, LY=ymi(N-1)[0], NOW=FULL?String(LY):L12;
const T=(s,x,y,t,a)=>{const e=svgEl('text',Object.assign({x,y,fill:C.soft},a),t);s.append(e);return e};
function yAxis(s,w,m,h,lo,hi,fmt,n=4){const Y=v=>m.t+(h-m.t-m.b)*(1-(v-lo)/(hi-lo));ticks(lo,hi,n).forEach(v=>{s.append(svgEl('line',{x1:m.l,x2:w-m.r,y1:Y(v),y2:Y(v),stroke:Math.abs(v)<1e-9?C.axis:C.grid,'stroke-width':1}));T(s,m.l-7,Y(v)+4,fmt(v),{'text-anchor':'end'})});return Y}
/* Every year gets its label. Narrow columns get the full year written upright. The last column says exactly which 12 months it covers, on its own row */
const axH=bw=>bw<17?60:42;
function yearAxis(s,w,m,h,items,bw,last){const four=bw>=32,up=bw<17,y=h-m.b+16,step=bw<10.2?2:1,end=items.filter(d=>d.y!=null).pop().y;items.forEach((d,i)=>{if(d.y==null)return;const st={'font-weight':d.b?700:400,fill:d.b?'#B8480A':C.soft};
    if(up){if(i&&(step>1&&i===1||(end-d.y)%step))return;const t=T(s,0,0,d.y,Object.assign(st,{'text-anchor':'end','font-size':10.5}));t.setAttribute('transform',`translate(${d.x+3.7},${h-m.b+6}) rotate(-90)`);return}
    const f=i===0&&!four;T(s,f?d.x+8:d.x,y,four||f?d.y:String(d.y).slice(2),Object.assign(st,{'text-anchor':f?'end':'middle','font-size':four?12:11}))});
  if(last!=null){s.append(svgEl('path',{d:`M${last},${h-m.b+4}V${h-15}`,stroke:'#B8480A','stroke-width':1.5}));T(s,Math.min(w-m.r,last+tw(L12,12,1)/2+2),h-4,L12,{'text-anchor':'end','font-weight':600,fill:'#B8480A'})}}
/* pointer and arrow-key reading for anything laid out left to right */
function reader(s,n,at,move,out){let i=n-1;const go=(ev,k)=>{i=Math.max(0,Math.min(n-1,k));move(ev,i)};
  s.addEventListener('pointermove',e=>{const r=s.getBoundingClientRect(),x=(e.clientX-r.left)*(+s.getAttribute('width')/r.width);let b=0,d=1e9;for(let k=0;k<n;k++){const q=Math.abs(at(k)-x);if(q<d){d=q;b=k}}go(e,b)});
  s.addEventListener('pointerleave',()=>{hideTip();out()});s.addEventListener('blur',()=>{hideTip();out()});
  s.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(!k)return;e.preventDefault();const r=s.getBoundingClientRect();i=Math.max(0,Math.min(n-1,i+k));go({clientX:r.left+at(i)*r.width/+s.getAttribute('width'),clientY:r.top+60},i)})}

/* Columns, one series: every column carries its number. First, highest and last are written above, the rest inside */
function columns(data,{fmt,axis,h=310,label}){return w=>{const bw=(w-46)/data.length,m={t:26,r:6,b:axH(bw),l:40},s=frame(w,h,m),hi=Math.max(...data.map(d=>d.v))*1.04,Y=yAxis(s,w,m,h,0,hi,axis),B=Math.min(26,bw-2.5),top=data.reduce((a,d,i)=>d.v>data[a].v?i:a,0),L=data.length-1;
  const X=i=>m.l+bw*(i+.5),R=[],above=new Set([0,top,L]);if(top!==L&&X(L)-X(top)<44)above.delete(top);if(top&&top!==L&&X(top)-X(0)<tw(label(data[0].v),13,1)+6)above.delete(0);
  data.forEach((d,i)=>{const y=Y(d.v),r=Math.min(3,B/2),x=X(i)-B/2,p=svgEl('path',{d:`M${x},${Y(0)}V${y+r}q0,${-r} ${r},${-r}h${B-2*r}q${r},0 ${r},${r}V${Y(0)}z`,fill:i===L?C.o:i===top?'#a99c82':C.g});R.push(p);s.append(p);
    const t=label(d.v),fs=B>=20&&tw(t,11)<B?11:Math.min(11.5,Math.max(9.5,B-1.5));if(!above.has(i)&&Y(0)-y>tw(t,fs)+12){const q=T(s,0,0,t,{'font-size':fs,fill:C.ink,'pointer-events':'none'});if(B>=20&&tw(t,11)<B){q.setAttribute('x',X(i));q.setAttribute('y',y+15);q.setAttribute('text-anchor','middle')}else{q.setAttribute('transform',`translate(${X(i)+fs*.36},${y+6}) rotate(-90)`);q.setAttribute('text-anchor','end')}}});
  yearAxis(s,w,m,h,data.map((d,i)=>({x:X(i),y:d.x,b:i===L})),bw,data[L].x==null?X(L):null);
  [...above].forEach(i=>{const lx=i===0||i===top&&X(i)<m.l+12?Math.max(X(i),m.l+12):i===L?Math.min(X(i),w-m.r-14):X(i),lw=tw(label(data[i].v),13,1)/2,ly=Math.min(...data.map((q,k)=>Math.abs(X(k)-lx)<lw+B/2?Y(q.v):1e9));T(s,lx,ly-7,label(data[i].v),{'text-anchor':'middle','font-weight':600,fill:C.ink,'font-size':13})});
  reader(s,data.length,X,(e,i)=>{R.forEach((p,k)=>p.setAttribute('opacity',k===i?1:.55));showTip(e,data[i].full||String(data[i].x),[[data[i].what||'',fmt(data[i].v),C.o]].concat(data[i].extra||[]))},()=>R.forEach(p=>p.setAttribute('opacity',1)));return s}}

/* Lines over months. series: {n,c,v[]}; first index = i0 */
function lines(series,{i0,fmt,axis,h=356,zero,x=mon}){return w=>{const n=series[0].v.length,small=w<560,ends=series.map(s=>({s,v:s.v[n-1]})),lw=small?Math.max(...ends.map(e=>tw(fmt(e.v),13,1)))+14:Math.max(...series.map(s=>tw(s.n,13,1)))+tw('+00.0 ',13)+26,l0=small?36:44,m={t:14,r:lw,b:axH((w-lw-l0)/(n-1)*12),l:l0};
  const all=series.flatMap(s=>s.v),lo0=Math.min(...all,zero?0:1e9),hi0=Math.max(...all,zero?0:-1e9),pad=(hi0-lo0)*.05,lo=lo0<0?lo0-pad:Math.max(0,zero?0:lo0-pad),hi=hi0+pad,s=frame(w,h,m),Y=yAxis(s,w,m,h,lo,hi,axis,6),X=i=>m.l+(w-m.l-m.r)*i/(n-1);
  const its=[];for(let i=0;i<n;i++){const[y,mo]=ymi(i+i0);if(mo===11){if(i===n-1||X(n-1)-X(i)>12)its.push({x:X(i),y,b:i===n-1});if(i)s.append(svgEl('line',{x1:X(i),x2:X(i),y1:h-m.b,y2:h-m.b+4,stroke:C.axis}))}}
  yearAxis(s,w-m.r+m.r,Object.assign({},m,{r:0}),h,its,(X(n-1)-X(0))/(n-1)*12,FULL?null:X(n-1));
  const cross=svgEl('line',{y1:m.t,y2:h-m.b,stroke:C.axis,'stroke-width':1,opacity:0});s.append(cross);
  series.forEach(q=>s.append(svgEl('path',{d:'M'+q.v.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join('L'),fill:'none',stroke:q.c,'stroke-width':2.4,'stroke-linejoin':'round','stroke-linecap':'round'})));
  {ends.sort((a,b)=>b.v-a.v);let last=-99;const pos=ends.map(e=>{let y=Math.max(Y(e.v),last+17);last=y;return y});const over=pos[pos.length-1]-(h-m.b+4);if(over>0)for(let k=pos.length-1,lim=h-m.b+4;k>=0;k--){if(pos[k]>lim)pos[k]=lim;lim=pos[k]-17}
    ends.forEach((e,k)=>{const y=pos[k],xe=X(n-1);if(Math.abs(y-Y(e.v))>3)s.append(svgEl('path',{d:`M${xe+5},${Y(e.v)}L${xe+13},${y}`,stroke:C.axis,fill:'none'}));s.append(svgEl('circle',{cx:xe,cy:Y(e.v),r:4,fill:e.s.c,stroke:'#fff','stroke-width':2}));const t=T(s,small?xe+9:xe+16,y+4,'',{'font-size':13,fill:C.ink});t.append(svgEl('tspan',{'font-weight':600},fmt(e.v)+' '));if(!small)t.append(document.createTextNode(e.s.n))})}
  const dots=series.map(q=>{const c=svgEl('circle',{r:4.5,fill:q.c,stroke:'#fff','stroke-width':2,opacity:0});s.append(c);return c});
  reader(s,n,X,(e,i)=>{cross.setAttribute('x1',X(i));cross.setAttribute('x2',X(i));cross.setAttribute('opacity',1);dots.forEach((d,k)=>{d.setAttribute('cx',X(i));d.setAttribute('cy',Y(series[k].v[i]));d.setAttribute('opacity',1)});showTip(e,x(i+i0),series.map(q=>[q.n,fmt(q.v[i]),q.c]).sort((a,b)=>0))},()=>{cross.setAttribute('opacity',0);dots.forEach(d=>d.setAttribute('opacity',0))});return s}}

/* Stacked 100% columns on a true time axis, so missing years stay visible as gaps */
function stacked(years,segs,cols,get,fmtTip){return w=>{const bw0=(w-52)/(years[years.length-1].y-years[0].y+1),h=376,m={t:8,r:8,b:axH(bw0),l:44},s=frame(w,h,m),Y=yAxis(s,w,m,h,0,100,v=>v+'%',4),y0=years[0].y,slots=years[years.length-1].y-y0+1,bw=(w-m.l-m.r)/slots,B=Math.min(26,bw-2.5),X=d=>m.l+bw*(d.y-y0+.5),G=[];
  years.forEach(d=>{let acc=0;const g=svgEl('g');segs.forEach((q,k)=>{const v=get(d,q),y1=Y(acc),y2=Y(acc+v);g.append(svgEl('rect',{x:X(d)-B/2,y:y2+(k===segs.length-1?0:1),width:B,height:Math.max(0,y1-y2-1),fill:cols[k]}));if(B>=24&&w>700&&(d===years[0]||d===years[years.length-1])&&y1-y2>16)g.append(svgEl('text',{x:X(d),y:(y1+y2)/2+4,'text-anchor':'middle','font-size':12,'font-weight':600,fill:[C.a,C.l].includes(cols[k])?C.ink:'#fff'},Math.round(v)));acc+=v});s.append(g);G.push(g)});
  yearAxis(s,w,m,h,years.map((d,i)=>({x:X(d),y:d.L?null:d.y,b:i===years.length-1})),bw,years[years.length-1].L?X(years[years.length-1]):null);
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
  for(let r=0;r<ys;r++){const y=y0+ys-1-r;T(s,m.l-8,m.t+r*rh+19,y,{'text-anchor':'end',fill:C.ink});for(let k=0;k<12;k++){const i=(y-D.start)*12+k;if(i>=N)continue;const v=100*(a[i]/a[i-12]-1),x=m.l+cw*k,yy=m.t+r*rh,q=svgEl('rect',{x:x+1,y:yy+1,width:cw-2,height:rh-2,rx:2,fill:heatCol(v)});s.append(q);if(cw>21){const big=cw>42,dark=Math.min(1,Math.abs(v)/30)>.8;s.append(svgEl('text',{x:x+cw/2,y:yy+19,'text-anchor':'middle','font-size':big?12:Math.abs(v)>=99.5?8.5:10,fill:dark?'#fff':C.ink,'pointer-events':'none'},big?sg(v,0)+'%':sg(v,0).replace('+','')))}
    q.addEventListener('pointermove',e=>showTip(e,MON[k]+' '+y,[['on a year earlier',sg(v)+'%',heatCol(v)],[MON[k]+' '+y,fmt(a[i])],[MON[k]+' '+(y-1),fmt(a[i-12])]]));q.addEventListener('pointerleave',hideTip)}}return s}}

/* One dot per year: how many watches, at what average price. Dashed lines join points that bring in the same money */
function trail(pts){return w=>{const small=w<560,h=small?490:540,m={t:small?84:14,r:10,b:46,l:small?42:52},s=frame(w,h,m),xs=pts.map(p=>p.u),ys=pts.map(p=>p.p),x0=Math.floor(Math.min(...xs)*.8/5)*5,x1=Math.ceil(Math.max(...xs)*1.03),y1=Math.max(...ys)*1.12,X=v=>m.l+(w-m.l-m.r)*(v-x0)/(x1-x0),Y=v=>m.t+(h-m.t-m.b)*(1-v/y1),n=pts.length,halo={stroke:'#fff','stroke-width':3.5,'paint-order':'stroke','stroke-linejoin':'round'};
  ticks(0,y1,5).forEach(v=>{s.append(svgEl('line',{x1:m.l,x2:w-m.r,y1:Y(v),y2:Y(v),stroke:v?C.grid:C.axis}));T(s,m.l-6,Y(v)+4,f0(v),{'text-anchor':'end'})});
  ticks(x0,x1,small?4:6).forEach(v=>T(s,X(v),h-m.b+17,f0(v),{'text-anchor':'middle'}));T(s,w-m.r,h-6,'Millions of watches a year →',{'text-anchor':'end','font-weight':600});T(s,m.l+4,m.t+4,'↑ Average export price, CHF',Object.assign({'font-weight':600},halo));
  const iso=[];[10,15,20,25,30].forEach(b=>{const q=[];for(let x=x0;x<=x1;x+=.25){const y=b*1000/x;if(y<=y1)q.push(X(x).toFixed(1)+','+Y(y).toFixed(1))}if(q.length<8)return;s.append(svgEl('path',{d:'M'+q.join('L'),fill:'none',stroke:C.axis,'stroke-width':1.2,'stroke-dasharray':'3 5'}));iso.push(b)});
  const big=svgEl('g',{'text-anchor':'end'}),bt=(x,y,z,f,wt,o)=>{const e=svgEl('text',Object.assign({x,y,'font-size':z,'font-weight':wt,fill:f},o));big.append(e);return e},B1=small?bt(0,42,44,C.o,700,{'text-anchor':'start','letter-spacing':'-.03em'}):bt(w-m.r-4,104,84,C.o,700,{'letter-spacing':'-.03em'}),B2=small?bt(w,24,12.5,C.ink,600):bt(w-m.r-4,134,16,C.ink,600),B3=small?bt(w,43,12.5,C.soft,400):bt(w-m.r-4,156,16,C.soft,400);s.append(big);
  const seg=[],dot=[],lab=[];pts.forEach((p,i)=>{const c=mix(C.g,C.o,.15+.85*i/(n-1));if(i){const e=svgEl('path',{d:`M${X(pts[i-1].u)},${Y(pts[i-1].p)}L${X(p.u)},${Y(p.p)}`,stroke:c,'stroke-width':small?3:4,'stroke-linecap':'round',fill:'none'});s.append(e);seg.push(e)}else seg.push(null)});
  pts.forEach((p,i)=>{const e=svgEl('circle',{cx:X(p.u),cy:Y(p.p),r:i===n-1?(small?7:9):small?3.5:5,fill:mix(C.g,C.o,.15+.85*i/(n-1)),stroke:i===n-1?C.ink:'#fff','stroke-width':i===n-1?2:1.5});s.append(e);dot.push(e)});
  const used=pts.map(p=>[X(p.u)-6,Y(p.p)-6,X(p.u)+6,Y(p.p)+6]),hit=r=>r[0]<m.l+2||r[2]>w-2||r[1]<m.t||r[3]>h-m.b||used.some(u=>u[0]<r[2]&&u[2]>r[0]&&u[1]<r[3]&&u[3]>r[1]);
  [n-1,0,...pts.map((p,i)=>i).filter(i=>[2009,2011,2020,2019,2023,2015,2008].includes(pts[i].y)),...pts.map((p,i)=>i)].forEach(i=>{if(lab[i])return;const t=i===n-1&&!pts[i].y?mon(N-1):String(pts[i].y),fs=i===n-1?14:12,lw=tw(t,fs,1),x=X(pts[i].u),y=Y(pts[i].p),o=i===n-1?13:9;for(const [dx,dy,a] of [[o,4,'start'],[-o,4,'end'],[0,-o,'middle'],[0,o+9,'middle'],[o-2,-7,'start'],[-o+2,-7,'end'],[o-2,16,'start'],[-o+2,16,'end']]){const l=a==='start'?x+dx:a==='end'?x+dx-lw:x-lw/2,r=[l-1,y+dy-10,l+lw+1,y+dy+3];if(hit(r))continue;used.push(r);lab[i]=T(s,x+dx,y+dy,t,Object.assign({'text-anchor':a,'font-size':fs,'font-weight':600,fill:C.ink},halo));break}});
  pts.slice(1).forEach((p,i)=>{const q=pts[i],ax=X(q.u),ay=Y(q.p),bx=X(p.u),by=Y(p.p),k=Math.ceil(Math.hypot(bx-ax,by-ay)/7);for(let j=0;j<=k;j++){const x=ax+(bx-ax)*j/k,y=ay+(by-ay)*j/k;used.push([x-2,y-2,x+2,y+2])}});if(!small)used.push([w-360,20,w,166]);
  iso.forEach(b=>{const t='CHF '+b+'bn',lw=tw(t,11);for(let x=x1-.1;x>x0+2;x-=.2){const y=b*1000/x,px=X(x),py=Y(y)-5,r=[px-lw-2,py-10,px,py+4];if(y>y1||hit(r))continue;used.push(r);T(s,px-1,py,t,Object.assign({'text-anchor':'end','font-size':11},halo));break}});
  const say=i=>{const p=pts[i];B1.textContent=p.y||LY;B2.textContent=`${p.u.toFixed(1)} million watches at CHF ${f0(p.p)}`;B3.textContent=`CHF ${p.v.toFixed(1)}bn${p.y?'':', '+L12}`};say(n-1);
  const upto=k=>pts.forEach((p,i)=>{const v=i<=k?1:0;[seg[i],dot[i],lab[i]].forEach(e=>e&&e.setAttribute('opacity',v))});let tm;
  s.play=()=>{clearInterval(tm);let k=0;upto(0);say(0);tm=setInterval(()=>{if(!s.isConnected){clearInterval(tm);return}k++;upto(k);say(k);if(k>=n-1)clearInterval(tm)},300)};
  const near=e=>{const r=s.getBoundingClientRect(),f=w/r.width,x=(e.clientX-r.left)*f,y=(e.clientY-r.top)*f;let b=0,d=1e9;pts.forEach((p,i)=>{const q=(X(p.u)-x)**2+(Y(p.p)-y)**2;if(q<d){d=q;b=i}});return b};
  s.addEventListener('pointermove',e=>{const i=near(e),p=pts[i];dot.forEach((q,k)=>q.setAttribute('stroke',k===i||k===n-1?C.ink:'#fff'));showTip(e,p.y||L12,[['million watches',p.u.toFixed(1)],['average price','CHF '+f0(p.p)],['in all','CHF '+p.v.toFixed(1)+'bn']])});s.addEventListener('pointerleave',()=>{hideTip();dot.forEach((q,k)=>q.setAttribute('stroke',k===n-1?C.ink:'#fff'))});return s}}

/* Running total through the year, one line per year */
function race(v,{fmt,axis}){return w=>{const small=w<560,h=small?360:400,m={t:14,r:small?44:52,b:26,l:44},s=frame(w,h,m),Q=[];for(let y=0;y*12<N;y++){let c=0;Q.push({y:D.start+y,c:v.slice(y*12,y*12+12).map(z=>c+=z)})}
  const cur=Q[Q.length-1],pre=Q[Q.length-2],hi=Math.max(...Q.map(q=>q.c[q.c.length-1]))*1.04,Y=yAxis(s,w,m,h,0,hi,axis,5),X=k=>m.l+(w-m.l-m.r)*k/11;MON.forEach((t,k)=>T(s,X(k),h-8,small?t[0]:t,{'text-anchor':'middle'}));
  const line=(q,c,sw)=>s.append(svgEl('path',{d:'M'+q.c.map((z,k)=>X(k).toFixed(1)+','+Y(z).toFixed(1)).join('L'),fill:'none',stroke:c,'stroke-width':sw,'stroke-linejoin':'round','stroke-linecap':'round'}));
  Q.slice(0,-2).forEach(q=>line(q,C.g,1.6));line(pre,C.b,2.6);line(cur,C.o,4);const K=cur.c.length-1;
  const cross=svgEl('line',{y1:m.t,y2:h-m.b,stroke:C.axis,opacity:0});s.append(cross);
  let last=-99;const E=Q.filter(q=>q.c.length===12).sort((a,b)=>b.c[11]-a.c[11]),must=new Set([E[0],E[E.length-1],pre,cur]),space=[];E.filter(q=>must.has(q)).concat(E.filter(q=>!must.has(q))).forEach(q=>{const y=Y(q.c[11]);if(space.some(z=>Math.abs(z-y)<13))return;space.push(y);T(s,X(11)+7,y+4,q.y,{'font-size':12,'font-weight':q===cur||q===pre?700:400,fill:q===cur?'#B8480A':q===pre?C.b:C.soft})});
  s.append(svgEl('circle',{cx:X(K),cy:Y(cur.c[K]),r:6,fill:C.o,stroke:'#fff','stroke-width':2}));const low=Math.min(...Q.filter(q=>q.c.length>K).map(q=>q.c[Math.max(0,K-3)]));if(!FULL)T(s,K>3?X(K)+8:X(K)+12,K>3?Math.min(Y(low)+34,h-m.b-8):Y(cur.c[K])+5,`${cur.y}: ${fmt(cur.c[K])}`,{'text-anchor':K>3?'end':'start','font-size':small?14:16,'font-weight':700,fill:'#B8480A',stroke:'#fff','stroke-width':4,'paint-order':'stroke'});
  reader(s,12,X,(e,k)=>{cross.setAttribute('x1',X(k));cross.setAttribute('x2',X(k));cross.setAttribute('opacity',1);showTip(e,'January to '+['January','February','March','April','May','June','July','August','September','October','November','December'][k],Q.filter(q=>q.c.length>k).sort((a,b)=>b.c[k]-a.c[k]).map(q=>[q.y,fmt(q.c[k]),q===cur?C.o:q===pre?C.l:C.soft]))},()=>cross.setAttribute('opacity',0));return s}}

/* 100 watches next to 100 francs */
const hundred=a=>{const t=a.reduce((x,y)=>x+y,0),q=a.map(v=>100*v/t),f=q.map(Math.floor);let r=100-f.reduce((x,y)=>x+y,0);q.map((v,i)=>[v-f[i],i]).sort((x,y)=>y[0]-x[0]).slice(0,r).forEach(z=>f[z[1]]++);return f};
function hundreds(A,B,cols){return w=>{const two=w>760,gap=two?44:0,pw=(w-gap)/(two?2:1),per=20,c=pw/per,ph=5*c*1.12+34,h=two?ph:ph*2+6,s=frame(w,h,{});
  [[A,0],[B,1]].forEach(([a,coin])=>{const g=svgEl('g',{transform:two?`translate(${coin*(pw+gap)},0)`:`translate(0,${coin*(ph+6)})`});g.append(svgEl('text',{x:0,y:15,'font-size':15,'font-weight':700,fill:C.ink},coin?'100 francs':'100 watches'));let k=0;
    a.slice().reverse().forEach((q,z)=>{const col=cols[cols.length-1-z];for(let u=0;u<q;u++,k++){const cx=c*(k%per+.5),cy=26+c*1.12*(Math.floor(k/per)+.5),r=c*.36;if(coin){g.append(svgEl('circle',{cx,cy,r:r*1.12,fill:col}),svgEl('circle',{cx,cy,r:r*.8,fill:'none',stroke:'#fff','stroke-width':Math.max(.8,c*.045),opacity:.75}))}else{g.append(svgEl('rect',{x:cx-r*.52,y:cy-c*.53,width:r*1.04,height:c*1.06,rx:r*.25,fill:col,opacity:.5}),svgEl('circle',{cx,cy,r,fill:col}),svgEl('circle',{cx,cy,r:r*.68,fill:'#fff'}),svgEl('path',{d:`M${cx-r*.3},${cy-r*.22}L${cx},${cy}L${cx+r*.12},${cy-r*.45}`,stroke:C.ink,'stroke-width':Math.max(.9,c*.045),fill:'none','stroke-linecap':'round','stroke-linejoin':'round'}))}}});s.append(g)});return s}}

/* Order of the markets, year by year */
function ranks(rows,years,cols,fmt){return w=>{const small=w<560,rh=small?33:36,n=years.length,rr=small?100:128,ll=small?18:26,m={t:8,r:rr,b:axH((w-rr-ll-16)/(n-1)),l:ll},h=m.t+rows.length*rh+m.b,s=frame(w,h,m),X=i=>m.l+8+(w-m.l-m.r-16)*i/(n-1),Y=r=>m.t+rh*(r+.5),R=years.map((y,i)=>rows.map((q,k)=>k).sort((a,b)=>rows[b].v[i]-rows[a].v[i])),pos=(k,i)=>R[i].indexOf(k),G=[];
  rows.forEach((q,r)=>T(s,m.l-8,Y(r)+4,r+1,{'text-anchor':'end'}));
  rows.map((q,k)=>k).sort((a,b)=>(cols[rows[a].n]?1:0)-(cols[rows[b].n]?1:0)).forEach(k=>{const c=cols[rows[k].n]||C.g,g=svgEl('g');let d='';for(let i=0;i<n;i++){const x=X(i),y=Y(pos(k,i));if(!i)d=`M${x},${y}`;else{const px=X(i-1),py=Y(pos(k,i-1)),mx=(px+x)/2;d+=`C${mx},${py} ${mx},${y} ${x},${y}`}}
    g.append(svgEl('path',{d,fill:'none',stroke:c,'stroke-width':cols[rows[k].n]?small?4.5:6:small?2.5:3,'stroke-linecap':'round'}));[0,n-1].forEach(i=>g.append(svgEl('circle',{cx:X(i),cy:Y(pos(k,i)),r:small?5:7,fill:c,stroke:'#fff','stroke-width':2})));
    const t=T(g,X(n-1)+(small?10:14),Y(pos(k,n-1))+4.5,rows[k].n,{'font-size':small?13:14,'font-weight':cols[rows[k].n]?700:400,fill:C.ink});s.append(g);G.push(g)});
  const its=years.map((y,i)=>({x:X(i),y,b:i===n-1}));yearAxis(s,w,m,h,its,X(1)-X(0),years[n-1]==null?X(n-1):null);
  const cross=svgEl('line',{y1:m.t,y2:h-m.b,stroke:C.axis,opacity:0});s.append(cross);
  reader(s,n,X,(e,i)=>{cross.setAttribute('x1',X(i));cross.setAttribute('x2',X(i));cross.setAttribute('opacity',1);showTip(e,years[i]||L12,R[i].map((k,r)=>[`${r+1}. ${rows[k].n}`,fmt(rows[k].v[i]),cols[rows[k].n]||C.g]))},()=>cross.setAttribute('opacity',0));return s}}

/* Columns on a true time line, only for years with a like-for-like count */
function longview(rows){return w=>{const small=w<560,h=small?320:380,m={t:28,r:8,b:28,l:36},s=frame(w,h,m),a=1910,b=rows[rows.length-1].y,hi=Math.max(...rows.map(r=>r.v))*1.03,Y=yAxis(s,w,m,h,0,hi,f0,4),u=(w-m.l-m.r)/(b-a+1),X=y=>m.l+u*(y-a+.5),B=Math.max(1.9,u*.74),pk=rows.reduce((p,r)=>r.v>p.v?r:p),L=rows[rows.length-1],E=[];
  for(let y=1920;y<=b;y+=small?20:10)if(X(b)-X(y)>46)T(s,X(y),h-9,y,{'text-anchor':'middle'});T(s,w-m.r,h-9,b,{'text-anchor':'end','font-weight':700,fill:'#B8480A'});
  rows.forEach(r=>{const y=Y(r.v),e=svgEl('path',{d:`M${X(r.y)-B/2},${Y(0)}V${y}h${B}V${Y(0)}z`,fill:r===pk||r===L?C.o:'#a99c82'});s.append(e);E.push(e)});
  rows.forEach((r,i)=>{if(!(r.y<2000||r.y===2011||r===L)||small&&(r.y===1964||r.y===2011))return;T(s,Math.min(X(r.y),w-m.r-(r===L?12:0)),Y(r.v)-(small?6:7),r.v.toFixed(1)+'m',{'text-anchor':'middle','font-size':small?11.5:13,'font-weight':r===pk||r===L?700:600,fill:C.ink,stroke:'#fff','stroke-width':3,'paint-order':'stroke'});if(r.y<1999)T(s,X(r.y),Y(r.v)-(small?19:22),r.y===1983?(small?'82-84':'1982-84'):r.y,{'text-anchor':'middle','font-size':small?10.5:12})});
  reader(s,rows.length,i=>X(rows[i].y),(e,i)=>showTip(e,rows[i].y===1983?'1982 to 1984, average':rows[i].y,[['million watches and movements',rows[i].v.toFixed(1),C.o]]),()=>{});return s}}

/* Filter rows */
function filters(id,sets,on){const el=document.getElementById(id),st={};sets.forEach(q=>{st[q.k]=q.v;const d=H('div','set');d.append(H('b','',q.t));if(q.sel){const s=H('select');s.setAttribute('aria-label',q.t);q.o.forEach(([v,t])=>{const o=H('option','',t);o.value=v;s.append(o)});s.value=q.v;s.onchange=()=>{st[q.k]=s.value;on(st)};d.append(s)}else{d.setAttribute('role','group');d.setAttribute('aria-label',q.t);q.o.forEach(([v,t])=>{const b=H('button','',t);b.type='button';b.setAttribute('aria-pressed',String(v===q.v));b.onclick=()=>{st[q.k]=v;d.querySelectorAll('button').forEach(z=>z.setAttribute('aria-pressed',String(z===b)));on(st)};d.append(b)})}el.append(d)});on(st)}
const move=(a,b)=>{const p=100*(b/a-1);return (p>=0?'up ':'down ')+Math.abs(p).toFixed(0)+'%'};

/* ---------- Since 2000 ---------- */
const THE=a=>({USA:'the US','United Kingdom':'the UK',UAE:'the UAE'}[a]||a), cap=t=>t[0].toUpperCase()+t.slice(1), ORD=n=>n+(['th','st','nd','rd'][(n%100>>3^1)&&n%10]||'th'), MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const AW=D.wm.price['All watches'],now=j=>sum12(AW,N-1,j),nowV=sum12(D.mm.World,N-1),t0=D.tot[0],best=D.tot.reduce((a,b)=>b[2]>a[2]?b:a);
{const pts=D.tot.map(t=>({y:t[0],u:t[2]/1000,p:t[3]*1000/t[2],v:t[3]/1000}));if(!(FULL&&pts[pts.length-1].y===LY))pts.push({y:null,u:now(1)/1000,p:now(0)*1000/now(1),v:now(0)/1000});const a=pts[0],b=pts[pts.length-1];
 card('trail',{title:`${b.u<a.u?Math.round(100*(1-b.u/a.u))+'% fewer':Math.round(100*(b.u/a.u-1))+'% more'} watches than in ${a.y}, at ${(b.p/a.p).toFixed(1)} times the average price`,sub:'Each dot is a year since 2000. Further left means fewer watches, further up means a higher average price. Along a dashed line the money stays the same: fewer watches at a higher price can bring in just as much as more watches at a lower one',detail:1,play:'Play it year by year',draw:trail(pts)})}
const yr=(f,u,what)=>{const o=D.tot.map(t=>({x:t[0],v:f(t),what}));if(!(FULL&&o[o.length-1].x===LY))o.push({x:null,full:L12,v:u,what});return o};
{const d=yr(t=>t[1]/1000,nowV/1000,'');card('value',{title:`Money: ${move(t0[1],nowV)} since 2000`,sub:'Value of Swiss watch exports, CHF billion a year',draw:columns(d,{fmt:v=>'CHF '+v.toFixed(1)+'bn',axis:v=>f0(v),label:v=>v.toFixed(1)})})}
{const d=yr(t=>t[2]/1000,now(1)/1000,'');card('watches',{title:`Watches: ${move(best[2],now(1))} since ${best[0]}`,sub:'Number of Swiss watches exported, millions a year',draw:columns(d,{fmt:v=>v.toFixed(1)+' million',axis:v=>f0(v),label:v=>v.toFixed(1)})})}
{const d=yr(t=>t[3]*1000/t[2],now(0)*1000/now(1),''),a=d[0].v,b=d[d.length-1].v,P=D.wm.price,at=(q,i)=>1000*sum12(P[q],i,0)/sum12(P[q],i,1),ch=q=>100*(at(q,N-1)/at(q,N-13)-1),all=ch('All watches'),hi=ch('CHF >3,000');
 const dU=D.seg.price.map(q=>({n:nm(q),a:sum12(P[q],N-13,1),b:sum12(P[q],N-1,1)})).map(r=>({...r,v:r.b-r.a})),T=dU.reduce((x,r)=>x+r.v,0),low5=dU[0].v+dU[1].v,cheap=T>0&&low5>.5*T,ks=v=>(v>0?'+':'−')+f0(Math.abs(v))+'k';
 const why=all<0&&cheap&&hi>0?`Down ${Math.abs(all).toFixed(1)}% in a year because more cheap watches went out. The average one over CHF 3,000 got ${hi.toFixed(1)}% more expensive`:`${all>=0?'Up':'Down'} ${Math.abs(all).toFixed(1)}% in a year. Watches over CHF 3,000: ${hi>=0?'up':'down'} ${Math.abs(hi).toFixed(1)}%`;
 card('average',{title:`Average price: CHF ${f0(a)} in 2000, CHF ${f0(b)} now`,sub:'Average export price of a watch, CHF. '+why,draw:columns(d,{fmt:v=>'CHF '+f0(v),axis:f0,label:f0})});
 card('extra',{title:cheap?`Switzerland sent out ${millions(T)} more watches than a year earlier, and ${low5>=.98*T?'nearly all of them':Math.round(100*low5/T)+'% of them'} cost under CHF 500`:`Switzerland sent out ${millions(Math.abs(T))} ${T>=0?'more':'fewer'} watches than a year earlier`,sub:`Change in the number of watches exported, by export price: ${L12} against the 12 months before`,draw:diverge(dU,{fmt:ks,unit:'No change',tipf:r=>[['the year before',millions(r.a),C.g],['latest 12 months',millions(r.b),C.o],['change',sg(100*(r.b/r.a-1))+'%']]})})}

{const P=D.wm.price,Y0=D.wy.price,g=D.seg.price.map(q=>({n:nm(q),a:Y0[q][2000][0]/1000,b:sum12(P[q],N-1,0)/1000})).map(r=>({...r,v:r.b-r.a})),all=now(0)/1000-Y0['All watches'][2000][0]/1000,only=g[3].v>0&&g.slice(0,3).every(r=>r.v<0);
 card('growth',{title:only?'Every extra franc since 2000 came from watches over CHF 3,000':`Watches over CHF 3,000 brought in ${sg(g[3].v)}bn of the ${sg(all)}bn since 2000`,sub:`Change in export value by export price, CHF billion a year: 2000 against the ${L12}. Finished watches only`,draw:diverge(g,{fmt:v=>sg(v)+'bn',unit:'No change',tipf:r=>[['in 2000','CHF '+r.a.toFixed(1)+'bn',C.g],[L12,'CHF '+r.b.toFixed(1)+'bn',C.o]]})});
}

/* ---------- This year ---------- */
const OPTS=[['units','All watches, by number'],['World','All exports, by value'],['CHF <200','Watches under CHF 200, by number'],['CHF 200-500','Watches at CHF 200 to 500, by number'],['CHF 500-3,000','Watches at CHF 500 to 3,000, by number'],['CHF >3,000','Watches over CHF 3,000, by number'],...D.mk.map(a=>[a,a+', by value'])];
const pick=a=>{const p=a==='units'?'All watches':a,isU=!!D.wm.price[p];return{isU,v:isU?D.wm.price[p].map(x=>x[1]):D.mm[a],fmt:isU?millions:bn,lbl:{World:'All Swiss watch exports, by value',units:'All Swiss watches, by number'}[a]||(isU?`Watches ${nm(a).replace(/^Under/,'under').replace(/^Over/,'over').replace(/^CHF/,'at CHF')}, by number`:`Exports to ${THE(a)}, by value`)}};
filters('f-year',[{k:'a',t:'Show',v:'units',sel:1,o:OPTS}],({a})=>{const{isU,v,fmt,lbl}=pick(a),k=(N-1)%12,ys=[];for(let y=0;y*12<N;y++)ys.push({x:D.start+y,v:v.slice(y*12,y*12+k+1).reduce((p,q)=>p+q,0)});
  const c=ys[ys.length-1],p=ys[ys.length-2],d=100*(c.v/p.v-1),so=ys.slice().sort((q,r)=>r.v-q.v),rk=so.indexOf(c)+1,span=FULL?'Full year':k?`January to ${MONTHS[k]}`:'January',big=isU?Math.max(...ys.map(q=>q.v))>=1000:Math.max(...ys.map(q=>q.v))>=1000,src=isU||a==='World'?SRC:MSRC;
  card('race',{src,title:`${c.x}${FULL?'':' so far'}: ${fmt(c.v)}${isU?' watches':''}, ${d>=0?'up':'down'} ${Math.abs(d).toFixed(1)}% on ${p.x}`,sub:`${lbl}. Running total from January, one line for each year since 2013`,legend:[[String(c.x),C.o,1],[String(p.x),C.b,1],['Earlier years',C.g,1]],draw:race(v,{fmt,axis:isU?(z=>z>=1000?+(z/1000).toFixed(1)+'m':z?f0(z)+'k':'0'):(z=>z>=1000?+(z/1000).toFixed(1)+'bn':z?f0(z)+'m':'0')})});
  card('same-point',{src,title:rk===1?`${span}: the best of the last ${ys.length} years`:`${span}: ${ORD(rk)} of ${ys.length} years, ${(z=>z<2?z.toFixed(1):Math.round(z))(100*(1-c.v/so[0].v))}% below ${so[0].x}`,sub:`${lbl}, ${FULL?'every full year':span+' of each year'}, ${isU?(big?'millions':'thousands'):(big?'CHF billion':'CHF million')}`,draw:columns(ys.map(q=>({x:q.x,v:big?q.v/1000:q.v,full:`${span} ${q.x}`})),{h:isMob()?310:400,fmt:z=>fmt(big?z*1000:z),axis:z=>big?+z.toFixed(1)+'':f0(z),label:z=>big?z.toFixed(so[0].v<5000?2:1):f0(z)})})});

/* ---------- What kind of watch ---------- */
{const Y0=D.wy.price,seg=D.seg.price,ys=[2000,2010,2019].map(y=>[String(y),String(y)]);
filters('f-hundred',[{k:'y',t:'Year',v:'now',o:[...ys,['now','Now']]}],({y})=>{const get=j=>hundred(seg.map(q=>y==='now'?sum12(D.wm.price[q],N-1,j):Y0[q][y][j])),A=get(1),B=get(0);
  card('hundred',{title:y==='now'?`${A[3]} of every 100 watches bring in ${B[3]} of every 100 francs`:`In ${y}, ${A[3]} of every 100 watches brought in ${B[3]} of every 100 francs`,sub:`Swiss watch exports by export price, ${y==='now'?L12:y}. Finished watches only, rounded so that each side adds up to 100`,legend:seg.map((q,k)=>[`${nm(q)}: ${A[k]} watches, ${B[k]} francs`,COL.price[k]]).reverse(),draw:hundreds(A,B,COL.price)})})}
const DIM={price:'price',material:'metal',movement:'movement'};
filters('f-what',[{k:'d',t:'Split by',v:'price',o:[['price','Price'],['material','Metal'],['movement','Movement']]},{k:'j',t:'Count',v:'1',o:[['1','Watches'],['0','Francs']]}],({d,j})=>{j=+j;
  const segs=D.seg[d],cols=COL[d],W=D.wm[d],Y=D.wy[d],all=W['All watches'],of=j?'the number of watches':'export value',unit=j?millions:bn;
  const sh=(q,i)=>100*sum12(W[q],i,j)/sum12(all,i,j),big=segs.map(q=>({q,a:100*Y[q][2000][j]/Y['All watches'][2000][j],b:sh(q,N-1)}));
  const years=Object.keys(Y['All watches']).map(Number).sort((a,b)=>a-b).map(y=>({y})),last=years[years.length-1].y;if(!(FULL&&last===LY))years.push({y:last+1,full:L12,L:1});const get=(r,q)=>r.L?sh(q,N-1):100*Y[q][r.y][j]/Y['All watches'][r.y][j];
  const top=big.slice().sort((a,b)=>Math.abs(b.b-b.a)-Math.abs(a.b-a.a))[0],leg=segs.map((q,k)=>[nm(q),cols[k]]);
  const what={price:q=>'Watches '+nm(q).replace(/^Under/,'under').replace(/^Over/,'over').replace(/^CHF/,'at CHF'),material:q=>/^Other/.test(q)?'Watches in '+low(q):nm(q)+' watches',movement:q=>q+' watches'}[d];
  card('share',{detail:1,title:`${what(top.q)}: ${top.a.toFixed(0)}% of ${of} in 2000, ${top.b.toFixed(0)}% now`,sub:`Share of ${of} by ${DIM[d]}. Export prices, finished watches only`,legend:leg,draw:stacked(years,segs,cols,get,v=>v.toFixed(1)+'%')});
  const i0=11,n=N-11,ser=segs.map((q,k)=>({n:nm(q),c:cols[k],v:Array.from({length:n},(_,i)=>sh(q,i+i0)-sh(q,i0))}));
  const up=ser.slice().sort((a,b)=>b.v[n-1]-a.v[n-1])[0],dn=ser.slice().sort((a,b)=>a.v[n-1]-b.v[n-1])[0];
  card('share-change',{detail:1,title:`Who gained and who lost: ${low(up.n)} is up ${Math.abs(up.v[n-1]).toFixed(1)} points, ${low(dn.n)} is down ${Math.abs(dn.v[n-1]).toFixed(1)}`,sub:`Change in each group's share of ${of} since 2013, in percentage points. Every point covers 12 months, which takes out the Christmas rush`,legend:leg.map(l=>[l[0],l[1],1]),draw:lines(ser,{i0,fmt:v=>sg(v),axis:v=>sg(v,v%1?1:0),zero:1,x:i=>'12 months to '+mon(i)})});
  const dv=big.map((r,k)=>({n:nm(r.q),v:r.b-r.a,a:r.a,b:r.b}));
  card('share-since',{title:'Change in share since 2000',sub:`Percentage points of ${of}: 2000 against the ${L12}`,draw:diverge(dv,{fmt:v=>sg(v),unit:'No change',tipf:r=>[['of '+of+' in 2000',r.a.toFixed(1)+'%'],['now',r.b.toFixed(1)+'%']]})});
  const lv=segs.map((q,k)=>{const v=Array.from({length:n},(_,i)=>sum12(W[q],i+i0,j));const p=v.indexOf(Math.max(...v)),z=100*(1-v[n-1]/v[p]);return{q,n:nm(q),c:cols[k],v,p,z}}),w0=lv.slice().sort((a,b)=>b.z-a.z)[0];
  card('levels',{detail:1,title:`${what(w0.q)}: ${w0.z.toFixed(0)}% below the high of ${mon(w0.p+i0)}`,sub:`${j?'Number of watches':'Export value'} by ${DIM[d]}, 12-month totals. Each panel has its own scale, starting at zero`,draw:panels(lv,{i0,fmt:unit,axis:j?(v=>v>=1000?+(v/1000).toFixed(1)+'m':v?f0(v)+'k':'0'):(v=>v>=1000?+(v/1000).toFixed(1)+'bn':v?f0(v)+'m':'0'),per:w=>w<520?1:segs.length===5&&w>820?3:2})})});

/* ---------- Where they go ---------- */
{const ys=D.tot.map(t=>t[0]),ful=FULL&&ys[ys.length-1]===LY,yy=ful?ys:[...ys,null],rows=D.mk.map(a=>({n:a,v:yy.map(y=>y?D.my[a][y]:sum12(D.mm[a],N-1))})),first=yy.map((_,i)=>rows.slice().sort((p,q)=>q.v[i]-p.v[i])[0].n),end=rows.slice().sort((p,q)=>q.v[yy.length-1]-p.v[yy.length-1]).map(r=>r.n);
 let best={len:0};for(let i=0;i<yy.length;){let j=i;while(j+1<yy.length&&first[j+1]===first[i])j++;if(first[i]!==end[0]&&j-i+1>best.len)best={len:j-i+1,n:first[i],a:yy[i],b:yy[j]};i=j+1}
 const lv=n=>rows.find(r=>r.n===n).v[yy.length-1],tie=end.slice(1).filter(n=>lv(n)>.99*lv(end[1]));
 card('ranks',{src:MSRC,title:best.len?`${cap(THE(best.n))} was the biggest market from ${best.a} to ${best.b}. Now ${THE(end[0])} buys ${(lv(end[0])/lv(best.n)).toFixed(1)} times as much`:'Who buys the most, year by year',sub:`Order of today's ten biggest markets by the value of Swiss watch exports, every year since 2000${tie.length>1?`. ${cap(tie.slice(0,-1).map(THE).join(', '))} and ${THE(tie[tie.length-1])} are less than 1% apart now`:''}`,detail:1,draw:ranks(rows,yy,{USA:C.o,China:C.b,'Hong Kong':C.l,Japan:C.a,'United Kingdom':C.p},bn)})}
filters('f-where',[{k:'j',t:'Show',v:'share',o:[['share','Share of exports'],['chf','Francs']]},{k:'y',t:'Compare with',v:'2011',o:[['2000','2000'],['2011','2011'],['2019','2019']]}],({j,y})=>{
  const i0=11,n=N-11,W=D.mm.World,s=j==='share',val=(a,i)=>s?100*sum12(D.mm[a],i)/sum12(W,i):sum12(D.mm[a],i),fm=s?v=>v.toFixed(1)+'%':bn;
  const ser=D.mk.map(a=>({n:a,c:C.o,v:Array.from({length:n},(_,i)=>val(a,i+i0))})),us=ser[0].v,cn=100*(sum12(D.mm.China,N-1)+sum12(D.mm['Hong Kong'],N-1))/sum12(W,N-1),c11=100*(D.my.China[2011]+D.my['Hong Kong'][2011])/D.my.World[2011];
  card('markets',{src:MSRC,detail:1,title:`China and Hong Kong took ${c11.toFixed(0)}% of exports in 2011. Now it's ${cn.toFixed(0)}%, and the US alone takes ${(100*sum12(D.mm.USA,N-1)/sum12(W,N-1)).toFixed(0)}%`,sub:`${s?'Share of the value of Swiss watch exports':'Value of Swiss watch exports'}, 12-month totals since 2013. Every panel has the same scale`,draw:panels(ser,{i0,fmt:fm,shared:1,ph:120,axis:s?v=>v+'%':v=>v>=1000?+(v/1000).toFixed(1)+'bn':v+'',per:w=>w<700?2:w<900?4:5})});
  const ch=D.mk.map(a=>{const o=D.my[a][y],oS=100*o/D.my.World[y],nV=sum12(D.mm[a],N-1),nS=100*nV/sum12(W,N-1);return{n:a,a:s?oS:o,b:s?nS:nV,v:s?nS-oS:100*(nV/o-1)}}).sort((a,b)=>b.v-a.v);
  card('market-change',{src:MSRC,title:`${ch[0].n} gained most since ${y}, ${ch[ch.length-1].n} lost most`,sub:s?`Change in share of exports, percentage points: ${y} against the ${L12}`:`Change in export value, percent: ${y} against the ${L12}`,draw:diverge(ch,{fmt:v=>s?sg(v):sg(v,0)+'%',unit:'No change',tipf:r=>[['in '+y,fm(r.a),C.g],['now',fm(r.b),C.o]]})});
  const pk=D.mk.concat('World').map(a=>{const v=Array.from({length:n},(_,i)=>sum12(D.mm[a],i+i0)),p=v.indexOf(Math.max(...v));return{n:a==='World'?'All markets':a,v:100*(v[n-1]/v[p]-1),pv:v[p],nv:v[n-1],p:p+i0,c:a==='World'?C.soft:undefined}}).sort((a,b)=>a.v-b.v);
  card('peaks',{src:MSRC,title:`${pk[0].n} is ${Math.abs(pk[0].v).toFixed(0)}% below its best 12 months`,sub:'How far each market is from its highest 12-month total since 2013, by value',draw:diverge(pk,{fmt:v=>v>-.05?'At its high':sg(v,0)+'%',unit:'At its high',one:1,tipf:r=>[['best, to '+mon(r.p),bn(r.pv),C.g],['now',bn(r.nv),C.b]]})})});
{const col=y=>D.ccHead.indexOf(String(y)),la=D.ccHead[D.ccHead.length-1],A=col(2011),B=D.ccHead.length-1,rows=D.cc.filter(r=>r[0]!=='World').map(r=>({n:r[0],a:+r[A],b:+r[B]})).sort((a,b)=>b.a-a.a).slice(0,16),g=n=>rows.find(r=>r.n===n),two={a:g('China').a+g('Hong Kong').a,b:g('China').b+g('Hong Kong').b};
 card('countries',{detail:1,title:`China and Hong Kong took ${(two.a/1e6).toFixed(1)} million Swiss watches in 2011 and ${(two.b/1e6).toFixed(1)} million in the last year`,sub:`Number of Swiss watches sent to each country, 16 biggest in 2011. The federation doesn't publish this: it comes from Swiss customs records`,legend:[['2011',C.b],[la,C.o]],src:'Source: Swiss customs, through UN Comtrade',draw:dumbbell(rows,{fmt:v=>v>=1e6?(v/1e6).toFixed(1)+'m':f0(v/1e3)+'k',la:'in 2011',lb:la})})}

/* ---------- Month by month ---------- */
filters('f-months',[{k:'a',t:'Show',v:'World',sel:1,o:OPTS}],({a})=>{const{v,fmt,lbl}=pick(a),l=100*(v[N-1]/v[N-13]-1);
  card('heat',{title:`${lbl}: ${l>=0?'up':'down'} ${Math.abs(l).toFixed(1)}% in ${mon(N-1)}`,sub:'Change in percent on the same month a year earlier. Orange is up, blue is down, and the strongest colour means 30% or more',detail:1,draw:heat(v,a,fmt)})});

/* ---------- The long view ---------- */
{const r=D.long.map(q=>({y:q[0],v:q[1]})),p=r.reduce((a,b)=>b.v>a.v?b:a),l=r[r.length-1];
 card('long',{title:`Switzerland exported ${p.v.toFixed(1)} million watches and movements in ${p.y}, and ${l.v.toFixed(1)} million in ${l.y}`,sub:'Swiss exports of watches and loose movements, millions a year. Only years with a like-for-like count are shown',src:'Sources: Samuel Guye (1913, 1964), Pierre-Yves Donzé (1950 to 1984), Federation of the Swiss Watch Industry (from 1997)',detail:1,draw:longview(r)})}
if(location.hash)setTimeout(()=>document.querySelector(location.hash)?.scrollIntoView(),50);
