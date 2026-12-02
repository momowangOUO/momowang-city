(() => {
  "use strict";

  const optics = Object.freeze({
    rear: { x: 0, y: -37.874, z: -3.36 },
    front: { x: 0, y: -38.05, z: -9.18 },
    screen: { x: 0, y: -38.75, z: -32.30, width: 15.25, height: 6.64 }
  });
  const clamp = (v, low=0, high=1) => Math.min(high, Math.max(low, v));
  const ramp = (a,b,v) => clamp((v-a)/(b-a));
  const smooth = t => t*t*(3-2*t);
  const stretch = (a,b,v) => smooth(ramp(a,b,v));
  const hit = (left,peak,right,v) => stretch(left,peak,v) * (1-stretch(peak,right,v));
  const mix = (a,b,t) => a+(b-a)*t;

  const timeline = [
    {id:"roof", name:"屋顶", number:1, start:0, end:.145, duration:null},
    {id:"edge", name:"越过护栏", number:2, start:.145, end:.302, duration:1.12, ease:t=>.28*t+.72*smooth(t)},
    {id:"drop", name:"电梯井俯冲", number:3, start:.302, end:.571, duration:1.46, ease:t=>t**1.31},
    {id:"brake", name:"井底急停", number:4, start:.571, end:.602, duration:.54, ease:t=>t},
    {id:"lens", name:"放映机镜头", number:5, start:.602, end:.968, duration:3.62, ease:t=>t},
    {id:"cinema", name:"银幕前", number:6, start:.968, end:1, duration:null}
  ];

  let total=0;
  for(const beat of timeline){
    beat.from=total;
    if(beat.duration) total+=beat.duration;
    beat.until=total;
  }
  const cinemaPosition=timeline[5].start;

  function progressAt(seconds, direction=1){
    const time=clamp(seconds,0,total);
    const movie=timeline.slice(1,5);
    let beat=movie.find(entry=>time<entry.until);
    if(!beat) beat=movie.at(-1);
    const local=ramp(beat.from,beat.until,time);
    return {p:mix(beat.start,beat.end,beat.ease(local)),shot:beat,local,direction,time};
  }

  function beatAt(p){
    const beat=timeline.findLast(entry=>p>=entry.start) || timeline[0];
    return {shot:beat,local:ramp(beat.start,beat.end,p)};
  }

  // p, position, yaw/pitch/roll and vertical field of view.
  const path=[
    [0,    -.34,  3.47, 12.50,-.015,-.020,-.012,44],
    [.10,  -.48,  3.50, 11.70,-.008,-.010,-.009,44],
    [.16,  -.35,  3.68,  9.90, .009, .048,-.005,45],
    [.21,   .05,  4.14,  6.80, .020, .049,-.021,47],
    [.255,  .11,  3.84,  3.14, .008,-.701,-.048,53],
    [.30,   .00,  1.18,   .64, .012,-1.444,.073,56],
    [.33,  -.12, -2.81,   .16, .040,-1.475,.082,58],
    [.39,  -.19,-13.35,   .01, .094,-1.519,.071,60],
    [.47,   .17,-27.44,  -.17,-.050,-1.509,-.054,59],
    [.542,  .10,-37.18,  -.12, .012,-1.378,-.064,58],
    [.574,  .00,-40.19,   .46, .010,-.299,.011,48],
    [.593,  .00,-40.19,   .46, .010,-.299,.011,48],
    [.602,  .00,-40.19,   .46, .010,-.299,.011,48],
    [.627,  .00,-39.04,  -.84, .000, .463,-.020,52],
    [.650,  .00,-37.97, -2.87, .000, .063,-.011,56],
    [.669,  .00,-37.89, -3.85, .000,-.019,.011,58],
    [.694,  .00,-37.955,-6.51, .000,-.036,.017,61],
    [.720,  .00,-38.075,-9.79, .000,-.051,.021,57],
    [.755,  .00,-38.20,-14.08, .000,-.078,.010,54],
    [.797,  .02,-38.40,-21.02,-.006,-.057,.008,52],
    [.836,  .00,-38.61,-27.64, .000,-.038,.003,53],
    [.855,  .00,-38.70,-30.67, .000,-.026,.001,62],
    [.866,  .00,-38.70,-30.67, .000,-.026,.001,62],
    [.910,  .00,-39.39,-23.10, .000, .014,-.012,53],
    [.945,  .00,-40.16,-17.65, .000, .072,-.004,48.6],
    [.968,  .00,-40.40,-16.51, .000, .091,.000,46.5],
    [1,     .00,-40.44,-17.05, .000, .089,.000,46.5]
  ];

  function interpolate(p) {
    let i=path.findIndex(pose=>pose[0]>p)-1;
    if(i<0)i=p>=1?path.length-2:0;
    const a=path[i], b=path[i+1];
    const previous=path[Math.max(0,i-1)];
    const next=path[Math.min(path.length-1,i+2)];
    const t=ramp(a[0],b[0],p);
    const t2=t*t,t3=t2*t;
    const span=b[0]-a[0];
    const values=[];
    for(let j=1;j<=7;j++){
      const d=(b[j]-a[j])/span;
      const derivative=(l,r)=>(r[j]-l[j])/Math.max(.0001,r[0]-l[0]);
      const tangent=(near,far)=> d!==0 && near*far>0
        ? Math.sign(d)*Math.min(Math.abs(d)*2.2,Math.abs((near+far)*.5)) : 0;
      const m0=tangent(derivative(previous,a),d);
      const m1=tangent(d,derivative(b,next));
      values.push((2*t3-3*t2+1)*a[j]+(t3-2*t2+t)*m0*span+(-2*t3+3*t2)*b[j]+(t3-t2)*m1*span);
    }
    const [x,y,z,yaw,pitch,roll,fov]=values;
    return {x,y,z,yaw,pitch,roll,fov};
  }

  function compose(p, seconds, t, {calm,portrait,direction=1}) {
    const view=interpolate(p);
    let speed=Math.max(hit(.242,.417,.568,p)*1.04,hit(.662,.778,.854,p)*.79);
    let punch=hit(.538,.574,.598,p)*.80;
    let cue=0, titleScale=1, titleAlpha=1;
    let aperture=hit(.623,.671,.728,p);
    let gate=hit(.657,.692,.735,p);
    let white=hit(.658,.703,.753,p)*.76;
    let screenPulse=hit(.830,.857,.907,p);
    if(p>=.574&&p<=.593){speed=0;punch=.59;}
    if(seconds!==null){
      const launch=stretch(0,1.18,seconds);
      const attack=hit(.34,.92,1.48,seconds);
      const settle=stretch(1.26,2.67,seconds);
      view.x-=.72*(1-launch);
      view.y+=1.99*(1-launch)-Math.sin(launch*Math.PI)*.37;
      view.z+=6.5*(1-launch)-(1-settle)*1.45*launch;
      view.pitch-=.10*(1-launch);
      view.roll-=.038*(1-launch)+hit(.56,1.04,1.58,seconds)*.02;
      cue=attack;
      speed=attack*.42;
      punch=Math.max(hit(.35,.46,.68,seconds)*.48,hit(1.14,1.27,1.52,seconds)*.66);
      titleScale=1+hit(1.10,1.27,1.81,seconds)*.115;
      titleAlpha=stretch(1.07,1.27,seconds);
    }
    if(!calm&&p<.569){
      const vibration=Math.min(.82,speed);
      view.x+=Math.sin(t*37)*vibration*.057;
      view.z+=Math.cos(t*25)*vibration*.084;
      view.roll+=Math.sin(t*33)*vibration*.029;
    }
    if(portrait){
      const rooftop=1-stretch(.17,.29,p);
      const seated=stretch(.895,.965,p);
      view.x+=2.4*rooftop;
      view.y+=.46*rooftop;
      view.pitch+=.14*rooftop;
      view.z+=6*seated;
      view.fov+=8+18.5*seated;
      view.roll*=.57;
      speed*=.77;
      punch*=.74;
      gate*=.83;
    }
    if(calm) speed=punch=cue=aperture=gate=white=screenPulse=0;
    return {view,speed,punch,cue,aperture,gate,white,screenPulse,titleScale,titleAlpha,
      filmClock: Math.floor(t*12)/12, direction};
  }

  globalThis.SLICE_MOTION=Object.freeze({
    optics, timeline, total, cinemaPosition, reverseRate:1.38,
    clamp, ramp, stretch, hit, mix, progressAt, beatAt, compose
  });
})();

