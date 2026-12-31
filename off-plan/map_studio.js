'use strict'
// Silver Star Pictures. Four sound stages round one long street, the pay packets of a whole studio at the back
MAPS.studio=()=>{const W=136,H=88,DESKS=[[62.4,81.6,1,1.1],[73.6,81.6,3,1.1],[64,57,0,1.1],[66.2,57,0,1.1]],row=(x0,x1,z,w,y0,y1,n,...k)=>[...Array(n)].map((_,i)=>[x0+(i+.5)*(x1-x0)/n,z,w,y0,y1,...k])
return build({price:3,seed:43,even:1,tops:6.4,
levels:[{name:'Silver Star Pictures',w:W,h:H,rooms:{
 boiler:['Boiler room','brick',3.5,[0,0,8,10]],loading:['Loading bay','brick',3.5,[8,0,26,10]],carpentry:['Carpentry','brick',3.5,[26,0,46,10]],propstore:['Prop store','brick',3.5,[46,0,66,10]],guards:['Guard room','plain',3.5,[66,0,76,10]],security:['Security','plain',3.5,[76,0,88,10]],count:['Pay office','plain',3.5,[88,0,98,10]],vault:['Vault','plate',3.5,[98,0,112,10]],deposit:['Star jewels','plate',3.5,[112,0,122,10]],filmvault:['Film vault','brick',3.5,[122,0,136,10]],
 north:['Staff corridor','plain',3.5,[0,10,88,13],[44,13,46.6,22]],costume:['Costumes','plain',3.5,[0,13,17,22]],makeup:['Make-up','plain',3.5,[17,13,28,22]],starone:['Leading lady','office',3.5,[28,13,36,22]],startwo:['Leading man','office',3.5,[36,13,44,22]],editing:['Cutting room','plain',3.5,[46.6,13,60,22]],phones:['Telephones','plain',3.5,[60,13,69,22]],secretary:['Secretary','office',3.5,[69,13,77,22]],manager:['The producer','office',3.5,[77,13,88,22]],lobby:['Awards hall','office',4.2,[88,10,136,22]],
 west:['Stage 1, the western','office',6.4,[0,22,46,46]],pirates:['Stage 2, the pirates','office',6.4,[46,22,92,46]],space:['Stage 3, outer space','office',6.4,[92,22,136,46]],aisle:['Studio street','office',4.8,[0,46,136,54]],
 monster:['Stage 4, the monster','office',6.4,[0,54,40,88]],music:['Music stage','office',4.4,[40,54,60,72]],canteen:['Canteen','office',4.2,[60,54,84,72]],kitchen:['Kitchen','tile',3.5,[84,54,92,72]],cinema:['Screening room','office',4.8,[92,54,136,76]],hall:['Reception','office',4.8,[40,72,92,88]],ladies:['Ladies','tile',3.5,[92,76,100,88]],gents:['Gents','tile',3.5,[100,76,108,88]],paint:['Paint shop','plain',4.8,[108,76,136,88]]},
 doors:[D(68,88,2.2,'glass',{swing:-1,lock:'night'}),D(72,72,4,'open'),D(72,54,4,'open'),D(50,72,1.9,'double',{swing:-1}),D(50,54,3,'open'),D(40,80,3,'open'),D(92,74,2.4,'open'),D(114,54,4,'open'),D(92,82,1,'door',{swing:1}),D(104,76,1,'door',{swing:1}),D(122,76,1.9,'double',{swing:1,lock:'staff'}),D(136,82,3,'roller',{lock:'bar'}),D(84,64,1.9,'double',{swing:1,lock:'staff'}),
  D(23,46,5,'open'),D(69,46,5,'open'),D(114,46,5,'open'),D(20,54,5,'open'),D(46,34,4,'open'),D(92,34,4,'open'),
  D(9,22,1,'door',{swing:-1,lock:'staff'}),D(22,22,1,'door',{swing:-1,lock:'staff'}),D(45.3,22,1.9,'double',{swing:-1,lock:'staff'}),D(82,22,1,'door',{swing:-1,lock:'staff'}),D(17,17.5,1.9,'open'),D(69,17.5,1,'door',{swing:-1,lock:'staff'}),D(77,17.5,1,'door',{swing:1}),
  D(0,11.5,1,'steel',{swing:1,lock:'staff'}),D(18,0,3,'roller',{lock:'bar'}),D(4,10,1,'door',{swing:-1}),D(17,10,1.9,'double',{swing:-1}),D(26,5,1.9,'double',{swing:1}),D(36,10,1.9,'double',{swing:-1}),D(46,5,1.9,'double',{swing:1}),D(56,10,1.9,'double',{swing:-1}),D(71,10,1,'door',{swing:-1}),D(82,10,1,'door',{swing:-1,lock:'staff'}),
  D(8,13,1,'door',{swing:1}),D(32,13,1,'door',{swing:1}),D(40,13,1,'door',{swing:1}),D(53,13,1,'door',{swing:1}),D(64.5,13,1,'door',{swing:1,lock:'staff'}),D(73,13,1,'door',{swing:1,lock:'staff'}),
  D(88,11.5,1.9,'steel2',{swing:1,lock:'steel'}),D(114,22,1.9,'steel2',{swing:-1,lock:'steel'}),D(105,10,2.38,'vault',{swing:1,lock:'vault'}),D(117,10,1,'steel',{swing:1,lock:'steel'}),D(93,10,1,'steel',{swing:-1,lock:'steel'}),D(129,10,1,'steel',{swing:-1,lock:'steel'})],
 windows:[...row(41,65,88,2.6,1.045,3.9,5),...row(71,91,88,2.6,1.045,3.9,4),...row(1,39,88,2,3.2,5,6),...row(109,135,88,2.2,1.6,3.6,5),[0,50,2.4,1.045,3.6],[136,50,2.4,1.045,3.6],...[26,34,42,60,68,76,84].map(z=>[0,z,2,3.2,5]),...[26,34,42].map(z=>[136,z,2,3.2,5]),[136,14,2.2,1.6,3.4],[136,19,2.2,1.6,3.4],[36,0,1.8,1.6,2.6,'bars'],[56,0,1.8,1.6,2.6,'bars'],[71,0,1.8,1.6,2.6,'bars'],[82,0,1.8,1.6,2.6,'bars']],
 cameras:[[40.15,74,0],[91.7,86.6,2],[.3,52.6,0],[135.7,47.4,2],[87.7,15,2],[135.7,12,2],[88.3,20.6,0],[25.6,9.6,3],[.3,12.6,0,2.95],[111.7,8,2],[21.4,-.3,3],[91.85,24,2],[92.15,44,0]],
 things({T}){for(const [x,z,q] of DESKS)T('counter',x,z,q);T('buggy',58,50,1);T('buggy',98,50,3);T('ladder',45.3,14,0)
  // stage 1
  T('saloon',13,25,0);T('sheriff',20.6,24.6,0);T('saloon',30,25,0);T('watertower',40.4,27,0);T('wagon',22,33,0);T('cactus',8,34,0);T('cactus',37,35.4,0);T('cactus',4,40,0);T('hay',12.6,30.4,0);T('hay',33.6,30.8,0);T('camcrane',26,41,2);T('filmcamera',20.4,39.4,2);T('klieg',14.4,38.4,2);T('klieg',31.4,38.8,2);T('boommic',18,37,2)
  // stage 2
  T('galleon',69,27.4,0);T('seaflat',57.6,24.6,0);T('seaflat',53.4,24.6,0);T('seaflat',80.8,24.6,0);T('seaflat',85,24.6,0);T('palm',55,31.4,0);T('palm',83.6,31,0);T('palm',87.6,37.4,0);T('chest',58.6,33.4,0);T('chest',79.4,33.6,0);T('shipwheel',63,33,0);T('hay',74.6,33.2,0);T('camcrane',72,41,2);T('filmcamera',65.6,39.6,2);T('klieg',60,38.6,2);T('klieg',78.4,38.8,2);T('boommic',68,37,2)
  // stage 3
  T('rocket',112,30,0);T('saucer',101,29.4,0);for(const x of [96.6,105.4,118.6,122.8,127,131.2])T('starflat',x,24.6,0);T('robot',107.4,34.4,0);T('robot',116.6,33.6,0);T('moonrock',122,32,0);T('moonrock',97.4,36.8,0);T('console',129.6,31,0);T('moonrock',131,39.6,1);T('camcrane',119,41.4,2);T('filmcamera',109.6,40.4,2);T('klieg',104,39,2);T('klieg',125.4,39.6,2)
  // stage 4
  for(const x of [5,9.2,30.6,34.8])T('castleflat',x,86.6,2);T('throne',20,85.4,2);T('slabbed',20,76,0);T('coil',15.6,78.4,0);T('coil',24.4,78.4,0);T('labbench',12.4,74,1);T('labbench',28,74,3);T('labbench',9,80.6,0);T('labbench',31,80.6,0);T('camcrane',20,66,0);T('filmcamera',25.6,68.6,0);T('klieg',13.6,68.6,0);T('klieg',29.4,69,0);for(const [x,q] of [[3,1],[37,3]])T('castleflat',x>9?39:1,62,q)
  T('piano',50,59,0);T('bigscreen',114,74.6,2);T('projector',114,56.6,0);for(let j=0;j<6;j++)for(const x of [105.2,109.2,118.8,122.8])T('seats',x,60+j*1.7,0)
  for(const x of [48,88])for(const z of [76.4,84])T('column',x,z);T('awards',68,76.4,0)},
 fill:{boiler:'boiler',loading:'dock',carpentry:'carpentry',propstore:'propstore',guards:'guards',security:'watch',count:'count',vault:'strongroom',deposit:'gems',filmvault:'cans',north:'corridor',costume:'costume',makeup:'makeup',starone:'star',startwo:'star',editing:'editing',phones:'exchange',secretary:'secretary',manager:'boss',lobby:'prizes',west:'desert',pirates:'beach',space:'moon',aisle:'lot',monster:'crypt',music:'music',canteen:'canteen',kitchen:'kitchen',cinema:'cinema',hall:'reception',ladies:'wc',gents:'wc',paint:'paint'}}],
foot:{filmcamera:[1,1.6,1.9],camcrane:[1.36,4.8,3.4],klieg:[1.16,1.16,2.6],boommic:[.9,2.9,2.7],dirchair:[.62,.62,1.12],cables:[1.1,.5,.7],saloon:[6.1,2.9,4.95],sheriff:[4.1,2.3,3.75],wagon:[4.1,1.75,2.5],cactus:[1.3,1.1,2.5],watertower:[2.5,2.7,5.5],hay:[2.8,.7,1.05],galleon:[11.1,3.5,6.2],palm:[1.7,1.7,4.7],chest:[1,.86,.9],shipwheel:[1.5,.5,1.8],rocket:[3.2,3.5,6],saucer:[4.4,4.4,2.7],robot:[1.2,.8,2.1],moonrock:[3.5,2.3,1.1],console:[2.24,.96,1.62],coil:[1.1,1.1,3.3],slabbed:[2.6,1.2,1.25],labbench:[1.94,.8,1.6],throne:[1.74,1.4,2.95],castleflat:[4,1.3,4.2],cityflat:[4,1.2,4.2],starflat:[4,1.2,4.2],seaflat:[4,1.2,4.2],vanity:[1.46,.6,1.8],wigs:[1.58,.44,2],seats:[2.5,.6,1.05],bigscreen:[7.1,.8,4.28],projector:[.76,.86,1.95],moviola:[1.54,.76,1.42],filmrack:[1.6,.44,2.12],piano:[1.6,2.9,1.9],musicstand:[.52,.52,1.35],awards:[1.6,.62,1.86],buggy:[1.4,2.5,1.97]},
sets:{lunch:[2.7,1.9,(P,x,z)=>{P.T('table',x,z,0);for(const s of [-.4,.4]){P.seat(x+s,z-.75,0);P.seat(x+s,z+.75,2)}P.T('mug',x-.3,z-.1,1,.76,{small:1});P.T('mug',x+.35,z+.12,2,.76,{small:1})}],crewset:[2.9,3,(P,x,z,q,i)=>{P.T('dirchair',x-1,z+.4,2);P.T('dirchair',x-.2,z+.5,2);P.T(i%2?'boommic':'cables',x+.92,z,0)}],player:[1.1,1.7,(P,x,z)=>{P.T('chair',x,z-.4,0);P.T('musicstand',x,z+.5,2)}]},
fillers:{
 strongroom:F=>{F.wall('boxes',22,{sides:'nwe'});F.mid('goldstack',30,{gap:2,edge:1.7});F.mid('awards',60);F.wall('filmrack',2);F.wall('cash',6)},
 gems:F=>{F.wall('boxes',12);F.wall('safe',3);F.mid('vanity',40);F.wall('rail',2)},
 cans:F=>{F.wall('filmrack',12);F.aisles('filmrack',2.7);F.wall('projector',1)},
 dock:F=>{F.wall('crates',6);F.wall('cash',2);F.wall('crate',5);F.wall('shelf',3);F.mid('cityflat',60,{gap:2});F.mid('crates',40);F.wall('klieg',2);F.wall('bucket')},
 carpentry:F=>{F.wall('worktable',5);F.mid('worktable',34,{gap:1.8});F.mid('cityflat',70,{gap:2});F.wall('shelf',4);F.wall('crates',4);F.wall('cables',2);F.wall('bucket',2)},
 propstore:F=>{F.wall('shelf',6);F.wall('wigs',2);F.wall('robot',2);F.mid('chest',60);F.mid('palm',90);F.mid('wagon',150);F.wall('shipwheel',2);F.wall('throne',1);F.wall('cactus',2);F.wall('crates',3);F.wall('hay',1)},
 watch:F=>{const m=F.wall('monitors',1);if(m)F.M.desk=F.front(m,.95);F.wall('rack',2);F.wall('cabinet',3,{run:1});F.wall('safe',1);F.wall('locker',3,{run:1});F.mid('table',36);F.wall('cooler');F.wall('coats')},
 exchange:F=>{const m=F.wall('switchboard',1);if(m){F.M.board=F.front(m,.9);F.M.boardFace=[m.x,m.z]}F.wall('rack',2);F.wall('cabinet',3,{run:1});F.mid('desk',22);F.wall('coats');F.wall('plant')},
 costume:F=>{F.wall('wigs',4);F.wall('rail',5);F.mid('rail',13,{gap:1.4});F.wall('mirror',2);F.wall('dummy',4);F.wall('sewing',2);F.wall('bolts',2)},
 makeup:F=>{F.wall('vanity',7);F.wall('wigs',2);F.mid('vanity',34);F.wall('sofa');F.wall('coats')},
 star:F=>{F.wall('vanity',2);F.wall('rail',2);F.wall('sofa',1);F.mid('sofas',60);F.wall('mirror',1);F.wall('plant',2);F.wall('wigs',1)},
 editing:F=>{F.wall('filmrack',5);F.wall('moviola',3);F.mid('moviola',26);F.wall('stool',3);F.wall('projector',1);F.wall('coats')},
 boss:F=>{F.mid('bigdesk',99);F.wall('awards',2);F.wall('bookcase',2,{run:1});F.wall('safe');F.wall('sofa',2);F.wall('plant',2)},
 prizes:F=>{F.mid('awards',46,{gap:2.8,edge:2.2});F.mid('sofas',130,{gap:3});F.wall('awards',5);F.wall('dirchair',2);F.wall('plant',6);F.wall('bench',4);F.wall('vanity',1);F.wall('robot',1);F.wall('cash',1);F.mid('column',130,{gap:4,edge:3})},
 desert:F=>{F.mid('crewset',110,{gap:2.4});F.wall('klieg',5);F.wall('cables',6);F.wall('hay',3);F.wall('crates',4);F.wall('rail',2);F.wall('cactus',3);F.mid('hay',190,{gap:3})},
 beach:F=>{F.mid('crewset',110,{gap:2.4});F.wall('klieg',5);F.wall('cables',6);F.wall('chest',3);F.wall('crates',5);F.wall('rail',2);F.mid('palm',220,{gap:3})},
 moon:F=>{F.mid('crewset',110,{gap:2.4});F.wall('klieg',5);F.wall('cables',6);F.wall('console',2);F.wall('robot',2);F.wall('crates',3);F.wall('rail',1);F.mid('moonrock',260,{gap:3})},
 crypt:F=>{F.mid('crewset',120,{gap:2.4});F.wall('klieg',5);F.wall('labbench',4);F.wall('cables',6);F.wall('crates',4);F.wall('wigs',1);F.wall('rail',2);F.wall('coil',2)},
 lot:F=>{F.mid('klieg',170,{gap:4});F.mid('crewset',190,{gap:4});F.wall('cityflat',6);F.wall('starflat',2);F.wall('seaflat',2);F.wall('crates',8);F.wall('cables',8);F.wall('rail',5);F.wall('hay',2);F.wall('filmcamera',3);F.wall('bench',6);F.wall('plant',4)},
 music:F=>{F.mid('player',9,{gap:.7,edge:1.2});F.wall('boommic',2);F.wall('klieg',1);F.wall('cabinet',3,{run:1});F.wall('sofa',2);F.wall('booth',1)},
 canteen:F=>{F.mid('lunch',15,{gap:.9});F.wall('robot',1);F.wall('plant',4);F.wall('coats',3);F.wall('sofa',2)},
 cinema:F=>{F.wall('sofa',4);F.wall('plant',6);F.wall('filmrack',3);F.wall('bench',4);F.wall('awards',2)},
 reception:F=>{F.mid('sofas',90,{gap:3});F.mid('awards',150,{gap:3});F.wall('awards',3);F.wall('robot',1);F.wall('throne',1);F.wall('plant',8);F.wall('bench',3);F.wall('booth',2,{run:1});F.mid('filmcamera',240,{gap:3});F.wall('klieg',2)},
 paint:F=>{F.mid('cityflat',60,{gap:2});F.mid('seaflat',90,{gap:2});F.mid('worktable',50,{gap:1.8});F.wall('starflat',2);F.wall('castleflat',2);F.wall('worktable',3);F.wall('bucket',5);F.wall('shelf',3);F.wall('crates',3)}},
cast:{pete:['round','crop',{dye:'ginger',extra:'tache'}],lyle:['gaunt','crop',{tone:'brown'}],moss:['boxer','crop',{dye:'grey'}],vic:['young','crop',{dye:'blond'}],bert:['elder','crop',{dye:'grey',extra:'tache'}],
 producer:['round','bald',{body:'portly',suit:'cream',extra:'tache'}],director:['gaunt','slick',{suit:'mustard',extra:'glasses'}],diva:['model','curl',{body:'dress',suit:'red',dye:'blond'}],hero:['boxer','slick',{suit:'cream',dye:'brown'}],cowboy:['young','part',{suit:'mustard',hat:'fedora',tone:'brown'}],shopgirl1:['lady','bob',{body:'dress',suit:'charcoal',dye:'blond'}],shopgirl2:['model','bun',{body:'dress',suit:'charcoal',tone:'brown'}],
 grip1:['round','crop',{suit:'sea',tone:'brown'}],grip2:['boxer','part',{suit:'sea',dye:'ginger'}],lady1:['lady','curl',{body:'dress',suit:'mustard',extra:'pillbox',dye:'brown'}],lady2:['model','bob',{body:'dress',suit:'sea',dye:'ginger'}],lady3:['matron','bun',{body:'dress',suit:'red',extra:'pillbox',dye:'grey'}],gent1:['boxer','part',{suit:'mustard',hat:'fedora'}],gent2:['elder','bald',{suit:'sea',extra:'glasses',dye:'grey'}]},
night:[
 ['guard',{name:'Walt',who:'walt',keys:'staff',path:[[56,78],[80,78],[80,85.6],[56,85.6]]}],
 ['guard',{name:'Ray',who:'ray',keys:'staff',path:[[2,11.5],[43,11.5],[86,11.5],[43,11.5]]}],
 ['guard',{name:'Gus',who:'gus',keys:'staff',path:[[4,52],[66,52],[132,52],[66,48]]}],
 ['guard',{name:'Bert',who:'bert',keys:'staff',path:[[132,48],[70,48],[4,48],[70,51.8]]}],
 ['guard',{name:'Earl',who:'earl',path:[[23,44.6],[5.4,43.8],[16.6,35.4],[42,33]]}],
 ['guard',{name:'Vic',who:'vic',path:[[69,44.6],[50,43],[61.4,35.6],[89,33.4]]}],
 ['guard',{name:'Moss',who:'moss',path:[[114,44.6],[133.6,43.6],[114.6,36.6],[95,33.4]]}],
 ['guard',{name:'Pete',who:'pete',path:[[20,56.4],[36.6,57.2],[36.4,80],[4,70]]}],
 ['guard',{name:'Lyle',who:'lyle',keys:'staff',path:[[62,70],[74,66.4],[114,55.4],[94,74]]}],
 ['guard',{name:'Clyde',who:'clyde',path:[[-4,80],[-4,-4],[24,-5],[-4,-4]]}],
 ['guard',{name:'Dale',who:'clyde',path:[[139,82],[139,4],[98,-4],[139,4]]}],
 ['guard',{name:'Otis',who:'otis',keys:'steel',path:[[91,12.4],[105,13],[133,12.4],[114,20]]}],
 ['guard',{name:'Hank',who:'hank',keys:'steel',desk:true,path:[[82,4,Math.PI]]}],
 ['civ',{name:'the night clerk',who:'clerk',staff:1,path:[[93,7.4,Math.PI]]}]],
day:[
 ['guard',{name:'Walt',who:'walt',keys:'staff',path:[[70.6,85.4,Math.PI],[56,78]]}],
 ['guard',{name:'Otis',who:'otis',keys:'steel',path:[[91,12.4],[105,13],[133,12.4],[114,20]]}],
 ['guard',{name:'Hank',who:'hank',keys:'steel',desk:true,path:[[82,4,Math.PI]]}],
 ['guard',{name:'Gus',who:'gus',keys:'staff',path:[[4,52],[66,52],[132,52]]}],
 ['guard',{name:'Ray',who:'ray',keys:'staff',path:[[2,11.5],[43,11.5],[86,11.5]]}],
 ['guard',{name:'Vic',who:'vic',keys:'staff',path:[[89,33.4],[49,33.4]]}],
 ['guard',{name:'Pete',who:'pete',keys:'staff',path:[[36.4,80],[20,56.4]]}],
 ...DESKS.map(([x,z,q],i)=>['civ',{name:i<2?'the receptionist':'a cook',who:['shopgirl1','shopgirl2','grip1','grip2'][i],staff:1,path:[[x-[0,1,0,-1][q]*.8,z-[1,0,-1,0][q]*.8,[0,Q,Math.PI,-Q][q]]]}]),
 ['civ',{name:'the producer',who:'producer',staff:1,path:[[79.4,20.6,0,20],[86,15,0,8]]}],['civ',{name:'the director',who:'director',staff:1,path:[[23.4,37.2,Math.PI,14],[17,35.4,Math.PI,8]]}],['civ',{name:'the leading man',who:'cowboy',staff:1,path:[[17.4,31,0,12],[26.6,31,0,12]]}],['civ',{name:'the leading lady',who:'diva',staff:1,path:[[66,31.4,0,13],[72.6,31.4,0,9]]}],['civ',{name:'a stage hand',who:'grip1',staff:1,path:[[62.6,42.6,Math.PI,9],[83,43]]}],['civ',{name:'a stage hand',who:'grip2',staff:1,path:[[107,43,Math.PI,9],[128,43.6]]}],['civ',{name:'the space hero',who:'hero',staff:1,path:[[109.4,35.8,0,12],[119,35.4,0,8]]}],['civ',{name:'the vault clerk',who:'clerk',staff:1,path:[[102.4,8.4,Math.PI]]}],
 ['civ',{name:'an extra',who:'lady1',path:[[34,43.4,Math.PI,10],[34,50]]}],['civ',{name:'an extra',who:'gent1',path:[[68,63.4,0,10],[74,57]]}],['civ',{name:'an extra',who:'lady3',path:[[80,69.6,Math.PI,12],[72,74]]}],['civ',{name:'an extra',who:'student',path:[[20,72,0,12],[8,64]]}],['civ',{name:'an extra',who:'gent2',path:[[114,59,0,14],[102,57]]}],['civ',{name:'an extra',who:'lady2',path:[[50,75,Math.PI,8],[44,86,0,8]]}],['civ',{name:'an extra',who:'widow',path:[[86,79,-Q,10],[78,75]]}],['civ',{name:'an extra',who:'banker',path:[[98,43,Math.PI,9],[100,48.4]]}],
 ['civ',{name:'a passer-by',who:'doctor',path:[[-6,89.6],[138,89.6]]}],['civ',{name:'a passer-by',who:'singer',path:[[130,90.2],[2,90.2]]}]],
public:['street','alley','court','hall','aisle','west','pirates','space','monster','music','canteen','cinema','ladies','gents'],
plates:['hall','aisle','west','pirates','space','monster','canteen'],guarded:['vault','lobby','deposit','filmvault','count','security','guards'],alarms:['starone'],keyRoom:'manager',
floors:{hall:'floor',aisle:'paving',west:'boards',pirates:'boards',space:'boards',monster:'boards',music:'boards',canteen:'lino',cinema:'carpet',lobby:'carpet',manager:'carpet',secretary:'boards',starone:'carpet',startwo:'carpet',security:'boards',guards:'boards',paint:'paving'},
sun:['street','hall','aisle','canteen'],dark:['cinema'],
dress(){for(const [t,x,z,y,w,h] of [['Saloon',13,24.64,4.02,3.8,.72],['Hotel',30,24.64,4.02,3.8,.72],['Sheriff',20.8,24.31,3.35,1.9,.42]])signAt(t,x,z,0,y,w,h,{bg:'cream',ink:'black',lit:1});signAt('Silver Star Pictures',68,88.32,0,3.7,9,1.2,{bg:'red',lit:1});archSigns(['hall','aisle','canteen','music','cinema','monster'],3.6);[[23,'1. Western'],[69,'2. Pirates'],[114,'3. Space']].forEach(([x,t])=>signAt(t,x,46.18,0,3.3,3.6,.7,{bg:'red',lit:1}));signAt('4. Monster',20,53.82,2,3.3,3.6,.7,{bg:'red',lit:1})},
say:{alarm:'Somebody has pressed the silent alarm',boxes:'The producer keeps the key. A bullet opens it too',steel:'Steel. Otis or the desk guard has the key',night:'Thirteen guards, four dark stages, 15% more in every bag',day:'Seven guards, a crowd of extras, the front doors open'},
late(){return{entry:{side:[-3.2,30],back:[20.6,-3.4],roof:[45.3,15.4,Math.PI],cellar:[4,5.5,Math.PI]},vault:{x:105,z:10,room:'lobby'},phones:[[64,20],[79,20],[70,20]],publicPhone:[44,75],tills:DESKS.map(([x,z,q,y])=>[x+[.1,0,-.1,0][q],z+[0,-.1,0,.1][q],(q+2)%4,y]),
 marks:{ask:[[22,36],[69,36],[113,37],[20,72],[104,17],[114,65]],keys:[['steel key: Otis, Hank',105,18],['box keys',82,17],['phones',64,18],['screens',82,5]]},hangIn:['hall','canteen','lobby','manager','secretary','starone','startwo','north','music','cinema']}}})}
