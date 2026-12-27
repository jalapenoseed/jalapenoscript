# REALISM in Three.js (r188)

What each effect is called here. How to do them right is in [realism.md](realism.md).

- Plain blocks: a gray `scene.overrideMaterial`
- Base: `AgXToneMapping`, sky through `PMREMGenerator`
- Photoscans: glTF with KTX2 textures
- Procedural noise: `mx_fractal_noise_float` in TSL, or the `SimplexNoise` addon
- Normal maps: `normalMap`, `normalScale`
- Roughness maps: `roughnessMap`, green channel
- Displacement: `displacementMap` on a dense mesh
- Subsurface scattering: `MeshSSSNodeMaterial` with WebGPURenderer, or `MeshPhysicalMaterial` with `transmission`, `thickness` and high roughness
- Leaf translucency: `MeshSSSNodeMaterial`, `DoubleSide`
- Metallic flake paint: `MeshPhysicalMaterial` with `metalness`, `clearcoat` and the `FlakesTexture` addon as `normalMap`
- Ambient occlusion: `ao()` from `GTAONode.js`, or a baked `aoMap`
- Soft shadows: `VSMShadowMap`, or `PCFShadowMap` with `shadow.radius`
- Dynamic reflections: `CubeCamera` for one thing, `ssr()` for floors
- Planar reflections: `Reflector` or `Water` addon, `reflector()` in TSL
- Water caustics: in the material, along the light's direction
- Fresnel rim: `normalView` and `positionViewDirection` in TSL
- Volumetric fog: your own march after the scene
- Volumetric dust: instanced sprites near the camera
- God rays: `godrays()` from `GodraysNode.js`
- Cloth: the `webgpu_compute_cloth` example
- Splashes: the `webgpu_compute_particles_rain` example
- Motion blur: `motionBlur()` fed by `velocity`

Easy to trip on: `ao()`, `ssr()`, `godrays()` and `motionBlur()` need WebGPURenderer, which falls back to WebGL 2 by itself. `sss()` from `SSSNode.js` is screen-space *shadows*, not subsurface scattering. `PCFSoftShadowMap` was removed. `VolumeNodeMaterial` ignores directional light, so it can't do sunlit mist.
