# REALISM in Unreal 5

What each effect is called here. How to do them right is in [realism.md](realism.md).

- Plain blocks: CubeGrid tool to build, Lighting Only view to look
- Base: on by default
- Photoscans: Megascans on Fab, Nanite on
- Procedural noise: `Noise` material node
- Normal maps: Normal input
- Roughness maps: Roughness input
- Displacement: Nanite mesh, Enable Tessellation on the material, Displacement input
- Subsurface scattering: Subsurface Profile shading model
- Leaf translucency: Two Sided Foliage shading model
- Metallic flake paint: Clear Coat shading model with flakes in the normal, or the Automotive Materials pack on Fab
- Ambient occlusion: Lumen, or Ambient Occlusion in a Post Process Volume
- Soft shadows: Source Angle on the directional light
- Dynamic reflections: Lumen reflections
- Planar reflections: Lumen reflections, or a Planar Reflection actor with Lumen off
- Water caustics: in the material, or a light function
- Fresnel rim: `Fresnel` material node
- Volumetric fog: Exponential Height Fog with Volumetric Fog on
- Volumetric dust: Niagara
- God rays: Volumetric Fog, or Light Shaft Bloom on the sun
- Cloth: Chaos Cloth
- Splashes: Niagara with collision events
- Motion blur: Motion Blur in a Post Process Volume

Easy to trip on: Lumen is on by default, and planar reflections don't draw while it is. They also need "Support global clip plane for Planar Reflections" and a restart, which adds about 12% to base pass triangle cost all the time. Volumetric Fog is off at Low and Medium shadow quality, so god rays need a fallback there. No Displacement input? Put `r.Nanite.AllowTessellation=1` and `r.Nanite.Tessellation=1` in DefaultEngine.ini.
