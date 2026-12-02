(() => {
  "use strict";

  const core = SLICE_MOTION;
  const { clamp, mix, stretch, hit } = core;
  const stations = [
    { id: "roof", name: "屋顶", code: "R", p: 0 },
    { id: "screening", name: "放映厅", code: "B2", p: core.cinemaPosition },
    { id: "works", name: "选片台", code: "B3", p: 2 },
    { id: "about", name: "工作台", code: "B4", p: 3 }
  ];
  const bridges = [
    { id: "descent", name: "井道至放映厅", duration: core.total, rooms: ["roof", "shaft", "cinema"] },
    { id: "aisle", name: "越过椅背", duration: 3.28, rooms: ["cinema", "catalog"] },
    { id: "lamp", name: "检片口至工作台", duration: 3.18, rooms: ["catalog", "about"] }
  ];
  const roomForStop = ["roof", "cinema", "catalog", "about"];

  // Time, world position, yaw/pitch/roll, vertical field of view.
  const aisle = [
    [0,    0,   -40.40,-16.51,  0,    .091,0,    46.5],
    [.16,  .92, -39.51,-17.86,  .31,  .067,.019, 49],
    [.30,  5.85,-38.49,-18.72, 1.08, -.080,.032, 54],
    [.47, 12.10,-38.01,-16.84, 1.53, -.049,-.035,58],
    [.63, 20.86,-38.31,-16.56, 1.60, -.024,-.025,57],
    [.77, 26.33,-39.04,-16.31, 1.01,  .041,.023, 53],
    [.89, 30.22,-39.59,-15.24, .38,   .072,.006,49],
    [1,   31.80,-39.72,-14.10,-.037,  .062,0,   47]
  ];
  const lamp = [
    [0,  31.80,-39.72,-14.10,-.037, .062,0,    47],
    [.16,35.18,-39.48,-16.12, .48,  .034,.028, 50],
    [.31,40.69,-38.72,-19.85, 1.12, .004,-.028,54],
    [.44,45.05,-37.96,-21.43, 1.56, .003,.019, 58],
    [.56,50.11,-37.91,-21.37, 1.60,-.047,.028, 57],
    [.71,55.97,-38.39,-20.36, 1.20,-.103,.016, 54],
    [.86,60.34,-39.59,-16.15, .42, -.018,-.015,50],
    [1,  62.10,-40.10,-13.90,-.055, .052,0,    49]
  ];

  function curve(frames, t) {
    const next = frames.findIndex(pose => pose[0] > t);
    const i = next < 0 ? frames.length - 2 : next - 1;
    const a = frames[i], b = frames[i + 1];
    const before = frames[Math.max(0, i - 1)], after = frames[Math.min(frames.length - 1, i + 2)];
    const interval = b[0] - a[0];
    const u = clamp((t - a[0]) / interval), u2 = u * u, u3 = u2 * u;
    const span = (left, right, key) => left === right ? 0 : (right[key] - left[key]) / (right[0] - left[0]);
    const tangent = (a, b, centre) => a * b > 0 ? Math.sign(centre) * Math.min(Math.abs(centre) * 1.75, Math.abs((a + b) * .5)) : 0;
    const values = a.slice(1).map((start, column) => {
      const key = column + 1;
      const slope = span(a, b, key);
      const from = tangent(span(before, a, key), slope, slope) * interval;
      const to = tangent(slope, span(b, after, key), slope) * interval;
      return (2*u3-3*u2+1)*start+(u3-2*u2+u)*from+(-2*u3+3*u2)*b[key]+(u3-u2)*to;
    });
    const [x,y,z,yaw,pitch,roll,fov] = values;
    return { x,y,z,yaw,pitch,roll,fov };
  }

  function plan(from, to, rate = 1) {
    const direction = Math.sign(to - from);
    const legs = [];
    let total = 0;
    for (let stop = from; stop !== to; stop += direction) {
      const index = Math.min(stop, stop + direction);
      const length = bridges[index].duration / rate;
      legs.push({ index, start: total, until: total + length });
      total += length;
    }
    return { legs, total, direction, to, from };
  }

  function sample(index, progress, time, portrait, direction = 1) {
    const t = clamp(progress);
    if (index === 0) {
      const tick = core.progressAt(t * core.total, direction);
      const p = mix(0, tick.p, stretch(0, .052, t));
      return { ...core.compose(p, null, time, { portrait, calm: false, direction }),
        p, shot: tick.shot.name, fromScreen: false, passage: 0 };
    }
    const view = curve(index === 1 ? aisle : lamp, t);
    const start = 1 - stretch(0, .39, t);
    const end = stretch(.64, 1, t);
    if (portrait) {
      view.z += index === 1 ? start * 6 + end * 2.4 : start * 2.4 + end * 3.3;
      view.x += index === 1 ? end * -.50 : start * -.50 + end * .35;
      view.fov += index === 1 ? start * 26.5 + end * 16 : start * 16 + end * 20;
      view.roll *= .56;
    }
    const p = mix(stations[index].p, stations[index + 1].p, t);
    const peak = index === 1 ? .63 : .56;
    const speed = hit(.12,peak,.96,t) * (portrait ? .38 : .56);
    const glow = index === 2 ? hit(.32,.47,.65,t) : 0;
    return { view,p,speed,punch:glow*.12,energy:speed,cue:0,aperture:glow*.58,gate:0,white:0,
      screenPulse:0,filmClock:Math.floor(time*12)/12,direction,passage:index === 2 ? t : 0,
      shot:index === 1 ? "放映室侧廊" : "检片口",fromScreen:index === 1 && t < .30 };
  }

  function travel(journey, elapsed, time, portrait, dwell = 0) {
    const leg = journey.legs.find(item => elapsed < item.until) ?? journey.legs.at(-1);
    const part = clamp((elapsed - leg.start) / (leg.until - leg.start));
    const t = journey.direction > 0 ? part : 1 - part;
    const state = sample(leg.index, t, time, portrait, journey.direction);
    state.view.z += dwell * (1 - stretch(0, .32, elapsed));
    return state;
  }

  function idle(index, time, portrait, calm, dwell = 0, intro = null) {
    const station = stations[index];
    const state = index < 2
      ? { ...core.compose(station.p, intro, time, {portrait,calm}), p:station.p, passage:0 }
      : sample(index - 1, 1, time, portrait);
    state.view.z += dwell;
    return {...state,shot:station.name};
  }

  globalThis.SITE_ROUTE = Object.freeze({ stations, bridges, roomForStop, plan, sample, travel, idle, introLength:2.67 });
})();
