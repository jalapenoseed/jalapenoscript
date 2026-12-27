# REALISM in Godot 4

What each effect is called here. How to do them right is in [realism.md](realism.md).

- Plain blocks: `CSGBox3D` to build, `DEBUG_DRAW_LIGHTING` to look
- Base: `tonemap_mode` AgX or ACES, sky as ambient light
- Photoscans: glTF import, makes LODs for you
- Procedural noise: `NoiseTexture2D` with `FastNoiseLite`
- Normal maps: `normal_texture`, or `NoiseTexture2D.as_normal_map`
- Roughness maps: `roughness_texture`
- Displacement: vertex shader on a dense mesh, or `heightmap_texture` to fake it
- Subsurface scattering: `subsurf_scatter_enabled`
- Leaf translucency: `backlight_enabled`, `cull_mode` off
- Metallic flake paint: `metallic`, a flake `normal_texture`, `clearcoat_enabled`
- Ambient occlusion: `ssao_enabled`
- Soft shadows: `light_angular_distance` around 0.5
- Dynamic reflections: `ReflectionProbe` on `UPDATE_ALWAYS`, `ssr_enabled`
- Planar reflections: a mirrored `Camera3D` in a `SubViewport`
- Water caustics: in the shader, same way
- Fresnel rim: `rim_enabled`
- Volumetric fog: `volumetric_fog_enabled`
- Volumetric dust: `GPUParticles3D`, or a `FogVolume` with a noise `density_texture`
- God rays: volumetric fog, `light_volumetric_fog_energy` on the sun
- Cloth: `SoftBody3D`
- Splashes: `GPUParticles3D` with a `sub_emitter` at collision
- Motion blur: none built in, write a `CompositorEffect`

Easy to trip on: volumetric fog, screen-space reflections and `light_angular_distance` on the sun need the Forward+ renderer. SSAO also works in Compatibility from 4.6 on. A material can't use height mapping and triplanar at the same time. Particles only hit `GPUParticlesCollision3D` nodes, not physics bodies. Soft bodies want Jolt, the default for new projects since 4.6.
