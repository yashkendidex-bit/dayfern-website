// Original Dayfern product plates; source files are existing local product captures.
// Run with node examples/v2-product-visuals.mjs from the website root. No network.
import sharp from 'sharp';
import fs from 'node:fs/promises';
const W=1600,H=1000, svg=s=>Buffer.from(s), S=(w,h,k)=>svg('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+k+'</svg>'), png=sharp;
const BLANK={r:0,g:0,b:0,alpha:0};
const p=(n)=>Math.round(n);
function grain(x,y){let n=(x*374761393+y*668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295;}
function bg(mode){
 const pal= [[36,108,166],[65,115,108],[80,102,165]][mode];
 const buf=Buffer.alloc(W*H*3);
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=3){
  const u=x/W,v=y/H;
  const glow=Math.exp(-4.1*((u-(mode===1?.24:.72))**2/.72+(v-.56)**2/.68));
  const upper=Math.exp(-4.0*((u-.17)**2/.60+(v-.18)**2/.54));
  const d=(u*0.49+0.68*v+0.20*Math.sin((u-.12)*3.2))-(mode===1?.79:.74);
  // Thin, polished ribbons of reflected light across the underlying solid.
  const beam=(.09*Math.exp(-d*d/.030)+.24*Math.exp(-d*d/.0016)+.11*Math.exp(-((d+.028)**2)/.00010));
  const shade=Math.max(0,1-1.0*((u-.5)**2+(v-.5)**2));
  const n=(grain(x,y)-.5)*2.3;
  const base=[6+8*upper,12+12*upper,22+17*upper], b=[.31,.37,.49];
  for(let c=0;c<3;c++)buf[i+c]=Math.max(0,Math.min(255,p((base[c]+pal[c]*(b[c]*glow+beam))*shade+n)));
 }
 return sharp(buf,{raw:{width:W,height:H,channels:3}}).png().toBuffer();
}
// A restrained instrument-like field of light wires, interrupted by the actual interface.
function traces(mode){let lines='';const line=['#aad7fa','#a8e1cd','#aec9ff'][mode];
 for(let j=0;j<8;j++){const yy=200+j*20;lines+='<path d="M-60 '+(500+j*25)+' C 280 '+(278+j*12)+' 333 '+yy+' 670 '+(218+j*12)+' S 1275 '+(790+j*14)+' 1720 '+(610+j*11)+'" stroke="'+line+'" stroke-opacity="'+(j===3?.14:.045)+'" stroke-width="'+(j===3?1.3:.8)+'"/>';}
 const stars=[[126,167],[175,831],[1445,816],[1514,301],[314,146],[1316,129],[87,669],[1078,883],[777,114],[542,899]];
 const tic=stars.map(([x,y],i)=>'<path d="M'+(x-3)+' '+y+'h6M'+x+' '+(y-3)+'v6" stroke="'+line+'" opacity="'+(i%3===0?.48:.23)+'" stroke-width=".9"/>').join('');
 return S(W,H,'<g fill="none">'+lines+tic+'</g>');
}
async function imagePart(file,crop,w,h){let im=sharp(file);if(crop)im=im.extract({left:crop[0],top:crop[1],width:crop[2],height:crop[3]});return im.resize(w,h,{fit:'fill',kernel:'lanczos3'}).png().toBuffer();}
async function roundPic(input,w,h,r){return sharp(input).ensureAlpha().composite([{input:S(w,h,'<rect width="'+w+'" height="'+h+'" rx="'+r+'" fill="white"/>'),blend:'dest-in'}]).png().toBuffer();}
async function frame({file,crop,w,h,rad=18,edge=5,angle=0}){const sw=w+edge*2,sh=h+edge*2;
 const rim=S(sw,sh,`<defs><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#e1f1f9"/><stop offset=".18" stop-color="#778a9b"/><stop offset=".45" stop-color="#283644"/><stop offset=".69" stop-color="#657788"/><stop offset="1" stop-color="#192430"/></linearGradient></defs><rect x=".5" y=".5" width="${sw-1}" height="${sh-1}" rx="${rad+edge}" fill="url(#metal)" stroke="#a6b2ba" stroke-opacity=".6"/><rect x="2" y="2" width="${sw-4}" height="${sh-4}" rx="${rad+edge-2}" fill="#111a20"/>`);
 const pic=await roundPic(await imagePart(file,crop,w,h),w,h,rad);
 let tile=await sharp(rim).composite([{input:pic,left:edge,top:edge}]).png().toBuffer();
 if(angle)tile=await sharp(tile).rotate(angle,{background:BLANK,interpolator:'bicubic'}).png().toBuffer();
 return tile;
}
async function panel(opts,x,y,shadowAlpha=.65){
 const tile=await frame(opts),{width:w,height:h}=await sharp(tile).metadata(), pad=96;
 // Local shadow follows the original face, including its tilt, with a wide transparent falloff.
 const pw=opts.w+2*(opts.edge??5), ph=opts.h+2*(opts.edge??5), cw=w+pad*2,ch=h+pad*2;
 const l=(cw-pw)/2,t=(ch-ph)/2, cx=cw/2,cy=ch/2;
 const shadow=S(cw,ch,`<defs><filter id="long" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="24"/></filter><filter id="contact" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs><g transform="rotate(${opts.angle??0} ${cx} ${cy})"><rect x="${l}" y="${t+24}" width="${pw}" height="${ph}" rx="${opts.rad}" fill="#01060d" opacity="${shadowAlpha}" filter="url(#long)"/><rect x="${l}" y="${t+5}" width="${pw}" height="${ph}" rx="${opts.rad}" fill="#01060d" opacity=".72" filter="url(#contact)"/></g>`);
 return [{input:shadow,left:x-pad,top:y-pad},{input:tile,left:x,top:y}];
}
const scenes=[
 [ // The full Today capture sits behind its own raised, pixel-matched Next action.
  [{file:'public/launch/today.webp',crop:[0,0,2640,1440],w:1012,h:552,rad:14,edge:4,angle:-3},400,144,.65],
  [{file:'public/launch/next.webp',w:995,h:424,rad:22,edge:6,angle:0},131,448,.9],
 ],
 [ // Two original panes from the same paused Focus view, separated along their native boundary.
  [{file:'public/images/focus.webp',crop:[70,134,512,716],w:467,h:653,rad:21,edge:5,angle:-3},177,171,.85],
  [{file:'public/images/focus.webp',crop:[668,116,609,621],w:640,h:653,rad:22,edge:6,angle:0},707,207,.85],
 ],
 [ // The original selected Inbox row and its actual linked note, not a reconstructed interface.
  [{file:'public/images/memory.jpg',crop:[69,219,363,479],w:398,h:525,rad:17,edge:5,angle:-4},170,218,.82],
  [{file:'public/images/memory.jpg',crop:[459,216,792,494],w:914,h:570,rad:21,edge:6,angle:0},535,262,.91],
 ]
];
await fs.mkdir('public/visuals',{recursive:true});
for(const [idx,name] of ['today','focus','memory'].entries()){
 const layers=[{input:traces(idx),left:0,top:0}];
 for(const [opts,x,y,a] of scenes[idx])layers.push(...await panel(opts,x,y,a));
 const out='public/visuals/product-'+name+'.webp';
 await sharp(await bg(idx)).composite(layers).webp({quality:89,smartSubsample:true,effort:6}).toFile(out);
 console.log(out,(await fs.stat(out)).size);
}
