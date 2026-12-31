'use strict'
// Central Station: a concourse on the street, two trains in the shed behind it, and the railway's bullion at the back
// booking desks: x, z, quarter turns
MAPS.station=()=>{const W=96,H=66,T1=25.6,T2=34.6,CASH=[[33,61.2,2],[36.2,61.2,2],[39.4,61.2,2],[42.6,61.2,2],[57.6,61.2,2],[60.8,61.2,2],[24.2,46.4,0],[72.6,45.6,0],[86.4,45.6,0]],row=(x0,x1,z,w,y0,y1,n,...k)=>[...Array(n)].map((_,i)=>[x0+(i+.5)*(x1-x0)/n,z,w,y0,y1,...k])
return build({price:2,seed:23,even:1,
levels:[{name:'Central Station',w:W,h:H,rooms:{
 boiler:['Boiler room','brick',3.5,[0,0,9,10]],loading:['Goods dock','brick',3.5,[9,0,24,10]],parcels:['Parcels','plain',3.5,[24,0,40,10]],mail:['Sorting office','plain',3.5,[40,0,54,10]],staff:['Mess room','plain',3.5,[54,0,64,10]],count:['Counting room','plain',3.5,[64,0,74,10]],vault:['Vault','plate',3.5,[74,0,88,10]],deposit:['Safe deposit','plate',3.5,[88,0,96,10]],
 north:['Staff corridor','plain',3.5,[0,10,64,12.6],[30,12.6,33,20]],guards:['Guard room','plain',3.5,[0,12.6,12,20]],stock:['Lamp room','brick',3.5,[12,12.6,21,20]],records:['Records','plain',3.5,[21,12.6,30,20]],phones:['Telegraph','plain',3.5,[33,12.6,43,20]],signal:['Signal box','plain',3.5,[43,12.6,53,20]],security:['Security','plain',3.5,[53,12.6,64,20]],lobby:['Bullion hall','office',4.2,[64,10,96,20]],
 shed:['Platforms','office',4.8,[0,20,96,44]],
 hall:['Concourse','office',4.8,[30,44,70,62],[30,62,46,66],[54,62,70,66]],porch:['Entrance','office',4.8,[46,62,54,66]],
 waiting:['Waiting room','office',3.8,[0,44,14,55]],ladies:['Ladies','tile',3.5,[14,44,18,55]],gents:['Gents','tile',3.5,[18,44,22,55]],news:['Newsagent','office',3.8,[22,44,30,55]],kitchen:['Kitchen','tile',3.5,[0,55,8,66]],buffet:['Buffet','office',3.8,[8,55,30,66]],
 luggage:['Left luggage','office',3.8,[70,44,84,55]],lost:['Lost property','office',3.8,[84,44,96,55]],barber:['Barber','office',3.8,[70,55,79,66]],secretary:['Secretary','office',3.5,[79,55,86,66]],manager:['Stationmaster','office',3.5,[86,55,96,66]]},
 doors:[D(50,66,2.2,'glass',{swing:-1,lock:'night'}),D(50,62,2.2,'glass',{swing:-1}),D(38,44,4,'open'),D(50,44,4,'open'),D(62,44,4,'open'),
  D(7,44,2.4,'open'),D(11,55,2.4,'open'),D(16,44,1,'door',{swing:1}),D(20,44,1,'door',{swing:1}),D(30,49.5,3,'open'),D(30,58,3,'open'),D(8,60,1,'door',{swing:-1}),
  D(70,49.5,3,'open'),D(84,50,2,'open'),D(70,58.5,2.4,'open'),D(82.5,55,1,'door',{swing:1,lock:'staff'}),D(86,60,1,'door',{swing:1}),D(91,55,1,'door',{swing:1,lock:'staff'}),
  D(0,11.3,1,'steel',{swing:1,lock:'staff'}),D(31.5,20,1.9,'double',{swing:-1,lock:'staff'}),D(48,20,1,'door',{swing:-1,lock:'staff'}),D(18,0,3,'roller',{lock:'bar'}),
  D(4,10,1,'door',{swing:-1}),D(16.5,10,1.9,'double',{swing:-1}),D(24,5,1.9,'double',{swing:1}),D(33.5,10,1,'door',{swing:-1}),D(40,5,1,'door',{swing:1}),D(47,10,1,'door',{swing:-1}),D(59,10,1,'door',{swing:-1}),
  D(6,12.6,1,'door',{swing:1}),D(16.5,12.6,1,'door',{swing:1}),D(25.5,12.6,1,'door',{swing:1}),D(38,12.6,1,'door',{swing:1,lock:'staff'}),D(48,12.6,1,'door',{swing:1}),D(58,12.6,1,'door',{swing:1,lock:'staff'}),
  D(64,11.3,1.9,'steel2',{swing:1,lock:'steel'}),D(80,20,1.9,'steel2',{swing:-1,lock:'steel'}),D(81,10,2.38,'vault',{swing:1,lock:'vault'}),D(92,10,1,'steel',{swing:1,lock:'steel'}),D(69,10,1,'steel',{swing:-1,lock:'steel'})],
 windows:[...row(1,29,66,2.2,1.045,3,6),...row(31,45,66,2.6,1.045,3.9,4),...row(55,69,66,2.6,1.045,3.9,4),...row(71,95,66,2.2,1.045,3,6),[0,48,1.8,1.045,2.6],[0,52,1.8,1.045,2.6],[0,60.5,1.8,1.045,2.6],[96,47,1.8,1.045,2.6],[96,51.5,1.8,1.045,2.6],[96,60.5,1.8,1.045,2.6],...[24,30,36,41].map(z=>[0,z,2.6,1.6,3.6]),[96,29.8,2.6,1.6,3.6],[96,40,2.6,1.6,3.6],[59,0,1.8,1.6,2.6,'bars'],[47,0,1.8,1.6,2.6,'bars'],[31,0,1.8,1.6,2.6,'bars']],
 cameras:[[30.15,54,0],[69.85,47,2],[.3,38.6,0],[95.7,22.2,2],[63.7,15,2],[95.7,12,2],[13.3,9.6,3],[.3,12.2,0,2.95],[87.7,8,2],[21.4,-.3,3]],
 things({T}){for(const [x,z,q] of CASH)T('ticketdesk',x,z,q)
  for(const [z,x0,m] of [[T1,36,77.65],[T2,24,65.65]]){T('buffer',x0-1,z,1);T('engine',x0+5.65,z,0);for(let x=x0+17.65;x<96;x+=12)T(x===m?'mailcar':'carriage',x,z,0)}
  T('cash',78.6,28.3,0);T('cash',66.6,32,2);T('barrow',74.6,28.4,0);T('mailsack',80.2,28,0);T('mailsack',80.8,28.5,1);T('barrow',62.8,31.9,2);T('mailsack',68.2,32.2,0)
  for(const x of [44,56,70,84])T('platlamp',x,30.1,0);for(const x of [20,32,44,56,68,80,92])T('platlamp',x,37.6,0)
  for(const [a,n] of [[25,5],[41,4],[53,4],[65,5]])for(let i=0;i<n;i++)T('fence',a+1+i*2,41.6,0)
  T('trainclock',50,57,0);T('wingwheel',50,51,0);T('kiosk',38.6,54.6,1);T('kiosk',61.4,54.6,3);T('flowers',44.6,46.6,0);for(const x of [34,66])for(const z of [48,59])T('column',x,z)
  T('barback',18.4,56.6,0);T('barback',20.5,56.6,0);T('barcounter',18.4,58.9,0);T('barcounter',20.55,58.9,0);T('ladder',31.5,12.9+3.4,0)
  T('luggage',55.8,65.1,0);T('barrow',62.6,65.1,0);T('luggage',66.6,64.9,1)},
 fill:{boiler:'boiler',loading:'dock',parcels:'parcels',mail:'post',staff:'staff',count:'count',vault:'strongroom',deposit:'deposit',north:'corridor',guards:'guards',stock:'lamps',records:'records',phones:'wires',signal:'signal',security:'watch',lobby:'lobby',shed:'shed',hall:'concourse',waiting:'waiting',ladies:'wc',gents:'wc',news:'news',kitchen:'kitchen',buffet:'buffet',luggage:'luggage',lost:'lost',barber:'barber',secretary:'secretary',manager:'manager'}}],
foot:{engine:[12,2.9,2.9],carriage:[12,2.9,3],mailcar:[12,2.9,3],buffer:[2.95,1.2,1.2],trainclock:[.86,.86,4.1],ticketdesk:[1.98,.8,2.2],kiosk:[2.62,1.62,2.6],luggage:[1.3,.72,1.05],barrow:[1.66,.8,1.2],scales:[.56,.76,1.75],timetable:[1.36,.42,1.95],flowers:[1.5,.9,1.3],cardrack:[.5,.5,1.7],wingwheel:[1.42,1.42,2.6],platlamp:[.42,.42,3.3],fence:[2,.1,1.2],barberchair:[.78,1.1,1.45],barbershelf:[1.7,.44,2.0],barcounter:[2.14,.72,1.4],barback:[2.09,.44,2.2],caserack:[1.66,.52,2.1],lostshelf:[1.5,.46,2.05],telegraph:[1.8,.76,1.22],levers:[2.32,.74,2.1]},
sets:{buffet:[2.7,1.9,(P,x,z,q,i)=>{P.T('table',x,z,0);for(const s of [-.4,.4]){P.seat(x+s,z-.75,0);P.seat(x+s,z+.75,2)}P.T('mug',x-.3,z-.1,1,.76,{small:1});P.T('mug',x+.35,z+.12,2,.76,{small:1})}],pair:[1.66,1.5,(P,x,z,q)=>{P.T('bench',x,z-.3,2);P.T('bench',x,z+.3,0)}]},
fillers:{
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
 ['guard',{name:'Walt',who:'walt',keys:'staff',path:[[42,50],[42,58.4],[56,58.4],[56,48]]}],
 ['guard',{name:'Ray',who:'ray',keys:'staff',path:[[2,11.3],[31,11.3],[61,11.3],[31,11.3]]}],
 ['guard',{name:'Gus',who:'gus',keys:'staff',path:[[12,39.4],[50,39.4],[90,39.4],[50,39.4]]}],
 ['guard',{name:'Earl',who:'earl',path:[[20,30],[52,31.2],[90,30.2],[52,28.6]]}],
 ['guard',{name:'Clyde',who:'clyde',path:[[-4,58],[-4,-4],[24,-5],[-4,-4]]}],
 ['guard',{name:'Otis',who:'otis',keys:'steel',path:[[67,12],[76,16.6],[93,16.6],[86,12.4]]}],
 ['guard',{name:'Hank',who:'hank',keys:'steel',desk:true,path:[[58.5,16,Math.PI]]}],
 ['guard',{name:'Pete',who:'pete',keys:'staff',path:[[7,47],[7,52.6],[11,57.6],[26,58.4]]}],
 ['guard',{name:'Lyle',who:'lyle',path:[[34,22.2],[62,22.2],[90,22.2],[62,22.2]]}],
 ['guard',{name:'Moss',who:'moss',keys:'staff',path:[[72.8,49.5],[81,50],[87,50],[73,58.5]]}],
 ['guard',{name:'Vic',who:'vic',path:[[99,60],[99,4],[70,-4],[99,4]]}],
 ['civ',{name:'the night clerk',who:'clerk',staff:1,path:[[69,7.4,Math.PI]]}]],
day:[
 ['guard',{name:'Walt',who:'walt',keys:'staff',path:[[50,59.6,Math.PI],[42,50],[56,48]]}],
 ['guard',{name:'Otis',who:'otis',keys:'steel',path:[[67,12],[76,16.6],[93,16.6],[86,12.4]]}],
 ['guard',{name:'Hank',who:'hank',keys:'steel',desk:true,path:[[58.5,16,Math.PI]]}],
 ['guard',{name:'Gus',who:'gus',keys:'staff',path:[[16,39.4],[50,39.4],[88,39.4]]}],
 ['guard',{name:'Earl',who:'earl',path:[[20,30],[52,31.2],[90,30.2]]}],
 ['guard',{name:'Ray',who:'ray',keys:'staff',path:[[2,11.3],[31,11.3],[61,11.3]]}],
 ...CASH.map(([x,z,q],i)=>['civ',{name:z>60?'a booking clerk':'an assistant',who:['booking1','booking2','booking3'][i%3],staff:1,path:[[x-[0,1,0,-1][q]*.85,z-[1,0,-1,0][q]*.85,[0,Q,Math.PI,-Q][q]]]}]),
 ['civ',{name:'the barman',who:'barman',staff:1,path:[[18.4,57.7,0,14],[20.6,57.7,0,10]]}],['civ',{name:'a porter',who:'porter',staff:1,path:[[73,29.6,0,8],[46,31.2,0,6]]}],['civ',{name:'the stationmaster',who:'master',staff:1,path:[[88,57.4,0,20],[88,63.6,Math.PI,9]]}],['civ',{name:'the vault clerk',who:'clerk',staff:1,path:[[78.4,8.4,Math.PI]]}],
 ['civ',{name:'a traveller',who:'lady1',path:[[45,48.6,0,8],[45,53,Q,9],[36,59.4,0,9]]}],['civ',{name:'a traveller',who:'gent1',path:[[55,53,-Q,12],[57.6,59.4,0,9]]}],['civ',{name:'a traveller',who:'lady3',path:[[72.8,49.5,Q,10],[63,46.4]]}],['civ',{name:'a traveller',who:'student',path:[[40,39.4,Math.PI,10],[70,39.4,Math.PI,8]]}],['civ',{name:'a traveller',who:'gent2',path:[[7,47,0,10],[7,40]]}],
 ['civ',{name:'a traveller',who:'lady2',path:[[26,58.4,-Q,9],[18.6,60.4,Math.PI,12]]}],['civ',{name:'a traveller',who:'widow',path:[[53,42.8,Math.PI,12],[52,47]]}],['civ',{name:'a traveller',who:'banker',path:[[84,39,Math.PI,9],[62,46.4]]}],
 ['civ',{name:'a passer-by',who:'doctor',path:[[-6,67.6],[98,67.6]]}],['civ',{name:'a passer-by',who:'singer',path:[[90,68.2],[2,68.2]]}]],
public:['street','alley','court','porch','hall','shed','waiting','news','buffet','luggage','lost','barber','ladies','gents'],
plates:['hall','shed','buffet','lobby','luggage'],guarded:['vault','lobby','deposit','count','security','guards','signal'],alarms:['luggage'],keyRoom:'manager',
floors:{hall:'floor',porch:'floor',shed:'paving',lobby:'floor',manager:'carpet',secretary:'boards',waiting:'boards',buffet:'lino',news:'boards',barber:'lino',luggage:'boards',lost:'boards',security:'boards',guards:'boards',signal:'boards',staff:'lino'},
sun:['street','hall','porch','waiting','buffet','barber'],
dress(){for(const x of [38,62])stand('flapboard',x,45.6,0,1,3.05);stand('flapboard',50,42.6,0,1,3.05)
 signAt('Central Station',50,66.32,0,3.55,7.2,1.15,{bg:'red',lit:1});archSigns(['hall','shed','waiting','news','buffet','luggage','lost','barber']);for(const x of [12,44,72])signAt('Platform 1',x,20.17,0,2.75,2.6,.52,{lit:1});signAt('Platform 2',95.68,40,3,3.9,2.6,.52,{lit:1});for(const x of [21,58,86])signAt('Central Station',x,20.17,0,2.75,3.4,.52,{bg:'red',lit:1});signAt('Tickets',38,62.32,2,3.3,3.2,.7,{bg:'red',lit:1})
 // the edge of each platform, and the dark cutting the trains stand in
 const f=new Faces,flat=(k,x0,z0,x1,z1,y)=>f.quad(k,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0]);for(const [z,x] of [[25.6,36],[34.6,24]]){flat('black',x-.4,z-1.55,95.7,z+1.55,.006);for(const s of [-1,1])flat('cream',x-.4,z+s*1.75-.11,95.7,z+s*1.75+.11,.008)}ROOM.shed.add(f.mesh())},
say:{alarm:'The clerk has pressed the silent alarm',boxes:'The stationmaster keeps the key. A bullet opens it too',steel:'Steel. Otis or the desk guard has the key',night:'Eleven guards, two trains in, 15% more in every bag',day:'Six guards, a crowd at the desks, the front doors open'},
late(){return{entry:{side:[-3.2,30],back:[20.6,-3.4],roof:[31.5,17.2,Math.PI],cellar:[4.5,5.5,Math.PI]},vault:{x:81,z:10,room:'lobby'},phones:[[60.5,17.6],[66,18.4],[38,17],[47,17.4],[88.4,62],[69,5]],publicPhone:[56,46],tills:CASH.map(([x,z,q])=>[x+[.06,-.12,-.06,.12][q],z+[-.12,.06,.12,-.06][q],(q+2)%4,1.075]),
 marks:{ask:[[40,57],[78,48],[14,59],[82,14]],keys:[['steel key: Otis, Hank',80,17.6],['box keys',91,61],['phones',38,16.4],['screens',58.5,17.6]]},hangIn:['hall','shed','waiting','buffet','lobby','manager','secretary','barber','north','news']}}})}
