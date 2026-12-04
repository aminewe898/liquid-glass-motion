// A pinhole camera looking down the rack aisle. All bays share the same vanishing point.
function drawRoom(ctx,w,h,wide){
  const vx=w*(wide?.625:.635), vy=h*(wide?.52:.47), lens=w*.56;
  function project(x,y,z){return [vx+lens*x/z,vy-lens*y/z]}
  function poly(points,color){
    ctx.fillStyle=color;ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.fill();
  }
  function wall(x,y0,y1,z0,z1,color){
    poly([project(x,y0,z0),project(x,y1,z0),project(x,y1,z1),project(x,y0,z1)],color);
  }
  function slab(y,x0,x1,z0,z1,color){
    poly([project(x0,y,z0),project(x1,y,z0),project(x1,y,z1),project(x0,y,z1)],color);
  }
  const ambient=ctx.createLinearGradient(0,0,0,h);
  [[0,'#e3e3df'],[.38,'#f8f8f4'],[.53,'#eeefeb'],[1,'#cccfc9']].forEach(([t,c])=>ambient.addColorStop(t,c));
  ctx.fillStyle=ambient;ctx.fillRect(0,0,w,h);
  for(let x=-8;x<9;x+=1.2){
    slab(-1.3,x,x+.009,.7,24,'#c7c9c4');
    slab(1.65,x,x+.018,.7,24,'#c4c6bf');
  }
  for(let z=18;z>.9;z-=1.12){
    slab(-1.3,-9,9,z,z+.012,'#bfc4bf');
    slab(1.65,-9,9,z,z+.035,'#c4c7c1');
  }
  for(const x of [-1.4,-.4,.48])slab(1.643,x,x+.085,.7,23,'#fffffc');
  function bay(z,mirrored,index){
    function face(y0,y1,start,end,color,x=.91){
      const reflect=y=>mirrored?-2.6-y:y;
      wall(x,reflect(y0),reflect(y1),z+start,z+end,color);
    }
    const width=.86;
    const top=project(.91,1.42,z),bottom=project(.91,-1.3,z+width);
    const metal=ctx.createLinearGradient(...top,...bottom);
    [[0,'#e1e2dd'],[.18,'#f1f1ee'],[.55,'#c7c9c4'],[.83,'#d7d9d4'],[1,'#a4a8a2']]
      .forEach(([t,c])=>metal.addColorStop(t,c));
    face(-1.30,1.42,0,width,'#949992');
    face(-1.24,1.40,.018,.843,metal);
    face(-1.16,1.23,.078,.764,'#8e938f');
    // Separate storage shelves, compute sleds, patch panels and blanking plates.
    const units=[4,2,2,1,1,3,2,4,1,3,1,2,2,1,2];
    let y=-1.145;
    for(let i=0;y<1.20;i++){
      const kind=(index+i)%5,dy=units[(i+index*3)%units.length]*.068;
      const high=Math.min(y+dy,1.219);
      face(y,high-.009,.09,.75,kind===3?'#a9aea8':metal);
      if(kind===0 || kind===2){
        for(let j=0;j<6;j++){
          const start=.106+j*.097;
          face(y+.012,high-.021,start,start+.086,'#666f6b');
          face(y+.021,high-.029,start+.009,start+.076,'#9fa6a0');
          face(y+.027,y+.033,start+.015,start+.05,'#777e78');
        }
      }else if(kind===1){
        for(let j=0;j<3;j++)
          face(y+.017+j*.013,y+.022+j*.013,.14,.56,'#828982');
        face(y+.018,y+.034,.625,.682,'#6b736f');
        face(y+.019,y+.032,.70,.714,'#ff8300');
      }else if(kind===3){
        face(y+.021,high-.025,.115,.69,'#868e87');
        for(let j=0;j<14;j++)
          face(y+.018,high-.023,.13+j*.04,.142+j*.04,'#a4aba4');
      }else{
        face(y+.024,y+.032,.17,.48,'#a3aaa3');
      }
      y+=dy;
    }
    if(index%3===0){
      // Painted acoustic door with a recessed perforated intake and solid kick plate.
      face(-1.18,1.29,.047,.785,metal);
      face(-.95,1.16,.145,.693,'#929994');
      face(-.935,1.146,.154,.683,'#b3b8b2');
      if(z<5.5 && !mirrored){
        ctx.fillStyle='rgba(69,78,73,.52)';ctx.beginPath();
        for(let row=0;row<85;row++)for(let col=0;col<16;col++){
          const depth=z+.16+col*.032+(row%2)*.012;
          const [px,py]=project(.91,-.919+row*.024,depth);
          const radius=lens*.006/depth;
          ctx.moveTo(px+radius*.48,py);
          ctx.ellipse(px,py,radius*.48,radius,0,0,Math.PI*2);
        }
        ctx.fill();
      }
      face(-1.085,-1.045,.22,.52,'#b5bab4');
    }
    face(-1.17,1.31,.025,.048,'#f7f8f2');
    face(-1.14,1.29,.772,.794,'#f8f8f4');
    face(-.135,.121,.786,.813,'#747b74');
    face(-.105,.098,.797,.813,'#c9ccc5');
    face(1.285,1.325,.13,.34,'#c0c5be');
    face(-1.28,-1.23,.035,.83,'#939991');
    // Raked window light across the full door unifies the individual components.
    const shine=ctx.createLinearGradient(top[0],top[1],bottom[0]+35,bottom[1]);
    [[0,.22],[.30,.04],[.52,.27],[.58,.09],[1,.02]].forEach(([t,a])=>shine.addColorStop(t,'rgba(255,255,253,'+a+')'));
    face(-1.17,1.33,.042,.803,shine);
  }
  const surface=ctx,reflection=document.createElement('canvas');
  reflection.width=w;reflection.height=h;ctx=reflection.getContext('2d');
  for(let z=15,index=0;z>.64;z-=.86,index++)bay(z,true,index);
  ctx=surface;ctx.save();ctx.globalAlpha=.16;ctx.filter='blur(2px)';
  ctx.drawImage(reflection,0,0);ctx.restore();
  for(let z=15,index=0;z>.64;z-=.86,index++){
    slab(-1.296,.84,.918,z,z+.86,'rgba(72,79,72,.19)');
    bay(z,false,index);
  }
  const air=ctx.createRadialGradient(vx,vy,0,vx,vy,w*.58);
  air.addColorStop(0,'rgba(249,249,245,.94)');air.addColorStop(.55,'rgba(248,248,244,.28)');air.addColorStop(1,'rgba(248,248,244,.04)');
  ctx.fillStyle=air;ctx.fillRect(0,0,w,h);
  const scrim=ctx.createLinearGradient(0,0,w,0);
  [[0,.99],[.37,.96],[.54,.82],[.72,.24],[1,.01]].forEach(([t,a])=>scrim.addColorStop(t,'rgba(245,244,239,'+a+')'));
  ctx.fillStyle=scrim;ctx.fillRect(0,0,w,h);
}
