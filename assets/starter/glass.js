// Sculpted height fields supply rounded front and rear glass surfaces.
const glassLayouts={
  square:[
    {center:[.606,.278],drift:[.228,.147],size:[.128,.104,.071],angle:-.56,offset:.46},
    {center:[.531,.562],drift:[.249,.137],size:[.111,.065,.053],angle:.37,offset:2.30},
    {center:[.307,.415],drift:[.196,.139],size:[.064,.047,.039],angle:-.62,offset:3.58},
    {center:[.771,.485],drift:[.133,.175],size:[.036,.028,.021],angle:.35,offset:4.89},
    {center:[.635,.207],drift:[.169,.101],size:[.030,.023,.019],angle:-.18,offset:2.05}
  ],
  wide:[
    {center:[.556,.296],drift:[.239,.148],size:[.122,.087,.064],angle:-.19,offset:.61},
    {center:[.410,.550],drift:[.204,.126],size:[.088,.058,.043],angle:.24,offset:2.21},
    {center:[.260,.424],drift:[.142,.149],size:[.054,.036,.031],angle:-.49,offset:3.82},
    {center:[.785,.574],drift:[.145,.147],size:[.035,.025,.021],angle:.42,offset:4.94},
    {center:[.484,.225],drift:[.154,.096],size:[.025,.019,.016],angle:-.18,offset:2.58}
  ]
};
// Each silhouette has its own radial profile and off-center thickness.
const dropletProfiles=[
  {lobes:[[1,.16,-1.30],[2,.24,.25],[3,.135,1.52],[4,.076,-.80],[5,.035,.65]],bulge:[.22,-.17],cutout:[.06,-.10,.48,.36,-.62]},
  {lobes:[[1,.18,.72],[2,.225,.48],[3,.145,-.65],[4,.084,1.68]],bulge:[-.29,.15],cutout:[-.23,.11,.39,.29,.45]},
  {lobes:[[1,.23,1.76],[2,.13,.30],[3,.16,2.1],[5,.065,-.7]],bulge:[.09,.24]},
  {lobes:[[1,.20,-1.0],[2,.19,.75],[3,.07,1.0]],bulge:[.15,-.12],cutout:[.05,-.10,.47,.32,-.32]},
  {lobes:[[1,.21,.65],[3,.12,-.82],[4,.074,.2]],bulge:[-.21,.06]}
];
function drawGlass(ctx,w,h,wide,phase=0){
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const pixels=w*h,front=new Float32Array(pixels).fill(-Infinity),rear=new Float32Array(pixels).fill(Infinity);
  const normalX=new Float32Array(pixels),normalY=new Float32Array(pixels);
  const backX=new Float32Array(pixels),backY=new Float32Array(pixels);
  const orbit=2*Math.PI*phase;
  const blobs=glassLayouts[wide?'wide':'square'];
  blobs.forEach(({center,drift,size,angle,offset},index)=>{
    const t=orbit+offset;
    const cx=w*(center[0]+drift[0]*(.94*Math.cos(t)+.06*Math.sin(2*t)));
    const cy=h*(center[1]+drift[1]*(.94*Math.sin(t)+.06*Math.cos(2*t)));
    const pulse=.050*Math.sin(2*t+.4);
    const rx=size[0]*w*(1+pulse),ry=size[1]*w*(1-pulse),rz=size[2]*w;
    const rotation=angle+.30*Math.sin(t+.62),c=Math.cos(rotation),s=Math.sin(rotation);
    const {lobes,bulge,cutout}=dropletProfiles[index];
    const [holeU,holeV,holeWidth,holeHeight,holeAngle]=cutout||[0,0,1,1,0];
    const holeRoll=holeAngle+.20*Math.sin(t+.5);
    const hc=Math.cos(holeRoll),hs=Math.sin(holeRoll);
    const holeScale=1+.09*Math.sin(t-.8);
    const bound=1+1.13*lobes.reduce((sum,[,weight])=>sum+weight,0);
    const radius=bound*Math.max(rx,ry),depth=index*32;
    const minX=Math.max(0,Math.floor(cx-radius)),maxX=Math.min(w-1,Math.ceil(cx+radius));
    const minY=Math.max(0,Math.floor(cy-radius)),maxY=Math.min(h-1,Math.ceil(cy+radius));
    const tilt=.13*Math.sin(t);
    // Precompute the radial curve and its derivative for this animation frame.
    const count=512,shape=new Float32Array(count+1),derivative=new Float32Array(count+1);
    for(let i=0;i<=count;i++){
      const a=i*2*Math.PI/count;
      let radius=1,slope=0;
      for(const [frequency,weight,phase] of lobes){
        const wave=frequency*a+phase+.39*Math.sin(t+frequency*.8);
        const amplitude=weight*(1+.13*Math.cos(t+frequency));
        radius+=amplitude*Math.cos(wave);slope-=frequency*amplitude*Math.sin(wave);
      }
      shape[i]=radius;derivative[i]=slope;
    }
    const bulgeU=bulge[0]+.10*Math.sin(t),bulgeV=bulge[1]+.09*Math.cos(t);
    for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
      const dx=x+.5-cx,dy=y+.5-cy;
      const u=(c*dx+s*dy)/rx,v=(-s*dx+c*dy)/ry;
      const r2=u*u+v*v;
      if(r2>bound*bound)continue;
      const a=(Math.atan2(v,u)+2*Math.PI)%(2*Math.PI)*count/(2*Math.PI);
      const slot=Math.floor(a),fraction=a-slot;
      const profile=shape[slot]+fraction*(shape[slot+1]-shape[slot]);
      const q=r2/(profile*profile);
      if(q>=1)continue;

      const slope=derivative[slot]+fraction*(derivative[slot+1]-derivative[slot]);
      let dqdu=2*(u+v*slope/profile)/(profile*profile);
      let dqdv=2*(v-u*slope/profile)/(profile*profile);
      let heightField=1-q;
      if(cutout){
        const hu=u-holeU-.08*Math.cos(t),hv=v-holeV-.07*Math.sin(t);
        const ax=holeWidth*holeScale,ay=holeHeight/holeScale;
        const hx=(hc*hu+hs*hv)/ax,hy=(-hs*hu+hc*hv)/ay;
        const holeField=.36*(hx*hx+hy*hy-1);
        // Smooth intersection rounds the inner wall into both optical faces.
        const outer=clamp(.5+(holeField-heightField)/.28,0,1);
        heightField=outer*heightField+(1-outer)*holeField-.28*outer*(1-outer);
        if(heightField<=0)continue;
        dqdu=outer*dqdu-(1-outer)*.72*(hx*hc/ax-hy*hs/ay);
        dqdv=outer*dqdv-(1-outer)*.72*(hx*hs/ax+hy*hc/ay);
      }
      const root=Math.sqrt(heightField);
      const thickness=rz*(1+bulgeU*u+bulgeV*v);
      const gradientU=thickness*.5*dqdu-rz*bulgeU*heightField;
      const gradientV=thickness*.5*dqdv-rz*bulgeV*heightField;
      const gx=gradientU*c/rx-gradientV*s/ry,gy=gradientU*s/rx+gradientV*c/ry;
      const middle=depth+tilt*dx;
      const near=middle+thickness*root,far=middle-thickness*root,i=y*w+x;
      if(near<=front[i])continue;
      front[i]=near;rear[i]=far;
      const fx=gx-tilt*root,bx=gx+tilt*root;
      const fn=Math.hypot(fx,gy,root),bn=Math.hypot(bx,gy,root);
      normalX[i]=fx/fn;normalY[i]=gy/fn;
      backX[i]=bx/bn;backY[i]=gy/bn;
    }
  });

  const bg=ctx.getImageData(0,0,w,h);
  const shadow=document.createElement('canvas');shadow.width=w;shadow.height=h;
  const sc=shadow.getContext('2d'),mask=sc.createImageData(w,h);
  for(let i=0;i<pixels;i++)if(Number.isFinite(front[i]))mask.data[4*i+3]=17;
  sc.putImageData(mask,0,0);ctx.save();ctx.filter='blur(12px)';ctx.drawImage(shadow,8,15);ctx.restore();
  // A soft transmitted highlight sits beside the offset shadow.
  for(let i=0;i<pixels;i++){
    if(!Number.isFinite(front[i]))continue;
    const depth=front[i]-rear[i];
    mask.data[4*i]=255;mask.data[4*i+1]=246;mask.data[4*i+2]=226;
    mask.data[4*i+3]=depth>0?Math.round(43*Math.exp(-((depth-14)**2)/105)):0;
  }
  sc.putImageData(mask,0,0);ctx.save();ctx.filter='blur(5px)';ctx.drawImage(shadow,12,17);ctx.restore();
  const result=ctx.getImageData(0,0,w,h);
  function sample(x,y,k){
    x=clamp(x,0,w-1.001);y=clamp(y,0,h-1.001);
    const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,i=4*(iy*w+ix)+k,s=bg.data;
    return (s[i]*(1-fx)+s[i+4]*fx)*(1-fy)+(s[i+w*4]*(1-fx)+s[i+w*4+4]*fx)*fy;
  }
  const band=(n,k)=>Math.exp(-k*n*n);
  const ior=1.505,eta=1/ior,f0=((ior-1)/(ior+1))**2;
  const fresnel=cosine=>f0+(1-f0)*(1-cosine)**5;
  const amber=[255,196,116];
  for(let i=0;i<pixels;i++){
    if(!Number.isFinite(front[i]))continue;
    const x=i%w,y=Math.floor(i/w),nx=normalX[i],ny=normalY[i];
    const nz=Math.sqrt(Math.max(.0001,1-nx*nx-ny*ny)),thickness=front[i]-rear[i];

    // Snell's law at entry, followed by two depth estimates for the exit.
    const into=Math.sqrt(1-eta*eta*(1-nz*nz))-eta*nz;
    const slope=into/(eta+into*nz);
    const stepX=-nx*slope,stepY=-ny*slope;
    let exit=i,travel=thickness;
    for(let n=0;n<2;n++){
      const ex=clamp(Math.round(x+stepX*travel),0,w-1);
      const ey=clamp(Math.round(y+stepY*travel),0,h-1);
      const hit=ey*w+ex;
      if(!Number.isFinite(rear[hit]))break;
      exit=hit;
      travel=clamp(front[i]-rear[hit],0,thickness*1.52);
    }
    const bx=.26*backX[exit]+.74*backX[i],by=.26*backY[exit]+.74*backY[i],bz=-Math.sqrt(Math.max(.0001,1-bx*bx-by*by));
    const exitCos=clamp(-into*(nx*bx+ny*by)+(-eta-into*nz)*bz,0,1);
    const critical=1-ior*ior*(1-exitCos*exitCos);
    const exitBend=Math.sqrt(Math.max(0,critical))-ior*exitCos;
    const distance=Math.min(12,thickness*.30);
    const dx=27*Math.tanh((stepX*thickness*.65+distance*(-ior*into*nx+exitBend*bx)*.58)/27);
    const dy=27*Math.tanh((stepY*thickness*.65+distance*(-ior*into*ny+exitBend*by)*.58)/27);

    const rx=2*nx*nz,ry=2*ny*nz,rz=2*nz*nz-1;
    const ceiling=band(rx*.63+ry*.75+rz*.19-.31,850);
    const softbox=band(rx*.79-ry*.37+rz*.45+.09,27);
    const bounce=band(bx*.58+by*.77+bz*.26+.21,170)*Math.min(1,thickness/21);
    const warm=band(rx*.83-ry*.45+rz*.32+.25,190)*(.23+.77*band(x/w-.78,22));
    const rackX=w*(.94+.052*Math.sin(2.4*rx+1.6*rz));
    const rackY=h*(.49+.42*Math.sin(2.2*ry-.7*rz));
    const cabinet=sample(rackX,rackY,1);
    const architecturalShade=band(rx*.71+ry*.63-rz*.31+.44,22);
    const rimLight=band(rx*.38+ry*.75-rz*.54-.27,230);
    const rearWindow=band(bx*.72-by*.32+bz*.44+.48,49);
    const reflection=clamp(fresnel(nz)*.88+ceiling*.60+softbox*.23+rimLight*.24+warm*.32+architecturalShade*.39,0,.91);
    const internal=(critical<0?.23:.07)*bounce+rearWindow*.07;
    const light=clamp(226+(cabinet-218)*.52+82*ceiling+39*softbox+48*rimLight-134*architecturalShade*(.57+.43*nz),120,255);
    for(let k=0;k<3;k++){
      const dispersion=1+(k-1)*.025*(1-exitCos);
      const under=sample(x+dx*dispersion,y+dy*dispersion,k);
      const reflected=light+(amber[k]-light)*warm*.63;
      const through=under+(250-under)*internal;
      result.data[i*4+k]=through+(reflected-through)*reflection;
    }
  }
  ctx.putImageData(result,0,0);
}
