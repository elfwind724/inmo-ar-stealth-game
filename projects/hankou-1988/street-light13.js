// Hankou street lighting. Install once after makeWorld; update just after weather.update.
// Reuses dressSurface's world coordinates and noise; no additional lights or draw passes.
const clamp = n => Math.min(1, Math.max(0, n));

// Road and pavement: absorb more light where water collects, exposing less grain.
// Use the incoming light's real specular response, not additive white paint.
const rainFilm = `
float hkFilm = 0.;
if (hkAir.y > .001) {
  vec2 hkP = vHkWorld.xz;
  float hkPool = hkNoise(hkP * vec2(.74, 1.31)) * .69
               + hkNoise(hkP * vec2(2.6, 6.7)) * .31;
  hkFilm = hkAir.y * (.19 + .81 * smoothstep(.26, .69, hkPool))
         * smoothstep(.72, .98, vHkUp);
  diffuseColor.rgb *= mix(vec3(1.), vec3(.51, .57, .62), hkFilm);
  roughnessFactor = mix(roughnessFactor, .215, hkFilm);
}
`;

// A thin layer of water picks up the sky at grazing angles. In the distance
// Three's usual fog still owns the horizon. No scene capture or extra texture.
const skyGlint = `
if (hkFilm > .001) {
  float hkGrazing = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.);
  vec3 hkSky = mix(vec3(.35,.53,.65), vec3(.94,.52,.28), hkAir.w);
  outgoingLight += hkSky * hkFilm * (.008 + .16 * hkGrazing * hkGrazing);
}
`;

// Broken sun through high clouds, projecting continuously onto walls and streets.
// Attenuate direct light only; indirect blue light remains in the shadows.
const brokenSun = `
if (hkAir.z > .001) {
  vec2 hkPlane = (vHkWorld.xz - vHkWorld.y * vec2(.571,-.881)) * vec2(.069,.083)
               + vec2(.018,.008) * hkAir.x;
  float hkMass = smoothstep(.23,.69, hkNoise(hkPlane));
  reflectedLight.directDiffuse *= 1. - .39 * hkMass * hkAir.z;
}
`;

const foot = `
diffuseColor.rgb *= 1. - .26 * (1. - smoothstep(.01,1.4,vHkWorld.y)) * (1. - hkSnow);
`;

export function makeStreetLight13(T, scene, {sun, hemi, bounce} = {}) {
  const air = { value: new T.Vector4(0,0,1,0) };
  const hooked = new Map();
  function install(material) {
    const profile = material?.userData?.hankouFinish;
    if (!material?.isMeshStandardMaterial || hooked.has(material)
        || !['road','stone','structure'].includes(profile)) return;
    const original = material.onBeforeCompile;
    const cache = material.customProgramCacheKey;
    const ground = profile !== 'structure';
    function compile(shader, renderer) {
      original.call(this, shader, renderer);
      const source = shader.fragmentShader;
      if (!['float hkNoise(', 'varying vec3 vHkWorld;', '#include <roughnessmap_fragment>',
          '#include <aomap_fragment>', '#include <opaque_fragment>'].every(s => source.includes(s))) return;
      shader.uniforms.hkAir = air;
      shader.fragmentShader = source
        .replace('#include <common>', '#include <common>\nuniform vec4 hkAir;')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (ground ? rainFilm : foot))
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + brokenSun)
        .replace('#include <opaque_fragment>', (ground ? skyGlint : '') + '\n#include <opaque_fragment>');
    }
    hooked.set(material, { original, cache, compile });
    material.onBeforeCompile = compile;
    material.customProgramCacheKey = () => cache.call(material) + '-street-light13-' + profile;
    material.needsUpdate = true;
  }
  scene.traverse(obj => {
    if (Array.isArray(obj.material)) obj.material.forEach(install);
    else install(obj.material);
  });
  const gold = new T.Color('#ffdfa7'), amber = new T.Color('#ff9a58');
  const blue = new T.Color('#aecdf8'), twilight = new T.Color('#839bd4');
  const earth = new T.Color('#887061'), sunset = new T.Color('#8b5245');
  const tint = new T.Color();
  // weather.update rewrites these values each frame. Keep a snapshot to avoid
  // compounding the grade if a paused scene is redrawn without a weather tick.
  const sources = [];
  function track(light, key, isColor = false) {
    if (!light || light[key] == null) return;
    sources.push({light, key, isColor, base:isColor ? light[key].clone() : light[key],
      applied:isColor ? light[key].clone() : light[key]});
  }
  track(sun,'intensity'); track(sun,'color',true);
  track(hemi,'intensity'); track(hemi,'color',true); track(hemi,'groundColor',true);
  track(bounce,'intensity');
  function ungrade() {
    for (const s of sources) {
      const current = s.light[s.key];
      if (s.isColor) {
        if (current.equals(s.applied)) current.copy(s.base);
        else s.base.copy(current);
      } else if (current === s.applied) s.light[s.key] = s.base;
      else s.base = current;
    }
  }
  function update(seconds, w) {
    const summer = 1 - clamp(w.snow || 0);
    const d = clamp(w.dusk || 0);
    const direct = clamp(w.sun || 0) * summer;
    air.value.set(seconds, clamp((w.wet || 0)*1.18)*summer, direct, d);
    ungrade();
    if (summer > .001) {
      if (sun) {
        sun.color.lerp(tint.copy(gold).lerp(amber,d), direct*.66);
        sun.intensity *= 1 + direct*(.22+.14*d);
      }
      if (hemi) {
        hemi.color.lerp(tint.copy(blue).lerp(twilight,d), .42*summer);
        hemi.groundColor.lerp(tint.copy(earth).lerp(sunset,d), .52*summer);
        hemi.intensity *= 1 - direct*.19;
      }
      if (bounce) bounce.intensity *= 1 + .19*direct;
    }
    for (const s of sources) {
      if (s.isColor) s.applied.copy(s.light[s.key]);
      else s.applied = s.light[s.key];
    }
  }
  function dispose() {
    ungrade();
    for (const [material, {original,cache,compile}] of hooked) {
      if (material.onBeforeCompile !== compile) continue;
      material.onBeforeCompile = original;
      material.customProgramCacheKey = cache;
      material.needsUpdate = true;
    }
    hooked.clear();
  }
  return {update, dispose};
}
