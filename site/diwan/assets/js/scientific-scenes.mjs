// Each diagram is bound to its own experiment. Geometry is illustrative; all
// numerical annotations come from inputs or the same compute() as the readout.
const C={hot:'#c2410c',cold:'#007f79',ink:'#16324e',pale:'#eaf4f5',line:'#94a3b8',gold:'#bd8c27'};
const finite=n=>Number.isFinite(n)?n:0;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,finite(x)));
const f=(x,d=1)=>finite(x).toLocaleString('en-US',{maximumFractionDigits:d});
const r=(x,y,w,h,fill=C.pale,stroke=C.ink)=>({t:'rect',x,y,w,h,fill,stroke,width:2,rx:3});
const l=(x1,y1,x2,y2,stroke=C.ink,width=2)=>({t:'line',x1,y1,x2,y2,stroke,width});
const circ=(cx,cy,radius,fill=C.cold)=>({t:'circle',cx,cy,r:radius,fill,stroke:C.ink,width:1});
const text=(x,y,s,size=18)=>({t:'text',x,y,s:String(s),anchor:'middle',dir:'rtl',size,fill:C.ink});
const p=(d,stroke=C.cold,width=3)=>({t:'path',d,stroke,width,fill:'none'});
function arrow(x1,y1,x2,y2,color=C.hot){const a=Math.atan2(y2-y1,x2-x1);return [l(x1,y1,x2,y2,color,4),l(x2,y2,x2-10*Math.cos(a-.45),y2-10*Math.sin(a-.45),color,4),l(x2,y2,x2-10*Math.cos(a+.45),y2-10*Math.sin(a+.45),color,4)];}
function frame(metrics,caption){const n=metrics.length;return [r(18,12,724,78,'#f4f8fb','#f4f8fb'),...Array.from({length:n-1},(_,i)=>l(140+i*240+120,24,140+i*240+120,80,'#dbe5ec')),...metrics.flatMap(([label,value],i)=>{const x=140+(n-1-i)*240;return [text(x,38,label),text(x,72,'\u2068'+value+'\u2069',21)];}),text(380,312,caption,17)];}
function beaker(x,level,color){return [r(x,120,100,145,'white'),r(x+4,260-clamp(level,12,132),92,clamp(level,12,132),color,color),l(x,120,x+100,120,'white',4)];}
function bands(x,y,w,h,hot=1){return Array.from({length:18},(_,i)=>r(x+i*w/18,y,w/18+1,h,`hsl(${15+165*(1-hot+i/18*hot)} 58% 64%)`,'none'));}
function dots(ops,x,y,w,h,t,speed=1,n=12){for(let i=0;i<n;i++)ops.push(circ(x+((i*47+t*speed/30)%w),y+12+(i*31)%(h-20),3,C.cold));}

function water(v,o){const ops=frame([['كتلة الماء',f(v.mass)+' kg'],['الطاقة المضافة',f(v.energy)+' kJ'],['حرارة الماء',f(o.final,2)+' °C']],'نفس الطاقة تسخّن الكتلة الأصغر أكثر');ops.push(...beaker(280,35+clamp(v.mass,0,3)*28,'#76b9c7'),...arrow(120,215,255,215),...ruler(455,120,260,finite(o.final)/50));return ops;}
function ruler(x,y,bottom,fraction=.5){const h=clamp(fraction,0,1)*(bottom-y-10);return [r(x,y,18,bottom-y,'white'),r(x+5,bottom-h,8,h,C.hot),...Array.from({length:6},(_,i)=>l(x+20,y+i*(bottom-y)/5,x+30,y+i*(bottom-y)/5))];}
function fin(v,o){const len=70+clamp(v.length,5,80)*5,ops=frame([['الطول',f(v.length)+' mm'],['الكفاءة',f(o.eta,1)+' %'],['القدرة الكلية',f(o.q,1)+' W']],'الطول يزيد المساحة؛ الطرف أبرد فتقل الكفاءة');ops.push(r(90,108,30,160,C.hot),...Array.from({length:24},(_,i)=>{const x=i/24,theta=Math.cosh(finite(o.mL)*(1-x))/Math.cosh(finite(o.mL));return r(120+x*len,170,len/24+1,20+clamp(v.thick,.5,5)*4,`hsl(${15+(1-theta)*170} 60% 60%)`,'none');}));for(let i=0;i<5;i++)ops.push(...arrow(145+i*len/5,155,145+i*len/5,115,C.cold));ops.push(l(120,250,120+len,250,C.line));return ops;}
function bridge(v,o){const advance=clamp(o.elongation,0,400)*.15,mid=380,gap=90-advance,ops=frame([['الاستطالة الحرة',f(o.elongation)+' mm'],['الإجهاد عند المنع',f(o.stress)+' MPa'],['فرق الحرارة',f(v.deltaT)+' K']],'في الحالة الحرة: الاستطالة تستهلك فراغ الفاصل');ops.push(r(80,173,mid-gap/2-80,32,'#8ba4bc'),r(mid+gap/2,173,680-mid-gap/2,32,'#8ba4bc'),r(100,205,25,60),r(630,205,25,60),...arrow(180,145,mid-gap/2,145),...arrow(580,145,mid+gap/2,145),l(mid-45,125,mid-45,235,C.line),l(mid+45,125,mid+45,235,C.line));return ops;}
function pendulum(v,o,t){const length=50+clamp(v.length,.2,3)*45,angle=.12*Math.cos(2*Math.PI*t/(Math.max(.1,finite(o.period))*1000)),x=380+Math.sin(angle)*length,y=108+Math.cos(angle)*length,ops=frame([['طول الخيط',f(v.length,2)+' m'],['زمن الدورة',f(o.period,2)+' s'],['دورات في الدقيقة',f(o.perMinute,1)]],'زاوية صغيرة: دورة كاملة تعيد الثقل إلى نفس الحالة');ops.push(r(335,100,90,8,C.ink),l(380,108,x,y),circ(x,y,14,C.hot),l(290,108,290,108+length,C.line),l(280,108,300,108,C.line),l(280,108+length,300,108+length,C.line),p(`M${380-length*.12} ${108+length} Q380 ${115+length} ${380+length*.12} ${108+length}`,C.line));return ops;}
function gas(v,o,t){const w=120+clamp(v.liters,10,50)*6,ops=frame([['الحجم',f(v.liters)+' L'],['الحرارة المطلقة',f(o.kelvin)+' K'],['الضغط',f(o.pressure)+' kPa']],'عند ثبات الحرارة: تضييق الحجم يرفع الضغط');ops.push(r(150,120,w,140,'white'),r(150+w-8,120,16,140,'#8ba4bc'));dots(ops,155,125,w-20,130,t,Math.sqrt(clamp(o.kelvin,1,1000)/298),Math.round(clamp(v.moles,.5,2)*15));return ops;}
function boil(v,o,t){const ops=frame([['الضغط المحيط',f(v.pressure)+' kPa'],['درجة الغليان',f(o.boil)+' °C'],['دون مئة درجة',f(o.drop)+' K']],'تبدأ الفقاعات عندما يساوي ضغط البخار الضغط المحيط');ops.push(...beaker(310,90,'#92ced5'));for(let i=0;i<7;i++)ops.push(circ(325+(i*17)%70,250-((t/30+i*19)%90),3+i%3,'white'));ops.push(...arrow(180,120,180,180,C.line),...arrow(580,120,580,180,C.line));return ops;}
function pump(v,o,t){const ops=frame([['قدرة عمود المضخة',f(o.shaft)+' kW'],['قدرة الماء المفيدة',f(o.hydraulic)+' kW'],['الرفع',f(v.head)+' m']],'الفرق بين الدخل والمفيد خسائر؛ لا يغيّر الكفاءة الرفع');ops.push(...beaker(80,40,'#92ced5'),r(570,112,100,70,'#92ced5'),p('M130 245H300V150H570',C.line,14),circ(300,245,24,'white'),...arrow(285,245,315,245,C.cold),...arrow(350,120,500,120,C.cold));dots(ops,350,138,180,30,t,clamp(v.flow,5,100)/20,7);return ops;}
function pipe(v,o,t){const ops=frame([['التدفق',f(v.flow)+' L/s'],['السرعة',f(o.velocity,2)+' m/s'],['فقد الضغط',f(o.drop)+' kPa']],'أنبوب ثابت القطر: الاحتكاك يخفض الضغط على طوله');ops.push(r(80,170,600,60,'#e0f0f4'),l(110,120,650,150,C.hot,4),l(110,125,110,160,C.line),l(650,150,650,160,C.line),...arrow(255,255,505,255,C.cold));dots(ops,85,175,585,50,t,clamp(o.velocity,.1,20));return ops;}
function wall(v,o){const ins=25+clamp(v.insulation,20,150)*.7,ops=frame([['سماكة العزل',f(v.insulation)+' mm'],['المعامل الكلي',f(o.u,2)+' W/m²K'],['القدرة العابرة',f(o.q)+' W']],'الحرارة تعبر من الساخن إلى البارد عبر مقاومات متسلسلة');ops.push(r(235,120,40,145,'#d9cbb5'),r(275,120,ins,145,'#cde392'),r(275+ins,120,90,145,'#b7b9bd'));for(let i=0;i<3;i++)ops.push(...arrow(80,150+i*40,215,150+i*40),...arrow(390+ins,150+i*40,660,150+i*40));return ops;}
function planet(v,o,t){const ops=frame([['الانعكاسية',f(v.albedo,2)],['الانبعاثية',f(v.emissivity,2)],['حرارة إشعاعية فعالة',f(o.kelvin)+' K']],'مساحة استقبال قرص؛ الإشعاع من كامل سطح الكرة');ops.push(circ(115,185,45,'#f7ce61'),circ(430,185,65,'#86b8ba'));for(let i=0;i<3;i++)ops.push(...arrow(180,150+i*35,345,150+i*35,'#bd8c27'),...arrow(515,150+i*35,660,135+i*45,C.hot));return ops;}
function chiller(v,o,t){const ops=frame([['البخار الدوري',f(v.loading,2)+' kg/kg'],['حرارة التجديد',f(v.desorb)+' °C'],['معامل الأداء',f(o.cop,3)]],'المبخّر يسحب حرارة؛ التسخين يحرر بخار السرير الآخر');ops.push(...beaker(80,45,'#92ced5'),r(315,115,125,55,'#e7d7a7'),r(315,215,125,55,'#bbddd7'),r(600,125,70,135,'#c5d2df'),...arrow(450,145,585,145,C.hot),...arrow(190,240,300,240,C.cold),...arrow(625,265,625,285,C.hot));return ops;}
function balloon(v,o){const radius=clamp(finite(o.circ)/30*65,40,90),ops=frame([['حرارة الغاز',f(v.temp)+' °C'],['نسبة الحجم',f(o.vratio,3)],['محيط البالون',f(o.circ,2)+' cm']],'ضغط ثابت وشكل كروي؛ الحجم يتبع الحرارة المطلقة');ops.push(circ(380,180,radius,'#eab49a'),p(`M380 ${180+radius} Q350 275 390 280`,C.ink),l(260,180,500,180,C.line),l(260,170,260,190,C.line),l(500,170,500,190,C.line),...arrow(160,240,260,240,C.hot));return ops;}
function insulation(v,o){const outer=45+clamp(v.tmm,0,60),ops=frame([['نصف القطر الداخلي',f(v.r1mm)+' mm'],['سماكة العزل',f(v.tmm)+' mm'],['فقد لكل متر',f(o.q)+' W/m']],'دائرة الأنبوب والعازل؛ الحرج يوازن المساحة والمقاومة');ops.push(circ(380,190,outer,'#d4e3ad'),circ(380,190,45,'#b8c7d3'),circ(380,190,32,'#f4c3a7'),l(380,190,380+outer,190,C.ink),...arrow(380+outer+10,190,650,190,C.hot),...arrow(380-outer-10,190,110,190,C.hot));return ops;}
function evap(v,o,t){const ops=frame([['معدل التبخر',f(v.rate)+' g/min'],['الحرارة الكامنة',f(o.latent)+' kJ/kg'],['قدرة سحب الحرارة',f(o.watts)+' W']],'الكتلة المغادرة تسحب طاقة؛ لا نحسب سرعة التبخر ذاتيًا');ops.push(r(170,240,420,25,'#e9c9b9'),r(220,222,320,16,'#94cbd2'));for(let i=0;i<8;i++)ops.push(circ(240+i*38,215-((t/30+i*15)%100),4,C.cold));ops.push(...arrow(380,265,380,190,C.hot));return ops;}
function radiation(v,o){const ops=frame([['الانبعاثية',f(v.eps,2)],['حرارة السطح',f(o.kelvin)+' K'],['القدرة الإشعاعية',f(o.watts,2)+' W']],'سطح عند ثمانين درجة يشع إلى محيط أبرد');ops.push(r(240,115,30,155,'#a7b3bc'));const count=Math.max(1,Math.round(clamp(v.eps,0,1)*7));for(let i=0;i<count;i++)ops.push(...arrow(285,130+i*18,540,130+i*18,C.hot));ops.push(l(580,110,580,275,C.line),l(220,270,600,270,C.line));return ops;}
function forced(v,o,t){const ops=frame([['رينولدز',f(o.reynolds,0)],['نوسلت',f(o.nusselt,1)],['معامل الحمل',f(o.u,0)+' W/m²K']],'جريان داخل أنبوب: المزج ينقل الحرارة بعيدًا عن الجدار');ops.push(r(85,130,590,125,'#dbedf1'),l(85,130,675,130,C.hot,8),l(85,255,675,255,C.hot,8));dots(ops,90,140,570,100,t,clamp(o.velocity,.2,20));for(let i=0;i<4;i++)ops.push(...arrow(180+i*125,140,180+i*125,180,C.hot));return ops;}
function fusion(v,o){const m=finite(v.mass)/1000,a=m*2.05*15,b=finite(o.fusion),c=m*4.18*20,total=Math.max(1,a+b+c),ops=frame([['تسخين الجليد',f(a)+' kJ'],['الانصهار عند الصفر',f(b)+' kJ'],['تسخين الماء',f(c)+' kJ']],'عرض كل مرحلة يتناسب مع الطاقة؛ الانصهار لا يرفع الحرارة');let x=80;for(const [q,color]of [[a,C.ink],[b,C.gold],[c,C.hot]]){const w=600*q/total;ops.push(r(x,175,w,60,color),l(x,145,x,255,C.line));x+=w;}ops.push(l(80,260,680,260,C.line));return ops;}
function exchanger(v,o){const ops=frame([['فرق الطرف الأول',f(o.dT1)+' K'],['فرق الطرف الثاني',f(o.dT2)+' K'],['الحمل الحراري',f(o.duty)+' kW']],'مبادل معاكس: اتجاهان متعاكسان وحرارة من الساخن للبارد');ops.push(r(90,130,580,50,'#f4cebc'),r(90,210,580,50,'#c0dedc'),...arrow(125,155,640,155,C.hot),...arrow(640,235,125,235,C.cold));for(let i=0;i<4;i++)ops.push(...arrow(170+i*130,185,170+i*130,205,C.gold));return ops;}
function natural(v,o,t){const ops=frame([['فرق الحرارة',f(v.dT)+' K'],['رقم رالي',finite(o.ra).toExponential(2)],['معامل الحمل',f(o.h)+' W/m²K']],'قرب صفيحة ساخنة يصعد المائع؛ المسارات توضيحية');ops.push(r(260,115,25,155,C.hot),p('M310 265Q345 170 310 115',C.cold,4),p('M440 115Q480 200 440 265',C.cold,4),...arrow(320,220,320,145,C.cold),...arrow(450,145,450,220,C.cold));for(let i=0;i<5;i++)ops.push(circ(305,260-((t/25+i*31)%130),4,C.hot));return ops;}
function cooling(v,o){const ratio=clamp((finite(o.temp)-25)/65,0,1),ops=frame([['الزمن الفيزيائي',f(v.minutes)+' min'],['حرارة الجسم',f(o.temp)+' °C'],['ثابت الزمن',f(o.tau)+' min']],'مع اقتراب حرارة الجسم من الوسط يقل معدل التبريد');ops.push(...beaker(300,80,`hsl(${15+(1-ratio)*160} 55% 65%)`));for(let i=0;i<3;i++)ops.push(...arrow(420,145+i*40,470+100*ratio,145+i*40,C.hot));return ops;}
function orifice(v,o,t){const aperture=clamp(v.bore,10,120)*.6,ops=frame([['قطر الفتحة',f(v.bore)+' mm'],['فرق الضغط',f(v.dp)+' kPa'],['التصريف',f(o.flow)+' L/s']],'فتحة من خزان كبير: الجذر التربيعي يربط الضغط بالتصريف');ops.push(r(100,115,250,155,'#cce6eb'),r(350,115,15,77-aperture/2,C.ink),r(350,192+aperture/2,15,78-aperture/2,C.ink),p(`M365 ${192-aperture/2}Q520 160 650 240`,C.cold,4),p(`M365 ${192+aperture/2}Q520 190 650 270`,C.cold,4));dots(ops,370,190,220,45,t,clamp(o.velocity,.1,30),8);return ops;}
function humidity(v,o){const wet=clamp(v.twet,5,35),ops=frame([['حرارة الجاف الثابتة','35 °C'],['حرارة المبلل',f(v.twet)+' °C'],['الرطوبة النسبية',f(o.rh)+' %']],'القماش المبلل يبرد بالتبخر؛ التشبع يقرب القراءتين');ops.push(...ruler(230,120,260,35/50),...ruler(490,120,260,wet/50),r(485,230,28,35,'#b7dfdd'),...arrow(90,190,190,190,C.cold),...arrow(540,190,660,190,C.cold));return ops;}
function rod(v,o){const w=150+clamp(v.len,20,300)*1.1,ops=frame([['طول القضيب',f(v.len)+' mm'],['الانتشارية',f(o.alpha,2)+' mm²/s'],['مقياس الزمن',f(o.sec)+' s']],'التدرج توضيحي للانتشار؛ ليس جبهة أو توقيت ذوبان');ops.push(r(90,125,30,140,C.hot),...bands(120,175,w,30),...arrow(180,145,120+w,145,C.hot),l(120,245,120+w,245,C.line),l(120,235,120,255,C.line),l(120+w,235,120+w,255,C.line));return ops;}
function mixing(v,o){const ops=frame([['ماء ساخن عند التسعين',f(v.m1)+' g'],['ماء بارد عند العشرين',f(o.m2)+' g'],['حرارة الاتزان',f(o.mix)+' °C']],'الكتلة الأكبر ترجح النتيجة نحو حرارتها الابتدائية');ops.push(...beaker(90,30+finite(v.m1)/5,'#e9ac8f'),...beaker(320,80,'#91c6d1'),...beaker(570,100,'#9ebeb7'),...arrow(210,190,295,190,C.hot),...arrow(440,190,545,190,C.cold));return ops;}
// ── النماذج الستة (sim-*) ─────────────────────────────────────────────
// كل مشهد يقرأ **مفاتيح مخرجاته الفعلية** من دالة الحساب، لا مفاتيح مفترضة.
function simConduction(v,o){const q=finite(o.q),flux=finite(o.flux),res=finite(o.resistance),len=finite(v.length),k=finite(v.k),dT=finite(v.deltaT);const ops=frame([['السماكة',f(len)+' mm'],['المقاومة',f(res,4)+' K/W'],['القدرة العابرة',f(q)+' W']],'السماكة ترفع المقاومة فيقل الفيض عند المادة نفسها');const w=40+clamp(len,10,500)*.5;ops.push(r(120,120,w,145,'#d9cbb5'),r(120+w,120,60,145,'#b7b9bd'));const n=clamp(Math.round(flux/20),1,6);for(let i=0;i<n;i++)ops.push(...arrow(60,150+i*22,110,150+i*22,C.hot),...arrow(190+w,150+i*22,300+w,150+i*22,C.hot));ops.push(text(120+w/2,290,'k = '+f(k,2)+' W/m·K'),text(120+w/2,110,'ΔT = '+f(dT)+' K'));return ops;}
// صفيحة تشعّ وتستقبل: صفّ لكل تدفّق، سهم واحد فيه بطول ∝ قيمته، والملصقات في عمود واحد يمينًا.
// الترميز اللوني يربط كل ملصق بسهمه، فلا حاجة لكتابة النص فوق السهم.
function simBlackbody(v,o){
  const q=finite(o.q),qe=Math.max(0,finite(o.qemit)),qa=Math.max(0,finite(o.qabs));
  const em=clamp(finite(v.emissivity),.01,1),tc=finite(v.tempC);
  const top=Math.max(qe,qa,Math.abs(q),1),iso=(x,d=0)=>'\u2068'+f(x,d)+'\u2069';
  const ops=frame([['الانبعاثية',f(em,2)],['المساحة',f(clamp(finite(v.area),.1,20),2)+' م²'],['حرارة المحيط',f(finite(v.envC))+' °م']],
    'الصادر: ما يشعّه السطح · الوارد: ما يستقبله من محيطه · الصافي: الفرق بينهما');
  const px=110,pw=26,py=118,ph=150,face=px+pw+8;   // الصفيحة ووجهها الأيمن
  const rows=[145,195,245],col=728;                 // صفّ لكل تدفّق، وعمود ملصقات واحد
  const len=x=>Math.max(18,clamp(x/top,0,1)*300);   // الطول ∝ التدفّق
  const lab=(y,s,fill)=>({t:'text',x:col,y,s,anchor:'start',dir:'rtl',size:20,fill});
  ops.push(r(px,py,pw,ph,'#1f3f5f','#16324e'));
  ops.push(text(px+pw/2,py-10,'الصفيحة · '+f(tc)+' °م',17));
  ops.push(...arrow(face,rows[0],face+len(qe),rows[0],C.hot).map(a=>({...a,width:5})));
  ops.push(...arrow(face+len(qa),rows[1],face,rows[1],C.cold).map(a=>({...a,width:5})));
  const net=len(Math.abs(q));
  ops.push(...(q<0?arrow(face+net,rows[2],face,rows[2],C.ink):arrow(face,rows[2],face+net,rows[2],C.ink)).map(a=>({...a,width:6})));
  ops.push(lab(rows[0]+7,'من السطح: '+iso(qe)+' واط',C.hot));
  ops.push(lab(rows[1]+7,'من المحيط: '+iso(qa)+' واط',C.cold));
  ops.push(lab(rows[2]+7,'الصافي: '+iso(q)+' واط',C.ink));
  return ops;
}
function simIdealGas(v,o,t){const p=finite(o.pressure),kel=finite(o.kelvin),lit=finite(v.liters);const w=110+clamp(lit,5,100)*4.2;const ops=frame([['الحجم',f(lit)+' L'],['الحرارة المطلقة',f(kel,2)+' K'],['الضغط',f(p,1)+' kPa']],'عند ثبات الحرارة: تضييق الحجم يرفع الضغط');ops.push(r(150,120,w,140,'white'),r(150+w-8,120,16,140,'#8ba4bc'));dots(ops,155,125,w-20,130,t,Math.sqrt(clamp(kel,1,1000)/298),Math.round(clamp(v.moles,.1,5)*12));return ops;}
function simLatentHeat(v,o){const q=finite(o.q),qJ=finite(o.qJ),sec=finite(o.seconds);const ops=frame([['الكتلة',f(v.mass,2)+' kg'],['الطاقة',f(q)+' kJ'],['الزمن عند 1000 واط',f(sec)+' s']],'الطاقة الداخلة أثناء تغيّر الطور تكسر الروابط ولا ترفع الحرارة');const total=Math.max(1,q);const w=clamp(total/11300,0,1)*560;ops.push(r(100,175,560,60,'#eef2f5','#94a3b8'));ops.push(r(100,175,Math.max(6,w),60,C.gold));ops.push(text(380,160,'الطاقة الكامنة = '+f(q)+' kJ'),text(380,265,'الزمن = '+f(sec)+' ثانية عند 1000 واط'),text(380,110,'الكتلة = '+f(v.mass,2)+' كجم'));return ops;}
function simNaturalConvection(v,o,t){const h=finite(o.h),ra=finite(o.ra),flux=finite(o.flux),dT=finite(v.dT);const ops=frame([['فرق الحرارة',f(dT)+' K'],['رقم رالي',ra.toExponential(2)],['معامل الحمل',f(h,2)+' W/m²K']],'المائع الساخن قرب الصفيحة يخفّ فيصعد ويحلّ محله بارد من الجانبين');ops.push(r(360,115,25,155,C.hot));ops.push(p('M410 265Q445 170 410 115',C.cold,4),p('M540 115Q580 200 540 265',C.cold,4));ops.push(...arrow(420,220,420,145,C.cold),...arrow(550,145,550,220,C.cold));for(let i=0;i<5;i++)ops.push(circ(405,260-((t/25+i*31)%130),4,C.hot));ops.push(text(200,290,'الفيض = '+f(flux,1)+' W/m²'));return ops;}
function simLmtd(v,o){const lmtd=finite(o.lmtd),duty=finite(o.duty),d1=finite(o.dT1),d2=finite(o.dT2);const ops=frame([['فرق الطرف الأول',f(d1)+' K'],['فرق الطرف الثاني',f(d2)+' K'],['القدرة',f(duty,1)+' kW']],'سائلان متعاكسان: فرق الحرارة يتغيّر على الطول واللوغاريتم يرجّح الأصغر');ops.push(r(90,130,580,50,'#f4cebc'),r(90,210,580,50,'#c0dedc'));ops.push(...arrow(125,155,640,155,C.hot),...arrow(640,235,125,235,C.cold));for(let i=0;i<4;i++)ops.push(...arrow(170+i*130,185,170+i*130,205,C.gold));ops.push(text(380,110,'LMTD = '+f(lmtd,2)+' K'),text(380,290,'القدرة = '+f(duty,1)+' kW'));return ops;}

function stokes(v,o,t){const d=clamp(finite(v.particle_d),.02,2),vt=clamp(finite(o.terminal_velocity),0,3600),re=finite(o.reynolds),valid=finite(o.stokes_valid)>0,speed=clamp(4+Math.log10(1+vt)*15,4,80),rp=3+d*4,cy=115+rp+((t/1000*speed)%Math.max(1,160-2*rp)),ops=frame([['قطر الحبة',f(v.particle_d,2)+' mm'],['سرعة الترسيب',f(vt,3)+' mm/s'],['رقم رينولدز',f(re,3)]],valid?'ستوكس صالح: Re<0.1 — الحبة تهبط ببطء':'خارج حدّ ستوكس: Re≥0.1 — السرعة الحقيقية أقل من التقدير');ops.push(r(225,115,44,160,'#dceef2'),l(205,115,205,275,C.line),circ(247,cy,rp,valid?C.cold:C.hot));ops.push(text(170,255,'10 cm'),text(480,150,'μ = '+f(v.viscosity,1)+' mPa·s'),text(480,190,'Δρ = '+f(v.density_gap)+' kg/m³'));return ops;}

function riemann(v,o){
 const mins=clamp(finite(v.minutes===undefined?30:v.minutes),1,60),n=Math.max(1,Math.round(finite(v.n===undefined?8:v.n)));
 const scheme=String(v.scheme||'left');
 const x0=92,x1=688,yb=278,yt=112,tmax=Math.max(30,mins),fmax=5.2;
 const X=t=>x0+(t/tmax)*(x1-x0),Y=q=>yb-(clamp(q,0,fmax)/fmax)*(yb-yt);
 const ops=frame([['عدد الشرائح',f(n,0)],['المساحة المحسوبة',f(o.approx)+' K'],['القيمة الدقيقة',f(o.exact)+' K']],'ارتفاع كل مستطيل = معدل عند نقطة الاختيار؛ وعرضه شريحة; والمجموع مساحة');
 const h=mins/n;
 for(let i=0;i<n;i++){
  const a=i*h,b=a+h,tp=scheme==='right'?b:scheme==='midpoint'||scheme==='trapezoid'?(a+b)/2:a;
  const H=scheme==='trapezoid'?(Math.exp(-0.08*a)+Math.exp(-0.08*b))/2:Math.exp(-0.08*tp);
  const xa=X(a),xb=X(b),yy=Y(5.2*H);
  ops.push(r(xa,yy,Math.max(1,xb-xa),yb-yy,i%2?'#d3e9ea':'#e8f4f5',C.cold));
  if(n<=24||i%Math.ceil(n/24)===0)ops.push(circ(X(tp),yy,3,C.hot));
 }
 ops.push(l(x0,yb,x1,yb,C.ink,2),l(x0,yb,x0,yt,C.ink,2));
 let d='';for(let j=0;j<=96;j++){const t=mins*j/96;d+=(j?'L':'M')+X(t).toFixed(1)+' '+Y(5.2*Math.exp(-0.08*t)).toFixed(1)+' ';}
 ops.push(p(d,C.ink,2.5));
 if(Number.isFinite(o.exact)){const avg=o.exact/Math.max(mins,1);ops.push(l(x0,Y(avg),X(mins),Y(avg),C.gold,2));}
 ops.push(text(x0+6,yt-3,'معدل التبريد °م/د',17));
 ops.push(text(x1-150,yb+22,'الزمن (دقيقة)',17));
 return ops;
}
function drain(v,o,t){const tl=clamp(v.tankD===undefined?1200:v.tankD,400,2000),hd=clamp(v.holeD===undefined?25:v.holeD,10,60),H0=clamp(v.head===undefined?2.5:v.head,.5,5),edge=String(v.edge||'sharp'),cd=edge==='tube'?0.82:edge==='rounded'?0.97:0.62;const v0=finite(o.v0)||cd*Math.sqrt(2*9.81*H0),tE=finite(o.tEmpty)||1,sec=Math.max(0,finite(t))/1000,frac=clamp(1-sec/(tE*60),0,1);const w=150+clamp(tl,400,2000)*.13,x0=740-w,y0=104,yb=282,hTot=yb-y0,hw=Math.max(10,clamp(hd,10,60)*1.1);const ops=frame([['قطر الفتحة',f(hd,0)+' مم'],['السرعة عند البداية',f(v0,2)+' م/ث'],['زمن التفريغ',f(tE,1)+' دقيقة']],'الماء يخرج بسرعة تعتمد على عمق الماء فوق الثقب؛ كلما نزل المستوى قلّت السرعة');ops.push(r(x0,y0,w,hTot,'#ffffff',C.ink));const level=hTot*frac;if(level>1)ops.push(r(x0+3,yb-level,w-6,level-3,'#9fd0da','#9fd0da'));ops.push(l(x0-16,yb-hTot,x0,yb-hTot,C.line,2),l(x0-16,yb,x0,yb,C.line,2),l(x0-22,yb-hTot*frac,x0-4,yb-hTot*frac,C.hot,3),r(x0-6,yb-hw,w+12,hw,C.ink,C.ink),text(x0+w/2,y0-12,'مستوى الماء',18));const sp=clamp(Math.sqrt(v0/4),.3,1.6),jet=[];for(let i=0;i<=16;i++){const u=i/16;jet.push((i?'L':'M')+(x0-6-u*150*sp).toFixed(1)+' '+(yb-hw/2+90*u*u*sp).toFixed(1)+' ');}ops.push(p(jet.join(''),C.cold,3));return ops;}


function steamline(v,o,t){const yc=196,half=10+clamp(o.dn,15,300)*.075,ops=frame([['القطر الداخلي المطلوب',f(o.dmin)+' mm'],['المقاس القياسي','DN '+f(o.dn)],['السرعة الفعلية',f(o.ua,1)+' m/s']],'القطر النظري يُقرَّب إلى مقاس قياسي فتقلّ السرعة الفعلية');ops.push(r(110,yc-half,540,2*half,'#e0f0f4',C.ink),r(96,yc-half-9,14,2*half+18,C.gold,C.ink),r(650,yc-half-9,14,2*half+18,C.gold,C.ink));for(let i=0;i<10;i++)ops.push(circ(140+((i*53+t*.06)%510),yc-5+(i%2?8:-8),3,C.cold));ops.push(...arrow(140,yc+half+22,620,yc+half+22,C.hot),text(380,yc-half-28,'خط بخار مشبع',18),text(380,yc+half+62,'السرعة الفعلية '+f(o.ua,1)+' م/ث',18));return ops;}

function brayton(v,o,t){const ops=frame([['نسبة الضغط',f(v.rp,0)],['الكفاءة المثالية',f(o.eta,1)+' %'],['الشغل الصافي',f(o.wnet,1)+' kJ/kg']],'حرارة الاحتراق ترفع الشغل، ونسبة الضغط ترفع الكفاءة');ops.push(l(70,214,690,214,C.ink,3));ops.push(r(80,160,150,105,'#e0f0f4',C.ink));ops.push(r(270,150,190,125,'#fde8d8',C.hot));ops.push(circ(365,212+Math.sin(t*.08)*3,18,C.gold));ops.push(r(520,150,130,125,'#eef2f7',C.ink));ops.push(...arrow(30,214,78,214,C.cold));ops.push(...arrow(232,214,268,214,C.hot));ops.push(...arrow(462,214,518,214,C.hot));ops.push(...arrow(652,214,726,214,C.line));ops.push(text(155,141,'T2 = '+f(o.t2,0)+' K',18));ops.push(text(365,136,'T3 = '+f(v.t3,0)+' K',18));ops.push(text(585,141,'T4 = '+f(o.t4,0)+' K',18));ops.push(text(155,288,'الضاغط',18));ops.push(text(365,288,'غرفة الاحتراق',18));ops.push(text(585,288,'التوربين',18));return ops;}

function runaway(v,o,t){const tac=finite(o.tac)||153.3,dT=finite(o.dT)||18.3,qg=finite(o.qg)||13.7;const hIn=clamp(v.h===undefined?750:v.h,200,3000);const ops=frame([['حرارة الاشتعال الحرجة',f(tac,1)+' °C'],['قفزة الحرارة عندها',f(dT,1)+' K'],['توليد الحرارة عندها',f(qg,1)+' kW/m³']],'عند حرارة الاشتعال يلامس خط نزع الحرارة منحنى توليد الحرارة فينفلت التفاعل');const yv=T=>286-(clamp(T,0,300)/300)*168;ops.push(r(130,120,220,160,'#fde8d8',C.hot));ops.push(text(240,110,'تفاعل ناشر للحرارة',17));const inten=clamp(60/dT,.6,3);for(let i=0;i<12;i++){const ph=(t*.05*inten+i*.41)%1;ops.push(circ(148+((i*67)%184),272-ph*140,2.6+2.4*Math.sin(ph*Math.PI),C.hot));}const len=5+clamp(hIn/3000,0,1)*16;for(const x of [160,200,240,280,320])ops.push(...arrow(x,284,x,284+len,C.cold));ops.push(r(470,116,20,172,'#ffffff',C.ink));const yT=yv(tac),yA=yv(tac-dT);ops.push(r(473,yT,14,Math.max(2,288-yT),C.hot,C.hot));for(const T of [0,100,200,300])ops.push(l(462,yv(T),468,yv(T),C.ink,2),text(445,yv(T)+6,f(T,0),17));ops.push(l(492,yT,596,yT,C.gold,2),text(658,yT+6,'الحرجة '+f(tac,1)+' °C',17));let yA2=yA;if(Math.abs(yA-yT)<26)yA2=yA+(yA<yT?-28:28);ops.push(l(492,yA,596,yA,C.cold,2),text(658,yA2+6,'المحيط '+f(tac-dT,1)+' °C',17));return ops;}

function caes(v,o,t){const p=clamp(v.p===undefined?70:v.p,40,110),pmin=clamp(v.pmin===undefined?40:v.pmin,5,60),E=finite(o.energy_mwh)||151.7;const ops=frame([['الطاقة المثالية للشحن',f(E,1)+' MWh'],['كتلة الهواء المحتجزة',f(o.mass_t,0)+' t'],['تغطية حمل 100 MW',f(o.hours_100,1)+' h']],'الطاقة تزيد بالحجم وبفرق الضغط؛ ورفع الضغط يزيد الكتلة والشغل لكل كيلوغرام معًا');ops.push(l(30,192,700,192,C.ink,3));ops.push(r(50,120,108,72,'#e0f0f4',C.ink));ops.push(text(104,150,'ضاغط'),text(104,176,f(p,0)+' bar'));ops.push(r(520,120,110,72,'#fde8d8',C.hot));ops.push(text(575,150,'توربين'),text(575,176,f(pmin,0)+' bar'));ops.push(r(250,200,250,108,'#e8eef4',C.ink));ops.push(circ(300,254,44,'#dfe8ef'));const ang=-1+((p-40)/70)*2;ops.push(l(300,254,300+Math.sin(ang)*33,254-Math.cos(ang)*33,C.hot,3));ops.push(text(300,246,f(p,0)+' bar'));ops.push(text(420,238,'كهف الهواء'),text(420,266,'ضغط أدنى '+f(pmin,0)));ops.push(r(262,294,clamp(E/600,0,1)*226,7,C.gold,C.gold));for(let i=0;i<10;i++){const ph=(t*.02+i*.13)%1;ops.push(circ(348+((i*53)%140),300-ph*70,2.4,C.cold));}ops.push(...arrow(24,156,48,156,C.cold));ops.push(...arrow(160,172,248,224,C.hot));ops.push(...arrow(502,224,516,172,C.hot));ops.push(...arrow(632,156,668,156,C.line));return ops;}
function teg(v,o,t){const ops=frame([['الكفاءة',f(o.eta_pct,2)+' %'],['القدرة الكهربائية',f(o.power_w,2)+' W'],['من كفاءة كارنو',f(o.ratio_pct,1)+' %']],'الحرارة من المصدر إلى المصرف؛ جزء منها يصير كهرباء');ops.push(r(215,116,250,16,C.hot,C.hot),text(340,108,'ساخن',17),r(215,226,250,16,C.cold,C.cold),text(340,262,'بارد',17),r(555,152,90,58,'#f4f8fb'),text(600,187,'حمل',17),l(465,124,600,124,C.ink,3),l(600,124,600,152,C.ink,3),l(465,234,600,234,C.ink,3),l(600,234,600,210,C.ink,3));for(let i=0;i<6;i++){const x=228+i*40,fill=i%2?'#f4cebc':'#c9e4e2';ops.push(r(x,132,22,94,fill,C.ink));for(let k=0;k<3;k++)ops.push(circ(x+11,136+((t*.04+k*30+i*13)%86),4,C.gold));}return ops;}
function penetration(v,o,t){
 const ts=finite(v.ts),ti=finite(v.ti),alpha=clamp(v.alpha,0.1,100),k=finite(v.k),tt=clamp(v.t,0.1,600),xx=clamp(v.x,0.5,100);
 const A=alpha*1e-6;
 const erfcS=x=>{const z=Math.abs(x),p=1/(1+0.3275911*z);const r=p*(0.254829592+p*(-0.284496736+p*(1.421413741+p*(-1.453152027+p*1.061405429))))*Math.exp(-z*z);return x>=0?r:2-r;};
 const F=erfcS((xx/1000)/(2*Math.sqrt(A*tt)));
 const tx=Number.isFinite(o.tx)?o.tx:ti+(ts-ti)*F;
 const reach=Number.isFinite(o.reach_pct)?o.reach_pct:F*100;
 const front=Number.isFinite(o.front_mm)?o.front_mm:3.64*Math.sqrt(alpha*tt);
 const q=Number.isFinite(o.q_kw)?o.q_kw:k*(ts-ti)/Math.sqrt(Math.PI*A*tt)/1000;
 const x0=140,w=540,y0=130,h=120;
 const maxDepth=Math.max(front*2,xx*1.2,1);
 const yOf=d=>y0+clamp(d/maxDepth,0,1)*h;
 const ops=frame([['حرارة العمق',f(tx,1)+' °م'],['نسبة البلوغ',f(reach,1)+' %'],['فيض السطح',f(q,1)+' kW/m²']],'فرق الحرارة ينتشر إلى الداخل؛ اللون نسبته، والخط عمق النفاذ 99%');
 for(let i=0;i<14;i++){
  const dm=(i+0.5)/14*maxDepth;
  const Fi=erfcS((dm/1000)/(2*Math.sqrt(A*tt)));
  ops.push(r(x0+i*w/14,y0,w/14+1,h,'hsl('+Math.round(15+165*(1-Fi))+' 58% 64%)','none'));
 }
 ops.push(r(x0,y0,w,h,'none',C.ink));
 ops.push(l(x0-20,y0,x0+w+20,y0,C.hot,5),text(x0+55,118,'السطح'));
 for(const ax of [330,410,490])ops.push(...arrow(ax,96,ax,122,C.hot));
 ops.push(text(100,y0+8,'0'),text(100,y0+h,f(maxDepth,0)+' مم'));
 const yx=yOf(xx);ops.push(l(x0,yx,x0+w,yx,C.ink,1),circ(x0+7,yx,4,C.ink),text(300,Math.max(yx-12,y0+18),'عند '+f(xx,1)+' مم: '+f(tx,1)+' °م'));
 const yf=yOf(front);for(let xq=x0;xq<x0+w;xq+=26)ops.push(l(xq,yf,Math.min(xq+13,x0+w),yf,C.cold,2));
 ops.push(text(520,Math.min(yf+22,y0+h-4),'جبهة 99%: '+f(front,1)+' مم'));
 return ops;
}

function cstrpfr(v,o,t){
 const k=clamp(v.k,0.05,2),tau=clamp(v.tau,0.5,30);
 const da=Number.isFinite(o.da)?o.da:k*tau;
 const xc=Number.isFinite(o.x_cstr)?o.x_cstr:100*da/(1+da);
 const xp=Number.isFinite(o.x_pfr)?o.x_pfr:100*(1-Math.exp(-da));
 const ops=frame([['عدد دامكولر',f(da,2)],['تحويل الخزان',f(xc,1)+' %'],['تحويل السدّي',f(xp,1)+' %']],'الخزان يخلط فيوحّد التركيز؛ السدّي يتراكم فيه التحويل على الطول');
 // خزان مخلوط: وعاء رأسي يغذّيه سهم من اليسار ويخرج من أسفله، وداخله خضّاض
 const tx=120,tw=160,ty=118,tb=238;
 ops.push(r(tx,ty,tw,tb-ty,'#eaf4f5',C.ink));
 ops.push(r(tx+3,ty+3,tw-6,tb-ty-6,`hsl(${15+(1-xc/100)*160} 55% 62%)`,'none'));
 ops.push(r(tx+tw/2-20,ty-26,40,22,'#8ba4bc'),l(tx+tw/2,ty-4,tx+tw/2,ty+88,C.ink,3));
 ops.push(l(tx+tw/2-34,ty+90,tx+tw/2+34,ty+90,C.ink,4),circ(tx+tw/2,ty+74,6,C.ink));
 ops.push(...arrow(tx-38,ty+34,tx-6,ty+34,C.cold),...arrow(tx+tw/2,tb+4,tx+tw/2,tb+26,C.hot));
 ops.push(text(tx+tw/2,280,'مخلوط: '+f(xc,1)+' %'));
 // مفاعل جريان سُدّي: أنبوب أفقي يدخله السهم من اليمين وتخرج المنتجات يسارًا
 const px=432,pw=252,py=160,ph=48;
 for(let i=0;i<16;i++){
  const s=(16-i-0.5)/16,X=1-Math.exp(-da*s);
  ops.push(r(px+i*pw/16,py,pw/16+1,ph,`hsl(${15+(1-X)*160} 55% 62%)`,'none'));
 }
 ops.push(r(px,py,pw,ph,'none',C.ink));
 ops.push(...arrow(740,py+ph/2,px+pw+8,py+ph/2,C.cold),...arrow(px-8,py+ph/2,px-46,py+ph/2,C.hot));
 ops.push(circ(px+pw-14-((t/12)%1)*(pw-28),py+ph/2,5,'white'));
 ops.push(text(px+pw/2,280,'سدّي: '+f(xp,1)+' %'));
 return ops;
}

export const SCIENCE_SCENES={
 'cstr-pfr-conversion':cstrpfr,
 'thermal-penetration':penetration,
 'thermoelectric-generator':teg,
 'water-heat-capacity':water,'fin-efficiency':fin,'thermal-expansion':bridge,'pendulum-period':pendulum,'ideal-gas-pressure':gas,'boiling-point-pressure':boil,'pump-power':pump,'pipe-pressure-drop':pipe,'wall-heat-loss':wall,'radiation-equilibrium':planet,'adsorption-chiller-cop':chiller,'balloon-thermal-expansion':balloon,'critical-insulation-radius':insulation,'evaporative-cooling-alcohol':evap,'foil-radiation-shield':radiation,'forced-convection-coefficient':forced,'latent-heat-fusion':fusion,'lmtd-exchanger-duty':exchanger,'natural-convection-dye':natural,'newton-cooling-law':cooling,'orifice-flow':orifice,'psychrometric-humidity':humidity,'rod-heat-conduction':rod,'thermal-equilibrium-mixing':mixing,
 // النماذج الستة (sim-*): كل مشهد يقرأ مفاتيح مخرجاته الفعلية من دالة الحساب نفسها
 'sim-1d-conduction':simConduction,'sim-blackbody':simBlackbody,'sim-ideal-gas':simIdealGas,
 'sim-latent-heat':simLatentHeat,'sim-natural-convection':simNaturalConvection,'sim-lmtd':simLmtd,'stokes-settling':stokes,'integral-area':riemann,'torricelli-tank-drain':drain,'steam-line-sizing':steamline,'brayton-pressure-ratio':brayton,'thermal-runaway-ignition':runaway,'caes-cavern-storage':caes,
 };