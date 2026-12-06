(() => {
  "use strict";

  const T = globalThis.THREE;
  const OPTICS = globalThis.SLICE_MOTION.optics;
  const layouts = globalThis.SLICE_RIGS;
  const roofActorHeight = 5.25;
  const wardrobe = name => Object.values(layouts[name].parts).map(part => part.texture);
  const assets = {
    shared: ["hardware","shaft-wall"],
    roof: ["roof-sky","roof-city","roof-structure","roof-rail","roof-cables",...wardrobe("roof")],
    shaft: ["shaft-frame","shaft-pipe","shaft-light","projector-lens","lin-dive"],
    cinema: ["cinema-back","cinema-seat","drive-console","cinema-screen","cinema-beam","poster",...wardrobe("cinema")],
    catalog: ["iris-lin"],
    about: ["workshop","bench-lin","bench-top"]
  };
  const smaller = new Set(["roof-sky","roof-city","roof-structure","workshop"]);
  const smallPacks = new Set(["roof","about"]);
  const owners = new Map(Object.entries(assets).flatMap(([pack, keys]) => keys.map(key => [key, pack])));
  const COLORS = { ink: 0x222531, steel: 0x3f414e, shadow: 0x201c25, red: 0x85403f, glow: 0xffb177, ice: 0x9cd6dc };
  const meshVertex = [
    "varying vec2 texUv;",
    "void main() { texUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }"
  ].join("\n");
  const postFragment = [
    "uniform sampler2D image;",
    "uniform vec2 resolution;",
    "uniform float time, speed, energy, punch, grade, aperture;",
    "varying vec2 texUv;",
    "float hash(vec2 seed) { return fract(sin(dot(seed, vec2(44.17, 79.31))) * 1729.23); }",
    "vec3 hot(vec3 source) { return max(vec3(0.), source - .52); }",
    globalThis.SLICE_OPTICS,
    "void main() {",
    "  vec2 uv = texUv;",
    "  vec2 center = uv - vec2(.5, .52);",
    "  float radius = length(center);",
    "  float edge = smoothstep(.05, .68, radius);",
    "  float tear = step(.947, hash(vec2(floor(uv.y * 27.), floor(time * 12.))));",
    "  uv.x += tear * energy * .019 * (punch + speed * .55) * edge;",
    "  vec2 channel = center * speed * (.011 + .0045 * grade);",
    "  vec3 base = texture2D(image, uv).rgb;",
    "  if (grade > .5) {",
    "    float smear = edge * speed * (.037 + .016 * grade);",
    "    vec3 front = texture2D(image, uv - center * smear).rgb;",
    "    vec3 edgeRGB = vec3(texture2D(image, uv + channel).r, base.g, texture2D(image, uv - channel).b);",
    "    base = mix(edgeRGB, front, speed * edge * .39);",
    "    vec2 offset = vec2(3.0 + energy * 3.) / resolution;",
    "    vec3 bloom = hot(texture2D(image, uv + offset).rgb) + hot(texture2D(image, uv - offset).rgb);",
    "    if (grade > 1.5) {",
    "      bloom += hot(texture2D(image, uv + offset * vec2(-1.5, .75)).rgb);",
    "      bloom += hot(texture2D(image, uv - offset * vec2(-1.5, .75)).rgb);",
    "    }",
    "    base += bloom * (grade > 1.5 ? .19 : .16);",
    "  }",
    "  float sector = atan(center.y, center.x + .00001) * 18.;",
    "  float spokes = 1. - smoothstep(.018, .058, abs(fract(sector) - .51));",
    "  float rayNoise = hash(vec2(floor(sector), floor(time * 10.) * .08));",
    "  float rays = spokes * speed * speed * (.23 + rayNoise * .71) * smoothstep(.12 + rayNoise * .24, .66, radius);",
    "  base += mix(vec3(.08,.29,.35), vec3(.62,.16,.10), rayNoise) * rays * (.19 + grade * .2);",
    "  float glow = exp(-sqrt(max(0., radius)) * 4.1);",
    "  vec3 flashTint = mix(vec3(1., .52, .25), vec3(1., .94, .84), smoothstep(.51, .80, punch));",
    "  base += flashTint * punch * (.13 + glow * .52) + vec3(1.,.56,.27) * aperture * glow * .23;",
    "  base += volumeLight(texUv);",
    "  base += vec3(1.,.81,.58) * lensWhite * (.074 + exp(-radius*radius*7.)*.73);",
    "  base = filmGate(base,texUv);",
    "  float grain = (hash(floor(uv * resolution) + floor(time * 14.)) - .5) * (.004 + .004 * grade);",
    "  float scan = .5 + .5 * sin(uv.y * resolution.y * 2.45);",
    "  base = (base + grain) * (1. - scan * (.035 + energy * .035) - edge * .16);",
    "  gl_FragColor = vec4(max(vec3(0.), base), 1.);",
    "  #include <colorspace_fragment>",
    "}"
  ].join("\n");

  const scripts = new Map();
  function script(url) {
    if(scripts.has(url)) return scripts.get(url);
    const pending = new Promise((resolve, reject) => {
      const loader = document.createElement("script");
      loader.src = url;
      loader.addEventListener("load", () => { loader.remove(); resolve(); }, { once: true });
      loader.addEventListener("error", () => { loader.remove(); reject(new Error("Unable to load "+url)); }, { once: true });
      document.head.append(loader);
    });
    scripts.set(url, pending);
    pending.catch(() => scripts.delete(url));
    return pending;
  }

  async function textureAt(src) {
    const image = new Image();
    image.decoding = "async";
    image.src = src;
    await image.decode();
    const texture = new T.Texture(image);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 2;
    texture.needsUpdate = true;
    return texture;
  }
  function assetLoader(smallAssets) {
    const cached = new Map();
    const textures = {};
    const load = key => {
      if(cached.has(key)) return cached.get(key);
      const promise = (async () => {
        const path = "art/" + key + (smallAssets && smaller.has(key) ? ".small" : "") + ".webp";
        if(location.protocol === "file:") {
          const owner = owners.get(key);
          await script("art/" + owner + (smallAssets && smallPacks.has(owner) ? ".small" : "") + ".pack.js");
        }
        textures[key] = await textureAt(globalThis.SITE_ART?.[key] || path);
      })();
      cached.set(key, promise);
      promise.catch(() => cached.delete(key));
      return promise;
    };
    return { textures, load: keys => Promise.all([...new Set(keys)].map(load)) };
  }

  function paint(texture, color = 0xffffff, cutout = false) {
    return new T.MeshBasicMaterial({
      color, map: texture ?? null, alphaTest: cutout ? .13 : 0,
      side: T.DoubleSide, toneMapped: false
    });
  }

  const UNIT = () => new T.PlaneGeometry(1, 1);
  function rasterAspect(map){
    const image=map?.image;
    return (image?.videoWidth||image?.naturalWidth||image?.width||1)/(image?.videoHeight||image?.naturalHeight||image?.height||1);
  }
  function cropToCover(texture, width, height){
    const ratio=width/height;
    const source=rasterAspect(texture);
    const x=Math.min(1,ratio/source), y=Math.min(1,source/ratio);
    texture.repeat.set(x,y);
    texture.offset.set((1-x)*.5,(1-y)*.5);
    return texture;
  }
  function plane(group, material, width, height, position, pitch = 0, yaw = 0, roll = 0) {
    const ratio=material.alphaTest>0&&material.map?rasterAspect(material.map):null;
    if(ratio){
      height=Math.min(height,width/ratio);
      width=height*ratio;
    }
    const object = new T.Mesh(UNIT(), material);
    object.position.set(...position);
    object.scale.set(width, height, 1);
    object.rotation.set(pitch, yaw, roll);
    if(ratio)object.userData.rasterAspect=ratio;
    group.add(object);
    return object;
  }

  function boxes(group, material, elements) {
    const hardware = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), material, elements.length);
    const model = new T.Object3D();
    elements.forEach(([x, y, z, sx, sy, sz, rz = 0], i) => {
      model.position.set(x, y, z);
      model.scale.set(sx, sy, sz);
      model.rotation.z = rz;
      model.updateMatrix();
      hardware.setMatrixAt(i, model.matrix);
    });
    hardware.instanceMatrix.needsUpdate = true;
    hardware.computeBoundingSphere();
    group.add(hardware);
    return hardware;
  }

  function tiled(texture, x, y) {
    const tile = texture.clone();
    tile.wrapS = tile.wrapT = T.RepeatWrapping;
    tile.repeat.set(x, y);
    tile.needsUpdate = true;
    return tile;
  }

  function randomGenerator(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function rain(group) {
    const random = randomGenerator(1819);
    const triples = [];
    const tails = [];
    const flakes = 1420;
    for (let i = 0; i < flakes; i++) {
      const x = random() * 44 - 22;
      const y = random() * 24;
      const z = random() * 65 - 47;
      triples.push(x, y, z, x, y, z);
      tails.push(0, .35 + random() * 1.2);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(triples, 3));
    geometry.setAttribute("tail", new T.Float32BufferAttribute(tails, 1));
    const material = new T.ShaderMaterial({
      uniforms:  { clockTime: { value: 0 }, strength: { value: 1 } },
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: [
        "attribute float tail;",
        "varying float streak;",
        "uniform float clockTime, strength;",
        "void main() {",
        "  vec3 p = position;",
        "  p.y = mod(p.y - clockTime * (11. + strength * 8.), 24.) - 3.;",
        "  p.x += p.y * .22 + tail * .25;",
        "  p.y += tail * (1. + strength * 1.6);",
        "  streak = tail;",
        "  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);",
        "}"
      ].join("\n"),
      fragmentShader: [
        "varying float streak;",
        "void main() {",
        "  gl_FragColor = vec4(.36, .57, .69, .31 * (1. - min(.77, streak * .48)));",
        "  #include <colorspace_fragment>",
        "}"
      ].join("\n")
    });
    const mesh = new T.LineSegments(geometry, material);
    mesh.frustumCulled = false;
    mesh.renderOrder = 48;
    group.add(mesh);
    return { mesh, material, geometry, flakes };
  }

  function buildRoof(scene, art, layouts) {
    const group = new T.Group();
    group.name = "Roof and city";
    scene.add(group);
    const city = paint(art["roof-city"], 0xffffff, true);
    const near = paint(art["roof-structure"], 0xf3d4cd, true);
    const cables = paint(art["roof-cables"], 0xffe5d8, true);
    const rail = paint(art["roof-rail"], 0xffdfd2, true);
    const deck = paint(tiled(art["shaft-wall"], 5, 2.5), 0xa5a2ae);
    plane(group, paint(art["roof-sky"]), 163, 82, [2, 10, -62]);
    plane(group, paint(art["roof-city"], 0x948f9c, true), 86, 35, [-13, -8, -46]);
    plane(group, city, 58, 27, [3, -4, -29]);
    plane(group, near, 10.5, 11.9, [9.45, 2.3, -.85], 0, -.03);
    plane(group, paint(art["roof-structure"], 0xa0a7b9, true), 9.8, 10.6, [-11.0, .89, -1.4], 0, .1, .035);
    plane(group, cables, 22, 6.4, [2.9, 7.1, 2.7], 0, -.04);
    plane(group, rail, 14, 4.25, [3.19, .54, 6.2], 0, .025, .012);
    plane(group, paint(art["roof-rail"], 0xa8a4a0, true), 12, 3.94, [1.9, .45, -4.1]);

    plane(group, deck, 51, 21.18, [0, -.065, 13.7], -Math.PI / 2);
    plane(group, deck, 51, 27, [0, -.065, -16.9], -Math.PI / 2);
    plane(group, deck, 24, 6.6, [-15.16, -.065, -.13], -Math.PI / 2);
    plane(group, deck, 24, 6.6, [15.16, -.065, -.13], -Math.PI / 2);
    const well = paint(tiled(art["shaft-wall"],1.05,1.4),0x716975);
    plane(group,well,6.88,8.5,[-3.23,-4.1,-.14],0,Math.PI/2);
    plane(group,well,6.88,8.5,[3.23,-4.1,-.14],0,-Math.PI/2);
    plane(group,well,6.5,8.5,[0,-4.1,-3.48]);
    plane(group,well,6.5,8.5,[0,-4.1,3.24]);
    boxes(group,paint(null,0xce8e62),[[-3.14,-1.98,-1.4,.13,.12,.95],[3.14,-2.22,-1.8,.13,.10,.86]]);

    const surround = [
      [-3.26, -.35, -.25, .50, .95, 7.32], [3.26, -.35, -.25, .50, .95, 7.32],
      [0, -.36, 3.28, 6.63, .94, .49], [0, -.36, -3.59, 6.63, .94, .49],
      [-3.17,.64,-.32,.17,.17,7.0],[3.17,.64,-.32,.17,.17,7.0],
      [-5.0,.72,5.80,5.1,.15,.22],[5.0,.72,5.80,5.1,.15,.22],
      [-5.04,.25,5.79,5.1,.11,.18],[5.04,.25,5.79,5.1,.11,.18],
      [1.9, 7.3, 2, 18, .31, .62], [-9.6, 4.7, 2.0, .37, 9.9, .9], [9.6, 4.7, 2.0, .34, 9.9, .9]
    ];
    for(const x of [-7,-4.9,-2.55,2.55,4.9,7]){
      surround.push([x,.39,5.8,.13,.92,.18]);
    }
    boxes(group, paint(art["hardware"], COLORS.red), surround);
    const hazards=[];
    for(let x=-2.96;x<3.1;x+=.35){
      hazards.push([x,.128,3.275,.13,.021,.36],[x,.127,-3.58,.13,.021,.35]);
    }
    boxes(group, paint(null,0xeea15b),hazards);
    boxes(group, paint(null,COLORS.glow), [[-3.13,.72,3.28,.23,.09,.25],[3.13,.72,3.28,.23,.09,.25],[0,7.08,1.69,2.5,.12,.19]]);
    const rig = globalThis.createProjectionistRig(T, art, layouts.roof, roofActorHeight, false);
    group.add(rig.body);
    return { group, rain: rain(group), rig };
  }

  function buildShaft(scene, art) {
    const group = new T.Group();
    group.name = "Shaft, gate and tunnel";
    scene.add(group);
    const wall = paint(tiled(art["shaft-wall"], 1.35, 7), 0xd7c8c9);
    const end = paint(tiled(art["shaft-wall"], 1.5, 1.3), 0xe5c8bd);
    const iron = paint(art["hardware"], COLORS.steel);
    const guide = paint(art["hardware"], COLORS.red);
    const strip = paint(null, 0xffc190);
    const icy = paint(null, COLORS.ice);
    const opticsPaint = paint(art["projector-lens"], 0xffe3c3, true);
    const framePaint = paint(art["shaft-frame"], 0xffe6dd, true);
    const pipePaint = paint(art["shaft-pipe"], 0xfff2f5, true);
    const lightPaint = paint(art["shaft-light"], 0xf6f0dc, true);

    plane(group, wall, 7.2, 46, [-3.39, -22.85, -.16], 0, Math.PI / 2);
    plane(group, wall, 7.2, 46, [3.39, -22.85, -.16], 0, -Math.PI / 2);
    plane(group, wall, 6.9, 45, [0, -22.5, 3.38]);
    plane(group, wall, 6.9, 35.5, [0, -17.75, -3.68]);
    plane(group, end, 8, 8, [0, -43.8, -.3], -Math.PI / 2);

    const structural = [];
    const signal = [];
    const cool = [];
    for (let y = -3.2; y >= -36; y -= 4.3) {
      structural.push(
        [-3.15, y, -.15, .36, .36, 6.7], [3.15, y, -.15, .36, .36, 6.7],
        [0, y, 3.13, 6.2, .36, .33], [0, y, -3.47, 6.2, .36, .33]
      );
      signal.push([-2.94, y + .36, -2.83, .18, .58, .14], [2.94, y + .36, -2.83, .18, .58, .14]);
      cool.push([-2.92, y + .56, 2.0, .09, .14, 1.15], [2.92, y + .56, 2.0, .09, .14, 1.15]);
    }
    for (const y of [-4.1,-12.7,-21.3,-29.9]) {
      plane(group, framePaint, 6.4, 6.8, [0, y, -.02], Math.PI / 2);
      plane(group, pipePaint, 4.8, 4.25, [-3.29, y + 1.85, -.43], 0, Math.PI / 2);
      plane(group, lightPaint, 4.4, 2.2, [3.28, y - .24, .16], 0, -Math.PI / 2);
    }
    boxes(group, iron, structural);
    boxes(group, guide, [[-3.085,-19.4,-2.1,.25,39.3,.31],[3.085,-19.4,-2.1,.25,39.3,.31],[-3.085,-19.4,1.77,.21,39.3,.25],[3.085,-19.4,1.77,.21,39.3,.25]]);
    boxes(group, strip, signal);
    boxes(group, icy, cool);
    // Upper lights remain visible from the roof and farther down the first shaft bay.
    boxes(group, icy, [[-3.11,-1.67,.23,.08,.14,3.68],[3.11,-1.67,-.26,.08,.14,3.68]]);
    boxes(group, strip, [[0,-2.22,-3.46,4.76,.09,.13],[0,-5.65,3.12,5.33,.12,.17]]);
    const rear = new T.Vector3(OPTICS.rear.x,OPTICS.rear.y,OPTICS.rear.z);
    const front = new T.Vector3(OPTICS.front.x,OPTICS.front.y,OPTICS.front.z);
    const axis = rear.clone().sub(front);
    const seat = paint(tiled(art["shaft-wall"], 1.8, .9),0xc5a28a);
    boxes(group, end, [[-2.91,-39.65,-3.56,.95,7.5,.52],[2.91,-39.65,-3.56,.95,7.5,.52],
      [0,-35.52,-3.58,6.86,.30,.54],[0,-42.07,-3.58,6.86,3.67,.54]]);
    plane(group, opticsPaint, 5.36, 5.28, rear.toArray());
    plane(group, opticsPaint, 3.32, 3.23, front.toArray());
    const barrel = new T.Mesh(new T.CylinderGeometry(2.22,1.62,axis.length(),36,1,true),seat);
    barrel.position.copy(rear).lerp(front,.5);
    barrel.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
    group.add(barrel);
    const brass=paint(art["hardware"],0xbb8767);
    const opticalLight=paint(null,0xffd39d);
    for(let index=0;index<8;index++){
      const step=index/7;
      const size=2.19-.59*step;
      const rim=new T.Mesh(new T.TorusGeometry(size,.071,9,48),index%3===0?opticalLight:brass);
      rim.position.copy(rear).lerp(front,step);
      group.add(rim);
    }
    const projectedLight=new T.Mesh(new T.TorusGeometry(1.28,.059,9,48),opticalLight);
    projectedLight.position.copy(front);
    group.add(projectedLight);
    plane(group,end,7.10,8.35,[-3.3,-39.25,-6.72],0,Math.PI/2);
    plane(group,end,7.10,8.35,[3.3,-39.25,-6.72],0,-Math.PI/2);
    plane(group,end,6.7,7.08,[0,-43.65,-6.72],-Math.PI/2);
    plane(group,end,6.7,7.08,[0,-34.92,-6.72],Math.PI/2);
    return {group};
  }

  function projectorDust(group, source, target) {
    const random = randomGenerator(2914);
    const position = [];
    const point = new T.Vector3();
    const count = 420;
    for (let i = 0; i < count; i++) {
      const along = random();
      point.copy(source).lerp(target, along);
      const radius = Math.sqrt(random()) * (7.04 * along + .06);
      const angle = random() * Math.PI * 2;
      position.push(point.x + Math.cos(angle) * radius, point.y + Math.sin(angle) * radius * .57, point.z);
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute("position", new T.Float32BufferAttribute(position, 3));
    const mesh = new T.Points(geometry, new T.ShaderMaterial({
      uniforms: { clockTime: { value: 0 }, light: { value: .6 } },
      vertexShader: [
        "uniform float clockTime;",
        "varying float wink;",
        "void main() {",
        "  vec3 p = position + vec3(sin(clockTime * .79 + position.y) * .25, sin(clockTime * 1.11 + position.x) * .23, cos(clockTime * 1.47 + position.z) * .38);",
        "  vec4 view = modelViewMatrix * vec4(p,1.);",
        "  wink = .62 + sin(position.x * 9. + clockTime) * .34;",
        "  gl_PointSize = clamp(16. / max(1., -view.z), 1.1, 3.1);",
        "  gl_Position = projectionMatrix * view;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "varying float wink;",
        "uniform float light;",
        "void main() {",
        "  float round = 1. - smoothstep(.08,.5,length(gl_PointCoord - .5));",
        "  gl_FragColor = vec4(.88, .56, .24, round * wink * light);",
        "  #include <colorspace_fragment>",
        "}"
      ].join("\n"),
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false
    }));
    mesh.renderOrder = 50;
    group.add(mesh);
    return { mesh, count };
  }

  function projectorFinish(texture, turn) {
    const material = paint(texture, 0xffe2bd, true);
    material.onBeforeCompile = shader => {
      shader.uniforms.reelTurn = turn;
      shader.fragmentShader = shader.fragmentShader.replace("#include <map_pars_fragment>", `
        #include <map_pars_fragment>
        uniform float reelTurn;
        // Coordinates on drive-console.webp. Keep the painted rims and axle caps fixed.
        vec4 revolveReel(vec4 base, vec2 pixel, vec2 hub, vec2 radii, float slant, float angle) {
          vec2 delta = pixel - hub;
          vec2 face = vec2(delta.x - delta.y * slant, delta.y) / radii;
          float radius = length(face);
          if (radius >= .95 || radius <= .23) return base;
          float s = sin(angle), c = cos(angle);
          vec2 source = (mat2(c, s, -s, c) * face) * radii;
          source = hub + vec2(source.x + source.y * slant, source.y);
          vec2 uv = vec2(source.x / 518., 1. - source.y / 492.);
          float coverage = smoothstep(.23, .32, radius) * (1. - smoothstep(.86, .95, radius));
          return mix(base, texture2D(map, uv), coverage);
        }
      `).replace("#include <map_fragment>", `
        vec2 pixel = vec2(vMapUv.x, 1. - vMapUv.y) * vec2(518., 492.);
        vec4 projector = texture2D(map, vMapUv);
        projector = revolveReel(projector, pixel, vec2(301., 93.), vec2(61., 81.), .12, reelTurn);
        projector = revolveReel(projector, pixel, vec2(358., 258.), vec2(49., 74.), .09, reelTurn * 1.17);
        diffuseColor *= projector;
      `);
    };
    return material;
  }

  function buildCinema(scene, art, layouts) {
    const group = new T.Group();
    group.name = "Screening hall";
    scene.add(group);
    const wall = paint(tiled(art["shaft-wall"], 3, 1.2), 0xafa1aa);
    const floor = paint(tiled(art["shaft-wall"], 5, 3), 0xc09889);
    const steel = paint(art["hardware"], 0xa66455);
    const lip = paint(null, 0xd18c66);
    const light = paint(null, 0xffc58d);
    const ceiling = paint(art["cinema-beam"], 0xffd8ad, true);
    const seats = paint(art["cinema-seat"], 0xf8d5cf, true);
    plane(group, paint(art["cinema-back"]), 33, 17.5, [0,-38.2,-35.6]);
    plane(group, wall, 31, 11.3, [-11.2,-38.55,-22.15], 0, Math.PI / 2);
    // The camera leaves the theater through this maintenance door.
    plane(group, wall, 16.9, 11.3, [11.2,-38.55,-29.25],0,-Math.PI/2);
    plane(group, wall, 5.5, 11.3, [11.2,-38.55,-9.45],0,-Math.PI/2);
    plane(group, wall, 8.6, 1.09, [11.2,-33.45,-16.5],0,-Math.PI/2);
    plane(group, wall, 8.6, 1.16, [11.2,-43.08,-16.5],0,-Math.PI/2);
    boxes(group, steel, [[11.16,-38.3,-20.82,.42,8.9,.39],[11.16,-38.3,-12.18,.42,8.9,.39],[11.16,-34.05,-16.5,.44,.42,8.9]]);
    boxes(group, light, [[11.09,-34.26,-16.5,.06,.065,8.12]]);
    plane(group, floor, 23, 30, [0,-43.63,-22.3], -Math.PI / 2);
    plane(group, wall, 23, 30, [0,-32.92,-22.3], Math.PI / 2);

    const railings = [];
    const lamps = [];
    for (const z of [-8.7,-13.2,-17.7,-22.2,-26.7,-31.2]) {
      railings.push([-10.45,-38.5,z,.3,9,.69],[10.45,-38.5,z,.3,9,.69],[0,-33.62,z,22,.37,.44]);
      lamps.push([-8.68,-33.86,z,2,.16,.26],[8.68,-33.86,z,2,.16,.26],[-2.03,-43.48,z,.16,.06,.51],[2.03,-43.48,z,.16,.06,.51]);
      plane(group, seats, 6.5, 3.14, [-5.17,-42.02,z-1.05],0,.035);
      plane(group, seats, 6.5, 3.14, [5.17,-42.02,z-1.05],0,-.035);
    }
    boxes(group, steel, railings);
    boxes(group, light, lamps);
    plane(group, ceiling, 23.2, 6.9, [0,-32.9,-25.6]);
    plane(group, ceiling, 23.2, 6.9, [0,-33.1,-34.8]);
    const screenBounds=OPTICS.screen;
    const { x, y, z, width, height } = screenBounds;
    const poster=cropToCover(art.poster.clone(),width,height);
    poster.needsUpdate=true;
    const screenPaint = paint(poster);
    screenPaint.color.set(0xfff3e0);
    plane(group, screenPaint, width, height, [x,y,z+.036]);
    plane(group, paint(art["cinema-screen"],0xffd6b5,true),width*1.22,height*1.55,[x,y,z+.08]);
    boxes(group, steel, [[0,y+height*.53,z+.19,width+.56,.31,.46],[0,y-height*.53,z+.19,width+.56,.36,.46],[-width*.52,y,z+.19,.36,height+.56,.46],[width*.52,y,z+.19,.36,height+.56,.46]]);
    boxes(group, lip, [[0,y+height*.57,z+.19,width+.21,.05,.12],[0,y-height*.58,z+.19,width+.21,.05,.12]]);
    const from = new T.Vector3(OPTICS.front.x,OPTICS.front.y,OPTICS.front.z);
    const to = new T.Vector3(OPTICS.screen.x,OPTICS.screen.y,OPTICS.screen.z+.07);
    const dust = projectorDust(group, from, to);

    const operation = globalThis.createProjectionistRig(T,art,layouts.cinema,5.06,true);
    operation.body.position.set(6.43,-39.79,-28.61);
    group.add(operation.body);
    const reelTurn = { value: 0 };
    let lastReelFrame;
    const consoleBody=plane(group, projectorFinish(art["drive-console"], reelTurn),3.12,2.84,[3.40,-41.10,-27.82],0,-.06);
    consoleBody.name = "放映机";
    function windReels(time, playing, calm) {
      if (!calm && lastReelFrame !== undefined) {
        reelTurn.value += SLICE_MOTION.clamp(time - lastReelFrame, 0, .05) * (playing ? 3.8 : .52);
      }
      lastReelFrame = time;
    }
    return {group,dust,operation,consoleBody,windReels,screenBounds,screenPaint,poster,from,to};
  }

  function createStage(canvas, { smallAssets = false } = {}) {
    if (!T) throw new Error("Three.js unavailable");
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, alpha: false, antialias: false, depth: true, powerPreference:"high-performance" });
      renderer.setPixelRatio(1);
      renderer.outputColorSpace = T.SRGBColorSpace;
      renderer.info.autoReset = false;
    } catch (error) {
      throw new Error("WebGL2 unavailable", {cause:error});
    }

    const art = assetLoader(smallAssets);
    const scene = new T.Scene();
    scene.background = new T.Color("#252633");
    const camera = new T.PerspectiveCamera(46, 1, .056, 188);
    const api = {T,paint,plane,boxes,tiled,cropToCover};
    const rooms = {}, preparations = new Map();
    const roomAssets = {
      roof: [...assets.roof,...assets.shared],
      shaft: [...assets.shaft,...assets.shared],
      cinema: [...assets.cinema,"shaft-wall","hardware"],
      catalog: [...assets.catalog,"hardware","shaft-wall","cinema-beam","cinema-seat","projector-lens"],
      about: [...assets.about,"hardware","shaft-wall","cinema-beam","projector-lens"]
    };
    const diveHeight = 3.12;
    const builders = {
      roof: () => buildRoof(scene, art.textures, layouts),
      shaft: () => {
        const room = buildShaft(scene, art.textures);
        room.diveActor = globalThis.createProjectionistRig(T,art.textures,{
          aspect:rasterAspect(art.textures["lin-dive"]),
          parts:{flight:{texture:"lin-dive",box:[0,0,1,1]}}
        },diveHeight,false);
        room.group.add(room.diveActor.body);
        return room;
      },
      cinema: () => buildCinema(scene, art.textures, layouts),
      catalog: () => globalThis.SITE_ROOMS.catalog(api,art.textures),
      about: () => globalThis.SITE_ROOMS.workbench(api,art.textures)
    };
    const from = new T.Vector3(OPTICS.front.x,OPTICS.front.y,OPTICS.front.z);
    const to = new T.Vector3(OPTICS.screen.x,OPTICS.screen.y,OPTICS.screen.z+.07);
    const depthTexture=new T.DepthTexture(1,1);
    depthTexture.minFilter=depthTexture.magFilter=T.NearestFilter;
    const renderTarget = new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthTexture});
    const post = new T.Scene();
    const postCamera = new T.OrthographicCamera(-1,1,1,-1,0,2);
    postCamera.position.z = 1;
    const postMaterial = new T.ShaderMaterial({
      uniforms: {
        image:{value:renderTarget.texture}, resolution:{value:new T.Vector2(1,1)}, time:{value:0}, speed:{value:0},
        energy:{value:0}, punch:{value:0}, grade:{value:2}, aperture:{value:0},
        sceneDepth:{value:depthTexture}, inverseProjection:{value:camera.projectionMatrixInverse},
        worldCamera:{value:camera.matrixWorld}, eyeWorld:{value:camera.position},
        lightOrigin:{value:from}, lightAxis:{value:to.clone().sub(from).normalize()},
        lightLength:{value:to.distanceTo(from)},lightLevel:{value:0},
        lensWhite:{value:0},gate:{value:0},filmClock:{value:0},direction:{value:1}
      },
      vertexShader: meshVertex, fragmentShader: postFragment, depthTest:false, depthWrite:false, toneMapped:false
    });
    post.add(new T.Mesh(new T.PlaneGeometry(2,2), postMaterial));
    const aim = new T.Vector3();
    const marker = new T.Vector3();
    let width = 1, height = 1, film = null;
    const wPortrait = () => width <= 640 && width <= height;
    let frameCount = 0;
    let drawCalls = 0;
    let buffer = "1x1";
    const aspectAudit={planes:0,maxError:0};
    function prepare(names) {
      return Promise.all(names.map(name => {
        if(preparations.has(name)) return preparations.get(name);
        const pending = art.load(roomAssets[name]).then(() => {
          const room = builders[name]();
          scene.remove(room.group);
          room.group.traverse(node=>{
            const expected=node.userData.rasterAspect;
            if(!expected)return;
            const meshWidth=node.geometry.parameters.width*node.scale.x;
            const meshHeight=node.geometry.parameters.height*node.scale.y;
            aspectAudit.planes++;
            aspectAudit.maxError=Math.max(aspectAudit.maxError,Math.abs(meshWidth/meshHeight/expected-1));
          });
          rooms[name] = room;
        });
        preparations.set(name,pending);
        pending.catch(() => preparations.delete(name));
        return pending;
      }));
    }
    function mount(room, visible) {
      if(!room)return false;
      if(visible && room.group.parent !== scene)scene.add(room.group);
      if(!visible && room.group.parent === scene)scene.remove(room.group);
      return visible;
    }
    const gl=renderer.getContext();
    const debugInfo=gl.getExtension("WEBGL_debug_renderer_info");
    const adapter=gl.getParameter(debugInfo?debugInfo.UNMASKED_RENDERER_WEBGL:gl.RENDERER);

    function resize(w, h, quality) {
      width = w; height = h;
      camera.aspect = w / Math.max(1,h);
      camera.updateProjectionMatrix();
      const mode = { high: [.98,1120000], medium: [.86,420000], low: [.67,300000] }[quality];
      const scale = Math.min(mode[0], Math.sqrt(mode[1] / Math.max(1, w*h)));
      const bw = Math.max(1, Math.floor(w*scale));
      const bh = Math.max(1, Math.floor(h*scale));
      const next = bw + "x" + bh;
      if (buffer === next) return;
      buffer = next;
      renderer.setSize(bw,bh,false);
      renderTarget.setSize(bw,bh);
      postMaterial.uniforms.resolution.value.set(bw,bh);
    }

    function project(x,y,z) {
      marker.set(x,y,z).project(camera);
      return {x: (marker.x*.5+.5)*width, y: (.5-marker.y*.5)*height };
    }

    return {
      resize,prepare,project,
      draw(view, state) {
        const { x,y,z,yaw,pitch,roll,fov } = view;
        const {p,time,speed,punch,energy,cue,quality,gazeX,gazeY,calm,playing,
          aperture,gate,white,screenPulse,filmClock,direction,age=0,passage=0,iris=0}=state;
        camera.position.set(x,y,z);
        aim.set(x+Math.sin(yaw)*Math.cos(pitch), y+Math.sin(pitch), z-Math.cos(yaw)*Math.cos(pitch));
        camera.lookAt(aim);
        camera.rotateZ(roll);
        if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
        camera.updateMatrixWorld();
        const {roof:world,shaft,cinema,catalog,about}=rooms;
        const roofMounted=mount(world,y>-5.8&&x<8);
        const shaftMounted=mount(shaft,z>-11.45&&x<7&&p<1);
        const cinemaMounted=mount(cinema,y<-25&&x<24);
        const catalogMounted=mount(catalog,y<-25&&x>2.5&&x<57);
        const aboutMounted=mount(about,x>39);
        const portrait = wPortrait();
        const {mix,stretch} = SLICE_MOTION;
        const narrowFrame = portrait ? 0 : 1 - stretch(.75,1.65,camera.aspect);

        // A different cel takes over behind the entrance rail as Lin tips head-first into the shaft.
        if (roofMounted) {
          const leap = Math.max(0,Math.min(1,(p-.135)/.123));
          const onRoof = 1 - stretch(.17,.29,p);
          world.rig.body.visible=p<.254;
          if(world.rig.body.visible) {
            world.rig.update({time,wind:.69,gazeX,gazeY,speed,glow:punch,calm,operating:false});
            // Short portrait displays share the vertical space with the title above Lin.
            const restScale = portrait ? mix(.80,.97,stretch(568,840,height)) : 1 - .25*narrowFrame;
            const restX = portrait ? 2.27 : -.45 + 1.86*Math.min(camera.aspect,2.15);
            const body = world.rig.body;
            body.scale.multiplyScalar(mix(1,restScale,onRoof));
            body.position.set(mix(restX,.86,leap),
              roofActorHeight*body.scale.y*.5 - .08 + Math.sin(leap*Math.PI)*1.16,
              mix(6.66,.54,leap));
            body.rotation.set(-leap*.56,-.035+leap*.52,-leap*.16);
          }
          world.rain.mesh.visible = !calm;
          world.rain.geometry.setDrawRange(0, quality === "high" ? world.rain.flakes*2 : quality === "medium" ? 1460 : 620);
          world.rain.material.uniforms.clockTime.value = time;
          world.rain.material.uniforms.strength.value = .13 + speed*.6 + cue*.55;
        }

        if(shaftMounted) {
          const diveActor = shaft.diveActor;
          diveActor.body.visible=p>=.254&&p<.592;
          if(diveActor.body.visible) {
            const turn=stretch(.254,.336,p);
            const slip=stretch(.503,.589,p);
            const tilt=-.10+Math.sin(p*20)*.090+.26*slip;
            diveActor.body.position.set(.78-.42*turn+slip*4.14,
              mix(.92,y-5.20,turn),.52*(1-turn)+(z-.37)*turn-slip*.55);
            diveActor.body.quaternion.copy(camera.quaternion);
            diveActor.body.rotateZ(tilt);
            diveActor.update({time,wind:.98,gazeX:0,gazeY:0,speed,glow:.78*punch,calm,operating:false});
            if (portrait) {
              // Fit the tilted cel beside the floor gauge while keeping its vertical exit.
              const local = marker.copy(diveActor.body.position).applyMatrix4(camera.matrixWorldInverse);
              const frameWidth = -2 * local.z * Math.tan(fov * Math.PI / 360) * camera.aspect;
              const celWidth = diveHeight * rasterAspect(art.textures["lin-dive"]);
              const tiltedWidth = celWidth * Math.cos(tilt) + diveHeight * Math.abs(Math.sin(tilt));
              local.x = frameWidth * .11;
              diveActor.body.position.copy(local.applyMatrix4(camera.matrixWorld));
              diveActor.body.scale.multiplyScalar(frameWidth * .68 / (tiltedWidth + .38));
            }
          }
        }

        if (cinemaMounted) {
          cinema.dust.mesh.visible = !calm && quality !== "low";
          cinema.dust.mesh.geometry.setDrawRange(0, quality === "high" ? cinema.dust.count : 175);
          cinema.dust.mesh.material.uniforms.clockTime.value = time;
          cinema.dust.mesh.material.uniforms.light.value = playing ? .96 : .68+speed*.27;
          cinema.operation.body.quaternion.copy(camera.quaternion);
          const seated = stretch(.895,.968,p) * (1 - stretch(3,11,x));
          const side = portrait ? seated : 0;
          const cinemaInset = narrowFrame * seated;
          const inset = 2.26 * (1 - stretch(.47,.87,camera.aspect)) + 3.30 * cinemaInset;
          cinema.operation.body.position.set(mix(6.43-inset,1.60,side),mix(-39.79,-41.25,side)+cinemaInset*.44,mix(-28.61,-18.55,side));
          cinema.consoleBody.position.set(
            mix(3.40 - inset * .55, -1.23, side),
            mix(-40.86, -41.64, side), mix(-27.82, -18.28, side)
          );
          cinema.windReels(time, playing, calm);
          cinema.operation.update({time,wind:.18,gazeX:0,gazeY:0,speed:0,glow:playing?1.12:.68,calm,operating:playing});
          cinema.operation.body.scale.multiplyScalar(1-cinemaInset*.25);
          const dim=1+screenPulse*.53+(playing?.045:0);
          cinema.screenPaint.color.setRGB(dim,dim*.94,dim*.86);
        }
        if(catalogMounted)catalog.update({camera,time,calm,age,passage,iris,portrait,narrowFrame});
        if(aboutMounted)about.update({camera,time,calm,age,passage,iris,portrait,narrowFrame});

        const u = postMaterial.uniforms;
        u.time.value = calm ? 0 : time;
        u.punch.value = calm ? 0 : punch;
        u.speed.value = calm ? 0 : speed;
        u.energy.value = calm ? 0 : energy;
        u.aperture.value = calm ? 0 : aperture;
        u.grade.value = quality === "high" ? 2 : quality === "medium" ? 1 : 0;
        u.lightLevel.value=cinemaMounted&&p>=.642&&x<11?(playing?1.11:.83+.20*speed)*(1-SLICE_MOTION.stretch(4,11,x)):0;
        u.lensWhite.value=calm?0:white;
        u.gate.value=calm?0:gate;
        u.filmClock.value=filmClock;
        u.direction.value=direction;
        renderer.info.reset();
        renderer.setRenderTarget(renderTarget);
        renderer.render(scene,camera);
        renderer.setRenderTarget(null);
        renderer.render(post,postCamera);
        frameCount++;
        drawCalls = renderer.info.render.calls;

        if (p < .79 || !cinemaMounted) return null;
        const screen = cinema.screenBounds;
        return { top: project(0,screen.y + screen.height*.5,screen.z),
          base: project(0,screen.y - screen.height*.5,screen.z) };
      },
      async setPoster(src, isCurrent) {
        await prepare(["cinema"]);
        const cinema=rooms.cinema;
        const texture=await textureAt(src);
        if (isCurrent && !isCurrent()) { texture.dispose(); return; }
        cropToCover(texture,cinema.screenBounds.width,cinema.screenBounds.height);
        if(cinema.screenPaint.map===cinema.poster)cinema.screenPaint.map=texture;
        cinema.poster.dispose();
        cinema.poster=texture;
        cinema.screenPaint.needsUpdate=true;
      },
      syncFilm(video, active) {
        const cinema = rooms.cinema;
        if(!cinema)return;
        if (!active) {
          cinema.screenPaint.map = cinema.poster;
          film?.dispose();
          film=null;
        } else {
          if (!film) {
            film = new T.VideoTexture(video);
            film.colorSpace = T.SRGBColorSpace;
            cropToCover(film,cinema.screenBounds.width,cinema.screenBounds.height);
          }
          cinema.screenPaint.map = film;
        }
        cinema.screenPaint.needsUpdate = true;
      },
      diagnostics() {
        const mounted=Object.keys(rooms).filter(name=>rooms[name].group.parent===scene);
        return {revision:T.REVISION, buffer, drawCalls, frameCount, aspectAudit, renderer:adapter,mounted,prepared:Object.keys(rooms)};
      }
    };
  }

  globalThis.createSiteStage = createStage;
  globalThis.loadSiteScript = script;
})();

