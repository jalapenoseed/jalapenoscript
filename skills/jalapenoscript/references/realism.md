# REALISM

What `REALISM` means in JalapeñoScript, and how to get there. Read this before you touch a material.

Every effect below copies one thing real light does. Leave one out and people feel it, even when they can't name it.

Working code for all ten is in [realism.html](../assets/realism.html), free to copy. It's long, so search it for the one you need, like `5. ambient occlusion`, instead of reading it all. Open it in a browser to switch each one on and off.

## Work in this order

1. **The base.** Physically based materials, HDR light, filmic tone mapping. Color textures are sRGB. Normal, roughness and occlusion maps are linear. Nothing below looks right without this.
2. **SKIN**, the surfaces: noise, normals, roughness, light passing through.
3. **GLOW**, the light: occlusion, shadows, reflections, caustics, rim, fog.
4. **NITRO**: earn the frame rate back.

## The ten

| Effect | Without it | Get it right |
|---|---|---|
| Procedural noise | every rock is the same rock | Stack 4 to 6 octaves, each twice as fine and half as strong. Sample in world space so it never tiles. Drive color, height and roughness from the same noise, so they agree. |
| Normal maps | flat up close | Build them from the same height. Fade them with distance or they sparkle. |
| Roughness maps | everything is one plastic | Never one number. Wet, worn and touched spots are smoother. Wet is also darker, and puddles lie flat. |
| Subsurface scattering | leaves, skin and fruit look painted | Let light out where the object is thin and lit from behind. Tint it like the inside, not the outside. |
| Ambient occlusion | things float | It darkens sky light only, never direct sun. Keep it tight and dark at contacts, gone in the open. |
| Soft directional shadows | cutouts | Sharp where things touch, softer with distance. The sun is about half a degree wide. |
| Planar reflections | water is blue paint | Draw the scene again from a mirrored camera, clip everything under the water, bend it with the ripples. Mix by Fresnel: little looking straight down, almost all of it at a low angle. |
| Water caustics | the pool floor looks dry | Move a web of bright lines over whatever is underwater, slid along the sun's direction by depth. Multiply sunlight with it, so shadows stay dark. |
| Fresnel rim light | shapes sink into the background | Brighten edges by (1 - N·V)³ or higher, only where there really is light behind. Subtle. |
| Volumetric fog | the air is empty | Walk through drifting noise, thicker near the ground and water. Scatter more light toward the sun, and let objects cut shafts in it. |

## What it's called in your engine

| Effect | Three.js (r188) | Godot 4 | Unreal 5 |
|---|---|---|---|
| Base | `AgXToneMapping`, sky through `PMREMGenerator` | `tonemap_mode` AgX or ACES, sky as ambient light | on by default |
| Procedural noise | `mx_fractal_noise_float` in TSL, or the `SimplexNoise` addon | `NoiseTexture2D` with `FastNoiseLite` | `Noise` material node |
| Normal maps | `normalMap`, `normalScale` | `normal_texture`, or `NoiseTexture2D.as_normal_map` | Normal input |
| Roughness maps | `roughnessMap`, green channel | `roughness_texture` | Roughness input |
| Subsurface scattering | `MeshSSSNodeMaterial` with WebGPURenderer, or `MeshPhysicalMaterial` with `transmission`, `thickness` and high roughness | `subsurf_scatter_enabled`, plus `backlight_enabled` for leaves | Subsurface Profile shading model |
| Ambient occlusion | `ao()` from `GTAONode.js` with WebGPURenderer, or a baked `aoMap` | `ssao_enabled` | Lumen, or Ambient Occlusion in a Post Process Volume |
| Soft shadows | `VSMShadowMap`, or `PCFShadowMap` with `shadow.radius` | `light_angular_distance` around 0.5 | Source Angle on the directional light |
| Planar reflections | `Reflector` or `Water` addon, `reflector()` in TSL | a mirrored `Camera3D` in a `SubViewport` | Lumen reflections, or a Planar Reflection actor with Lumen off |
| Water caustics | in the material, along the light's direction | in the shader, same way | in the material, or a light function |
| Fresnel rim | `normalView` and `positionViewDirection` in TSL | `rim_enabled` | `Fresnel` material node |
| Volumetric fog | your own march after the scene, `godrays()` for shafts | `volumetric_fog_enabled` | Exponential Height Fog with Volumetric Fog on |

Easy to trip on:

- **Three.js**: `sss()` from `SSSNode.js` is screen-space *shadows*, not subsurface scattering. `PCFSoftShadowMap` was removed. `VolumeNodeMaterial` ignores directional light, so it can't do sunlit mist.
- **Godot**: volumetric fog, screen-space reflections and `light_angular_distance` on the sun need the Forward+ renderer. SSAO also works in Compatibility from 4.6 on. A material can't use height mapping and triplanar at the same time.
- **Unreal**: Lumen is on by default, and planar reflections don't draw while it is. They also need "Support global clip plane for Planar Reflections" and a restart, which adds about 12% to base pass triangle cost all the time.

## The rest of the family

Bring one in when the scene asks for it.

- **Global illumination**: color bounces. A red wall warms the floor next to it.
- **Contact shadows**: the tiny gaps shadow maps miss.
- **Parallax mapping**: brick and cobble with real depth.
- **Triplanar mapping**: cliffs with no stretched textures.
- **Detail maps and decals**: scratches, leaks, stains, moss.
- **Clear coat**: car paint, waxy fruit, wet leather.
- **Depth of field, bloom, motion blur**: what a camera does. Small doses.
- **Wind**: grass, leaves and cloth never hold still.

## Does it pass?

1. Switch each effect off, one at a time, and compare two screenshots. Can't tell which one is off? Fix it or drop it.
2. Look at noon, at sunset and on a cloudy day. Good materials survive all three.
3. Hold it next to a photo of the real thing. Whatever you notice first is the next fix.
4. 60 fps at the busiest moment. Too slow? Halve the resolution of reflections and fog first, then shorten the shadow distance, then use fewer octaves far away.

Too much is as fake as too little. Turn each one up until you notice it, then go halfway back.
