---
title: "spacemd: Molecular Dynamics in Rust, Viewed Live"
description: "spacemd runs molecular dynamics for crystals, liquids and metals from one JSON file, spacetip heats a nanotip with its own emission, and molviewer shows it live."
canonical: "https://spacecorps.tech/blog/spacemd-molecular-dynamics-rust-nanotip-molviewer.html"
date: "2026-12-11"
updated: "2026-12-14"
---

# spacemd: Molecular Dynamics in Rust, Viewed Live

SpaceCorps · 11 December 2026 · Open source

![A card for Space3d-Molecular: molecular dynamics in Rust, where spacemd runs crystals, liquids and metals, spacetip heats a nanotip with its own emission and molviewer shows it live on Space3d](https://spacecorps.tech/blog/media/2026-12-11-spacemd-molecular-dynamics.webp)

*A card for Space3d-Molecular: molecular dynamics in Rust, where spacemd runs crystals, liquids and metals, spacetip heats a nanotip with its own emission and molviewer shows it live on Space3d*

spacemd is a molecular dynamics engine written in Rust that runs crystals, liquids, ionic solids, metals and water from a single JSON input file. It is one part of the [Space3d-Molecular repository](https://github.com/SpaceCorps/Space3d-Molecular), which also holds spacetip, a coupled simulation of a metal nanotip heated by its own electron emission, and molviewer, a live 3-D viewer. This post follows the repository's [README](https://github.com/SpaceCorps/Space3d-Molecular/blob/main/README.md) and docs. One caveat first: the repository holds the public interface, not the engine source.

## What does the Space3d-Molecular repository contain?

The README says the repository holds install instructions, the API reference, input and report formats and runnable client examples. The engines themselves are Rust crates and prebuilt binaries from the SpaceCorps package registry, and their source is not in the repository. The README's table lists four components: spacemd (molecular dynamics), spaceemit (thermal-field electron emission as an HTTP/JSON API), spacetip (the two combined) and molviewer (the live view). The emission API has its own write-up in [GETELEC and spaceemit](https://spacecorps.tech/blog/getelec-spaceemit.html), so this post stays on the dynamics side.

## How do I run a first simulation?

Install the command-line tool from the registry, then run a built-in example. The registry at [https://spacecorps-registry.sliplane.app](https://spacecorps-registry.sliplane.app) needs no account or token. Add it to `~/.cargo/config.toml` once:

```toml
[registries.spacecorps]
index = "sparse+https://spacecorps-registry.sliplane.app/index/"
```

```sh
cargo install spacemd-cli --registry spacecorps
spacemd example argon > argon.json   # liquid argon, 2 048 atoms
spacemd run argon.json               # thermo.csv, report.json, summary.md, g(r), MSD, VACF, trajectory
```

Prebuilt binaries exist for macOS, static Linux and Windows. The README notes that x86\_64 binaries need AVX2, which means Intel Haswell or AMD Excavator from 2013 or newer.

![A copper crystal in the live molviewer window, a screenshot from the repository's assets folder](https://spacecorps.tech/blog/media/spacemd-molecular-dynamics-rust-nanotip-molviewer-2.webp)

This is a real screenshot from the repository's assets: a copper crystal in molviewer.

## What does the input file look like?

A simulation is one JSON file with a system, a list of potentials, neighbour settings, a list of stages and an output block, as described in [docs/md-input.md](https://github.com/SpaceCorps/Space3d-Molecular/blob/main/docs/md-input.md). Two unit systems exist: `metal` (angstrom, eV, femtoseconds, kelvin) and reduced `lj`. Unknown keys are rejected, so typos fail loudly.

The system can be a crystal lattice (`fcc`, `bcc`, `sc`, `diamond`, `rocksalt`), a random gas, a water box or atoms loaded from an extended-XYZ file. The potentials listed in the docs are Lennard-Jones, Morse, Buckingham, damped shifted-force Coulomb, Ewald summation, embedded-atom method, harmonic bonds and angles, and an oscillating electric field. The EAM potential reads LAMMPS `setfl` and `funcfl` files, and a built-in `johnson_cu` model exists for demos and tests only; the docs say to load a published file for production work. Ensembles are NVE, NVT (Langevin, Nosé-Hoover chains, Berendsen) and Berendsen NPT, plus energy minimisation with cell relaxation. Ready-made inputs for argon, Lennard-Jones, NaCl, copper and water are in the [examples folder](https://github.com/SpaceCorps/Space3d-Molecular/tree/main/examples/md).

## What do the reports tell me?

Every run writes `summary.md`, `report.json`, `thermo.csv`, `rdf.csv`, `msd.csv`, `vacf.csv`, a trajectory and `final.extxyz`, per [docs/md-reports.md](https://github.com/SpaceCorps/Space3d-Molecular/blob/main/docs/md-reports.md). Each energy term is reported separately, named after its potential, and the full pressure tensor is included. Statistics carry a block-averaged standard error following Flyvbjerg and Petersen, which suits correlated MD data. Each stage also gets a conserved-quantity drift, a stationarity flag and, when the second half of the stage is stationary, a heat capacity from fluctuations. Structure and dynamics come as g(r) with coordination number and diffusion coefficients from both the mean squared displacement and the velocity autocorrelation. A real sample is in [`sample-output/summary.md`](https://github.com/SpaceCorps/Space3d-Molecular/blob/main/examples/md/sample-output/summary.md).

For a primer on what the method does, this third-party video is a short introduction:

[Molecular Dynamics in 5 Minutes, by MD Simulators](https://www.youtube-nocookie.com/embed/veBZYlD6AF4)

*Molecular Dynamics in 5 Minutes, by MD Simulators. A third-party video, not about spacemd.*

## What is the spacetip nanotip run?

spacetip couples the engines. A copper tip on a substrate sits under a strong applied field. Atoms move by molecular dynamics, an electrostatic solve gives each surface atom its local field, and spaceemit turns that field into emission current and Nottingham heat per atom. The heat flows back into the lattice together with Joule heating and conduction to the substrate. The [guide](https://github.com/SpaceCorps/Space3d-Molecular/blob/main/docs/tip.md) calls out one modelling choice: because real emission heating is slow on MD time scales, an explicit acceleration factor multiplies every heat flow, and steady-state temperatures do not depend on it.

```sh
spacemd example tip > tip.json   # 27k-atom Cu tip under 4 V/nm
spacemd tip tip.json -o tip-out  # current, fields, Nottingham/Joule power, tip temperatures over time
```

According to the README, in the example the apex reaches about 12 V/nm, emits about 43 µA and heats to about 460 K within a few picoseconds. The [Nottingham effect](https://en.wikipedia.org/wiki/Nottingham_effect) is the heating or cooling that comes with emitted electrons carrying away energy. A second example, `tip_thermionic`, shows a hot, low-work-function tip where Nottingham cooling takes over.

![An argon simulation in molviewer, a screenshot from the repository's assets folder](https://spacecorps.tech/blog/media/spacemd-molecular-dynamics-rust-nanotip-molviewer-3.webp)

This second screenshot, also from the repository's assets, shows the argon example in molviewer.

## How fast is it, and how is it checked?

The README's performance table lists a Lennard-Jones liquid of 32k atoms at 40 million atom-steps per second on an Apple M4 Max with 16 threads, and 3.9 million on one thread of an AMD EPYC 7502P. The emission-heated Cu tip with 27k atoms over 20 ps takes 13 s on the M4 Max. The validation table compares against published values: the Lennard-Jones pressure at T\* = 2.0 and ρ\* = 0.8 is 5.286 ± 0.021 against Johnson et al.'s 5.312, the NaCl Madelung constant is 1.74756459 against 1.747565, and liquid argon self-diffusion at 94.4 K falls at 2.43 to 2.55 × 10⁻⁵ cm²/s against [Rahman's 1964 value](https://doi.org/10.1103/PhysRev.136.A405) of 2.43 × 10⁻⁵. These are the project's own numbers, not independent benchmarks. For the same class of tool in wider use, see [LAMMPS](https://www.lammps.org).

## Questions people ask

### Is Space3d-Molecular open source?

Partly. The documentation and examples in the repository are MIT. The spacemd, spaceemit and spacetip crates and binaries use the PolyForm Shield 1.0.0 licence, which the README summarises as free for any purpose except building a product that competes with them. molviewer is proprietary and not distributed, so you cannot run the viewer yourself. The [Space3d engine](https://github.com/SpaceCorps/Space3d) it is built on is open source under Apache-2.0.

### Which units does spacemd use?

`metal` units match LAMMPS `metal` units except that time is in femtoseconds, not picoseconds. The `lj` system uses reduced units.

### Can I drive it from Rust?

Yes. `cargo add spacemd --registry spacecorps` adds the engine, and the tip guide shows a Rust example with `TipSimulation`.

## Try it

Start with the [repository](https://github.com/SpaceCorps/Space3d-Molecular), run the two commands above and open `summary.md`. The engine behind molviewer is described in [Space3d](https://spacecorps.tech/blog/space3d-engine.html). More from the company is on the [engine blog](https://space3d.dev/blog/) and the [game blog](https://play.spacecorps.tech/blog/).

## Read next on our other sites

-   [A procedural jungle shooter in Rust: the Space3d OVERGROWTH demo](https://space3d.dev/blog/procedural-jungle-shooter-rust-engine-overgrowth/)
-   [Space3d engine blog](https://space3d.dev/blog/)
-   [Space3d, the Rust game engine](https://space3d.dev/)

## More from the blog

-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [Web Demo Generator: Patchnote Demo Videos (Archived)](https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html)

- [Tool Calling on Android's Gemini Nano with Kotlin](https://spacecorps.tech/blog/oam-android-gemini-nano-tool-calling-kotlin.html)
- [open-agents: One CLI for Claude, Codex and Gemini](https://spacecorps.tech/blog/open-agents-cli-promptware-memory-claude-codex-gemini.html)
