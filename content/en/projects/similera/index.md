---
title: SIMILERA
summary: Windows desktop lab for FPGA design — write SystemVerilog, simulate it, build it with open-source tools and load it onto a Nexys A7 board, from one offline installer.
description: SIMILERA (SIMulation and Implementation Lab for Education on Reconfigurable Arrays) is an open-source Windows application for teaching FPGA design. Students write SystemVerilog, simulate it, build it with open-source tools and load it onto a Digilent Nexys A7 board. Release 1.0.0 is one offline installer that needs no administrator rights.

date: 2026-12-23
lastmod: 2026-12-23

project_category: software
status: active
featured: true

license: Apache-2.0

image:
  caption: SIMulation and Implementation Lab for Education on Reconfigurable Arrays

technologies:
  - Rust
  - SystemVerilog
  - FPGA
  - Yosys
  - nextpnr
  - Icarus Verilog
  - Verilator

project_links:
  live: https://sajidlab.org/similera/
  repository: https://github.com/sajidbuet/similera-lab
  release: https://github.com/sajidbuet/similera-lab/releases/tag/v1.0.0

collaborators:
  - me

# Sourced only from https://sajidlab.org/similera/ and the repository README at
# release 1.0.0. Test claims keep the project page's own limits: the author's
# PC, a Windows Sandbox and one lab PC; not yet used in a lab class.
# featured.png is the logo from the project page, on white. The page's
# social-preview.png is not used: it still says "Software under development".
---

## Motivation

An introductory FPGA lab needs a few steps: write the design, simulate it, build
it, load it. Vendor suites are large installs that need an online account, which
is hard to provide on every lab PC. SIMILERA aims to give students the same
workflow from a small set of open-source tools that travel to a lab PC as one
offline installer.

## What it does

SIMILERA runs natively on Windows and follows the conventions of professional
FPGA tools, so that what students learn transfers:

- **Projects and editor** — a New Project wizard, language templates, error
  markers that jump to the source line, and a split view.
- **Simulation and waveforms** — run a testbench with Icarus Verilog, or draw the
  input signals and read the outputs in the same window. Waveforms save and load
  as standard VCD files.
- **Build flow** — synthesis with Yosys, place and route with nextpnr, and the
  bitstream with fpga-as. Timing figures are estimates, not vendor timing.
- **Reading a design** — a schematic view of the synthesized design, a pin table
  that checks for unassigned and duplicate pins, and reports for resources, I/O
  banks and critical paths.
- **Loading the board** — detects the board, refuses the wrong part and loads the
  design over USB through FTDI's D2XX driver.
- **Teaching aids** — 63 plain-language explanations of tool messages, a lint
  panel, and a Consoles tab with the full log and exact command of every step.

## Requirements

Windows 10 or 11, 64-bit; tested on Windows 11, not yet on Windows 10. The
installer is about 405 MB, carries every tool, installs for the current user
without administrator rights, and works offline without an account. It is not
code-signed, so Windows SmartScreen may show a warning. On a PC that has never
been online, FTDI's driver must be installed once before loading a board.

## Status

**Release 1.0.0 (2026-12-23)** is the first full release. It was tested on the
author's PC, in a clean Windows Sandbox without network, and on one lab PC; it
has not yet been used in a lab class. Designs were built and loaded onto a
Digilent Nexys A7-100T. The Nexys A7-50T builds but has not been tried on a
board, and the Sipeed Tang Nano 9K is planned for the second release.

SIMILERA's own code is licensed under Apache-2.0; the bundled open-source tools
keep their own licences, and the SIMILERA name and logo are not covered by
Apache-2.0. SIMILERA is not affiliated with any FPGA or EDA vendor. Its sibling
project, [MAVILERA](/projects/mavilera/), is a browser-based laboratory for
microprocessor architecture.
