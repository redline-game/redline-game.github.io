// What makes each circuit its own place: road surface, barriers, far mountains, hill colours and how the light changes during a race.
// Only colours and shared scanned textures, so none of this costs drawing time.
const J=l=>`{vec2 q=vec2(vR.x/${l.toFixed(2)},(vR.y+8.5)/5.7);vec2 e=abs(fract(q)-.5)*vec2(${l.toFixed(2)},5.7);float j=max(smoothstep(${(l/2-.09).toFixed(2)},${(l/2-.03).toFixed(2)},e.x),smoothstep(2.77,2.82,e.y));float t=fract(sin(dot(floor(q),vec2(12.99,78.23)))*43758.5);B*=(.88+.22*t)*(1.-.5*j);}`;
// tex: a second scanned texture for the surface (s metres per repeat). In the code B is the surface colour, big and at come from the road shader. line: paint colour. wear: how much tyre marks darken it
export const SURF={
 skyline:{code:'B=vec3(dot(B,vec3(.34)))*vec3(.70,.80,1.16);',line:[.60,.55,.78]},
 lagoon:{tex:'concrete_c',s:5,code:'B=S*vec3(1.02,.94,.80);'+J(9),line:[.30,.62,.64],wear:.6},
 twins:{code:'B=vec3(dot(B,vec3(.34)))*vec3(.74,.73,.80);{float lf=texture2D(nT,vR*vec2(1.7,1.9)/64.*4.).g,ed=smoothstep(4.6,8.4,at)*.16;float k=smoothstep(.70,.76,lf+ed);B=mix(B,mix(vec3(.50,.20,.05),vec3(.62,.38,.08),fract(lf*37.)),k*.85);}',line:[.72,.68,.58]},
 docks:{tex:'concrete_c',s:4.4,code:'B=S*vec3(.80,.82,.90);'+J(7.5)+'B*=1.-.35*smoothstep(.60,.72,big);',line:[.74,.73,.76],wear:1.1},
 works:{code:'B=vec3(dot(B,vec3(.34)))*vec3(.52,.53,.60);{float o=smoothstep(.56,.70,texture2D(nT,vR*vec2(.16,.3)/64.*3.+.3).g);B*=1.-.45*o;}{vec2 c=vec2(floor(vR.x/27.),0.);float h=fract(sin(c.x*91.7)*43758.5);vec2 q=vec2(mod(vR.x,27.)-13.5,vR.y-(h-.5)*9.);float w=2.2+3.*fract(h*7.),pl=smoothstep(w+.05,w-.05,abs(q.x))*smoothstep(1.35,1.27,abs(q.y));B*=1.-.30*pl;}',line:[.70,.68,.72]},
 crown:{code:'B=vec3(dot(B,vec3(.34)))*vec3(1.02,.84,1.10);{float lf=texture2D(nT,vR*vec2(2.1,2.3)/64.*4.+.2).g,ed=smoothstep(5.2,8.5,at)*.18;float k=smoothstep(.71,.77,lf+ed);B=mix(B,vec3(.72,.40,.56),k*.8);}',line:[.80,.72,.80]},
 pier:{tex:'planks_c',s:3.2,code:'{float bd=floor(vR.x/.42),f=fract(vR.x/.42),t=fract(sin(bd*17.31)*43758.5);float fw=clamp(1.5-fwidth(vR.x)*4.,0.,1.);B=S*vec3(1.02,.96,1.0)*mix(.9,(.66+.55*t)*(1.-.75*smoothstep(.40,.47,abs(f-.5))),fw);B*=1.-.22*smoothstep(.45,.7,big);}',swap:1,line:[.55,.53,.60],wear:.4},
 foundry:{code:'{float g=dot(B,vec3(.34));vec2 p=vR*1.5;vec2 c=fract(p)-.5;float dir=mod(floor(p.x)+floor(p.y),2.);vec2 d=dir>.5?vec2(c.x+c.y,c.x-c.y):vec2(c.x-c.y,c.x+c.y);float fw=fwidth(vR.x)*1.5;float tr=smoothstep(.12,.07,abs(d.y)*.7)*smoothstep(.36,.30,abs(d.x)*.7)*clamp(1.4-fw*2.,0.,1.);B=(vec3(.17,.18,.215)+g*.55)*(1.+.55*tr);float sm=smoothstep(.47,.5,abs(fract(vR.x/12.)-.5));B*=1.-.55*sm;B=mix(B,vec3(.23,.135,.12),smoothstep(.60,.74,texture2D(nT,vR*vec2(.22,.4)/64.*3.).g)*.45);}',line:[.66,.64,.70],wear:.5},
 jungle:{grit:[.06,.05,.03],code:'B=vec3(dot(B,vec3(.34)))*vec3(.70,.74,.66);',line:[.72,.72,.62]},
 dunes:{code:'B=vec3(dot(B,vec3(.34)))*vec3(.90,.84,.78);',grit:[.24,.15,.09],line:[.80,.74,.62]},
 salt:{tex:'concrete_c',s:5,code:'B=S*vec3(.62,.66,.74);'+J(9),line:[.90,.90,.94],wear:.8},
 toxic:{code:'{float g=dot(B,vec3(.34));vec2 c=vec2(fract(vR.x/6.),fract((vR.y+8.5)/4.25));float e=max(smoothstep(.485,.497,abs(c.x-.5)),smoothstep(.482,.496,abs(c.y-.5)));B=(vec3(.15,.17,.15)+g*.5)*(1.-.55*e);B=mix(B,vec3(.20,.145,.09),smoothstep(.60,.76,texture2D(nT,vR*vec2(.22,.4)/64.*3.).g)*.5);}',line:[.62,.78,.42],wear:.5},
 moon:{tex:'concrete_c',s:4.6,code:'B=vec3(dot(S,vec3(.34)))*vec3(.52,.53,.57);'+J(8),line:[.86,.86,.92],wear:.7},
 aurora:{code:'B=vec3(dot(B,vec3(.34)))*vec3(.60,.74,.94);',line:[.66,.80,.90]},
 reef:{tex:'paving_c',s:5.2,code:'B=mix(vec3(dot(S,vec3(.34))),S,.2)*vec3(.62,.78,.80);',line:[.62,.80,.80],wear:.4},
 cloud:{tex:'paving_c',s:5.6,code:'B=mix(vec3(dot(S,vec3(.34))),S,.25)*vec3(1.22,1.16,1.34);',line:[.86,.80,.92],wear:.6},
 // the eight worlds that came later. A second track in the same place has like: 'lions' and shares all this
 lions:{code:'B=vec3(dot(B,vec3(.34)))*vec3(.80,.77,.73);',grit:[.20,.145,.085],line:[.84,.76,.58]},
 tulip:{code:'B=vec3(dot(B,vec3(.34)))*vec3(.66,.67,.72);',line:[.86,.85,.82]},
 bamboo:{tex:'paving_c',s:4.8,code:'B=mix(vec3(dot(S,vec3(.34))),S,.3)*vec3(.44,.455,.42);',line:[.74,.72,.60],wear:.7},
 glowcap:{code:'B=vec3(dot(B,vec3(.34)))*vec3(.50,.56,.74);',line:[.34,.92,.86],wear:.6},
 cavern:{code:'{float g=dot(B,vec3(.34));vec2 c=vec2(fract(vR.x/6.),fract((vR.y+8.5)/4.25));float e=max(smoothstep(.485,.497,abs(c.x-.5)),smoothstep(.482,.496,abs(c.y-.5)));B=(vec3(.15,.145,.18)+g*.5)*(1.-.5*e);B=mix(B,vec3(.17,.12,.12),smoothstep(.62,.78,texture2D(nT,vR*vec2(.22,.4)/64.*3.).g)*.45);}',line:[.80,.76,.90],wear:.5},
 mars:{tex:'concrete_c',s:4.8,code:'B=vec3(dot(S,vec3(.34)))*vec3(.74,.60,.54);'+J(8),line:[.92,.86,.80],wear:.8},
 sugar:{code:'B=mix(vec3(dot(B,vec3(.34))),vec3(.30),.45)*vec3(1.40,1.02,1.22);',line:[.96,.92,.94],wear:.5},
 marble:{code:'B=vec3(dot(B,vec3(.34)))*vec3(.84,.83,.84);',grit:[.15,.135,.11],line:[.80,.79,.76]}
};
// walls and pillars. tex: scanned texture, col: tint, stripe: second colour of a painted barrier
export const WALL={
 skyline:{col:[.42,.46,.54]},lagoon:{col:[1.22,1.18,1.10]},twins:{tex:'stonewall_c',col:[.95,.93,.92]},docks:{col:[1.12,1.12,1.14],stripe:[.86,.13,.15]},
 works:{col:[.66,.72,.86],stripe:[.30,.31,.40]},crown:{col:[1.12,.98,1.08]},pier:{col:[.95,.92,1.02]},foundry:{col:[.44,.45,.55],stripe:[.60,.58,.64]},jungle:{tex:'stonewall_c',col:[.78,.84,.70]},dunes:{col:[1.10,.96,.80]},salt:{col:[1.12,1.12,1.14]},toxic:{col:[.44,.48,.42],stripe:[.62,.70,.30]},moon:{tex:'concrete_c',col:[.80,.82,.90]},aurora:{col:[.74,.90,1.06]},reef:{tex:'stonewall_c',col:[.62,.80,.78]},
 lions:{col:[1.02,.98,.90]},tulip:{col:[1.10,1.10,1.08],stripe:[.86,.42,.10]},bamboo:{tex:'stonewall_c',col:[.80,.84,.76]},glowcap:{col:[.52,.56,.76]},cavern:{col:[.52,.50,.64],stripe:[.86,.60,.10]},mars:{col:[1.12,1.02,.96],stripe:[.86,.36,.12]},sugar:{col:[1.15,1.08,1.10]},marble:{tex:'stonewall_c',col:[1.28,1.24,1.14]}};
// far mountains. h: height, turn: which side of the range faces the road, col: shader line that recolours them
export const PEAK={
 skyline:{h:1.25,turn:.6,col:'diffuseColor.rgb=mix(vec3(.10,.10,.17),r*vec3(.70,.72,1.0),smoothstep(400.,1100.,vP.y+n*300.));'},
 lagoon:{h:.30,turn:2.1,y:-70,col:'diffuseColor.rgb=mix(vec3(.10,.17,.12),vec3(.30,.27,.24),smoothstep(.75,.45,N.y))*(.6+n);'},
 twins:{h:.55,turn:3.4,col:'diffuseColor.rgb=mix(mix(vec3(.21,.085,.03),vec3(.26,.16,.05),n),r*vec3(.8,.74,.7),smoothstep(650.,1000.,vP.y+n*250.));'},
 docks:{h:.42,turn:4.6,col:'diffuseColor.rgb=mix(vec3(.13,.14,.15),r*.9,smoothstep(300.,700.,vP.y))*(.7+.5*n);'},
 works:{h:.62,turn:1.3,col:'diffuseColor.rgb=mix(vec3(.09,.09,.12),r*vec3(.62,.60,.74),smoothstep(300.,800.,vP.y+n*200.));'},
 crown:{h:.85,turn:5.2,col:'diffuseColor.rgb=mix(mix(vec3(.20,.13,.13),vec3(.13,.17,.11),smoothstep(.35,.6,n)),mix(r,vec3(.90,.88,.90),smoothstep(800.,1100.,vP.y+n*400.)),smoothstep(450.,800.,vP.y+n*300.));'},
 pier:{h:.32,turn:2.8,col:'diffuseColor.rgb=vec3(.07,.08,.12)*(.6+n);'},
 foundry:{h:.70,turn:.2,col:'diffuseColor.rgb=r*vec3(.60,.60,.68);'},
 jungle:{h:.46,turn:1.1,y:-40,col:'diffuseColor.rgb=mix(vec3(.07,.13,.05),vec3(.16,.20,.12),smoothstep(.45,.7,n))*(.7+n);'},
 dunes:{h:.10,turn:.8,y:-60,col:'diffuseColor.rgb=vec3(.52,.33,.19)*(.7+.6*n);'},
 salt:{h:.34,turn:3.1,y:-40,col:'diffuseColor.rgb=mix(vec3(.30,.27,.33),vec3(.70,.70,.76),smoothstep(300.,620.,vP.y+n*260.))*(.7+.5*n);'},
 toxic:{h:.62,turn:.5,col:'diffuseColor.rgb=vec3(.07,.095,.055)*(.6+n);'},
 moon:{h:.34,turn:2.6,y:-70,col:'diffuseColor.rgb=vec3(.34,.34,.355)*(.55+.9*n);'},
 aurora:{h:1.1,turn:4.9,col:'diffuseColor.rgb=mix(vec3(.42,.58,.76),r*vec3(.55,.80,1.15),smoothstep(.66,.40,N.y+n*.2));'},
 lions:{h:.42,turn:2.3,y:-60,col:'diffuseColor.rgb=mix(vec3(.30,.21,.13),vec3(.42,.31,.20),smoothstep(.4,.7,n))*(.7+.5*n);'},
 bamboo:{h:.62,turn:3.7,y:-30,col:'diffuseColor.rgb=mix(vec3(.09,.15,.09),vec3(.22,.27,.22),smoothstep(500.,900.,vP.y+n*250.))*(.7+n);'},
 glowcap:{h:.60,turn:1.7,col:'diffuseColor.rgb=vec3(.045,.06,.11)*(.6+n);'},
 mars:{h:.50,turn:5.6,y:-40,col:'{float bd=fract(vP.y*.010+n*1.1);diffuseColor.rgb=mix(vec3(.36,.13,.065),vec3(.50,.23,.13),smoothstep(.35,.6,bd))*(.6+.8*n);}'},
 sugar:{h:.42,turn:.9,y:-50,col:'diffuseColor.rgb=mix(vec3(.72,.40,.54),vec3(.92,.86,.88),smoothstep(300.,560.,vP.y+n*220.))*(.8+.35*n);'},
 canyon:{h:.62,turn:1.9},frost:{h:1.15,turn:4.0},caldera:{h:1.0,turn:2.4}};
// tone of the hills: broad patches, darker hollows and a dry rim, so the slopes do not look painted in one colour
export const HILLS='{float w0=texture2D(nT,p*.011/64.*4.).g,w1=texture2D(nT,p*.035/64.*4.+.31).g;g*=mix(vec3(.70,.76,.86),vec3(1.22,1.13,.98),smoothstep(.30,.70,w0));g=mix(g,vec3(dot(g,vec3(.34)))*vec3(1.05,1.03,.92),smoothstep(.54,.70,w1)*.45);g*=.86+.28*smoothstep(.34,.62,texture2D(nT,p*.9/64.).g);}';
// how the light moves on while you race: after `t` seconds the sun is `sun` times as strong, the sky `sky` times as bright and the haze has this colour
export const LIGHT={
 skyline:{t:210,sun:.45,sky:.55,fog:0x2a2a44,night:1},lagoon:{t:200,sun:.80,sky:.86,fog:0xb8786c},twins:{t:200,sun:.78,sky:.86,fog:0xc2a79c},
 docks:{t:190,sun:.68,sky:.74,fog:0x9c6f74},works:{t:200,sun:.45,sky:.6,fog:0x2c2b44,night:1},crown:{t:220,sun:.80,sky:.84,fog:0xb0a9b8},
 pier:{t:200,sun:1.5,sky:1.6,fog:0x141a34},foundry:{t:170,sun:1.7,sky:1.08,fog:0xc4c2ca,den:.62},canyon:{t:210,sun:.82,sky:.84,fog:0xcf9a86},
 frost:{t:200,sun:.72,sky:.86,fog:0xa3b0cc},caldera:{t:210,sun:.6,sky:.7,fog:0x33183f},cloud:{t:210,sun:.82,sky:.84,fog:0xa38a88}};
