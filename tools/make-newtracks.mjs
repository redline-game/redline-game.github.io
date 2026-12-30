// The circuits of the seven far worlds are written as pieces (see PIECES in src/game/mytrack.js) and turned into the same data as the hand-made ones.  node tools/make-newtracks.mjs   -> src/world/newtracks.js
import {writeFileSync} from 'node:fs';import {build} from '../src/game/mytrack.js';
// place 0 starts 5 m above the ground, place 6 starts 9 m above it
const T=[
 ['jungle','Emerald Run','jungle',6,'xRSjRsHylqRrDRwyS','single','Climb above the trees, roll through a corkscrew and drop back down to the river.'],
 ['dunes','Golden Dunes','dunes',6,'aRBCwymLrwBr','single','Ride the sand wall, float over the waves and fly from one dune to the next.'],
 ['salt','Mirror Flats','salt',0,'mLrSloLrklcLSlS','single','White salt and thin water as flat as glass. Fast from start to end.'],
 ['toxic','Toxic Marsh','toxic',0,'bCSTylnRsekCrjyl','steel','Steel roads over glowing green pools, a leaning loop and a dark tunnel.'],
 ['moon','Lunar Rim','moon',6,'fRSkRWRlmRSORl','steel','Craters below, Earth above. A stretch upside down, twin wings and a giant loop.'],
 ['aurora','Aurora Ridge','aurora',6,'itoyhRlDCljCSfl','single','Ice and giant crystals under the northern lights. Keep it straight on the pale patches.'],
 ['reef','Sunken Reef','deep',6,'wlzLrQtoLTrsxLl','single','A road on the sea floor. Two turns down, a double corkscrew, and two turns back up.'],
 // eight more worlds with two tracks each. The layouts were found by tools/find-layouts.mjs. like: whose road, walls and mountains it uses, wx: its own light
 ['lions','Lion Plains','savanna',6,'SrCwLChCrolLjBRB','single','Long bends through golden grass, waves in the road and one big loop.',{wx:'savanna'}],
 ['acacia','Acacia Sunset','savanna',6,'mrCREBrhBcLnB','twin','A giant jump into the evening sun, then a double loop between the trees.',{wx:'sunset',like:'lions'}],
 ['tulip','Tulip Mile','tulip',0,'ABCwLWuCjLRLSBuv','single','Flowers in every colour and a road as flat as water. Flat out until the twin wings.',{wx:'fields'}],
 ['mills','Windmill Way','tulip',0,'GlolLdBzyrxr','single','Wrecking balls, two spirals and windmills that turn in the evening light.',{wx:'evening',like:'tulip'}],
 ['bamboo','Bamboo Pass','bamboo',6,'dLrjtqrLTyrhRLr','pile','Tight turns between tall bamboo, with stone lanterns along the way.',{wx:'bamboo'}],
 ['mist','Lantern Night','bamboo',6,'HrlolktlbyRntr','pile','The bamboo forest after dark. Follow the lanterns up the wall and round the loop.',{wx:'lantern',like:'bamboo'}],
 ['glowcap','Glowcap Hollow','fungi',6,'QyRjBBxRDlr','single','Mushrooms as tall as houses light the way down one very big drop.',{wx:'fungi'}],
 ['spores','Spore Garden','fungi',6,'GLyOlBwyRaCCt','single','A giant loop over glowing caps, and a wall to ride above the river.',{wx:'spore',like:'glowcap'}],
 ['cavern','Crystal Cavern','cave',6,'hRuDuyjuyflTr','single','Under the ground: a drop into the dark, a stretch upside down and violet crystals all around.',{wx:'cave'}],
 ['shaft','Amber Mine','cave',6,'xtcunyDtvTy','single','Tight turns past amber as big as trees, a spiral up and a long fall.',{wx:'amber',like:'cavern'}],
 ['mars','Red Planet','mars',6,'mRhRBHBLOvSBC','steel','A giant jump over a crater and a giant loop on another world.',{wx:'mars'}],
 ['phobos','Two Moons','mars',6,'WtteCCPLjtR','steel','Mars at night, with two moons, twin wings and a leaning loop.',{wx:'phobos',like:'mars'}],
 ['sugar','Sugar Drop','candy',0,'klLwvorLEllqRR','single','Bumps, waves and a loop on a road between lollipops and candy canes.',{wx:'candy'}],
 ['lolly','Lollipop Lane','candy',0,'jLLolyArRQtcC','single','Pink clouds in the evening, a double corkscrew and two kinds of loop.',{wx:'sherbet',like:'sugar'}],
 ['marble','Marble Coast','marble',6,'SyrtblBlaCjyCkl','single','White cliffs, a blue sea and two walls to ride past the old temples.',{wx:'marble'}],
 ['olive','Olive Hills','marble',6,'jynLvtdLeRRhuyR','single','Hairpin after hairpin down to the sea, with a leaning loop in the middle.',{wx:'evening',like:'marble'}],
 // the experiments: very short, very long, very narrow, very wide, very steep. w: half the width of the road (8.5 is normal), laps: 2 is normal
 ['pocket','Pocket Rocket','salt',0,'kuRu','single','The shortest lap of all. Five of them, and no time to breathe.',{wx:'salt',like:'salt',laps:5}],
 ['needle','The Needle','jungle',6,'jLhrudlvLkRnu','single','A road hardly wider than two cars, high over the jungle. Passing takes nerve.',{wx:'jungle',like:'jungle',w:4.5}],
 ['runway','Mega Highway','mars',0,'mBUuwChvDBCkC','single','A road as wide as a runway. Pick any line you like and never lift.',{wx:'mars',like:'mars',w:13}],
 ['plunge','Cliff Dive','marble',6,'pyyxtxrCyxrtjy','single','Right after the start the road falls off a cliff. Three spirals bring you back up.',{wx:'marble',like:'marble'}],
 ['avalanche','Avalanche','snow',6,'jtLKRrFttnRrC','single','One long climb to the top, then a ski slope all the way down.',{wx:'snow',like:'frost'}],
 ['coaster','Roller Coaster','candy',0,'qRCNCoyNrlL','single','Six big hills that leave your stomach behind, a corkscrew and a loop.',{wx:'candy',like:'sugar'}],
 ['leap','Cloud Hopper','sky',6,'jLUBtmCRUrl','single','More air than road. Four jumps from cloud to cloud, two of them the longest in the game.',{wx:'cloud',like:'cloud'}],
 ['flip','Upside Moon','moon',6,'qtLfrQCfCOtR','steel','Two stretches upside down, three corkscrews and a giant loop. Which way was up again?',{wx:'moon',like:'moon'}],
 ['knot','Neon Knot','',0,'xrDthlLnLzLCyhr','single','A road tied in knots. It crosses over and under itself between the towers.',{wx:'neon',like:'neon',neon:'city'}],
 ['marathon','The Long Way','dunes',6,'WCmyljCyDLqBBnlroRRftwByQrykrBhLt','single','Almost eight kilometres in one single lap, with a bit of everything.',{wx:'dunes',like:'dunes',laps:1}]];
const n3=v=>+v.toFixed(3),out=[];T.forEach(([id,name,theme,place,parts,cols,text,more={}],i)=>{const b=build({name,place,laps:more.laps||2,parts,w:more.w});if(b.bad)throw Error(id+' '+b.bad);const d=b.d;out.push({id,name,laps:2,own:1,...more,cols,masts:1,...(theme?{theme}:{}),text,seed:4.3+i*2.7,lap:Math.round(b.r.len),at0:d.at0,on:d.on,c:d.c.map(a=>a.map(n3)),hz:{A:d.hz.A.map(a=>a.map(n3)),G:d.hz.G.map(([L,y,q])=>[n3(L),n3(y),q.map(([a,e,v,k])=>[n3(a),n3(e),n3(v),k])])}});console.log(id,Math.round(b.r.len),'m')});
writeFileSync('src/world/newtracks.js','// Circuits of the far worlds, written by tools/make-newtracks.mjs\nexport const FAR_TRACKS='+JSON.stringify(out)+';\n');
