'use strict'
// The first place: the bank. Everything that belongs to it and to no other place
MAPS.bank=()=>({foot:{founder:[.74,.74,2],firstnote:[.9,.56,1.56],coincase:[1.5,.66,1.2]},w:56,h:38,vault:{x:46,z:8,room:'lobby'},keyRoom:'manager',rate:1,
rooms:{
 boiler:['Boiler room','brick',3.5,[0,0,7,8]],records:['Records','plain',3.5,[7,0,14,8]],loading:['Loading bay','brick',3.5,[14,0,22,8]],store:['Store','brick',3.5,[22,0,25,8]],mail:['Mail room','plain',3.5,[25,0,31,8]],coin:['Coin room','plain',3.5,[31,0,36,8]],count:['Counting room','plain',3.5,[36,0,41,8]],vault:['Vault','plate',3.5,[41,0,51,8]],deposit:['Safe deposit','plate',3.5,[51,0,56,8]],
 north:['North corridor','plain',3.5,[0,8,36,10.4]],entry:['Staff entrance','plain',3.5,[0,10.4,4,16]],staff:['Staff room','plain',3.5,[4,10.4,11,16]],west:['West passage','plain',3.5,[11,10.4,13.4,16]],security:['Security','plain',3.5,[13.4,10.4,20,16]],guards:['Guard room','plain',3.5,[20,10.4,25,16]],middle:['Middle passage','plain',3.5,[25,10.4,27.4,16]],phones:['Telephone exchange','plain',3.5,[27.4,10.4,31,16]],accounts:['Accounts','office',3.5,[31,10.4,36,16]],lobby:['Vault hall','office',3.5,[36,8,56,16]],
 south:['South corridor','plain',3.5,[0,16,56,18.4]],ladies:['Ladies','tile',3.5,[0,18.4,4.6,23]],gents:['Gents','tile',3.5,[4.6,18.4,9.2,23]],shaft:['Ladder room','brick',3.5,[9.2,18.4,12,23]],teller:['Tellers','office',4.8,[12,18.4,44,23.6]],passage:['Passage','office',3.5,[0,23,12,26]],hall:['Banking hall','office',4.8,[12,23.6,44,35],[12,35,25,38],[31,35,44,38]],lounge:['Waiting room','office',3.5,[0,26,12,38]],manager:['Manager','office',3.5,[44,18.4,51,24.5]],secretary:['Secretary','office',3.5,[51,18.4,56,24.5]],loans:['Loans','office',3.5,[44,24.5,56,32]],meeting:['Meeting room','office',3.5,[44,32,56,38]],porch:['Front doors','office',3.5,[25,35,31,38]],
 street:['Street','out',99,[-8,38,60,50]],alley:['Alley','out',99,[-8,0,0,38]],court:['Side court','out',99,[56,0,60,38]],yard:['Back yard','out',99,[-8,-12,60,0]]},
plan:{
 // k: door one leaf, double two, glass the street doors, steel and steel2 armoured, roller the loading door, gate the yard gate, flap the counter, open an arch, vault. lock: free when left out, staff (pick, staff key, or loud), steel (guard's key or loud), bar (only from inside, or with the back way bought). swing: which side the leaf goes
 doors:[D(28,38,2.0,'glass',{swing:-1,lock:'night'}),D(28,35,2.0,'glass',{swing:-1}),D(12,32,3,'open'),D(12,24.8,1.7,'open'),D(6,26,2.2,'open'),D(2.3,23,1,'door',{swing:-1}),D(6.9,23,1,'door',{swing:-1}),D(10.6,23,1,'door',{swing:-1,lock:'staff'}),D(10.6,18.4,1,'door',{swing:1}),
  D(13.3,23.6,1,'flap',{swing:-1}),D(42.7,23.6,1,'flap',{swing:-1}),D(18,18.4,1,'door',{swing:1,lock:'staff'}),D(38,18.4,1,'door',{swing:1,lock:'staff'}),D(44,28.2,3,'open'),D(47.5,24.5,1,'door',{swing:-1}),D(53.5,24.5,1,'door',{swing:-1}),D(51,21.5,1,'door',{swing:1}),D(47,18.4,1,'door',{swing:1,lock:'staff'}),D(50,32,1.9,'double',{swing:1}),D(44,35.4,1,'door',{swing:1}),
  D(0,13.2,1,'steel',{swing:1,lock:'staff'}),D(2,16,1,'door',{swing:-1}),D(2,10.4,1,'door',{swing:1}),D(4,13.2,1,'door',{swing:1}),D(7.5,10.4,1,'door',{swing:1}),D(11,13.2,1,'door',{swing:-1}),D(12.2,10.4,1.7,'open'),D(12.2,16,1.7,'open'),D(16.7,16,1,'door',{swing:-1,lock:'staff'}),D(20,13.2,1,'door',{swing:-1}),D(22.5,10.4,1,'door',{swing:1}),D(25,13.2,1,'door',{swing:-1}),D(26.2,10.4,1.7,'open'),D(26.2,16,1.7,'open'),D(27.4,13.2,1,'door',{swing:1,lock:'staff'}),D(33.5,16,1,'door',{swing:-1}),D(33.5,10.4,1,'door',{swing:1}),
  D(36,9.2,1,'steel',{swing:1,lock:'steel'}),D(46,16,1.9,'steel2',{swing:-1,lock:'steel'}),D(46,8,2.38,'vault',{swing:1,lock:'vault'}),D(53.5,8,1,'steel',{swing:1,lock:'steel'}),D(38.5,8,1,'steel',{swing:1,lock:'steel'}),D(36,4,1,'steel',{swing:1,lock:'steel'}),D(33.5,8,1,'door',{swing:-1,lock:'staff'}),D(28,8,1,'door',{swing:-1}),D(23.5,8,1,'door',{swing:-1}),D(18,8,1.9,'double',{swing:-1}),D(18,0,3,'roller',{lock:'bar'}),D(10.5,8,1,'door',{swing:-1}),D(3.5,8,1,'door',{swing:-1}),D(7,4,1,'door',{swing:1}),D(-4,38,1.9,'gate',{swing:-1,lock:'staff'})],
 // x, z, width, foot, head, bars
 windows:[[15,38,2.2,1.045,3.9],[18.5,38,2.2,1.045,3.9],[22,38,2.2,1.045,3.9],[34,38,2.2,1.045,3.9],[37.5,38,2.2,1.045,3.9],[41,38,2.2,1.045,3.9],[2.6,38,1.8,1.045,2.6],[6,38,1.8,1.045,2.6],[9.4,38,1.8,1.045,2.6],[46.6,38,1.8,1.045,2.6],[50,38,1.8,1.045,2.6],[53.4,38,1.8,1.045,2.6],[0,29.5,1.8,1.045,2.6],[0,34,1.8,1.045,2.6],[0,24.5,1.2,1.045,2.6],[0,20.7,1.2,1.6,2.6],[5,0,1.4,1.045,2.6,'way'],[10.5,0,1.8,1.6,2.6,'bars'],[28,0,1.8,1.6,2.6,'bars'],[56,21.4,1.8,1.045,2.6],[56,28.2,1.8,1.045,2.6],[56,35,1.8,1.045,2.6]],
 // ceiling lamps x z, a third value 1 = still burning at night
 lamps:[[3.5,4,1],[10.5,1.7],[10.5,5.6,1],[18,4,1],[23.5,4],[28,4],[33.5,4],[38.5,4,1],[43.4,4,1],[48.6,4,1],[53.4,4],[3.5,9.2],[10.5,9.2,1],[18,9.2],[25,9.2,1],[32,9.2,1],[2,13.2,1],[7.5,13.2,1],[12.2,13.2],[16.7,13.2,1],[22.5,13.2,1],[26.2,13.2],[29.2,13.2],[33.5,13.2],[40,12,1],[46,12,1],[52,12,1],[4,17.2,1],[12.2,17.2],[20,17.2,1],[28,17.2],[36,17.2,1],[44,17.2],[52,17.2,1],[2.3,20.7,1],[6.9,20.7],[10.6,20.7],[18,21],[28,21,1],[38,21],[6,24.5],[18,29.5],[28,29.5,1],[38,29.5],[4,31],[9,34,1],[47.5,21.4],[53.5,21.4],[47,28.2],[53,28.2,1],[50,35],[28,36.5,1]],
 posts:[[4,43.4],[17,40.2],[39,40.2],[52,40.2],[-4,20],[10,-6],[36,-6]], // lamp posts outside
 cameras:[[12.15,28.6,0],[43.85,31.6,2],[28,18.55,1],[.3,17.2,0],[55.7,17.2,2],[.3,9.2,0,2.95],[36.15,14.6,0],[55.7,10.4,2],[21.85,3,2],[21.4,-.3,3],[-.3,15,2]], // x, z, which way the wall faces: 0 +x, 1 +z, 2 -x, 3 -z
 start:[28,40.6],goal:[46,9.6],truck:[24.4,43.4],backTruck:[18,-5]},
// what stands where: name, x, z, quarter turns (0 looks down the sheet, 1 to the right, 2 up, 3 to the left), height above the floor for small things
things({T,row,seat,desk}){
 // north side
 T('boiler',1.5,1.15,0);T('tank',2.9+.35,.8,0);T('crates',6.1,6.9,0);T('shelf',.4,5.2,1);T('shelf',.4,6.45,1);T('bucket',1.3,7.3,1)
 row('shelf',8.1,.4,0,1.2,0,5);row('shelf',9.3,3.4,0,1.2,0,3);row('shelf',9.3,3.83,2,1.2,0,3);T('table',12.9,6.8,1);T('deskset',12.9,6.7,1,.755,{small:1});seat(12.0,6.8,1);T('cabinet',7.5,6.9,1);T('cabinet',7.5,7.4,1)
 T('crates',15.0,1.2,0);T('crates',15.0,2.4,2);T('crate',15.0,3.5,1);T('crates',21.1,5.6,1);T('crate',21.3,6.9,0);T('cash',14.8,6.6,1);T('shelf',21.6,1.1,3);T('bucket',21.4,2.3,0)
 row('shelf',22.4,1.2,1,0,1.2,4);T('crate',24.4,.7,0);T('bucket',24.5,1.7,3)
 T('sorter',26.35,.42,0);T('sorter',30.0-.35,.42,0);T('worktable',28,3.7,0);T('mailsack',30.4,6.9,0);T('mailsack',30.5,6.2,2);T('mailsack',29.75,7.2,1);T('mailsack',27.5,3.7,1,.9,{small:1});T('cabinet',25.5,6.6,1);T('cabinet',25.5,6.05,1);T('stool',27.5,4.6,2)
 row('cabinet',31.5,1.0,1,0,.52,5);T('worktable',33.6,1.0,0);T('stool',33.6,1.9,2);T('safe',35.45,6.9,3);T('safe',35.45,6.1,3);T('shelf',31.4,5.6,1)
 T('counting',38.5,3.4,0);for(const x of [37.8,39.2]){T('stool',x,2.6,0);T('stool',x,4.2,2)}T('cash',40.2,6.6,1);T('cabinet',36.5,.9,1);T('cabinet',36.5,1.42,1);T('safe',40.45,1.1,3);T('safe',40.45,1.95,3)
 row('boxes',42.1,.56,0,1.24,0,7);row('boxes',41.56,1.6,1,0,1.24,5);row('boxes',50.44,1.6,3,0,1.24,5);T('goldstack',46,3.0,0);T('cash',43.7,3.0,1);T('cash',48.3,3.0,3);T('cash',43.8,5.6,0);T('cash',48.3,5.6,2)
 row('boxes',51.98,.38,0,1.24,0,3);row('boxes',55.62,1.45,3,0,1.24,5);T('table',53.2,4.1,1);seat(52.4,4.1,1)
 T('plant',35.4,10.0,0);T('cabinet',20.6,8.5,0);T('cabinet',20.08,8.5,0);T('bench',14.6,8.45,0);T('cooler',5.4,10.05,2);T('cash',30.6,10.0-.02,0);T('mailsack',30.0,8.5,0)
 // middle
 T('locker',.44,11.6,1);T('locker',.44,15.2,1);T('coats',3.5,11.0,0);T('bench',3.0+.3,15.0,3)
 T('kitchen',5.1,10.86,0);T('fridge',6.42,10.9,0);T('table',7.6,13.5,0);for(const x of [7.2,8.0]){seat(x,12.75,0);seat(x,14.25,2)}T('mug',7.3,13.4,1,.755,{small:1});T('mug',8.05,13.6,3,.755,{small:1});T('sofa',9.6,15.4,2);T('locker',9.0+.35,10.8,0);T('locker',10.3,10.8,0);T('cooler',4.4,15.6,1);T('plant',6.2,15.5,0)
 T('monitors',16.7,11.1,0);seat(16.1,12.1,2);seat(17.4,12.1,2);T('rack',13.8,12.2,1);T('rack',13.8,13.25,1);desk(14.6,15.1,2,1);T('cabinet',19.5,11.2,3);T('cabinet',19.5,11.72,3)
 T('locker',21.0,15.6,2);T('locker',21.9,15.6,2);T('locker',22.8,15.6,2);T('table',22.4,13.3,0);seat(22.0,12.55,0);seat(22.8,14.05,2);T('mug',22.6,13.3,0,.755,{small:1});T('rack',24.0,10.8,0);T('cooler',20.4,10.8,1);T('sofa',24.45,15.2-.05,3)
 T('switchboard',29.3,10.98,0);T('stool',28.8,11.8,2);T('stool',29.8,11.8,2);T('rack',30.6,13.2,3);T('rack',30.6,14.3,3);T('cabinet',28.0,15.5,2);T('phone',28,15.4,2,1.33,{small:1})
 desk(32.05,12.4,0,1);desk(34.95,12.4,0);desk(32.05,14.4,0);desk(34.95,14.4,0,1);T('cabinet',31.5,10.92,0);T('cabinet',35.5,10.92,0)
 T('column',41,12,0);T('column',51,12,0);desk(53.6,14.7,2,1);T('sofa',37.0,12,1);T('coffee',38.1,12,1);T('plant',36.6,10.6,0);T('plant',55.4,8.6,0);T('plant',36.6,15.4,0);T('plant',42.4,8.75,0);T('plant',49.6,8.75,0);T('cabinet',55.5,12.4,3);T('cabinet',55.5,11.88,3)
 for(const z of [11.5,12.6,13.7])for(const x of [45.1,46.9])T('stanchion',x,z);T('bench',41.6,15.5,2);T('bench',50.4,15.5,2)
 // south corridor and wash rooms
 for(const [x,z,q] of [[6.4,18.0,2],[22,16.4,0],[31,18.0,2],[41,16.4,0],[53.8,18.0,2]])T('plant',x,z,q);T('bench',9.0,16.42,0);T('bench',29.5,16.42,0);T('bench',50.8,16.42,0);T('cooler',14.2,16.4,0);T('cabinet',35.6,18.02,2);T('cabinet',36.1,18.02,2)
 T('stall',.85,19.35,0);T('stall',2.05,19.35,0);T('stall',3.25,19.35,0);T('basins',4.16,21.7,3);T('stall',5.45,19.35,0);T('stall',6.65,19.35,0);T('basins',8.76,20.9,3);T('basins',5.03,21.7,1)
 T('ladder',11.7,20.9,3);T('bucket',9.7,20.0,0);T('shelf',9.56,21.8,1)
 // tellers
 for(let i=0;i<14;i++){T('counter',14.9+2*i,23.6,0);if(i%2===0||i===5)T('stool',14.9+2*i,22.85,0)}
 for(const x of [24,28,32]){desk(x,20.3,0,x===28)}for(const x of [14,14.52,15.04,20.6,21.12,34.9,35.42,41.2,41.72])T('cabinet',x,18.9,0);T('safe',12.6,20.4,1);T('safe',43.4,20.4,3);T('cash',16.2,20.6,1);T('worktable',39.9,20.7,1)
 // the public side
 for(const x of [18,23,33,38])T('column',x,28.4);T('founder',28,30,0);T('coincase',20.5,28.3,0);T('firstnote',35.5,28.3,0);T('chequetable',20.5,31.4,0);T('chequetable',35.5,31.4,0);for(const x of [26,27.33,28.67,30])for(const z of [25.6,27])T('stanchion',x,z);T('bench',14.2,28.6-.2,0);T('bench',41.8,34,2);T('bench',14.4,35.2,1);T('plant',12.7,37.3,0);T('plant',24.4,37.3,0);T('plant',31.6,37.3,0);T('plant',43.3,37.3,0);T('plant',12.7,26.6,0);T('plant',43.3,26,0)
 T('sofa',2.2,27.0-.02,0);T('sofa',.72,31.7,1);T('coffee',2.1,31.7,1);T('sofa',3.5,31.7,3);T('booth',11.3,28.0,3);T('booth',11.3,29.0,3);T('coffee',7.8,35,0);T('sofa',7.8,36.3,2);T('sofa',7.8,33.6,0);T('plant',.6,27.0,0);T('plant',.6,37.3,0);T('plant',11.4,37.3,0);T('coats',9.6,26.6,0)
 T('bench',4.6,23.46,0);T('plant',9.2,25.5,0)
 T('bigdesk',47.6,20.6,0);seat(47.6,19.7,0);seat(46.9,21.9,2);seat(48.3,21.9,2);T('deskset',47.2,20.7,0,.785,{small:1});T('phone',48.3,20.6,0,.785,{small:1});T('bookcase',44.38,20.0,1);T('bookcase',44.38,21.45,1);T('safe',50.4,19.1,3);T('sofa',45.4,23.85,2);T('plant',50.4,23.9,0)
 desk(53.8,20.2,2,1);T('cabinet',55.5,19.0,3);T('cabinet',55.5,19.52,3);T('cabinet',51.5,19.0,1);T('sofa',51.62,23.0,1);T('plant',55.3,23.9,0)
 desk(47.3,26.8,1);desk(47.3,30.2,1);desk(52.6,26.8,3,1);desk(52.6,30.2,3);seat(48.5,26.8,3);seat(48.5,30.2,3);seat(51.4,26.8,1);seat(51.4,30.2,1);T('cabinet',55.5,30.9,3);T('cabinet',55.5,31.42,3);T('plant',55.3,25.1,0);T('plant',44.7,31.4,0);T('bench',50,25.0,0)
 T('conference',50.2,35.2,0);for(const x of [48.8,50.2,51.6]){seat(x,34.15,0);seat(x,36.25,2)}seat(47.6,35.2,1);seat(52.8,35.2,3);T('bookcase',55.62,33.0,3);T('plant',44.7,37.3,0);T('plant',55.3,37.3,0)
 // outside
 T('car',45,43.6,1);T('car',9.5,43.6,3);T('bin',14,39,0);T('bin',42.4,39,0);T('bench',20.2,38.75,0);T('bench',35.8,38.75,0);T('skip',-6.6,6,1);T('bin',-7.3,9,0);T('crates',-1.0,3.2,1);T('crates',24.5,-1.0,0);T('crate',25.8,-.8,1);T('skip',40,-1,0);T('bin',42,-.8,0);T('bin',-7.3,27,0);T('crate',57,5,0);T('bin',59.2,18,0)
},
join:[['hall','teller',12,23.6,44,23.6]],stubs:[{x0:12.15,x1:12.78,z0:23.4,z1:23.8},{x0:43.22,x1:43.85,z0:23.4,z1:23.8}],
floors:{hall:'floor',porch:'floor',lobby:'floor',passage:'floor',manager:'carpet',meeting:'carpet',loading:'concrete',security:'boards',guards:'boards',staff:'lino'},
sun:['street','hall','lounge','porch','meeting','passage','loans','teller'],
public:['street','alley','court','hall','lounge','passage','ladies','gents','porch','loans'],plates:['hall','lounge','passage','loans','ladies','gents'],
guarded:['vault','lobby','deposit','count','coin','security','guards'],alarms:['teller'],
phones:[[28.3,14.9],[16.0,14.4],[32.0,11.8],[47.9,21.4],[46.9,29],[53.4,14.0],[24,21],[53.6,22]],publicPhone:[46.9,29],
desk:[16.7,12],board:[29.3,11.9],boardFace:[29.3,11],tills:[16.9,22.9,28.9,34.9].map(x=>[x+.66,23.44]),
entry:{side:[-3.2,22],back:[20.6,-3.4],roof:[10.7,20.7,-1.57],cellar:[3.6,4.6,0]},
marks:{ask:[[16.7,13.6],[46,13],[28,22]],keys:[['steel key: Otis, Hank',46,18.2],['box keys',47.6,22.6],['phones',29.3,14.2],['screens',16.7,14.2]]},
say:{alarm:'A teller has pressed the silent alarm',boxes:'The manager keeps the key. A bullet opens it too',steel:'Steel. Otis or the desk guard has the key',night:'Seven guards, fuller vault, 15% more in every bag',day:'Three guards, a full hall, the front doors open'},
// on the walls: x, z, which way the wall faces, height
hang:[['painting',43.1,7.62,2,1.9,1,'painting9'],['painting',49.6,7.62,2,1.9,1,'painting7'],['painting',36.17,12.0,1,1.95],['painting',55.68,14.9,3,1.95],['clock',46,15.81,2,2.9,1.4],['painting',42.6,8.37,0,1.95],['painting',48.95,8.37,0,1.95],['painting',24,18.23,2,1.9],['painting',42,18.23,2,1.9],['painting',8.4,16.17,0,1.9],['clock',28,18.57,0,3.3,1.7],['painting',12.17,35.0,1,2.1],['painting',43.83,31.8,3,2.1],['painting',49.5,18.57,0,1.95],['painting',44.17,34.0,1,1.95],['clock',50,37.68,2,2.9],['painting',55.68,23.3,3,1.95],['clock',22.5,15.83,2,2.5],['painting',4.17,14.9,1,1.9],['painting',.32,28.0-.2,1,1.95],['painting',8.9,26.17,0,1.95],['clock',8.0,25.83,2,2.7],['painting',21.5,10.23,2,1.9]],
dress(){
for(const x of [14.2,23.2,32.8,41.8])for(const [z,q] of [[37.68,2]])stand('pilaster',x+(x<28?-1.0:1.0)*0,z,q*Q,1,0).scale.y=4.8/3.51
for(const z of [25.2,30.0,36.6])stand('pilaster',12.17,z,Q).scale.y=4.8/3.51;for(const z of [25.6,30.0,33.6])stand('pilaster',43.83,z,-Q).scale.y=4.8/3.51
for(const [x,z,q] of [[41.6,8.38,0],[50.4,8.38,0],[44.2,15.83,2],[47.8,15.83,2],[40.2,15.83,2],[52.6,15.83,2]])stand('pilaster',x,z,q*Q)
for(const x of [24.7,31.3])stand('pilaster',x,38.33,0).scale.y=4.42/3.51;for(const x of [13.2,43.0,1.0,55.0])stand('pilaster',x,38.33,0).scale.y=4.42/3.51
// rug and ropes before the vault
{const f=new Faces;f.quad('red',[44.5,.008,11.2],[47.5,.008,11.2],[47.5,.008,15.2],[44.5,.008,15.2],[0,1,0]);for(const [a,b,c,d] of [[44.62,11.32,47.38,11.37],[44.62,15.03,47.38,15.08],[44.62,11.37,44.67,15.03],[47.33,11.37,47.38,15.03]])f.quad('gold',[a,.012,b],[c,.012,b],[c,.012,d],[a,.012,d],[0,1,0]);f.box('steel',44.9,0,7.66,47.1,.012,8.34,'d');ROOM.lobby.add(f.mesh())
 const h=new Faces;for(let i=0;i<3;i++)h.quad('red',[25.6+i*0,.008,24.9],[30.4,.008,24.9],[30.4,.008,27.6],[25.6,.008,27.6],[0,1,0]),i=9;ROOM.hall.add(h.mesh())}
for(const [x,z] of [[45.1,11.5],[45.1,12.6],[45.1,13.7],[46.9,11.5],[46.9,12.6],[46.9,13.7]])if(z<13.5)stand('cable',x,z+.55,Q,1.08,.90)
for(const z of [25.6,27])for(const x of [26.66,28,29.33])stand('cable',x,z,0,1.3,.90)
},
night:[
 ['guard',{name:'Walt',who:'walt',keys:'staff',path:[[15,30],[28,33],[41,30.5],[36,25.4],[20,25.4]]}],
 ['guard',{name:'Ray',who:'ray',keys:'staff',path:[[2,17.2],[27,17.2],[54,17.2],[27,17.2]]}],
 ['guard',{name:'Otis',who:'otis',keys:'steel',path:[[39,13.8],[46,14.7],[53,11],[43.4,10.6]]}],
 ['guard',{name:'Gus',who:'gus',keys:'staff',path:[[2,9.2],[17,9.2],[34.5,9.2],[18,5.5,Math.PI]]}],
 ['guard',{name:'Hank',who:'hank',keys:'steel',desk:true,path:[[16.7,12.7,Math.PI]]}],
 ['guard',{name:'Earl',who:'earl',path:[[47,29.6],[54,30.8],[46,34.8],[50,36.9]]}],
 ['guard',{name:'Clyde',who:'clyde',path:[[-4,33],[-4,-4],[24,-5],[-4,-4]]}],
 ['civ',{name:'the night clerk',who:'clerk',path:Object.assign([[38.5,5.9,Math.PI]],{staff:1})}]],
day:[
 ['guard',{name:'Walt',who:'walt',keys:'staff',path:[[25.2,33.8,Math.PI],[40,30.5],[20,27]]}],
 ['guard',{name:'Otis',who:'otis',keys:'steel',path:[[39,13.8],[46,14.7],[53,11],[43.4,10.6]]}],
 ['guard',{name:'Hank',who:'hank',keys:'steel',desk:true,path:[[16.7,12.7,Math.PI]]}],
 ...[16.9,22.9,28.9,34.9].map((x,i)=>['civ',{name:'a teller',who:'teller'+(i+1),path:Object.assign([[x,22.3,0]],{staff:1})}]),
 ['civ',{name:'the vault clerk',who:'clerk',path:Object.assign([[47.6,4.6,0,8],[44.2,4.3,Math.PI,9]],{staff:1})}],['civ',{name:'the box clerk',who:'boxes',path:Object.assign([[54.2,3.4,-Q]],{staff:1})}],
 ['civ',{name:'the manager',who:'manager',path:Object.assign([[47.5,19.6,0,20],[46.0,23.6,0,6]],{staff:1})}],['civ',{name:'the secretary',who:'secretary',path:Object.assign([[53.4,20.5]],{staff:1})}],
 ['civ',{name:'a customer',who:'banker',path:[[28.7,26.3,Math.PI,9],[20.5,32.2,Math.PI,7],[27,31]]}],['civ',{name:'a customer',who:'widow',path:[[35.5,32.2,Math.PI,9],[22.9,24.7,Math.PI,9],[14,31]]}],['civ',{name:'a customer',who:'salesman',path:[[6,30.6,Q,14],[16.9,24.7,Math.PI,10]]}],
 ['civ',{name:'a customer',who:'student',path:[[47.4,29.6,0,16],[38,33]]}],['civ',{name:'a passer-by',who:'doctor',path:[[-6,39.6],[58,39.6]]}],['civ',{name:'a passer-by',who:'singer',path:[[50,40.2],[2,40.2]]}]]
})
