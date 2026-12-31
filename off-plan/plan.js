'use strict'
// The building is one list of rooms in metres (x to the right, z down the sheet). Walls, the drawing on the table, the rooms, what blocks your way and what can be seen all come from it.
const Q=Math.PI/2,TOPS=4.8
// id: [name, style, height, ...rectangles x0 z0 x1 z1]
const ROOMS={
 boiler:['Boiler room','brick',3.5,[0,0,7,8]],records:['Records','plain',3.5,[7,0,14,8]],loading:['Loading bay','brick',3.5,[14,0,22,8]],store:['Store','brick',3.5,[22,0,25,8]],mail:['Mail room','plain',3.5,[25,0,31,8]],coin:['Coin room','plain',3.5,[31,0,36,8]],count:['Counting room','plain',3.5,[36,0,41,8]],vault:['Vault','plate',3.5,[41,0,51,8]],deposit:['Safe deposit','plate',3.5,[51,0,56,8]],
 north:['North corridor','plain',3.5,[0,8,36,10.4]],entry:['Staff entrance','plain',3.5,[0,10.4,4,16]],staff:['Staff room','plain',3.5,[4,10.4,11,16]],west:['West passage','plain',3.5,[11,10.4,13.4,16]],security:['Security','plain',3.5,[13.4,10.4,20,16]],guards:['Guard room','plain',3.5,[20,10.4,25,16]],middle:['Middle passage','plain',3.5,[25,10.4,27.4,16]],phones:['Telephone exchange','plain',3.5,[27.4,10.4,31,16]],accounts:['Accounts','office',3.5,[31,10.4,36,16]],lobby:['Vault hall','office',3.5,[36,8,56,16]],
 south:['South corridor','plain',3.5,[0,16,56,18.4]],ladies:['Ladies','tile',3.5,[0,18.4,4.6,23]],gents:['Gents','tile',3.5,[4.6,18.4,9.2,23]],shaft:['Ladder room','brick',3.5,[9.2,18.4,12,23]],teller:['Tellers','office',4.8,[12,18.4,44,23.6]],passage:['Passage','office',3.5,[0,23,12,26]],hall:['Banking hall','office',4.8,[12,23.6,44,35],[12,35,25,38],[31,35,44,38]],lounge:['Waiting room','office',3.5,[0,26,12,38]],manager:['Manager','office',3.5,[44,18.4,51,24.5]],secretary:['Secretary','office',3.5,[51,18.4,56,24.5]],loans:['Loans','office',3.5,[44,24.5,56,32]],meeting:['Meeting room','office',3.5,[44,32,56,38]],porch:['Front doors','office',3.5,[25,35,31,38]],
 street:['Street','out',99,[-8,38,60,50]],alley:['Alley','out',99,[-8,0,0,38]],court:['Side court','out',99,[56,0,60,38]],yard:['Back yard','out',99,[-8,-12,60,0]],
 // not part of the bank: the crew's room, off the sheet
 base:['Back of the shop','brick',3.5,[20,-23.5,31,-14.5]]}
const WORLD={x0:-8,z0:-26,x1:60,z1:50},rects=[];for(const id in ROOMS)for(const r of ROOMS[id].slice(3))rects.push([id,...r])
const roomAt=(x,z)=>{for(const r of rects)if(x>=r[1]&&x<r[3]&&z>=r[2]&&z<r[4])return r[0];return null},isOut=id=>!!id&&ROOMS[id][1]==='out'
const D=(x,z,w,k,o={})=>({x,z,w,k,...o})
const PLAN={w:56,h:38,tall:3.5,
 // k: door one leaf, double two, glass the street doors, steel and steel2 armoured, roller the loading door, gate the yard gate, flap the counter, open an arch, vault. lock: free when left out, staff (pick, staff key, or loud), steel (guard's key or loud), bar (only from inside, or with the back way bought). swing: which side the leaf goes
 doors:[D(28,38,2.0,'glass',{swing:-1,lock:'night'}),D(28,35,2.0,'glass',{swing:-1}),D(12,32,3,'open'),D(12,24.8,1.7,'open'),D(6,26,2.2,'open'),D(2.3,23,1,'door',{swing:-1}),D(6.9,23,1,'door',{swing:-1}),D(10.6,23,1,'door',{swing:-1,lock:'staff'}),D(10.6,18.4,1,'door',{swing:1}),
  D(13.3,23.6,1,'flap',{swing:-1}),D(42.7,23.6,1,'flap',{swing:-1}),D(18,18.4,1,'door',{swing:1,lock:'staff'}),D(38,18.4,1,'door',{swing:1,lock:'staff'}),D(44,28.2,3,'open'),D(47.5,24.5,1,'door',{swing:-1}),D(53.5,24.5,1,'door',{swing:-1}),D(51,21.5,1,'door',{swing:1}),D(47,18.4,1,'door',{swing:1,lock:'staff'}),D(50,32,1.9,'double',{swing:1}),D(44,35.4,1,'door',{swing:1}),
  D(0,13.2,1,'steel',{swing:1,lock:'staff'}),D(2,16,1,'door',{swing:-1}),D(2,10.4,1,'door',{swing:1}),D(4,13.2,1,'door',{swing:1}),D(7.5,10.4,1,'door',{swing:1}),D(11,13.2,1,'door',{swing:-1}),D(12.2,10.4,1.7,'open'),D(12.2,16,1.7,'open'),D(16.7,16,1,'door',{swing:-1,lock:'staff'}),D(20,13.2,1,'door',{swing:-1}),D(22.5,10.4,1,'door',{swing:1}),D(25,13.2,1,'door',{swing:-1}),D(26.2,10.4,1.7,'open'),D(26.2,16,1.7,'open'),D(27.4,13.2,1,'door',{swing:1,lock:'staff'}),D(33.5,16,1,'door',{swing:-1}),D(33.5,10.4,1,'door',{swing:1}),
  D(36,9.2,1,'steel',{swing:1,lock:'steel'}),D(46,16,1.9,'steel2',{swing:-1,lock:'steel'}),D(46,8,2.38,'vault',{swing:1,lock:'vault'}),D(53.5,8,1,'steel',{swing:1,lock:'steel'}),D(38.5,8,1,'steel',{swing:1,lock:'steel'}),D(36,4,1,'steel',{swing:1,lock:'steel'}),D(33.5,8,1,'door',{swing:-1,lock:'staff'}),D(28,8,1,'door',{swing:-1}),D(23.5,8,1,'door',{swing:-1}),D(18,8,1.9,'double',{swing:-1}),D(18,0,3,'roller',{lock:'bar'}),D(10.5,8,1,'door',{swing:-1}),D(3.5,8,1,'door',{swing:-1}),D(7,4,1,'door',{swing:1}),D(-4,38,1.9,'gate',{swing:-1,lock:'staff'})],
 // x, z, width, foot, head, bars
 windows:[[15,38,2.2,1.045,3.9],[18.5,38,2.2,1.045,3.9],[22,38,2.2,1.045,3.9],[34,38,2.2,1.045,3.9],[37.5,38,2.2,1.045,3.9],[41,38,2.2,1.045,3.9],[2.6,38,1.8,1.045,2.6],[6,38,1.8,1.045,2.6],[9.4,38,1.8,1.045,2.6],[46.6,38,1.8,1.045,2.6],[50,38,1.8,1.045,2.6],[53.4,38,1.8,1.045,2.6],[0,29.5,1.8,1.045,2.6],[0,34,1.8,1.045,2.6],[0,24.5,1.2,1.045,2.6],[0,20.7,1.2,1.6,2.6],[5,0,1.4,1.045,2.6,'way'],[10.5,0,1.8,1.6,2.6,'bars'],[28,0,1.8,1.6,2.6,'bars'],[56,21.4,1.8,1.045,2.6],[56,28.2,1.8,1.045,2.6],[56,35,1.8,1.045,2.6]],
 // ceiling lamps x z, a third value 1 = still burning at night
 lamps:[[3.5,4,1],[10.5,1.7],[10.5,5.6,1],[18,4,1],[23.5,4],[28,4],[33.5,4],[38.5,4,1],[43.4,4,1],[48.6,4,1],[53.4,4],[3.5,9.2],[10.5,9.2,1],[18,9.2],[25,9.2,1],[32,9.2,1],[2,13.2,1],[7.5,13.2,1],[12.2,13.2],[16.7,13.2,1],[22.5,13.2,1],[26.2,13.2],[29.2,13.2],[33.5,13.2],[40,12,1],[46,12,1],[52,12,1],[4,17.2,1],[12.2,17.2],[20,17.2,1],[28,17.2],[36,17.2,1],[44,17.2],[52,17.2,1],[2.3,20.7,1],[6.9,20.7],[10.6,20.7],[18,21],[28,21,1],[38,21],[6,24.5],[18,29.5],[28,29.5,1],[38,29.5],[4,31],[9,34,1],[47.5,21.4],[53.5,21.4],[47,28.2],[53,28.2,1],[50,35],[28,36.5,1],[25.5,-21.1,1],[21.5,-18.3,1],[28.9,-18.2,1]],
 posts:[[4,43.4],[17,40.2],[39,40.2],[52,40.2],[-4,20],[10,-6],[36,-6]], // lamp posts outside
 cameras:[[12.15,28.6,0],[43.85,31.6,2],[28,18.55,1],[.3,17.2,0],[55.7,17.2,2],[.3,9.2,0],[36.15,14.6,0],[55.7,10.4,2],[21.85,3,2],[21.4,-.3,3],[-.3,15,2]], // x, z, which way the wall faces: 0 +x, 1 +z, 2 -x, 3 -z
 start:[28,40.6],goal:[46,9.6],truck:[24.4,43.4],backTruck:[18,-5]}
// footprint of everything that stands about: width, depth, height
const FOOT={boiler:[2.0,1.5,2.5],tank:[.9,.9,1.9],shelf:[1.2,.42,2.1],crate:[.9,.7,.7],crates:[1.2,1.0,1.25],cash:[1.25,.76,1],sorter:[1.8,.42,2.0],mailsack:[.62,.56,.8],worktable:[2.0,.9,.9],counting:[2.4,1.0,.9],safe:[.72,.68,1.15],cabinet:[.48,.62,1.34],desk:[1.5,.74,.78],chair:[.5,.5,.5],stool:[.4,.4,.5],locker:[.9,.5,1.95],kitchen:[1.7,.62,1.5],fridge:[.68,.66,1.6],table:[1.6,.9,.76],sofa:[1.8,.82,.8],coffee:[1.1,.6,.4],monitors:[2.6,.95,1.6],switchboard:[2.2,.8,1.75],rack:[1.0,.4,1.8],stall:[1.15,1.6,2.0],basins:[1.7,.55,1.6],ladder:[.6,.35,3.4],counter:[2.0,.62,1.1],column:[.78,.78,TOPS],chequetable:[1.7,.8,1.1],booth:[.95,.95,2.2],bookcase:[1.4,.38,2.1],bigdesk:[2.0,.95,.78],conference:[4.2,1.3,.76],plant:[.5,.5,1.2],stanchion:[.2,.2,.98],bench:[1.6,.5,.8],cooler:[.36,.36,1.3],coats:[.4,.4,1.75],bucket:[.45,.4,.6],goldstack:[1.2,.9,1.0],boxes:[1.2,.42,2.1],truck:[2.2,5.4,2.6],car:[1.8,4.5,1.4],post:[.24,.24,4],bin:[.55,.55,1],skip:[2.0,1.1,1.25],post2:[.65,.3,TOPS],mirror:[.9,.55,1.8],dummy:[.5,.5,1.7],sewing:[1.1,.5,1.1],rail:[1.6,.5,1.65],bolts:[1.5,.42,2.1],plantable:[2.2,1.3,.86]}
// what stands where: name, x, z, quarter turns (0 looks down the sheet, 1 to the right, 2 up, 3 to the left), height above the floor for small things
const THINGS=[]
{const T=(n,x,z,q=0,y=0,o)=>THINGS.push({n,x,z,q,y,...o}),row=(n,x,z,q,dx,dz,k)=>{for(let i=0;i<k;i++)T(n,x+dx*i,z+dz*i,q)}
 const seat=(x,z,q)=>T('chair',x,z,q),desk=(x,z,q,phone)=>{const c=[[0,.62],[.62,0],[0,-.62],[-.62,0]][q];T('desk',x,z,q);seat(x+c[0],z+c[1],q+2);const a=q*Q,s=(n,u,v,t)=>T(n,x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v,q+t,.762,{small:1});s('deskset',-.1,-.12,2);if(phone)s('phone',.5,-.05,2.2)}
 // north side
 T('boiler',1.5,1.15,0);T('tank',2.9+.35,.8,0);T('crates',6.1,6.9,0);T('shelf',.4,5.2,1);T('shelf',.4,6.45,1);T('bucket',1.3,7.3,1)
 row('shelf',8.1,.4,0,1.2,0,5);row('shelf',9.3,3.4,0,1.2,0,3);row('shelf',9.3,3.83,2,1.2,0,3);T('table',12.9,6.8,1);T('deskset',12.9,6.7,1,.762,{small:1});seat(12.0,6.8,1);T('cabinet',7.5,6.9,1);T('cabinet',7.5,7.4,1)
 T('crates',15.0,1.2,0);T('crates',15.0,2.4,2);T('crate',15.0,3.5,1);T('crates',21.1,5.6,1);T('crate',21.3,6.9,0);T('cash',14.8,6.6,1);T('shelf',21.6,1.1,3);T('bucket',21.4,2.3,0)
 row('shelf',22.4,1.2,1,0,1.2,4);T('crate',24.4,.7,0);T('bucket',24.5,1.7,3)
 T('sorter',26.35,.42,0);T('sorter',30.0-.35,.42,0);T('worktable',28,3.7,0);T('mailsack',30.4,6.9,0);T('mailsack',30.5,6.2,2);T('mailsack',29.75,7.2,1);T('mailsack',28.4,3.7,1,.9,{small:1});T('cabinet',25.5,6.6,1);T('cabinet',25.5,6.05,1);T('stool',27.5,4.6,2)
 row('cabinet',31.5,1.0,1,0,.52,5);T('worktable',33.6,1.0,0);T('stool',33.6,1.9,2);T('safe',35.45,6.9,3);T('safe',35.45,6.1,3);T('shelf',31.4,5.6,1)
 T('counting',38.5,3.4,0);for(const x of [37.8,39.2]){T('stool',x,2.6,0);T('stool',x,4.2,2)}T('cash',40.2,6.6,1);T('cabinet',36.5,.9,1);T('cabinet',36.5,1.42,1);T('safe',40.45,1.1,3);T('safe',40.45,1.95,3)
 row('boxes',42.1,.56,0,1.24,0,7);row('boxes',41.56,1.6,1,0,1.24,5);row('boxes',50.44,1.6,3,0,1.24,5);T('goldstack',46,3.0,0);T('cash',43.7,3.0,1);T('cash',48.3,3.0,3);T('cash',43.8,5.6,0);T('cash',48.3,5.6,2)
 row('boxes',51.98,.38,0,1.24,0,3);row('boxes',55.62,1.45,3,0,1.24,5);T('table',53.2,4.1,1);seat(52.4,4.1,1)
 T('plant',35.4,10.0,0);T('cabinet',20.6,8.5,0);T('cabinet',20.08,8.5,0);T('bench',14.6,8.45,0);T('cooler',5.4,10.05,2);T('cash',30.6,10.0-.02,0);T('mailsack',30.0,8.5,0)
 // middle
 T('locker',.44,11.6,1);T('locker',.44,15.2,1);T('coats',3.5,11.0,0);T('bench',3.0+.3,15.0,3)
 T('kitchen',5.1,10.86,0);T('fridge',6.42,10.9,0);T('table',7.6,13.5,0);for(const x of [7.2,8.0]){seat(x,12.75,0);seat(x,14.25,2)}T('mug',7.3,13.4,1,.76,{small:1});T('mug',8.05,13.6,3,.76,{small:1});T('sofa',9.6,15.4,2);T('locker',9.0+.35,10.8,0);T('locker',10.3,10.8,0);T('cooler',4.4,15.6,1);T('plant',6.2,15.5,0)
 T('monitors',16.7,11.1,0);seat(16.1,12.1,2);seat(17.4,12.1,2);T('rack',13.8,12.2,1);T('rack',13.8,13.25,1);desk(14.6,15.1,2,1);T('cabinet',19.5,11.2,3);T('cabinet',19.5,11.72,3)
 T('locker',21.0,15.6,2);T('locker',21.9,15.6,2);T('locker',22.8,15.6,2);T('table',22.4,13.3,0);seat(22.0,12.55,0);seat(22.8,14.05,2);T('mug',22.6,13.3,0,.76,{small:1});T('rack',24.0,10.8,0);T('cooler',20.4,10.8,1);T('sofa',24.45,15.2-.05,3)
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
 for(const x of [18,23,33,38])T('column',x,28.4);T('chequetable',20.5,31.4,0);T('chequetable',35.5,31.4,0);for(const x of [26,27.33,28.67,30])for(const z of [25.6,27])T('stanchion',x,z);T('bench',14.2,28.6-.2,0);T('bench',41.8,34,2);T('bench',14.4,35.2,1);T('plant',12.7,37.3,0);T('plant',24.4,37.3,0);T('plant',31.6,37.3,0);T('plant',43.3,37.3,0);T('plant',12.7,26.6,0);T('plant',43.3,26,0)
 T('sofa',2.2,27.0-.02,0);T('sofa',.72,31.7,1);T('coffee',2.1,31.7,1);T('sofa',3.5,31.7,3);T('booth',11.3,28.0,3);T('booth',11.3,29.0,3);T('coffee',7.8,35,0);T('sofa',7.8,36.3,2);T('sofa',7.8,33.6,0);T('plant',.6,27.0,0);T('plant',.6,37.3,0);T('plant',11.4,37.3,0);T('coats',9.6,26.6,0)
 T('bench',4.6,23.46,0);T('plant',9.2,25.5,0)
 T('bigdesk',47.6,20.6,0);seat(47.6,19.7,0);seat(46.9,21.9,2);seat(48.3,21.9,2);T('deskset',47.2,20.7,0,.794,{small:1});T('phone',48.3,20.6,0,.79,{small:1});T('bookcase',44.38,20.0,1);T('bookcase',44.38,21.45,1);T('safe',50.4,19.1,3);T('sofa',45.4,23.85,2);T('plant',50.4,23.9,0)
 desk(53.8,20.2,2,1);T('cabinet',55.5,19.0,3);T('cabinet',55.5,19.52,3);T('cabinet',51.5,19.0,1);T('sofa',51.62,23.0,1);T('plant',55.3,23.9,0)
 desk(47.3,26.8,1);desk(47.3,30.2,1);desk(52.6,26.8,3,1);desk(52.6,30.2,3);seat(48.5,26.8,3);seat(48.5,30.2,3);seat(51.4,26.8,1);seat(51.4,30.2,1);T('cabinet',55.5,30.9,3);T('cabinet',55.5,31.42,3);T('plant',55.3,25.1,0);T('plant',44.7,31.4,0);T('bench',50,25.0,0)
 T('conference',50.2,35.2,0);for(const x of [48.8,50.2,51.6]){seat(x,34.15,0);seat(x,36.25,2)}seat(47.6,35.2,1);seat(52.8,35.2,3);T('bookcase',55.62,33.0,3);T('plant',44.7,37.3,0);T('plant',55.3,37.3,0)
 // outside
 T('car',45,43.6,1);T('car',9.5,43.6,3);T('bin',14,39,0);T('bin',42.4,39,0);T('bench',20.2,38.75,0);T('bench',35.8,38.75,0);T('skip',-6.6,6,1);T('bin',-7.3,9,0);T('crates',-1.0,3.2,1);T('crates',24.5,-1.0,0);T('crate',25.8,-.8,1);T('skip',40,-1,0);T('bin',42,-.8,0);T('bin',-7.3,27,0);T('crate',57,5,0);T('bin',59.2,18,0)
 // the shop
 T('plantable',25.5,-19.2,0);T('bolts',22.2,-22.95,0);T('table',29.0,-22.7,0);T('phone',29.45,-22.7,0,.76,{small:1});T('worktable',20.8,-19.5,1);T('sewing',21.0,-16.2,1);T('stool',21.60,-16.04,0);T('dummy',23.0,-15.4,2);T('dummy',30.3,-20.9,3);T('rail',30.5,-19.2,1);T('mirror',30.3,-17.4,3);T('sofa',28.0,-15.2,2);T('crates',30.2,-22.6,3);T('plant',20.6,-22.9,0)
 for(const [x,z] of PLAN.posts)T('post',x,z,z>0?2:0)}
// ---- walls: wherever two rooms meet. t is half the thickness
const WALLS=[],GAPS=[]
{const xs=[...new Set(rects.flatMap(r=>[r[1],r[3]]))].sort((a,b)=>a-b),zs=[...new Set(rects.flatMap(r=>[r[2],r[4]]))].sort((a,b)=>a-b)
 const thick=(a,b)=>a===b?0:a==='vault'||b==='vault'?.35:!a||!b||isOut(a)!==isOut(b)?.3:isOut(a)?([a,b].includes('street')?.15:0):[a,b].includes('hall')&&[a,b].includes('teller')?0:.15
 const run=(flat,fix,cuts,side)=>{let from=null,was=0;for(let i=0;i<cuts.length;i++){const a=cuts[i],b=cuts[i+1],t=b===undefined?0:thick(...side(fix,(a+b)/2));if(t!==was){if(was)WALLS.push(flat?{x0:from,x1:a,z0:fix,z1:fix,t:was,flat}:{x0:fix,x1:fix,z0:from,z1:a,t:was,flat});from=a;was=t}}}
 for(const z of zs)run(true,z,xs,(f,m)=>[roomAt(m,f-.01),roomAt(m,f+.01)]);for(const x of xs)run(false,x,zs,(f,m)=>[roomAt(f-.01,m),roomAt(f+.01,m)])
 for(const w of WALLS){w.a=[w.x0,w.z0,w.x1,w.z1];w.x0-=w.t;w.x1+=w.t;w.z0-=w.t;w.z1+=w.t}
 const HEAD={door:2.14,double:2.14,steel:2.14,steel2:2.14,flap:0,open:2.6,vault:2.6,glass:2.6,roller:2.6,gate:2.6}
 for(const d of PLAN.doors){d.flat=roomAt(d.x,d.z-.6)!==roomAt(d.x,d.z+.6);d.a=d.flat?roomAt(d.x,d.z-.6):roomAt(d.x-.6,d.z);d.b=d.flat?roomAt(d.x,d.z+.6):roomAt(d.x+.6,d.z);d.head=HEAD[d.k];d.t=d.k==='flap'?.1:WALLS.find(w=>w.flat===d.flat&&d.x>=w.x0&&d.x<=w.x1&&d.z>=w.z0&&d.z<=w.z1).t;d.open=d.k==='open'?1:0;d.want=d.open;if(d.k!=='flap')GAPS.push(d.flat?{x0:d.x-d.w/2,x1:d.x+d.w/2,z0:d.z-d.t,z1:d.z+d.t,y0:0,y1:d.head}:{x0:d.x-d.t,x1:d.x+d.t,z0:d.z-d.w/2,z1:d.z+d.w/2,y0:0,y1:d.head})}
 PLAN.windows=PLAN.windows.map(([x,z,w,y0,y1,k])=>{const flat=z===0||z===38;GAPS.push(flat?{x0:x-w/2,x1:x+w/2,z0:z-.3,z1:z+.3,y0,y1}:{x0:x-.3,x1:x+.3,z0:z-w/2,z1:z+w/2,y0,y1});return{x,z,w,y0,y1,k,flat,a:flat?roomAt(x,z-.6):roomAt(x-.6,z),b:flat?roomAt(x,z+.6):roomAt(x+.6,z)}})}
// where a thing's box is
const boxOf=(n,x,z,q)=>{const [w,d,h]=FOOT[n],o=Math.round(q)%2;return{x0:x-(o?d:w)/2,x1:x+(o?d:w)/2,z0:z-(o?w:d)/2,z1:z+(o?w:d)/2,h}}
const solids=[]
for(const w of WALLS){const cut=PLAN.doors.filter(d=>d.k!=='flap'&&d.flat===w.flat&&(w.flat?Math.abs(d.z-w.a[1])<.01&&d.x>w.x0&&d.x<w.x1:Math.abs(d.x-w.a[0])<.01&&d.z>w.z0&&d.z<w.z1)).sort((p,q)=>w.flat?p.x-q.x:p.z-q.z);let from=w.flat?w.x0:w.z0;for(const d of [...cut,null]){const to=d?(w.flat?d.x:d.z)-d.w/2:w.flat?w.x1:w.z1;solids.push(w.flat?{x0:from,x1:to,z0:w.z0,z1:w.z1,flat:true,t:w.t}:{x0:w.x0,x1:w.x1,z0:from,z1:to,flat:false,t:w.t});if(d)from=(w.flat?d.x:d.z)+d.w/2}}
// what stands too close to a wall is moved off it, so nothing is ever stuck in one
for(const t of THINGS)if(!t.small)for(let k=0;k<3;k++)for(const s of solids){const b=boxOf(t.n,t.x,t.z,t.q),m=[s.x1-b.x0,b.x1-s.x0,s.z1-b.z0,b.z1-s.z0].map(v=>v+.012);if(Math.min(...m)<=.012)continue;const i=m.indexOf(Math.min(...m));if(i===0)t.x+=m[0];if(i===1)t.x-=m[1];if(i===2)t.z+=m[2];if(i===3)t.z-=m[3]}
const STUBS=[{x0:12.15,x1:12.78,z0:23.4,z1:23.8},{x0:43.22,x1:43.85,z0:23.4,z1:23.8}] // the counter's ends
// a lookup of a quarter metre: 1 wall, 2 something standing there
const CELL=.25,GX=WORLD.x0,GZ=WORLD.z0,GW=(WORLD.x1-GX)/CELL,GH=(WORLD.z1-GZ)/CELL
const blockers=[...solids.map(s=>({...s,wall:true})),...STUBS,...THINGS.filter(t=>!t.small&&t.n!=='truck').map(t=>boxOf(t.n,t.x,t.z,t.q))]
const buckets=new Map;for(const b of blockers)for(let i=Math.floor(b.x0/2);i<=Math.floor(b.x1/2);i++)for(let j=Math.floor(b.z0/2);j<=Math.floor(b.z1/2);j++){const k=i*1000+j;buckets.has(k)?buckets.get(k).push(b):buckets.set(k,[b])}
function blocked(x,z,r=0,wallsOnly){if(x<GX+.3||z<GZ+.3||x>WORLD.x1-.3||z>WORLD.z1-.3)return true;for(let i=Math.floor((x-r)/2);i<=Math.floor((x+r)/2);i++)for(let j=Math.floor((z-r)/2);j<=Math.floor((z+r)/2);j++){const l=buckets.get(i*1000+j);if(l)for(const s of l)if((!wallsOnly||s.wall)&&x>s.x0-r&&x<s.x1+r&&z>s.z0-r&&z<s.z1+r)return true}return false}

// ---- the sheet: ink on paper
const SHEET={W:3072,H:2100,x0:-6,z0:-4.4,span:68,per:3072/68}
const toSheet=(x,z)=>[(x-SHEET.x0)*SHEET.per,(z-SHEET.z0)*SHEET.per]
function drawPlan(){const c=document.createElement('canvas');c.width=SHEET.W;c.height=SHEET.H;const g=c.getContext('2d',{willReadFrequently:true}),k=SHEET.per,col=n=>'#'+INK[n].toString(16).padStart(6,'0');let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,wob=a=>(rnd()-.5)*a
 g.fillStyle=col('cream');g.fillRect(0,0,c.width,c.height);const T=col('teal'),cr=col('cream');g.fillStyle=g.strokeStyle=T;g.lineCap='butt';g.lineJoin='miter'
 const P=toSheet,cutBox=(x0,z0,x1,z1,w=2.4)=>{const [a,b]=P(x0,z0),[e,d]=P(x1,z1);g.beginPath();g.moveTo(a+wob(w),b+wob(w));g.lineTo((a+e)/2,b+wob(w));g.lineTo(e+wob(w),b+wob(w));g.lineTo(e+wob(w),d+wob(w));g.lineTo((a+e)/2,d+wob(w));g.lineTo(a+wob(w),d+wob(w));g.closePath();g.fill()},line=(p,w)=>{g.lineWidth=w;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](...P(...q)));g.stroke()},dot=(x,z,r)=>{const [a,b]=P(x,z);g.beginPath();g.arc(a,b,r*k,0,7);g.fill()}
 // kerb, road marks and the yard's hatching
 line([[-6,41.2],[62,41.2]],5);for(const s of solids){const o=s.t>.28;cutBox(s.x0-(s.flat?0:o?.06:.03),s.z0-(s.flat?o?.06:.03:0),s.x1+(s.flat?0:o?.06:.03),s.z1+(s.flat?o?.06:.03:0))}
 for(const w of PLAN.windows){const L=w.w/2;g.fillStyle=cr;w.flat?cutBox(w.x-L,w.z-.42,w.x+L,w.z+.42):cutBox(w.x-.42,w.z-L,w.x+.42,w.z+L);g.fillStyle=T;for(const o of [-.26,0,.26])w.flat?line([[w.x-L,w.z+o],[w.x+L,w.z+o]],3.4):line([[w.x+o,w.z-L],[w.x+o,w.z+L]],3.4)}
 for(const d of PLAN.doors){const {x,z,w,k:kind,flat}=d,sw=d.swing||1;if(kind==='open'||kind==='vault')continue;if(kind==='roller'){for(let i=0;i<5;i++)line([[x-w/2,z-.24+i*.12],[x+w/2,z-.24+i*.12]],2.6);continue}
  const leaf=(hx,hz,dir,len)=>{const [a,b]=P(hx,hz),r=len*k;let a0,a1;if(flat){a0=dir>0?0:Math.PI;a1=sw>0?Q:-Q}else{a0=dir>0?Q:-Q;a1=sw>0?0:Math.PI}let e=a1-a0;while(e>Math.PI)e-=2*Math.PI;while(e<-Math.PI)e+=2*Math.PI;g.lineWidth=2.6;g.beginPath();g.arc(a,b,r,a0,a0+e,e<0);g.stroke();g.lineWidth=kind[0]==='s'?9:5.5;g.beginPath();g.moveTo(a,b);g.lineTo(a+Math.cos(a1)*r,b+Math.sin(a1)*r);g.stroke()}
  if(w>1.5)for(const s of [-1,1])flat?leaf(x+s*w/2,z,-s,w/2):leaf(x,z+s*w/2,-s,w/2);else flat?leaf(x-w/2,z,1,w):leaf(x,z-w/2,1,w)}
 for(const s of STUBS)cutBox(s.x0,s.z0,s.x1,s.z1)
 // the vault: a thick round shell with bolts and a wheel
 {const [x,y]=P(46,4),R=3.05*k;g.fillStyle=cr;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.fillStyle=T;g.lineWidth=.62*k;g.beginPath();g.arc(x,y,R,0,7);g.stroke();g.fillStyle=cr;for(let i=0;i<18;i++){const a=i/18*6.283+.1;g.beginPath();g.arc(x+Math.cos(a)*R,y+Math.sin(a)*R,.14*k,0,7);g.fill()}g.lineWidth=4;for(const r of [2.2,2.02]){g.beginPath();g.arc(x,y,r*k,0,7);g.stroke()}g.lineWidth=.2*k;g.beginPath();g.arc(x,y,.7*k,0,7);g.stroke();for(let i=0;i<8;i++){const a=i/8*6.283;g.lineWidth=.17*k;g.beginPath();g.moveTo(x+Math.cos(a)*.2*k,y+Math.sin(a)*.2*k);g.lineTo(x+Math.cos(a)*1.45*k,y+Math.sin(a)*1.45*k);g.stroke()}g.fillStyle=T;g.beginPath();g.arc(x,y,.36*k,0,7);g.fill();g.fillStyle=cr;g.beginPath();g.arc(x,y,.13*k,0,7);g.fill();g.fillStyle=T}
 // everything that stands in the rooms, each with its own sign
 const van=(x,z,flip)=>{const s=flip?-1:1,b=(a,b,c,d)=>cutBox(Math.min(x+s*a,x+s*c),z+b,Math.max(x+s*a,x+s*c),z+d);b(-2.7,-1.1,1.3,1.1);b(1.42,-.95,2.7,.95);g.fillStyle=cr;b(1.75,-.72,2.2,.72);g.fillStyle=T;for(const u of [-1.7,2.05])for(const v of [-1.2,1.2])b(u-.4,v-.12,u+.4,v+.12)}
 for(const t of THINGS){if(t.small||t.y||t.n==='post')continue;const b=boxOf(t.n,t.x,t.z,t.q),X=t.x,Z=t.z,v=[[0,1],[1,0],[0,-1],[-1,0]][((Math.round(t.q)%4)+4)%4],u=[v[1],-v[0]],R=(a,b,c,d,w)=>{const p=[X+u[0]*a+v[0]*b,Z+u[1]*a+v[1]*b],q=[X+u[0]*c+v[0]*d,Z+u[1]*c+v[1]*d];cutBox(Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),w)},[w,d]=FOOT[t.n],inn=f=>{g.fillStyle=cr;f();g.fillStyle=T}
  if(t.n==='plant'){const [a,b]=P(X,Z);g.beginPath();for(let i=0;i<14;i++){const q=i/14*6.283,r=(i%2?.18:.38)*k;g.lineTo(a+Math.cos(q)*r,b+Math.sin(q)*r)}g.fill()}
  else if(t.n==='chair'||t.n==='stool')R(-.21,-.2,.21,.2)
  else if(['column','stanchion','coats','bin','cooler','tank'].includes(t.n)){dot(X,Z,w/2);if(w>.6)inn(()=>dot(X,Z,w/2-.12))}
  else if(t.n==='car')van(X,Z,t.q===3)
  else if(t.n==='counter'){R(-1,-.12,1,.3);R(-.06,-.75,.06,.3);inn(()=>R(-.92,.02,.92,.18,1))}
  else if(t.n==='shelf'||t.n==='boxes'||t.n==='sorter'||t.n==='bookcase'||t.n==='locker'){R(-w/2,-d/2,w/2,d/2);inn(()=>{for(let i=0;i<3;i++)R(-w/2+.08+i*(w-.08)/3,-d/2+.1,-w/2+(i+1)*(w-.08)/3,d/2-.1,1)})}
  else if(t.n==='stall'){for(const a of [-w/2,w/2])R(a-.04,-d/2,a+.04,d/2);R(-.2,-d/2+.05,.2,-d/2+.25);dot(X-v[0]*.32,Z-v[1]*.32,.22);inn(()=>dot(X-v[0]*.32,Z-v[1]*.32,.12))}
  else if(t.n==='ladder'){for(let i=0;i<5;i++)R(-.3,-.8+i*.36,.3,-.68+i*.36);R(-.36,-.9,-.28,.9);R(.28,-.9,.36,.9)}
  else if(t.n==='monitors'){R(-w/2,-d/2,w/2,d/2);inn(()=>{for(let i=0;i<3;i++)R(-1.15+i*.8,-.32,-.55+i*.8,.12,1)})}
  else if(t.n==='sofa'){R(-w/2,-d/2,w/2,d/2);inn(()=>{for(const s of [0,1])R(-w/2+.16+s*(w/2-.12),-d/2+.26,-.03+s*(w/2-.13),d/2-.06,1)})}
  else if(t.n==='boiler'){dot(X-.35,Z,.72);R(0,-.4,1,.4);inn(()=>{dot(X-.35,Z,.5)});dot(X-.35,Z,.2)}
  else if(t.n==='crates'||t.n==='crate'||t.n==='mailsack'){R(-w/2,-d/2,w/2,d/2);g.strokeStyle=cr;line([[b.x0+.1,b.z0+.1],[b.x1-.1,b.z1-.1]],3.4);line([[b.x1-.1,b.z0+.1],[b.x0+.1,b.z1-.1]],3.4);g.strokeStyle=T}
  else R(-w/2,-d/2,w/2,d/2)}
 drawPlan.more={van:back=>{if(!back){van(PLAN.truck[0],40.95,true);return}const [a,b]=P(...PLAN.backTruck);g.save();g.translate(a,b);g.rotate(Q);g.translate(-a,-b);van(PLAN.backTruck[0],PLAN.backTruck[1],true);g.restore()},cams:()=>{
 // cameras with their view in printed dots
 for(const [x,z,q] of PLAN.cameras){const a=q*Q,[p,o]=P(x,z);g.save();g.translate(p,o);g.rotate(a);g.fillRect(-.1*k,-.3*k,.16*k,.6*k);g.rotate(.0);g.fillRect(.2*k,-.24*k,.78*k,.48*k);g.fillRect(.96*k,-.15*k,.2*k,.3*k);g.restore();const S=.40;for(let j=-17;j<18;j++)for(let i=-17;i<18;i++){const X=x+(i+(j&1)*.5)*S+wob(.03),Z=z+j*S*.87+wob(.03),r=Math.hypot(X-x,Z-z);let t=Math.atan2(Z-z,X-x)-a;t=Math.atan2(Math.sin(t),Math.cos(t))+a;if(r<1.5||r>6.4||Math.abs(t-a)>.42||blocked(X,Z,.12))continue;let see=true;for(let s=.5;s<r;s+=.2)if(blocked(x+Math.cos(t)*s,z+Math.sin(t)*s,0,true)){see=false;break}if(!see)continue;const [u,v]=P(X,Z);g.beginPath();g.arc(u,v,(.17-.013*r)*k,0,7);g.fill()}}}}
 // worn ink: small bites out of every dark edge
 const d=g.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<52000;i++){const x=rnd()*c.width|0,y=rnd()*c.height|0,o=(y*c.width+x)*4;if(a[o]<90){const n=rnd()<.2?2:1;for(let u=0;u<n;u++)for(let v=0;v<n;v++){const w=o+(v*c.width+u)*4;a[w]=205;a[w+1]=188;a[w+2]=150}}else if(rnd()<.4){a[o]-=34;a[o+1]-=36;a[o+2]-=34}}g.putImageData(d,0,0)
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t}
