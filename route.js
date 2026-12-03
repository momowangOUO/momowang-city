(() => {
  "use strict";

  const core = SLICE_MOTION;
  const { clamp, mix, stretch, hit } = core;
  const stations = [
    { id: "roof", name: "屋顶", code: "R", p: 0 },
    { id: "screening", name: "放映厅", code: "B2", p: core.cinemaPosition },
    { id: "works", name: "片库", code: "B3", p: 2 },
    { id: "about", name: "关于", code: "B4", p: 3 }
  ];
  const bridges = [
    { id: "descent", name: "井道至放映厅", duration: core.total, rooms: ["roof", "shaft", "cinema"] },
    { id: "aisle", name: "越过椅背", duration: 3.28, rooms: ["cinema", "catalog"] },
    { id: "lamp", name: "检片口至工作台", duration: 3.18, rooms: ["catalog", "about"] }
  ];
  const roomForStop = ["roof", "cinema", "catalog", "about"];

  // Offset each stop from the desktop pose, then blend into the shared traveling shots.
  const framingOffsets = {
    portrait: [
      { x: 2.34, y: .80, z: .65, yaw: .015, pitch: .05, fov: 10 },
      { y: 3, z: 3.91, pitch: -.491, fov: 41.5 },
      { x: -.55, y: .17, z: .60, yaw: .062, pitch: -.157, fov: 16 },
      { x: -2.45, y: 1.50, z: 1.50, yaw: .025, pitch: -.212, fov: 15 }
    ],
    landscape: [
      null,
      { y: .45, z: 1.61, pitch: -.061, fov: 2 }
    ]
  };

  function frameStop(view, framing, index, weight = 1) {
    if (index === 0) {
      // Pull back from the rail so both boots and the deck stay in the opening shot.
      view.z += 3.70 * weight;
      view.y -= .42 * weight;
    }
    const offset = framingOffsets[framing.layout]?.[index];
    if (!offset || !weight) return;
    for (const key in offset) view[key] += offset[key] * weight;
    if (framing.layout === "portrait" && index === 1) {
      // Preserve the screen's horizontal coverage as the browser bars change the aspect.
      const portraitFov = 88;
      const base = Math.tan(portraitFov * Math.PI / 360);
      const fit = base * .462 / framing.aspect;
      view.fov += (Math.atan(fit) * 360 / Math.PI - portraitFov) * weight;
      view.pitch += (Math.atan(.355 * base) - Math.atan(.355 * fit)) * weight;
    }
  }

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

  function sample(index, progress, time, framing, direction = 1) {
    const t = clamp(progress);
    const portrait = framing.layout === "portrait";
    if (index === 0) {
      const tick = core.progressAt(t * core.total, direction);
      const p = mix(0, tick.p, stretch(0, .052, t));
      const state = core.compose(p, null, time, { portrait, calm: false, direction });
      frameStop(state.view, framing, 0, 1 - stretch(.17, .29, p));
      frameStop(state.view, framing, 1, stretch(.895, core.cinemaPosition, p));
      return { ...state,
        p, shot: tick.shot.name, fromScreen: false, passage: 0 };
    }
    const view = curve(index === 1 ? aisle : lamp, t);
    const start = 1 - stretch(0, .39, t);
    const end = stretch(.64, 1, t);
    frameStop(view, framing, index, start);
    frameStop(view, framing, index + 1, end);
    if (portrait) view.roll *= .56;
    const p = mix(stations[index].p, stations[index + 1].p, t);
    const peak = index === 1 ? .63 : .56;
    const speed = hit(.12,peak,.96,t) * (portrait ? .38 : .56);
    const glow = index === 2 ? hit(.32,.47,.65,t) : 0;
    return { view,p,speed,punch:glow*.12,energy:speed,cue:0,aperture:glow*.58,gate:0,white:0,
      screenPulse:0,filmClock:Math.floor(time*12)/12,direction,passage:index === 2 ? t : 0,
      shot:index === 1 ? "放映室侧廊" : "检片口",fromScreen:index === 1 && t < .30 };
  }

  function travel(journey, elapsed, time, framing, dwell = 0) {
    const leg = journey.legs.find(item => elapsed < item.until) ?? journey.legs.at(-1);
    const part = clamp((elapsed - leg.start) / (leg.until - leg.start));
    const t = journey.direction > 0 ? part : 1 - part;
    const state = sample(leg.index, t, time, framing, journey.direction);
    state.view.z += dwell * (1 - stretch(0, .32, elapsed));
    return state;
  }

  function idle(index, time, framing, calm, dwell = 0, intro = null) {
    const station = stations[index];
    const state = index < 2
      ? { ...core.compose(station.p, intro, time, {portrait:framing.layout === "portrait",calm}), p:station.p, passage:0 }
      : sample(index - 1, 1, time, framing);
    if (index < 2) frameStop(state.view, framing, index);
    state.view.z += dwell;
    return {...state,shot:station.name};
  }

  globalThis.SITE_ROUTE = Object.freeze({ stations, bridges, roomForStop, plan, sample, travel, idle, introLength:2.67 });
})();
