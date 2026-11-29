---
title: MAVILERA
summary: Browser-based laboratory for exploring microprocessor architecture — RISC-V, SAP-1, SAP-2, Armv7, Intel 8086, a GPU, an NPU, a Raspberry Pi Pico 2 and Hazard3 — with animated datapaths, and programs that can go onto a real Pico 2.
description: MAVILERA (Microprocessor Architecture Visualizer for Interactive Learning, Execution, and Runtime Analysis) is an open-source, architecture-neutral educational platform of processor simulators that run entirely in the browser. Release 1.7.0 adds Pico Full, loading onto a real Raspberry Pi Pico 2, the Hazard3 Laboratory and the Design Studio.

date: 2026-11-02
lastmod: 2026-11-29

project_category: software
status: active
featured: true

license: Apache-2.0

technologies:
  - JavaScript
  - WebAssembly
  - WebUSB
  - RISC-V
  - SystemVerilog
  - HTML

project_links:
  live: https://sajidlab.org/mavilera/
  repository: https://github.com/sajidbuet/mavilera
  documentation: https://sajidlab.org/mavilera/docs/
  release: https://github.com/sajidbuet/mavilera/releases/tag/v1.7.0

collaborators:
  - me

# Sourced only from the repository at release 1.7.0 (README, CITATION.cff,
# site/architectures.json, TRADEMARKS.md). "Tried on a Pico 2 W" is the
# README's own wording: one board, Windows 11, Chrome and Edge. DOIs from
# CITATION.cff (Zenodo).
---

## Motivation

Computer architecture is hard to teach from static diagrams. Students need to
step through programs and watch instructions move through a datapath, without
installing toolchains or uploading their work anywhere — and, for embedded
systems, to take the same program from a simulator onto a real board.

## What it does

MAVILERA is an open-source educational platform for interactive exploration of
microprocessor architecture. Every simulator runs entirely in the browser; no
account is needed and no program or data is uploaded. Each laboratory is an
independent simulator with its own execution engine and tests:

- **RISC-V Laboratory** — RV32I with the M extension: assembler, C-subset
  compiler, and single-cycle, multicycle and five-stage pipelined processors
  animated on their datapaths. Its **Design Studio** runs the processors as
  hardware designs: edit control tables and datapaths without HDL, read the
  generated SystemVerilog, and compile a component's own RTL in the browser.
  The **NPU** tool puts a 4 × 4 systolic array on the processor's bus.
- **SAP-1 and SAP-2** — the simple-as-possible computers, stepped through their
  timing states; SAP-1 can be built from components in the Design Studio.
- **Armv7** — the 32-bit ARM instruction set on single-cycle, multicycle and
  pipelined processors.
- **Intel 8086** — segmented memory, the prefetch queue and interrupts,
  instruction by instruction and clock by clock.
- **GPU** — a SIMT core of RISC-V threads in warps, with an active mask and
  divergent branches, cycle by cycle.
- **Pico 2** — a Raspberry Pi Pico 2 with the RP2350's two Hazard3 RISC-V cores,
  their pipeline and the chip's devices in real time, a board view with user
  circuits, and sample projects. Programs load onto a real Pico 2 over USB from
  Chrome or Edge: assembly and MAVILERA C as a RAM or flash image, and, in
  **Pico Full**, Pico SDK C projects built in the browser.
- **Hazard3** — Hazard3 v1.1.1, Luke Wren's open-source RISC-V processor,
  imported as RTL: RV32IM programs stepped through its three stages clock by
  clock, with its own signals and the waveform.

## Status

**Release 1.7.0 (2026-11-28).** Every release ships a validation record of the
checks it passed. Loading onto a real board was tried on a Pico 2 W in Chrome
and Edge on Windows 11; other boards and operating systems are still to be
tested. MOS 6502 and MIPS modules are planned, not built. MAVILERA is not a
registered trademark, and it is independent of RISC-V International, Arm,
Intel and any other owner of an architecture name.

Cite MAVILERA by its DOI: all versions
[10.5281/zenodo.24237544](https://doi.org/10.5281/zenodo.24237544); release
1.7.0 [10.5281/zenodo.24627332](https://doi.org/10.5281/zenodo.24627332).
