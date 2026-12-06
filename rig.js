(() => {
  "use strict";

  const limbVertex = [
    "varying vec2 filmUv;",
    "uniform float clockTime, sway, phase;",
    "void main() {",
    "  filmUv = uv;",
    "  vec3 bent = position;",
    "  #ifdef STANDING",
    "  float freeEnd = smoothstep(.07, .36, uv.y) * smoothstep(.33, .91, uv.x);",
    "  #else",
    "  float freeEnd = pow(1. - uv.y, 1.55);",
    "  #endif",
    "  bent.x += sin(uv.y * 7. + clockTime * 3.4 + phase) * sway * freeEnd;",
    "  bent.y += cos(uv.y * 8. + clockTime * 2.2 + phase) * sway * .19 * freeEnd;",
    "  bent.z += sin(uv.y * 3. + clockTime * 3.1 + phase) * sway * .24 * freeEnd;",
    "  gl_Position = projectionMatrix * modelViewMatrix * vec4(bent, 1.);",
    "}"
  ].join("\n");

  const limbFragment = [
    "uniform sampler2D cel;",
    "uniform vec3 ambientTint, rim;",
    "uniform float exposure, rimStrength;",
    "uniform vec2 rimOffset;",
    "varying vec2 filmUv;",
    "void main() {",
    "  vec4 painted = texture2D(cel, filmUv);",
    "  if (painted.a < .035) discard;",
    "  float openSide = 1. - texture2D(cel, filmUv + rimOffset).a;",
    "  vec3 lit = painted.rgb * ambientTint * exposure;",
    "  gl_FragColor = vec4(lit + rim * openSide * rimStrength, painted.a);",
    "  #include <colorspace_fragment>",
    "}"
  ].join("\n");

  const partRules = {
    standing: { layer: 1, flex: .045, phase: 1.2 },
    rear:   { layer: 0, flex: .19, phase: 2.4 },
    coat:   { layer: 1, flex: .055, phase: .0 },
    sleeve: { layer: 2, flex: .075, phase: .9 },
    head:   { layer: 3, flex: 0, phase: .0 },
    eyeL:   { layer: 4, flex: 0, phase: .0 },
    eyeR:   { layer: 5, flex: 0, phase: .0 },
    lidL:   { layer: 6, flex: 0, phase: .0 },
    lidR:   { layer: 7, flex: 0, phase: .0 },
    fringe: { layer: 8, flex: .085, phase: 1.4 },
    reel:   { layer: 9, flex: .012, phase: .2 },
    flight: { layer: 2, flex: .18, phase: 3.2 }
  };

  function createRig(THREE, textures, specification, height, warm) {
    const body = new THREE.Group();
    const parts = new Map();
    const wholeWidth = height * specification.aspect;
    const baseTint = warm ? new THREE.Color("#ffe5c4") : new THREE.Color("#f4f3ff");
    const warmRim = new THREE.Color(warm ? "#ff944c" : "#ff4f49");

    for (const [name, item] of Object.entries(specification.parts)) {
      const rule = partRules[name];
      if (!rule || !textures[item.texture]) continue;
      const [x, y, w, h] = item.box;
      const partHeight = h * height;
      const raster=textures[item.texture].image;
      const ratio=(raster.naturalWidth||raster.width)/(raster.naturalHeight||raster.height);
      const width=partHeight*ratio;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(width, partHeight, rule.flex ? 8 : 1, rule.flex ? 20 : 1),
        new THREE.ShaderMaterial({
          defines: name === "standing" ? { STANDING: 1 } : {},
          uniforms: {
            cel: { value: textures[item.texture] },
            clockTime: { value: 0 },
            sway: { value: 0 },
            phase: { value: rule.phase },
            ambientTint: { value: baseTint },
            rim: { value: warmRim },
            rimStrength: { value: name === "rear" ? .055 : (name === "fringe" ? .018 : 0) },
            exposure: { value: 1 },
            rimOffset: { value: new THREE.Vector2(warm ? -.011 : .012, .003) }
          },
          vertexShader: limbVertex,
          fragmentShader: limbFragment,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          toneMapped: false
        })
      );
      mesh.position.set((x + w * .5 - .5) * wholeWidth, (.5 - y - h * .5) * height, rule.layer * .0028);
      mesh.userData.rasterAspect=ratio;
      mesh.renderOrder = 30 + rule.layer;
      body.add(mesh);
      parts.set(name, {
        mesh, flex: rule.flex, rest: mesh.position.clone()
      });
    }

    return {
      body,
      update({ time, wind, gazeX, gazeY, speed, glow, calm, operating }) {
        const step = Math.floor(time * 12) / 12;
        const breathe = calm ? 0 : Math.sin(step * 1.72);
        const blinkProgress = (time + (warm ? 2.1 : .7)) % 4.46;
        const blinkClosed = !calm && blinkProgress > 4.26 && blinkProgress < 4.38;
        for (const [name, item] of parts) {
          const { mesh, flex, rest } = item;
          mesh.material.uniforms.clockTime.value = step;
          mesh.material.uniforms.sway.value = calm ? 0 : (wind + speed * .85) * flex;
          mesh.material.uniforms.exposure.value=(warm?1.25:.90)+glow*(warm?.205:.15);
          mesh.position.copy(rest);
          if (name === "eyeL" || name === "eyeR") {
            mesh.visible = !blinkClosed;
            mesh.position.x += gazeX * .0045 * height;
            mesh.position.y += gazeY * .0034 * height;
          } else if (name === "lidL" || name === "lidR") {
            mesh.visible = blinkClosed;
          } else if (name === "sleeve") {
            mesh.rotation.z = (operating ? Math.sin(step * 5.4) * .09 : breathe * .012);
          }
          if (name === "head" || name === "eyeL" || name === "eyeR" || name === "lidL" || name === "lidR" || name === "fringe") {
            mesh.position.y += breathe * height * .0029;
          }
        }
        body.scale.setScalar(1+breathe*.0033);
      }
    };
  }

  globalThis.createProjectionistRig = createRig;
})();

