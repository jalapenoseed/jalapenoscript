# REALISM

What `REALISM` and `HYPERREALISM` mean in JalapeñoScript, and how to get there. Read this before you touch a material.

Every effect below copies one thing the real world does. Leave one out and people feel it, even when they can't name it. Use the ones your scene has a reason for.

Working code, free to copy: the ones marked * are in [realism.html](realism.html), the ones marked + in [lowrider.html](lowrider.html). Both files are long, so search them for the one you need, like `ambient occlusion` or `god rays`, instead of reading it all. Open them in a browser to switch each one on and off.

## Work in this order

1. **Plain blocks.** See the whole scene in flat gray. Get the sizes, the camera and the light right while there's nothing else to look at. Already have a game? Turn it gray for a minute, then bring the art back.
2. **The base.** Physically based materials, HDR light, filmic tone mapping. Color textures are sRGB. Normal, roughness, displacement and occlusion maps are linear. Nothing below looks right without this.
3. **SKIN**, what things are made of.
4. **GLOW**, what light does to them.
5. **WIGGLE**, how they move.
6. **NITRO**, earn the frame rate back.

## SKIN

| Effect | Without it | Get it right |
|---|---|---|
| Photoscanned assets | everything looks made by the same hand | Real objects, photographed into 3D. A few good ones, turned and scaled, go a long way. Take the baked-in light out of their color, and keep the same texture sharpness across the scene. |
| Procedural noise * | every rock is the same rock | Stack 4 to 6 octaves, each twice as fine and half as strong. Sample in world space so it never tiles. Drive color, height and roughness from the same noise, so they agree. |
| Normal maps * | flat up close | Build them from the same height. Fade them with distance or they sparkle. |
| Roughness maps * | everything is one plastic | Never one number. Wet, worn and touched spots are smoother. Wet is also darker, and puddles lie flat. |
| Displacement + | a rocky wall with a ruler-straight edge | Move the real surface, so outlines and shadows change too. A normal map only fakes it. Spend it up close and fade to a normal map far away. |
| Subsurface scattering * | skin, wax and fruit look painted | Let light out where the object is thin and lit from behind. Tint it like the inside, not the outside. |
| Leaf translucency + | trees turn black against the sun | A leaf lit from behind glows brighter and yellower than its front, with darker veins. Shadows of other leaves still show through it. |
| Metallic flake paint + | car paint looks like colored plastic | Three layers: a metal base in the paint's color, tiny flakes each tilted its own way, and a smooth clear coat on top. The flakes twinkle as you move, the coat stays mirror sharp. Fade the flakes into roughness far away. |

## GLOW

| Effect | Without it | Get it right |
|---|---|---|
| Ambient occlusion * | things float | It darkens sky light only, never direct sun. Keep it tight and dark at contacts, gone in the open. |
| Soft directional shadows * | cutouts | Sharp where things touch, softer with distance. The sun is about half a degree wide. |
| Dynamic reflections + | chrome shows a world that stopped | Shiny things reflect what is happening now. Use the cheapest that fits: a probe for curved things, screen space for floors, ray tracing if you can afford it. A reflection can be half the size and update every other frame. |
| Planar reflections * | water is blue paint | Draw the scene again from a mirrored camera, clip everything under the water, bend it with the ripples. Mix by Fresnel: little looking straight down, almost all of it at a low angle. |
| Water caustics * | the pool floor looks dry | Move a web of bright lines over whatever is underwater, slid along the sun's direction by depth. Multiply sunlight with it, so shadows stay dark. |
| Fresnel rim light * | shapes sink into the background | Brighten edges by (1 - N·V)³ or higher, only where there really is light behind. Subtle. |
| Volumetric fog * | the air is empty | Walk through drifting noise, thicker near the ground and water. Scatter more light toward the sun. |
| Volumetric dust + | sunbeams pass through nothing | Tiny specks that light up only where the sun reaches, drifting slowly, blurry up close. Dozens in view, not thousands. |
| God rays + | light has no direction | They need three things: something that blocks the sun (leaves, slats, a window), something in the air to light up, and a camera that looks toward the sun. Cut them from the shadow map, keep the edges soft. |

## WIGGLE

| Effect | Without it | Get it right |
|---|---|---|
| Cloth simulation + | flags and coats are cardboard | Points held together by springs, pulled by gravity and by wind that comes in gusts. Heavy cloth moves slow with big folds, silk moves fast with small ones. Simulate a coarse mesh, draw a fine one. Far away, a wave in the vertex shader is enough. |
| Splash particles + | things hit water and it doesn't notice | Drops fly up and out, fall with gravity, stretch along their path, and leave a spreading ring where they land. Size it by weight and speed. Sparks, dirt and leaves work the same way. |
| Motion blur + | fast things stutter | Blur along the direction of travel, for about half the time between frames. Things that move across the screen, never the menu or the aim. Give players an off switch, it makes some people sick. |

## What it's called in your engine

| Effect | Three.js (r188) | Godot 4 | Unreal 5 |
|---|---|---|---|
| Plain blocks | a gray `scene.overrideMaterial` | `CSGBox3D` to build, `DEBUG_DRAW_LIGHTING` to look | CubeGrid tool to build, Lighting Only view to look |
| Base | `AgXToneMapping`, sky through `PMREMGenerator` | `tonemap_mode` AgX or ACES, sky as ambient light | on by default |
| Photoscans | glTF with KTX2 textures | glTF import, makes LODs for you | Megascans on Fab, Nanite on |
| Procedural noise | `mx_fractal_noise_float` in TSL, or the `SimplexNoise` addon | `NoiseTexture2D` with `FastNoiseLite` | `Noise` material node |
| Normal maps | `normalMap`, `normalScale` | `normal_texture`, or `NoiseTexture2D.as_normal_map` | Normal input |
| Roughness maps | `roughnessMap`, green channel | `roughness_texture` | Roughness input |
| Displacement | `displacementMap` on a dense mesh | vertex shader on a dense mesh, or `heightmap_texture` to fake it | Nanite mesh, Enable Tessellation on the material, Displacement input |
| Subsurface scattering | `MeshSSSNodeMaterial` with WebGPURenderer, or `MeshPhysicalMaterial` with `transmission`, `thickness` and high roughness | `subsurf_scatter_enabled` | Subsurface Profile shading model |
| Leaf translucency | `MeshSSSNodeMaterial`, `DoubleSide` | `backlight_enabled`, `cull_mode` off | Two Sided Foliage shading model |
| Metallic flake paint | `MeshPhysicalMaterial` with `metalness`, `clearcoat` and the `FlakesTexture` addon as `normalMap` | `metallic`, a flake `normal_texture`, `clearcoat_enabled` | Clear Coat shading model with flakes in the normal, or the Automotive Materials pack on Fab |
| Ambient occlusion | `ao()` from `GTAONode.js`, or a baked `aoMap` | `ssao_enabled` | Lumen, or Ambient Occlusion in a Post Process Volume |
| Soft shadows | `VSMShadowMap`, or `PCFShadowMap` with `shadow.radius` | `light_angular_distance` around 0.5 | Source Angle on the directional light |
| Dynamic reflections | `CubeCamera` for one thing, `ssr()` for floors | `ReflectionProbe` on `UPDATE_ALWAYS`, `ssr_enabled` | Lumen reflections |
| Planar reflections | `Reflector` or `Water` addon, `reflector()` in TSL | a mirrored `Camera3D` in a `SubViewport` | Lumen reflections, or a Planar Reflection actor with Lumen off |
| Water caustics | in the material, along the light's direction | in the shader, same way | in the material, or a light function |
| Fresnel rim | `normalView` and `positionViewDirection` in TSL | `rim_enabled` | `Fresnel` material node |
| Volumetric fog | your own march after the scene | `volumetric_fog_enabled` | Exponential Height Fog with Volumetric Fog on |
| Volumetric dust | instanced sprites near the camera | `GPUParticles3D`, or a `FogVolume` with a noise `density_texture` | Niagara |
| God rays | `godrays()` from `GodraysNode.js` | volumetric fog, `light_volumetric_fog_energy` on the sun | Volumetric Fog, or Light Shaft Bloom on the sun |
| Cloth | the `webgpu_compute_cloth` example | `SoftBody3D` | Chaos Cloth |
| Splashes | the `webgpu_compute_particles_rain` example | `GPUParticles3D` with a `sub_emitter` at collision | Niagara with collision events |
| Motion blur | `motionBlur()` fed by `velocity` | none built in, write a `CompositorEffect` | Motion Blur in a Post Process Volume |

Easy to trip on:

- **Three.js**: `ao()`, `ssr()`, `godrays()` and `motionBlur()` need WebGPURenderer, which falls back to WebGL 2 by itself. `sss()` from `SSSNode.js` is screen-space *shadows*, not subsurface scattering. `PCFSoftShadowMap` was removed. `VolumeNodeMaterial` ignores directional light, so it can't do sunlit mist.
- **Godot**: volumetric fog, screen-space reflections and `light_angular_distance` on the sun need the Forward+ renderer. SSAO also works in Compatibility from 4.6 on. A material can't use height mapping and triplanar at the same time. Particles only hit `GPUParticlesCollision3D` nodes, not physics bodies. Soft bodies want Jolt, the default for new projects since 4.6.
- **Unreal**: Lumen is on by default, and planar reflections don't draw while it is. They also need "Support global clip plane for Planar Reflections" and a restart, which adds about 12% to base pass triangle cost all the time. Volumetric Fog is off at Low and Medium shadow quality, so god rays need a fallback there. No Displacement input? Put `r.Nanite.AllowTessellation=1` and `r.Nanite.Tessellation=1` in DefaultEngine.ini.
- **Photoscans**: check the license. Poly Haven and ambientCG are CC0, so they're fine anywhere, even in a public repo. Megascans are free on Fab for any engine since November 2026, but keep the raw files out of public repos. No scan of the thing you need? Take 50 or more overlapping photos of it on a cloudy day and make your own.

## The rest of the family

Bring one in when the scene asks for it.

- **Global illumination**: color bounces. A red wall warms the floor next to it.
- **Contact shadows**: the tiny gaps shadow maps miss.
- **Triplanar mapping**: cliffs with no stretched textures.
- **Detail maps and decals**: scratches, leaks, stains, moss.
- **Depth of field and bloom**: what a camera does. Small doses.
- **Wind**: grass, leaves and hair never hold still.

## HYPERREALISM

The same list, until it passes for a photo.

1. Start from photos of the real thing, in the light you want. Match them, not your memory of them.
2. Add what people forget: dust in corners, scratches along edges, fingerprints, loose threads, water stains. Nothing real is clean, straight or evenly spaced.
3. Trace the light where the engine can.
4. The camera is part of the photo: exposure, a little grain, soft focus where a lens would have it.
5. Put your screenshot in a row with four real photos. If someone picks it out, ask how they knew. That's the next fix.

## Does it pass?

1. Switch each effect off, one at a time, and compare two screenshots. Can't tell which one is off? Fix it or drop it.
2. Look at noon, at sunset and on a cloudy day. Good materials survive all three.
3. Hold it next to a photo of the real thing. Whatever you notice first is the next fix.
4. 60 fps at the busiest moment. Too slow? Halve the resolution of reflections and fog first, then shorten the shadow distance, then use fewer octaves far away.

Too much is as fake as too little. Turn each one up until you notice it, then go halfway back.

Not going for real? `POLISH` and `GLOWUP` borrow from this page too, in the game's own style. A pixel game gets light beams made of pixels and splashes drawn like the rest of its sprites.
