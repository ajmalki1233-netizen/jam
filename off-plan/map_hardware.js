'use strict'
// Pruitt Hardware, the first job: a corner shop with a timber yard beside it, one watchman, and the takings of the week in an old safe in the back office
MAPS.hardware=()=>{const W=32,H=23
return build({price:.35,rate:.42,loads:2,seed:7,even:1,police:150,goalName:'the safe',
ways:{front:['Shop door'],side:['Alley door','A key under the paint cans','Stockroom door unlocked. Start in the alley'],back:['Timber yard','A gap in the yard fence','Start among the planks, the yard door is open'],roof:['Loft over the saws','A loose skylight','Start inside, in the saw shop']},
levels:[{name:'Pruitt Hardware',w:W,h:H,rooms:{
 stock:['Stockroom','brick',3.5,[0,0,9,9]],saws:['Saw shop','brick',3.5,[9,0,19,9]],office:['Back office','plain',3.5,[19,0,32,6]],passage:['Passage','plain',3.5,[19,6,27,11]],wc:['Washroom','tile',3.5,[27,6,32,11]],
 shop:['Shop floor','office',4.2,[0,9,19,23]],timber:['Timber yard','out',99,[19,11,32,23]]},
 join:[],
 doors:[D(9.5,23,2.2,'glass',{swing:-1,lock:'night'}),D(4.5,9,1.9,'double',{swing:-1}),D(14,9,2.4,'open'),D(9,4.5,1.9,'open'),D(19,3,1,'door',{swing:1,lock:'staff'}),D(19,8.4,1,'door',{swing:1}),D(23,6,1,'door',{swing:-1,lock:'staff'}),D(27,8.5,1,'door',{swing:1}),D(23,11,1.9,'double',{swing:-1,lock:'staff',way:'back'}),D(19,17,1.9,'double',{swing:-1,lock:'staff',way:'back'}),D(26,23,1.9,'gate',{swing:-1,lock:'staff'}),D(0,6.4,1,'steel',{swing:1,lock:'staff',way:'side'})],
 windows:[[3.4,23,4.2,.6,3.2],[15,23,4.6,.6,3.2],[0,13,1.8,1.045,2.6],[0,19,1.8,1.045,2.6],[14,0,1.8,1.6,2.6,'bars'],[29.5,0,1.8,1.6,2.6,'bars'],[19,13,1.8,1.045,2.6],[19,20.8,1.8,1.045,2.6]],
 cameras:[],
 things({T}){T('oldsafe',31.1,3,3);T('shopcounter',9.4,12.2,0);T('keycutter',5.8,12.2,0);for(const [x,z] of [[4.6,16],[9.4,16],[14.2,16],[4.6,19.4],[14.2,19.4]])T('island',x,z,0);T('paintpile',9.4,19.4,0);T('knifecase',13.4,12.2,0);T('weathervane',16.4,21.9,0);T('mower',3.4,22,0);T('ladder',12.4,.55,0);T('sawbench',14.4,5,0);T('sacks',21,21.6,0);T('sacks',22.8,21.6,1);T('lumber',30.9,14.4,3);T('lumber',30.9,18.6,3);T('lumber',22.6,16.6,1);T('lumber',26.4,16.6,3);T('crates',29.6,22,0)},
 fill:{stock:'backstock',saws:'sawshop',office:'backoffice',passage:'passageway',wc:'washroom',shop:'hardware'}}],
foot:{knifecase:[1.34,.62,1.1],weathervane:[.66,.64,1.58],paintwall:[1.66,.48,2.24],paintpile:[1.24,1.24,1.62],toolwall:[1.9,.5,2.1],nailbins:[1.66,.68,2],lumber:[3.3,.82,2.2],sacks:[1.3,.92,1.0],keycutter:[1.12,.6,1.95],ladders:[1.5,.6,2.5],mower:[2.1,1.0,.95],sawbench:[1.86,1.22,1.25],brooms:[1.24,.62,1.65],reels:[1.7,.5,1.8],plumbing:[1.62,.84,1.95],island:[2.22,.86,1.58],shopcounter:[3.18,.86,1.05],oldsafe:[1.3,.84,1.8]},
fillers:{
 hardware:F=>{F.wall('paintwall',4);F.wall('toolwall',3);F.wall('nailbins',2);F.wall('plumbing',2);F.wall('reels',1);F.wall('ladders',1);F.wall('brooms',2);F.wall('mower',1);F.wall('sacks',1)},
 backstock:F=>{F.wall('shelf',4);F.wall('crates',3);F.wall('sacks',2);F.wall('paintwall',1);F.mid('crates',30);F.wall('crate',2);F.wall('ladders',1)},
 sawshop:F=>{F.wall('lumber',2);F.wall('toolwall',1);F.wall('worktable',2);F.wall('sacks',1);F.wall('bucket',2);F.wall('ladders',1);F.wall('brooms',1)},
 backoffice:F=>{F.mid('desk',40);F.wall('cabinet',4,{run:1});F.wall('coats');F.wall('shelf',2);F.wall('sofa');F.wall('cooler');F.wall('plant')},
 passageway:F=>{F.wall('crates',1);F.wall('coats');F.wall('brooms',1);F.wall('shelf',1)},
 washroom:F=>{F.wall('stall',1);F.wall('basins',1);F.wall('bucket')}},
cast:{pruitt:['elder','bald',{body:'portly',suit:'mustard',extra:'tache',dye:'grey'}],son:['young','part',{suit:'sea',dye:'ginger'}],clerk2:['gaunt','slick',{suit:'charcoal',extra:'glasses'}],lady1:['lady','curl',{body:'dress',suit:'mustard',extra:'pillbox',dye:'brown'}],gent1:['boxer','part',{suit:'mustard',hat:'fedora'}],gent2:['elder','bald',{suit:'sea',extra:'glasses',dye:'grey'}]},
night:[
 ['guard',{name:'Walt',who:'walt',keys:'staff',path:[[12,14.2],[2,14.2],[4.5,7],[14,2.6],[14,7.4],[12,21]]}],
 ['guard',{name:'Clyde',who:'clyde',path:[[-4,20],[-4,-4],[34,-4],[24.4,14]]}]],
day:[
 ['civ',{name:'old Pruitt',who:'pruitt',staff:1,path:[[9.4,11.2,0,14],[22,4,0,7]]}],
 ['civ',{name:"Pruitt's son",who:'son',staff:1,path:[[14.4,6.4,Math.PI,12],[24.4,13.4,0,8]]}],
 ['civ',{name:'the clerk',who:'clerk2',staff:1,path:[[7,14,0,9],[2,17.6,-Q,8]]}],
 ['civ',{name:'a customer',who:'lady1',path:[[7,17.8,0,9],[12,17.8,0,8]]}],['civ',{name:'a customer',who:'gent1',path:[[17,14.2,Q,10],[17,21,Q,7]]}],['civ',{name:'a customer',who:'gent2',path:[[24.4,18,-Q,10],[24.4,21,0,6]]}],
 ['civ',{name:'a passer-by',who:'doctor',path:[[-6,24.6],[34,24.6]]}],['civ',{name:'a passer-by',who:'singer',path:[[28,25.2],[2,25.2]]}]],
plan:{start:[9.5,25.6],truck:[5.9,28.4],posts:[[2,25.2],[13.6,25.2],[22.2,25.2],[29.6,25.2],[-4,11.5],[10,-6],[20.5,-6]]},
public:['street','alley','court','shop','timber'],plates:['shop'],guarded:['office'],keyRoom:'office',
floors:{shop:'boards',office:'boards',passage:'boards',timber:'concrete'},sun:['street','shop'],
dress(){signAt('Pruitt Hardware',9.5,23.32,0,3.75,7.4,1.0,{bg:'red',lit:1});signAt('Timber',26,23.2,0,3.0,3.0,.7,{bg:'red',lit:1});signAt('Office',19,9.4,3,2.6,1.1,.3)},
say:{alarm:'Somebody has pressed the silent alarm',boxes:'',steel:'Steel',night:'One watchman inside, one on the street. 15% more in every bag',day:'The owner, two clerks and some customers. No guards at all'},
late(){return{tool:{is:['powerdrill',14.1,.94,5.32,.5],say:'Take the drill',got:'That will go through the old safe',need:'You need a drill. There is one in the saw shop'},fuses:[[19.16,10.2,1,['shop','saws','stock'],'the shop'],[26.84,7.2,3,['office','passage','wc'],'the office side']],entry:{side:[-3.2,6.6],back:[28.6,20.6,Math.PI],roof:[12.4,2,Math.PI]},vault:{x:29.2,z:1.4,room:'office'},phones:[[26,2]],publicPhone:[2.4,10.4],tills:[[8.6,12.25,2,1.02]],marks:{ask:[[9.5,17],[25,3],[25,16]],keys:[['staff key: Walt',9.5,14],['telephone',25.6,2]]},join:[['timber','court',32,11,32,23]],hangIn:['shop','office']}}})}
