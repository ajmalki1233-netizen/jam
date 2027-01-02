'use strict'
// Central Station, a hundred and fifty metres of it: the booking hall at one end, and the night express standing between its platforms. You go through the train, coach after coach, to the strong car
// booking desks: x, z, quarter turns
MAPS.station=()=>{const W=150,H=40,CASH=[[6,37.4,1],[6,34.4,1],[6,31.4,1],[6,28.4,1],[82.4,34.6,1],[101.4,38,2]],row=(x0,x1,z,w,y0,y1,n,...k)=>[...Array(n)].map((_,i)=>[x0+(i+.5)*(x1-x0)/n,z,w,y0,y1,...k]),COACH=[[54,'third','Third class'],[68,'diner','Dining car'],[82,'sleeper','Sleeping car'],[96,'first','First class'],[110,'mailvan','Mail van'],[124,'strong','Strong car']],train=Object.fromEntries(COACH.map(([x,id,n],i)=>[id,[n,i===5?'plate':'office',2.9,[x,20,x+14,24]]]))
return build({price:1.6,rate:.95,loads:1,seed:23,even:1,notrim:['far','near','first','third','diner','sleeper','mailvan','strong'],goalName:'the strong car',
ways:{front:['Booking hall'],side:['Down the track','A gap in the railway fence','Start in the sidings, behind the train'],back:['Mail entrance','A postman who talks','The mail office door is open. Start there'],roof:['Over the platform roof','A pane that lifts out','Start on the far platform'],cellar:['A berth booked in a false name','A ticket for the sleeping car','Start in bed, halfway down the train']},
levels:[{name:'Central Station',w:W,h:H,rooms:{
 manager:['Stationmaster','office',3.5,[0,0,12,10]],phones:['Telegraph','plain',3.5,[12,0,24,10]],lamps:['Lamp room','brick',3.5,[24,0,36,10]],news:['Newsagent','office',3.8,[0,10,12,20]],ladies:['Ladies','tile',3.5,[12,10,18,20]],gents:['Gents','tile',3.5,[18,10,24,20]],subway:['Way to platform 2','office',3.8,[24,10,36,20]],
 hall:['Booking hall','office',4.8,[0,20,36,40]],
 far:['Platform 2','office',4.8,[36,13,150,20]],near:['Platform 1','office',4.8,[36,24,150,31],[36,20,54,24],[138,20,150,24]],...train,
 waiting:['Waiting room','office',3.8,[36,31,50,40]],buffet:['Buffet','office',3.8,[50,31,70,40]],kitchen:['Kitchen','tile',3.5,[70,31,78,40]],luggage:['Left luggage','office',3.8,[78,31,96,40]],lost:['Lost property','office',3.8,[96,31,106,40]],mail:['Mail office','plain',3.5,[106,31,124,40]],staff:['Porters','plain',3.5,[124,31,132,40]],security:['Security','plain',3.5,[132,31,141,40]],guards:['Guard room','plain',3.5,[141,31,150,40]],
 sidings:['Sidings','out',99,[36,0,150,13]]},
 doors:[D(14,40,2.4,'glass',{swing:-1,lock:'night'}),D(24,40,2.4,'glass',{swing:-1,lock:'night'}),D(36,27.5,5,'open'),D(36,16.5,5,'open'),D(30,20,4,'open'),D(6,20,3,'open'),D(15,20,1,'door',{swing:1}),D(21,20,1,'door',{swing:1}),D(6,10,1,'door',{swing:1,lock:'staff'}),D(24,5,1,'door',{swing:1}),D(30,10,1.9,'double',{swing:1,lock:'staff'}),D(12,5,1,'door',{swing:1}),D(144,20,5,'open'),
  D(43,31,3,'open'),D(60,31,4,'open'),D(50,36,2.4,'open'),D(70,35.5,1,'door',{swing:-1}),D(87,31,4,'open'),D(96,35.5,2,'open'),D(115,31,1.9,'double',{swing:1,lock:'staff'}),D(118,40,1.9,'double',{swing:-1,lock:'staff',way:'back'}),D(124,35.5,1,'door',{swing:1}),D(128,31,1,'door',{swing:1}),D(136.5,31,1,'door',{swing:1,lock:'staff'}),D(145.5,31,1,'door',{swing:1}),D(141,35.5,1,'door',{swing:1}),
  // the coaches: doors to the platforms, and the way from one to the next
  D(56.4,24,1,'door',{swing:-1}),D(70.4,24,1,'door',{swing:-1}),D(84.4,20,1,'door',{swing:1}),D(98.4,24,1,'door',{swing:-1}),D(112.2,20,1.9,'double',{swing:1,lock:'staff'}),D(131,24,3,'roller',{lock:'bar'}),
  D(68,22,1,'door',{swing:1}),D(82,22,1,'door',{swing:1}),D(96,22,1,'door',{swing:1}),D(110,22,1,'door',{swing:1,lock:'staff'}),D(124,22,1,'steel',{swing:1,lock:'steel',elec:true}),
  D(60,13,1.9,'double',{swing:1,lock:'staff',way:'side'}),D(118,13,1.9,'double',{swing:1,lock:'staff',way:'side'})],
 windows:[...row(1,11,40,2.4,1.045,3.4,2),...row(26.5,35,40,2.4,1.045,3.4,2),[19,40,2.4,1.045,3.4],...row(37,49,40,2.4,1.045,3,3),...row(51,69,40,2.6,1.045,3,4),...row(79,95,40,2.2,1.045,3,4),[98.6,40,2.2,1.045,3],[109.4,40,1.8,1.6,2.6,'bars'],[121,40,1.8,1.6,2.6,'bars'],[0,24,2.4,1.045,3.4],[0,15,1.8,1.045,2.6],[128,40,1.8,1.6,2.6,'bars'],
  ...COACH.slice(0,4).flatMap(([x])=>[24,20].flatMap(z=>row(x+3.4,x+13.6,z,1.5,1.0,2.05,5)))],
 cameras:[[35.7,38.6,2],[36.3,30.6,0],[149.7,25,2],[36.36,13.46,0],[149.7,19.6,2],[105.7,38.6,2]],
 things({T}){for(const [x,z,q] of CASH)T('ticketdesk',x,z,q)
  T('trainclock',18,29.4,0);T('wingwheel',30,33.6,0);T('kiosk',24.6,24.4,2);T('flowers',12,24,0);for(const x of [11,26])for(const z of [25.6,35.6])T('column',x,z)
  T('engine',46.6,22,0);T('buffer',140.4,22,3)
  for(let i=0;i<5;i++){T('trainseat',56.6+i*2.2+1.6,20.86,0);T('dinertable',72.2+i*2.1+.4,20.72,0)}for(let i=0;i<4;i++){T('trainseat',57.6+i*2.3+1.4,23.14,2);T('dinertable',73.4+i*2.2,23.28,2)}
  for(let i=0;i<3;i++)T('berth',87.4+i*2.9,20.84,0);for(let i=0;i<4;i++)T('berth',84+i*2.9,23.16,2);for(let i=0;i<5;i++)T('trainseat',99.2+i*2.2,20.86,0);for(let i=0;i<4;i++)T('trainseat',101+i*2.3,23.14,2)
  T('pigeon',116.4,20.74,0);T('pigeon',119.4,20.74,0);T('pigeon',113.4,23.26,2);T('pigeon',116.4,23.26,2);T('mailsack',121.8,23.4,0);T('mailsack',122.6,23.4,1);T('mailsack',122.8,20.6,0)
  T('bullioncrate',135.6,20.9,0);T('bullioncrate',133,20.9,0);T('bullioncrate',136.9,22.9,3);T('boxes',126.6,20.4,0);T('boxes',128,20.4,0);T('boxes',129.4,20.4,0);T('stool',126,23.4,0)
  for(const x of [58,74,90,106,122,138])T('platlamp',x,28.6,0);for(const x of [50,70,90,110,130])T('platlamp',x,15.4,0)
  T('barback',58,39.6,2);T('barback',60.2,39.6,2);T('barcounter',58,37.2,2);T('barcounter',60.15,37.2,2)
  for(const [x,n] of [[52,'carriage'],[64.3,'carriage'],[92,'mailcar'],[104.3,'carriage'],[128,'mailcar']])T(n,x,5.6,0);T('engine',79.4,5.6,0);T('worktable',33.6,2.2,0);T('ladder',84.6,13.4,0)},
 fill:{manager:'manager',phones:'wires',lamps:'lampstore',news:'news',ladies:'wc',gents:'wc',subway:'concourse',hall:'booking',far:'platform',near:'platform',waiting:'waiting',buffet:'buffet',kitchen:'kitchen',luggage:'cases',lost:'lost',mail:'post',staff:'staff',security:'watch',guards:'guards'}}],
foot:{engine:[12,2.9,2.9],carriage:[12,2.9,3],mailcar:[12,2.9,3],buffer:[2.95,1.2,1.2],trainclock:[.86,.86,4.1],ticketdesk:[1.98,.8,2.2],kiosk:[2.62,1.62,2.6],luggage:[1.3,.72,1.05],barrow:[1.66,.8,1.2],scales:[.56,.76,1.75],timetable:[1.36,.42,1.95],flowers:[1.5,.9,1.3],cardrack:[.5,.5,1.7],wingwheel:[1.42,1.42,2.6],platlamp:[.42,.42,3.3],fence:[2,.1,1.2],barberchair:[.78,1.1,1.45],barbershelf:[1.7,.44,2.0],barcounter:[2.14,.72,1.4],barback:[2.09,.44,2.2],caserack:[1.66,.52,2.1],lostshelf:[1.5,.46,2.05],telegraph:[1.8,.76,1.22],levers:[2.32,.74,2.1],trainseat:[2.06,1.26,2.2],dinertable:[2.02,.98,1.12],berth:[2.62,1.2,2.3],pigeon:[2.7,1.0,2.05],bullioncrate:[1.5,.78,.66]},
sets:{buffet:[2.7,1.9,(P,x,z,q,i)=>{P.T('table',x,z,0);for(const s of [-.4,.4]){P.seat(x+s,z-.75,0);P.seat(x+s,z+.75,2)}P.T('mug',x-.3,z-.1,1,.755,{small:1});P.T('mug',x+.35,z+.12,2,.755,{small:1})}],pair:[1.66,1.5,(P,x,z,q)=>{P.T('bench',x,z-.3,2);P.T('bench',x,z+.3,0)}]},
fillers:{
 cases:F=>{F.wall('caserack',9);F.mid('caserack',34,{gap:2});F.mid('luggage',36);F.wall('barrow',2);F.wall('scales',1)},
 booking:F=>{F.mid('pair',60,{gap:2.6});F.mid('timetable',150,{gap:4});F.mid('luggage',90,{gap:3});F.wall('booth',3,{run:1});F.wall('scales',2);F.wall('bench',4);F.wall('plant',5);F.wall('cardrack',2);F.wall('timetable',2)},
 platform:F=>{if(F.len<20)return;F.mid('pair',72,{gap:4,edge:1.6});F.mid('luggage',90,{gap:4,edge:1.6});F.mid('barrow',120,{gap:4,edge:1.6});F.wall('bench',12);F.wall('timetable',4);F.wall('scales',3);F.wall('crates',4);F.wall('barrow',3);F.wall('luggage',8);F.wall('mailsack',4);F.wall('plant',4)},
 lampstore:F=>{F.wall('shelf',5);F.wall('worktable',2);F.wall('crates',4);F.wall('bucket',2);F.mid('crates',40);F.wall('barrow',2);F.wall('cash',1)},
 strongroom:F=>{F.wall('boxes',22,{sides:'nwe'});F.mid('goldstack',34,{gap:2,edge:1.7});F.mid('tableone',60);F.wall('cash',6)},
 dock:F=>{F.wall('crates',7);F.wall('cash',2);F.wall('crate',5);F.wall('shelf',4);F.wall('barrow',3);F.wall('mailsack',5);F.mid('crates',26,{gap:2});F.mid('barrow',60);F.wall('bucket')},
 post:F=>{F.wall('sorter',5);F.mid('worktable',14);F.wall('mailsack',9);F.wall('barrow',2);F.wall('cabinet',3,{run:1});F.wall('coats')},
 watch:F=>{const m=F.wall('monitors',1);if(m)F.M.desk=F.front(m,.95);F.wall('rack',3);F.wall('cabinet',3,{run:1});F.wall('safe',2);F.wall('locker',3,{run:1});F.mid('table',28);F.wall('sofa');F.wall('cooler');F.wall('coats')},
 parcels:F=>{F.wall('caserack',5);F.wall('crates',4);F.mid('worktable',24,{gap:1.6});F.wall('luggage',3);F.wall('barrow',2);F.wall('shelf',3)},
 lamps:F=>{F.wall('shelf',6);F.wall('worktable',3);F.wall('crates',3);F.wall('bucket',2);F.mid('worktable',22)},
 signal:F=>{F.wall('levers',4);F.wall('telegraph',2);F.mid('desk',20);F.wall('cabinet',3,{run:1});F.wall('shelf',2);F.wall('coats');F.wall('cooler');F.wall('stool',3)},
 wires:F=>{const m=F.wall('switchboard',1);if(m){F.M.board=F.front(m,.9);F.M.boardFace=[m.x,m.z]}F.wall('telegraph',5);F.mid('desk',22);F.wall('rack',2);F.wall('cabinet',3,{run:1});F.wall('coats');F.wall('plant')},
 lobby:F=>{F.wall('cabinet',4,{run:1});F.mid('column',46,{gap:3,edge:2.2});F.mid('sofas',90);F.mid('desk',80);F.wall('plant',4);F.wall('bench',3);F.wall('caserack',1);F.wall('cash',1)},
 shed:F=>{F.mid('pair',80,{gap:3});F.mid('luggage',90,{gap:3});F.mid('barrow',180,{gap:4});F.wall('bench',14);F.wall('timetable',6);F.wall('scales',4);F.wall('crates',5);F.wall('barrow',4);F.wall('luggage',8);F.wall('plant',4);F.wall('mailsack',5);F.wall('booth',2,{run:1})},
 concourse:F=>{if(F.area<100){F.wall('bench',2);F.wall('plant',2);return}F.wall('booth',4,{run:1});F.mid('pair',52,{gap:2.4});F.mid('timetable',170,{gap:4});F.mid('luggage',90,{gap:3});F.mid('flowers',300,{gap:3});F.wall('scales',2);F.wall('bench',5);F.wall('plant',6);F.wall('cardrack',2)},
 waiting:F=>{F.mid('pair',18,{gap:1.7});F.wall('bench',4);F.wall('sofa',2);F.wall('timetable',1);F.wall('scales',1);F.wall('plant',3);F.wall('luggage',2);F.wall('coats')},
 news:F=>{F.wall('bookcase',5);F.mid('cardrack',12,{gap:1.4});F.wall('timetable',1);F.wall('cardrack',2)},
 buffet:F=>{F.mid('buffet',13,{gap:.9});F.wall('sofa',2);F.wall('plant',3);F.wall('coats',2);F.wall('luggage',1)},
 luggage:F=>{F.wall('caserack',8);F.aisles('caserack',3.2);F.mid('luggage',30);F.wall('barrow',1)},
 lost:F=>{F.wall('lostshelf',7);F.mid('lostshelf',22,{gap:2});F.mid('luggage',50);F.wall('worktable',1)},
 barber:F=>{F.wall('barbershelf',4,{sides:'es'});F.mid('barberchair',14,{gap:1.5,edge:1.7});F.wall('sofa',2);F.wall('coats');F.wall('plant',1);F.wall('mirror',1)}},
cast:{pete:['round','crop',{dye:'ginger',extra:'tache'}],lyle:['gaunt','crop',{tone:'brown'}],moss:['boxer','crop',{dye:'grey'}],vic:['young','crop',{dye:'blond'}],
 master:['elder','slick',{body:'portly',suit:'navy',dye:'grey',extra:'tache'}],booking1:['young','part',{suit:'charcoal',dye:'brown'}],booking2:['lady','bun',{body:'dress',suit:'charcoal',dye:'ginger'}],booking3:['gaunt','slick',{suit:'charcoal',extra:'glasses'}],porter:['round','crop',{suit:'red',hat:'fedora',tone:'brown'}],barman:['boxer','slick',{suit:'cream',dye:'brown',extra:'tache'}],
 lady1:['lady','curl',{body:'dress',suit:'mustard',extra:'pillbox',dye:'brown'}],lady2:['model','bob',{body:'dress',suit:'sea',dye:'ginger'}],lady3:['matron','bun',{body:'dress',suit:'red',extra:'pillbox',dye:'grey'}],gent1:['boxer','part',{suit:'mustard',hat:'fedora'}],gent2:['elder','bald',{suit:'sea',extra:'glasses',dye:'grey'}]},
night:[
 ['guard',{name:'Walt',who:'walt',keys:'staff',path:[[10,30],[10,23],[30,23],[30,30.4],[20,33.6]]}],
 ['guard',{name:'Earl',who:'earl',path:[[42,29.4],[80,29.4],[112,29.4],[80,26]]}],
 ['guard',{name:'Lyle',who:'lyle',path:[[144,29.4],[112,26],[128,26],[144,22]]}],
 ['guard',{name:'Gus',who:'gus',keys:'staff',path:[[40,17.4],[88,17.4],[144,17.4],[88,17.4]]}],
 ['guard',{name:'Otis',who:'otis',keys:'steel',path:[[111.6,22],[122.4,22],[111.6,22],[97.6,22]]}],
 ['guard',{name:'Pete',who:'pete',keys:'staff',path:[[55.4,22],[80.6,22],[94.6,22],[80.6,22]]}],
 ['guard',{name:'Hank',who:'hank',keys:'steel',desk:true,path:[[136.6,37.6,0]]}],
 ['guard',{name:'Clyde',who:'clyde',path:[[40,10.6],[100,10.6],[146,10.6],[100,10.6]]}],
 ['guard',{name:'Vic',who:'vic',path:[[88,34.6],[86,33],[99,35.6],[88,29.6]]}],
 ['civ',{name:'the night sorter',who:'clerk',staff:1,path:[[116.4,37.2,0]]}]],
day:[
 ['guard',{name:'Walt',who:'walt',keys:'staff',path:[[19,37.6,Math.PI],[20,30]]}],
 ['guard',{name:'Earl',who:'earl',path:[[42,29.4],[80,29.4],[112,29.4]]}],
 ['guard',{name:'Gus',who:'gus',keys:'staff',path:[[40,17.4],[88,17.4],[144,17.4]]}],
 ['guard',{name:'Otis',who:'otis',keys:'steel',path:[[111.6,22],[122.4,22]]}],
 ['guard',{name:'Hank',who:'hank',keys:'steel',desk:true,path:[[136.6,37.6,0]]}],
 ['guard',{name:'Lyle',who:'lyle',path:[[144,29.4],[128,26]]}],
 ...CASH.map(([x,z,q],i)=>['civ',{name:x<10?'a booking clerk':'an assistant',who:['booking1','booking2','booking3'][i%3],staff:1,path:[[x-[0,1,0,-1][q]*.85,z-[1,0,-1,0][q]*.85,[0,Q,Math.PI,-Q][q]]]}]),
 ['civ',{name:'the barman',who:'barman',staff:1,path:[[58,38.4,Math.PI,14],[60.2,38.4,Math.PI,10]]}],['civ',{name:'a porter',who:'porter',staff:1,path:[[74,26,0,8],[98,26,0,6]]}],['civ',{name:'the stationmaster',who:'master',staff:1,path:[[40,26,Math.PI,18],[52,26,Math.PI,9]]}],['civ',{name:'the mail sorter',who:'clerk',staff:1,path:[[117.6,22,Math.PI]]}],
 ['civ',{name:'a traveller',who:'lady1',path:[[14,30,0,8],[22,36,Q,9]]}],['civ',{name:'a traveller',who:'gent1',path:[[27.6,29.6,-Q,12],[30,23]]}],['civ',{name:'a traveller',who:'lady3',path:[[88,34.6,0,10],[87,29.4]]}],['civ',{name:'a traveller',who:'student',path:[[62,26,Math.PI,10],[56.4,22,Q,12]]}],['civ',{name:'a traveller',who:'gent2',path:[[80.6,22,-Q,12],[70.6,22,Q,9]]}],
 ['civ',{name:'a traveller',who:'lady2',path:[[63,34.4,0,9],[55.6,33,0,12]]}],['civ',{name:'a traveller',who:'widow',path:[[99,22,Q,14],[104,26]]}],['civ',{name:'a traveller',who:'banker',path:[[60,17.4,0,9],[90,17.4,0,12]]}],
 ['civ',{name:'a passer-by',who:'doctor',path:[[-6,41.8],[152,41.8]]}],['civ',{name:'a passer-by',who:'singer',path:[[140,42.4],[2,42.4]]}]],
plan:{start:[14,42.6],truck:[10.4,45.4],posts:[[2,45.4],[30,42.2],[62,42.2],[94,42.2],[126,42.2],[147,42.2],[46,10],[76,10],[106,10],[136,10],[-4,20],[18,-6]]},
public:['street','alley','court','hall','near','far','subway','waiting','news','buffet','luggage','lost','ladies','gents','third','diner','sleeper','first'],
plates:['hall','near','far','buffet','luggage','mailvan'],guarded:['strong','mailvan','security','guards'],alarms:['luggage'],keyRoom:'manager',
floors:{hall:'floor',near:'paving',far:'paving',subway:'paving',manager:'carpet',waiting:'boards',buffet:'lino',news:'boards',luggage:'boards',lost:'boards',security:'boards',guards:'boards',staff:'lino',sidings:'concrete',third:'boards',diner:'carpet',sleeper:'carpet',first:'carpet',mailvan:'boards',strong:'plate'},
sun:['street','hall','waiting','buffet','luggage'],
dress(){for(const [x,z] of [[21,21.4],[45,30.2],[104,30.2]])stand('flapboard',x,z,0,1,3.05)
 signAt('Central Station',19,40.32,0,3.75,7.6,1.1,{bg:'red',lit:1});archSigns(['hall','near','far','subway','news','waiting','buffet','luggage','lost']);signAt('Tickets',.32,33,1,3.2,3.2,.7,{bg:'red',lit:1});for(const x of [66,120])signAt('Platform 1',x,30.82,2,3.3,2.6,.52,{lit:1});for(const x of [50,86,130])signAt('Platform 2',x,13.18,0,3.3,2.6,.52,{lit:1})
 // the outside of the train, painted on the walls of its rooms, and the dark cutting it stands in
 const wins=this.levels[0].windows,doors=this.levels[0].doors;for(const [Z,n,id] of [[24,1,'near'],[20,-1,'far']]){const f=new Faces,z=Z+n*.165,gaps=[...wins.filter(w=>w[1]===Z).map(w=>[w[0]-w[2]/2-.03,w[0]+w[2]/2+.03,1]),...doors.filter(d=>d.z===Z&&d.x>54&&d.x<138).map(d=>[d.x-d.w/2-.07,d.x+d.w/2+.07,0])].sort((a,b)=>a[0]-b[0]),q=(k,a,b,y0,y1,d=0)=>b>a+.01&&f.quad(k,[a,y0,z+n*d],[b,y0,z+n*d],[b,y1,z+n*d],[a,y1,z+n*d],[0,0,n])
  COACH.forEach(([x0],c)=>{const x1=x0+14,lo=c>3?'red':'teal',hi=c>3?'red':'cream';let x=x0+.12;for(const [a,b,w] of [...gaps.filter(g=>g[0]>x0&&g[1]<x1),[x1-.12,x1-.12,1]]){q('black',x,a,0,.2);q(lo,x,a,.2,.97);q(hi,x,a,.97,2.12);if(w){q('black',a,b,0,.2);q(lo,a,b,.2,.97)}else q(hi,a,b,2.62,2.75);x=b}q(hi,x0+.12,x1-.12,2.12,2.75,-.001);q('black',x0,x1,2.75,4.8);q('gold',x0+.12,x1-.12,2.72,2.77,.004);q('gold',x0+.12,x1-.12,.955,.985,.004);for(const e of [x0,x1-.12])q('black',e,e+.12,0,2.75,.002);if(c>3)q('cream',x0+4.6,x1-1.4,1.5,1.56,.004)})
  q('cream',54,138,4.0,4.06,.006);ROOM[id].add(f.mesh())}
 COACH.forEach(([x,,n],c)=>{for(const [Z,q] of [[24.17,0],[19.83,2]])signAt(n,x+7.6,Z,q,2.42,3.0,.36,{bg:c>3?'deep':'teal',lit:1})})
 {const f=new Faces,flat=(k,x0,z0,x1,z1,y)=>f.quad(k,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0]);flat('black',39.4,20.2,53.9,23.8,.006);flat('black',138.2,20.2,142,23.8,.006);for(const [a,b] of [[36,54],[54,138],[138,150]])flat('cream',a,24.5,b,24.72,.008);ROOM.near.add(f.mesh())}{const f=new Faces;f.quad('cream',[54,.008,19.5],[138,.008,19.5],[138,.008,19.28],[54,.008,19.28],[0,1,0]);ROOM.far.add(f.mesh())}
 /* rails and sleepers under the locomotive in the hall and at the buffer */{const f=new Faces;for(const [x0,x1] of [[39.5,53.8],[138.3,141.9]]){for(const z of [21.1,22.9])f.box('steel',x0,0,z-.05,x1,.09,z+.05,'dwen');for(let x=x0+.3;x<x1-.3;x+=1.3)f.box('wood',x,0,20.6,x+.26,.04,23.4)}ROOM.near.add(f.mesh())}
 {const f=new Faces;for(const z of [4.7,6.5])f.box('steel',37,0,z-.05,149,.09,z+.05,'dwen');for(let x=37.6;x<149;x+=1.3)f.box('wood',x,0,4.2,x+.26,.04,7);ROOM.sidings.add(f.mesh())}},
say:{alarm:'The clerk has pressed the silent alarm',boxes:'The stationmaster keeps the key. A bullet opens it too',steel:'Steel, with an electric lock. Otis or the desk guard has the key. Or cut the power',night:'Nine guards along a very long train, 15% more in every bag',day:'Six guards, a crowd on the platforms, all doors open'},
late(){return{tool:{is:['crowbar',33.6,.892,2.3,.4],say:'Take the crowbar',got:'That will lift the lid of a bullion chest',need:'You need a crowbar. The lamp room has one'},entry:{side:[146,9.4,-Q],back:[118,41.8,Math.PI],roof:[84.6,15.2,0],cellar:[92.6,22,Q]},vault:{x:134.4,z:20.5,room:'mailvan'},phones:[[18,3],[3,3]],publicPhone:[34,22],tills:CASH.map(([x,z,q])=>[x+[.06,-.12,-.06,.12][q],z+[-.12,.06,.12,-.06][q],(q+2)%4,1.07]),
 fuses:[[35.84,25,3,['hall','subway','news','waiting','buffet'],'the booking hall'],[132.6,31.16-.32,2,['near','far','luggage','lost'],'the platforms'],[110.16,21,1,['third','diner','sleeper','first','mailvan','strong'],'the train']],
 marks:{ask:[[20,30],[62,22],[92,17],[117,22],[131,22],[87,35]],keys:[['steel key: Otis, Hank',117,27],['box keys',6,5],['telegraph',18,5],['screens',136.6,35]]},join:[['sidings','yard',36,0,150,0],['sidings','court',150,0,150,13]],hangIn:['hall','waiting','buffet','manager','news','subway','diner']}}})}
