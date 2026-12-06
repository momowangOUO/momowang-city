(function () {
  "use strict";

  const HALF_TURN = Math.PI / 2;
  const FLOOR = -44;
  const CEILING = -32;
  const PORTAL = { x: 45.25, y: -37.95, z: -21.4 };

  function surface(api, texture, color, repeatX, repeatY) {
    return api.paint(texture ? api.tiled(texture, repeatX, repeatY) : null, color);
  }

  function cutout(api, group, texture, height, position, color) {
    if (!texture) return null;
    const image = texture.image;
    const width = image?.naturalWidth || image?.width || height;
    const pixelsTall = image?.naturalHeight || image?.height || height;
    return api.plane(group, api.paint(texture, color, true), height * width / pixelsTall, height, position);
  }

  function ring(api, group, material, position, radius, thickness, pitch = 0, yaw = 0) {
    const mesh = new api.T.Mesh(new api.T.TorusGeometry(radius, thickness, 8, 36), material);
    mesh.position.set(...position);
    mesh.rotation.set(pitch, yaw, 0);
    group.add(mesh);
    return mesh;
  }

  function cylinder(api, group, material, radius, length, position, pitch = 0, roll = 0) {
    const mesh = new api.T.Mesh(new api.T.CylinderGeometry(radius, radius, length, 18), material);
    mesh.position.set(...position);
    mesh.rotation.set(pitch, 0, roll);
    group.add(mesh);
    return mesh;
  }

  function brace(api, group, material, radius, from, to) {
    const start = new api.T.Vector3(...from);
    const end = new api.T.Vector3(...to);
    const direction = end.clone().sub(start);
    const mesh = cylinder(api, group, material, radius, direction.length(), start.lerp(end, .5).toArray());
    mesh.quaternion.setFromUnitVectors(new api.T.Vector3(0, 1, 0), direction.normalize());
    return mesh;
  }

  function halo(api, group, color, strength, width, height, position, pitch = 0, yaw = 0) {
    const { T } = api;
    const material = new T.ShaderMaterial({
      uniforms: { color: { value: new T.Color(color) }, strength: { value: strength } },
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      toneMapped: false,
      vertexShader: `
        varying vec2 coords;
        void main() {
          coords = uv * 2.0 - 1.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform vec3 color;
        uniform float strength;
        varying vec2 coords;
        void main() {
          float distanceToCenter = length(coords);
          float spread = exp(-3.8 * distanceToCenter * distanceToCenter);
          float softEdge = 1.0 - smoothstep(0.48, 1.0, distanceToCenter);
          gl_FragColor = vec4(color, spread * softEdge * strength);
          #include <colorspace_fragment>
        }`,
    });
    return api.plane(group, material, width, height, position, pitch, yaw);
  }

  function tunnel(api, group, material, steel, light, xStart, xEnd, zStart, zEnd, top, bottomStart, bottomEnd) {
    const { plane, boxes } = api;
    const depth = xEnd - xStart;
    const width = zEnd - zStart;
    const x = (xStart + xEnd) / 2;
    const z = (zStart + zEnd) / 2;
    const bottom = Math.min(bottomStart, bottomEnd);
    const rise = bottomEnd - bottomStart;
    plane(group, material, depth, top - bottom, [x, (top + bottom) / 2, zStart]);
    plane(group, material, depth, top - bottom, [x, (top + bottom) / 2, zEnd], 0, Math.PI);
    plane(group, material, depth, width, [x, top, z], HALF_TURN);
    plane(group, material, Math.hypot(depth, rise), width, [x, (bottomStart + bottomEnd) / 2, z], -HALF_TURN, -Math.atan2(rise, depth));

    const ribs = [];
    const fixtures = [];
    for (let position = xStart + .45; position < xEnd - .25; position += 2.35) {
      const floor = bottomStart + rise * ((position - xStart) / depth);
      ribs.push(
        [position, (top + floor) / 2, zStart + .11, .19, top - floor, .24],
        [position, (top + floor) / 2, zEnd - .11, .19, top - floor, .24],
        [position, top - .13, z, .19, .26, width],
        [position, floor + .06, z, .25, .09, width],
      );
      fixtures.push(
        [position + .25, top - .31, zStart + .69, 1.15, .038, .072],
        [position + .25, floor + .59, zEnd - .20, .62, .035, .09],
      );
    }
    boxes(group, steel, ribs);
    boxes(group, light, fixtures);
    halo(api, group, 0xd55531, .13, depth * .95, 2.9, [x, top - .04, zStart + 1.1], HALF_TURN);
    halo(api, group, 0x749fc4, .10, depth, 2.6, [x, top - 1.1, zEnd - .016], 0, Math.PI);
  }

  function wallAroundOpening(api, group, material, x, zMin, zMax, opening) {
    const { plane } = api;
    const z = (opening.zMin + opening.zMax) / 2;
    const add = (z0, z1, y0, y1) => plane(group, material, z1 - z0, y1 - y0,
      [x, (y0 + y1) / 2, (z0 + z1) / 2], 0, HALF_TURN);
    if (opening.zMin > zMin) add(zMin, opening.zMin, FLOOR, CEILING);
    if (opening.zMax < zMax) add(opening.zMax, zMax, FLOOR, CEILING);
    if (opening.yMax < CEILING) plane(group, material, opening.zMax - opening.zMin, CEILING - opening.yMax,
      [x, (CEILING + opening.yMax) / 2, z], 0, HALF_TURN);
    if (opening.yMin > FLOOR) plane(group, material, opening.zMax - opening.zMin, opening.yMin - FLOOR,
      [x, (FLOOR + opening.yMin) / 2, z], 0, HALF_TURN);
  }

  function reel(api, group, position, radius, material, highlight, pitch = 0) {
    const rotor = new api.T.Group();
    rotor.position.set(...position);
    rotor.rotation.x = pitch;
    group.add(rotor);
    ring(api, rotor, material, [0, 0, -.072], radius, .052);
    ring(api, rotor, highlight, [0, 0, .072], radius, .037);
    ring(api, rotor, material, [0, 0, .101], radius * .26, .058);
    cylinder(api, rotor, material, radius * .165, .20, [0, 0, 0], HALF_TURN);
    const spokes = [];
    for (let index = 0; index < 5; index++) {
      const angle = index * Math.PI * 2 / 5;
      spokes.push([-Math.sin(angle) * radius * .55, Math.cos(angle) * radius * .55, .058,
        radius * .19, radius * .78, .085, angle]);
    }
    api.boxes(rotor, material, spokes);
    return rotor;
  }

  function filmStrip(api, group, frameCount, sample) {
    const { T } = api;
    const uvs = [];
    const indices = [];
    const segments = frameCount * 3;
    for (let index = 0; index <= segments; index++) {
      const frame = index / segments * frameCount;
      uvs.push(frame, 0, frame, 1);
      if (index > 0) {
        const vertex = index * 2;
        indices.push(vertex - 2, vertex, vertex - 1, vertex - 1, vertex, vertex + 1);
      }
    }
    const geometry = new T.BufferGeometry();
    const positions = new T.Float32BufferAttribute((segments + 1) * 6, 3);
    geometry.setAttribute("position", positions);
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    const material = new T.ShaderMaterial({
      uniforms: { offset: { value: 0 } },
      defines: sample ? {} : { BENCH_STRIP: 1 },
      side: T.DoubleSide,
      toneMapped: false,
      vertexShader: `
        varying vec2 coords;
        void main() {
          coords = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform float offset;
        varying vec2 coords;
        void main() {
          float frame = coords.x + offset;
          float height = coords.y;
          float border = min(height, 1.0-height);
          float perforation = fract(frame * 4.0);
          if (border > 0.035 && border < 0.119 && perforation > 0.15 && perforation < 0.71) discard;
          float gate = smoothstep(0.026, 0.087, min(fract(frame), 1.0-fract(frame)));
          float inner = smoothstep(0.16, 0.19, border);
          float density = fract(sin(floor(frame) * 27.19 + 13.3) * 43758.5453);
          vec3 edge = vec3(0.36, 0.16, 0.066);
          vec3 image = vec3(0.07, 0.033, 0.022) + density * vec3(0.16, 0.075, 0.05);
          vec3 stock = mix(edge, image * gate, inner);
          #ifdef BENCH_STRIP
          float leader = 1.0 - smoothstep(0.15, 2.15, coords.x);
          stock = mix(stock, vec3(.43, .30, .19) * mix(.41, 1., max(gate, 1. - inner)), leader);
          #endif
          gl_FragColor = vec4(stock, 1.0);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new T.Mesh(geometry, material);
    if (sample) {
      for (let index = 0; index <= segments; index++) {
        positions.setXYZ(index * 2, ...sample(index / segments, -.5));
        positions.setXYZ(index * 2 + 1, ...sample(index / segments, .5));
      }
    } else {
      mesh.frustumCulled = false;
    }
    group.add(mesh);
    return mesh;
  }

  function catalog(api, art) {
    const { T, paint, plane, boxes } = api;
    const group = new T.Group();
    group.name = "选片台与连廊";

    const structure = paint(art.hardware, 0x546173);
    const cabinet = paint(art.hardware, 0xbfa9a3);
    const base = paint(art.hardware, 0x827078);
    const iron = paint(art.hardware, 0xb1a4a7);
    const bronze = paint(art.hardware, 0xc8a18c);
    const highlight = paint(null, 0xc9956d);
    const recess = paint(null, 0x171724);
    const tungsten = paint(null, 0xffbc87);
    const red = paint(null, 0xc65c49);
    const walls = surface(api, art["shaft-wall"], 0x60667b, 2, 1);
    const floor = surface(api, art.hardware, 0x4a3e43, 6, 6);
    const corridor = surface(api, art["shaft-wall"], 0x827270, 2.4, 1);

    tunnel(api, group, corridor, structure, tungsten, 11.18, 22.94, -20.82, -12.18, -34.02, -42.52, -43.97);
    plane(group, floor, 24.3, 25, [33.12, FLOOR, -21.50], -HALF_TURN);
    plane(group, walls, 24.3, 25, [33.12, CEILING, -21.50], HALF_TURN);
    plane(group, walls, 24.3, 12, [33.12, -38, -34]);
    plane(group, walls, 24.3, 12, [33.12, -38, -9], 0, Math.PI);
    wallAroundOpening(api, group, walls, 21, -34, -9, { zMin: -20.82, zMax: -12.18, yMin: -43.97, yMax: -34.02 });
    wallAroundOpening(api, group, walls, PORTAL.x, -34, -9, { zMin: -25, zMax: -18, yMin: -42, yMax: -34 });

    const columns = [];
    const cables = [];
    const serviceLights = [];
    for (const x of [22.3, 26.5, 31.8, 37.25, 41.9, 44.6]) {
      columns.push([x, -38, -31.6, .25, 12, .33], [x, -32.82, -22.1, .30, .33, 19.0]);
      cables.push([x + .3, -34, -31.35, .035, 4, .04]);
      serviceLights.push([x + .45, -33.03, -22.75, .055, .075, 2.5]);
    }
    boxes(group, structure, columns);
    boxes(group, bronze, cables);
    boxes(group, red, serviceLights);
    halo(api, group, 0x4d89ba, .24, 12.5, 9.5, [38.1, -36.65, -33.97]);

    const console = new T.Group();
    console.position.set(29.15, -39.70, -25.37);
    console.rotation.y = .025;
    group.add(console);
    boxes(console, base, [
      [0, -2.12, -.21, 13.75, 4.0, 1.36],
      [0, -3.27, 1.32, 13.95, 1.55, 1.56],
      [-6.45, -3.75, .60, .73, .86, 2.43],
      [6.45, -3.75, .60, .73, .86, 2.43],
    ]);
    boxes(console, cabinet, [
      [0, .08, .1, 13.7, 7.9, .54],
      [0, 3.31, .54, 13.8, 1.31, .47],
      [0, -2.65, .63, 13.85, .54, .58],
    ]);
    boxes(console, recess, [[0, -.18, .43, 13.22, 4.91, .2], [0, -3.12, 1.74, 12.84, .50, .17]]);
    boxes(console, iron, [
      [-6.95, .08, .49, .36, 7.95, .8], [6.95, .08, .49, .36, 7.95, .8],
      [0, 4.06, .46, 13.9, .19, .86], [0, 2.60, .60, 13.75, .14, .46],
      [0, -2.57, .70, 13.86, .20, .43], [0, -3.79, 1.75, 13.77, .24, .82],
    ]);
    boxes(console, bronze, [
      [0, 4.13, .90, 13.74, .047, .04], [0, 2.64, .86, 13.60, .034, .042],
      [-6.8, .07, .91, .055, 7.97, .037], [6.8, .07, .91, .055, 7.97, .037],
      [0, -3.48, 2.19, 13.82, .047, .06],
    ]);
    const ventilation = [];
    for (const x of [-4.65, -.25, 4.23]) for (let slot = -3; slot <= 3; slot++) {
      ventilation.push([x + slot * .14, -3.74, 2.13, .048, .25, .031]);
    }
    boxes(console, recess, ventilation);
    const film = filmStrip(api, console, 21, (u, edge) => [
      (u - .5) * 12.30, -3.01 + Math.sin(u * Math.PI * 3) * .075 + edge * .39,
      2.36 + Math.sin(u * Math.PI * 2) * .11 - edge * .34,
    ]);
    const rollers = [];
    for (const x of [-6.18, 6.18]) {
      const shaft = cylinder(api, console, bronze, .22, .68, [x, -2.99, 2.52], -.48, .15);
      cylinder(api, shaft, highlight, .254, .082, [0, .32, 0]);
      cylinder(api, shaft, iron, .25, .064, [0, -.32, 0]);
      boxes(shaft, recess, [[.192, 0, .117, .041, .52, .041]]);
      rollers.push(shaft);
    }
    halo(api, console, 0xcc744f, .13, 13.1, 2.1, [0, -3.11, 2.55]);

    const bulbHousing = cylinder(api, group, bronze, .45, .23, [23.2, -35.35, -23.24]);
    cylinder(api, bulbHousing, tungsten, .25, .20, [0, -.17, 0]);
    cylinder(api, group, structure, .05, 2.8, [23.2, -33.96, -23.24]);
    halo(api, group, 0xff9656, .40, 3.7, 3.8, [23.2, -35.6, -23.02]);
    halo(api, group, 0xd88c60, .15, 8.8, 5.4, [24.15, -37.77, -24.04]);

    boxes(group, structure, [[36.78, -35.8, -27, 1.83, 1.22, 1.13], [36.83, -39.5, -27.31, .43, 6.55, .55]]);
    const projector = reel(api, group, [36.78, -34.08, -26.68], .80, iron, highlight);
    cylinder(api, group, bronze, .37, .42, [37.67, -35.78, -26.49], HALF_TURN);
    if (art["projector-lens"]) {
      cutout(api, group, art["projector-lens"], .51, [37.67, -35.78, -26.26], 0xe7d3c0);
    }
    halo(api, group, 0x94ccec, .37, 2.55, 1.85, [37.67, -35.78, -26.19]);

    const character = new T.Group();
    character.position.set(37.30, -39.96, -24.06);
    group.add(character);
    const rin = cutout(api, character, art["iris-lin"], 4.98, [0, 0, 0], 0xf2e2d9);
    const reflected = halo(api, character, 0xff9755, .23, 3.9, 3.5, [-1.01, -.28, .052]);
    if (!rin) reflected.visible = false;

    const portal = new T.Group();
    portal.position.set(PORTAL.x, PORTAL.y, PORTAL.z);
    portal.rotation.y = HALF_TURN;
    group.add(portal);
    const shell = ring(api, portal, iron, [0, 0, .04], 3.47, .18);
    shell.scale.set(.97, 1.13, 1);
    const lip = ring(api, portal, bronze, [0, 0, -.21], 3.31, .065);
    lip.scale.set(.97, 1.12, 1);
    const rearLip = ring(api, portal, structure, [0, 0, .44], 3.45, .13);
    rearLip.scale.copy(shell.scale);
    const frameLight = ring(api, portal, highlight, [0, 0, -.285], 3.36, .028);
    frameLight.scale.copy(lip.scale);
    boxes(portal, structure, [
      [-3.54, 0, 0, .22, 7.2, .69], [3.54, 0, 0, .22, 7.2, .69],
      [0, 3.66, .10, 6.89, .34, .92], [0, -3.80, .10, 6.85, .27, .86],
    ]);
    const line = plane(portal, tungsten, 5.3, .027, [0, .025, -.075]);
    const flare = halo(api, portal, 0xffa065, .34, 5.74, 1.02, [0, .025, -.095]);
    const lineWidth = line.scale.x;
    const flareWidth = flare.scale.x;
    const narrowWarm = paint(null, 0xad7359);
    tunnel(api, group, corridor, structure, narrowWarm, 45.26, 54.98, -25, -18, -34.01, -41.98, -43.97);

    return {
      group,
      update({ camera, time = 0, calm = false, passage = 0, iris = 0, portrait = false, narrowFrame = 0 } = {}) {
        const oscillation = calm ? 0 : Math.sin(time * 1.64);
        const rightMargin = camera ? .99 * (1 - narrowFrame) * (1 - SLICE_MOTION.stretch(1.72,1.98,camera.aspect)) : 0;
        character.position.set((portrait ? 32.92 : 37.30 - narrowFrame * 3.95 - rightMargin) + oscillation * .022,
          (portrait ? -36.26 : -39.96 - narrowFrame * .62) + oscillation * .036, portrait ? -23.76 : -24.06);
        character.scale.setScalar(portrait ? .49 : 1 - narrowFrame * .39 - rightMargin * .21);
        if (camera) character.rotation.y = Math.atan2(camera.position.x - character.position.x,
          Math.max(2.0, camera.position.z - character.position.z)) * .21;
        if (rin) rin.rotation.z = oscillation * .006;
        reflected.material.uniforms.strength.value = .20 + oscillation * .035 + iris * .22;
        projector.rotation.z = calm ? .14 : time * .35;
        rollers.forEach((roller, index) => { roller.rotation.y = calm ? 0 : time * (.63 - .09 * index); });
        film.material.uniforms.offset.value = calm ? 0 : time * .36;

        // The luminous line spans the aperture without adding a screen to the camera path.
        const lit = passage > 0 && passage < .45;
        const progress = Math.max(0, Math.min(1, (passage - .28) / .17));
        const remaining = 1 - progress * progress * (3 - 2 * progress);
        line.visible = lit && remaining > .025;
        flare.visible = lit;
        const span = camera ? Math.max(.035, (PORTAL.x - camera.position.x - .075) * 1.5) : lineWidth;
        line.scale.x = Math.min(lineWidth, span) * remaining;
        line.scale.y = Math.min(.027, span * .015);
        flare.scale.x = Math.min(flareWidth, span) * Math.max(.031, remaining);
        flare.material.uniforms.strength.value = .23 + remaining * .23;
      },
    };
  }

  function workbench(api, art) {
    const { T, paint, plane, boxes, cropToCover } = api;
    const group = new T.Group();
    group.name = "剪片工作台";

    const steel = paint(art.hardware, 0x484756);
    const antique = paint(art.hardware, 0x986c57);
    const trim = paint(null, 0xb48366);
    const shadow = paint(null, 0x242029);
    const lampColor = paint(null, 0xffd0a2);
    const walls = surface(api, art["shaft-wall"], 0x65545f, 2, 1);
    const floor = surface(api, art.hardware, 0x433337, 6, 7);

    plane(group, floor, 21, 23, [63.5, FLOOR, -19.5], -HALF_TURN);
    plane(group, walls, 21, 23, [63.5, CEILING, -19.5], HALF_TURN);
    plane(group, walls, 23, 12, [74, -38, -19.50], 0, HALF_TURN);
    plane(group, walls, 21, 12, [63.5, -38, -8], 0, Math.PI);
    wallAroundOpening(api, group, walls, 53, -31, -8, { zMin: -25, zMax: -18, yMin: FLOOR, yMax: -34.01 });
    plane(group, paint(art.workshop, 0xf2e5df), 24, 16, [62, -39, -29.58]);
    const wallGlow = halo(api, group, 0xe18457, .18, 9.6, 7.7, [62.9, -37.91, -29.55]);

    boxes(group, steel, [
      [54.2, -38, -29.06, .24, 12, .29], [73.3, -38, -27.44, .43, 12, .30],
      [62.8, -32.65, -26.65, 19.24, .30, .35], [64.4, -32.98, -14.7, 20.40, .28, .33],
      [71.2, -35.45, -29.37, 3.34, .10, .14], [69.48, -33.97, -29.37, .10, 3.04, .14],
    ]);
    boxes(group, antique, [[67.35, -40.9, -29.30, 8.47, .06, .08]]);
    halo(api, group, 0x5894b5, .19, 6.8, 10.1, [55.42, -36.84, -29.54]);

    const table = new T.Group();
    table.position.set(58.94, -42.07, -22.42);
    group.add(table);
    const topWidth = 13.15;
    const topDepth = 4.65;
    const woodMap = art["bench-top"];
    const wood = paint(woodMap ? cropToCover(woodMap.clone(), topWidth, topDepth) : art.hardware, 0xcba182);
    plane(table, wood, topWidth, topDepth, [0, .028, 0], -HALF_TURN);
    boxes(table, antique, [[0, -.182, 0, topWidth + .032, .35, topDepth]]);
    boxes(table, steel, [
      [-5.37, -1.13, 1.37, .46, 1.65, .42], [5.44, -1.13, 1.37, .48, 1.65, .42],
      [-5.37, -1.13, -1.6, .46, 1.60, .42], [5.44, -1.13, -1.6, .48, 1.60, .42],
      [0, -.45, 2.20, 12.90, .39, .26], [0, -1.62, 1.3, 10.98, .23, .25],
      [4.85, -.367, 2.381, 1.80, .34, .09],
    ]);
    boxes(table, trim, [[0, -.03, 2.332, 12.86, .035, .045]]);
    halo(api, table, 0xf59754, .26, 11.1, 4.4, [-1.72, .05, .13], -HALF_TURN);

    const bins = [
      [-5.74, .15, .83, .76], [-5.74, .37, .83, .73],
      [4.62, .09, -.72, .60], [4.62, .22, -.72, .60],
    ];
    for (const [x, y, z, radius] of bins) {
      cylinder(api, table, antique, radius, .18, [x, y, z]);
      ring(api, table, trim, [x, y + .095, z], radius * .94, .024, -HALF_TURN);
    }
    const takeUpRadius = .81;
    const benchReel = reel(api, table, [1.43, .19, .11], takeUpRadius, antique, trim, -HALF_TURN);
    benchReel.name = "工作台收片盘";
    cylinder(api, table, shadow, .26, .10, [2.88, .10, .83]);
    const looseStrip = filmStrip(api, table, 12);
    looseStrip.name = "工作台胶片";

    const subject = new T.Group();
    subject.position.set(57.02, -39.52, -23.50);
    group.add(subject);
    const rin = cutout(api, subject, art["bench-lin"], 5.5, [0, 0, 0], 0xf8eade);
    const subjectLight = halo(api, subject, 0xfaa767, .12, 5.7, 4.4, [.12, -.82, .036]);
    if (!rin) subjectLight.visible = false;
    looseStrip.visible = Boolean(rin);

    const exit = new T.Vector3(), bend = new T.Vector3(), approach = new T.Vector3(), takeUp = new T.Vector3();
    const characterToTable = table.matrixWorld.clone();
    const leaderTip = new T.Vector3(), insideCutter = new T.Vector3();
    const center = new T.Vector3(), tangent = new T.Vector3(), cross = new T.Vector3();
    const upright = new T.Vector3(), up = new T.Vector3(0, 1, 0);
    function threadBenchFilm() {
      table.updateWorldMatrix(true, false);
      rin.updateWorldMatrix(true, false);
      characterToTable.copy(table.matrixWorld).invert().multiply(rin.matrixWorld);
      // Both marks sit on the painted leader in bench-lin.webp, in source pixels.
      leaderTip.set(486 / 1007 - .5, .5 - 1014 / 1040, 0).applyMatrix4(characterToTable);
      insideCutter.set(572 / 1007 - .5, .5 - 978 / 1040, 0).applyMatrix4(characterToTable);
      const join = SLICE_MOTION.clamp((.134 - leaderTip.y) / (insideCutter.y - leaderTip.y));
      exit.copy(leaderTip).lerp(insideCutter, join);
      exit.z += .012;
      bend.set(exit.x - 1.23, .15, exit.z + .90);
      takeUp.copy(benchReel.position);
      takeUp.z += takeUpRadius - .026;
      approach.set(takeUp.x - 1.42, .16, takeUp.z);

      const vertices = looseStrip.geometry.getAttribute("position");
      const segments = vertices.count / 2 - 1;
      for (let index = 0; index <= segments; index++) {
        const t = index / segments;
        const v = 1 - t;
        center.copy(exit).multiplyScalar(v * v * v).addScaledVector(bend, 3 * v * v * t)
          .addScaledVector(approach, 3 * v * t * t).addScaledVector(takeUp, t * t * t);
        tangent.copy(exit).multiplyScalar(-v * v).addScaledVector(bend, v * v - 2 * v * t)
          .addScaledVector(approach, 2 * v * t - t * t).addScaledVector(takeUp, t * t).normalize();
        upright.copy(up).addScaledVector(tangent, -tangent.y).normalize();
        // The leader stands at the cutter and reel, twisting flat over the wooden deck.
        cross.crossVectors(up, tangent).normalize();
        const twist = .68 * Math.sin(t * Math.PI) ** 2;
        upright.lerp(cross, twist).normalize().multiplyScalar(.103);
        center.y = Math.max(center.y, .031 + Math.abs(upright.y));
        vertices.setXYZ(index * 2, center.x - upright.x, center.y - upright.y, center.z - upright.z);
        vertices.setXYZ(index * 2 + 1, center.x + upright.x, center.y + upright.y, center.z + upright.z);
      }
      vertices.needsUpdate = true;
    }

    const lamp = new T.Group();
    lamp.position.set(56.85, -36.52, -22.31);
    group.add(lamp);
    brace(api, lamp, antique, .106, [-2.69, -5.17, .28], [-2.43, -.13, .36]);
    brace(api, lamp, antique, .093, [-2.43, -.13, .36], [-1.65, .61, .22]);
    brace(api, lamp, antique, .101, [-1.65, .61, .22], [.36, 1.03, -.10]);
    brace(api, lamp, steel, .085, [.36, 1.03, -.10], [.54, .32, 0]);
    cylinder(api, lamp, steel, .32, .16, [-2.69, -5.17, .28]);
    cylinder(api, lamp, trim, .17, .17, [-1.65, .61, .22], HALF_TURN);
    boxes(lamp, antique, [[0, .20, 0, 4.36, .37, .71], [-2.17, -.025, 0, .11, .22, .73], [2.17, -.025, 0, .11, .22, .73]]);
    boxes(lamp, lampColor, [[0, .015, .085, 4.16, .084, .42]]);
    const pool = halo(api, lamp, 0xffa164, .38, 6.1, 4.5, [0, -.44, .25]);
    const lineGlow = halo(api, lamp, 0xffb477, .66, 4.9, .92, [0, .005, .315]);
    const transferGlow = halo(api, group, 0xff9c50, .2, 6.8, 2.9, [53.05, PORTAL.y, PORTAL.z], 0, HALF_TURN);

    return {
      group,
      update({ camera, time = 0, age = 0, calm = false, passage = 0, portrait = false, narrowFrame = 0 } = {}) {
        const breath = calm ? 0 : Math.sin(time * 1.58);
        const cut = calm ? 0 : Math.sin(age * 1.73) * Math.sin(age * 1.73);
        subject.position.x = (portrait ? 59.35 : 57.02 + narrowFrame * 3.26) + .014 * breath;
        subject.position.y = -39.52 + .022 * breath;
        subject.scale.setScalar(portrait ? .93 : 1 - narrowFrame * .23);
        if (camera) {
          const angle = Math.atan2(camera.position.x - subject.position.x, Math.max(2.0, camera.position.z - subject.position.z));
          const enter = passage > .46 ? Math.max(0, 1 - Math.abs(passage - .72) / .26) : 0;
          subject.rotation.y = angle * (.12 + enter * .40);
        }
        lamp.position.x = portrait ? 58.25 : 56.85 + narrowFrame * 1.40;
        if (rin) {
          rin.rotation.z = .007 * breath - .004 * cut;
          threadBenchFilm();
        }
        benchReel.rotation.z = .25 + (calm ? 0 : age * .23);
        looseStrip.material.uniforms.offset.value = calm ? 0 : -age * .58;
        const carry = Math.max(0, 1 - Math.abs(passage - .72) / .21);
        transferGlow.visible = passage > .52 && passage < .93;
        transferGlow.material.uniforms.strength.value = carry * .24;
        lineGlow.material.uniforms.strength.value = .58 + carry * .30;
        pool.material.uniforms.strength.value = .34 + carry * .12 + .019 * breath;
        wallGlow.material.uniforms.strength.value = .18 + .025 * carry;
      },
    };
  }

  globalThis.SITE_ROOMS = { catalog, workbench };
})();
