---
title: 'Digital Electronics: From Logic to Architecture'
book_title: Digital Electronics
subtitle: From Logic to Architecture
summary: An undergraduate textbook that starts with how voltages become bits and ends with a small computer that the reader traces one clock cycle at a time.
description: 'Digital Electronics: From Logic to Architecture, a free undergraduate textbook by Sajid Muhaimin Choudhury: twelve chapters from binary numbers and Boolean algebra to SystemVerilog, finite-state machines, CMOS and the SAP-1 computer.'

# publishDate is the release of digital version 1.0.0; the edition year is 2027.
date: 2026-12-23
publishDate: 2026-12-23
lastmod: 2026-12-23
featured: true
weight: 1

authors:
  - me

# The name must contain "featured": that is also the image shown when the page
# is shared.
cover: featured-cover.png
cover_alt: 'Front cover of Digital Electronics: From Logic to Architecture, first edition, by Sajid Muhaimin Choudhury. Six glowing tiles climb like stairs from a square wave, through a logic gate, a multiplexer, a flip-flop and a state machine, to a processor chip.'

# How it stands on the shelf of the Books page: the spine picture is in
# assets/media/banner/, ratio is the cover's width / height, depth is the spine's
# width / the cover's width. Books stand in order of `weight`.
shelf: { spine: spine-digital.webp, ratio: 0.703, depth: 0.205 }

availability: Free digital edition · Print coming soon
highlights:
  - 12 chapters, each with worked examples and exercises
  - SystemVerilog designs checked by simulation
  - Browser games, example code and lecture slides

book_links:
  read: https://sajidlab.org/DE-FLA/read/
  pdf: https://github.com/sajidbuet/DE-FLA/releases/download/v1.0.0/DE-FLA-student-screen.pdf
  pdf_size: 8.2 MB
  website: https://sajidlab.org/DE-FLA/

facts:
  - { label: Edition, value: 'First edition, 2027' }
  - { label: Digital version, value: '1.0.0, released 23 December 2026' }
  - { label: Print, value: 'Paperback and hardcopy coming soon' }
  - { label: ISBN, value: 978-984-36-3751-2 }
  - { label: DOI, value: 10.5281/zenodo.25251010, url: 'https://doi.org/10.5281/zenodo.25251010' }
  - { label: Publisher, value: 'Independently published, Dhaka, Bangladesh' }
  - { label: Licence, value: 'Text and figures CC BY-NC-SA 4.0, except where indicated', url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/' }

# %02d is replaced by the chapter number.
chapter_url: https://sajidlab.org/DE-FLA/read/chapter-%02d/
chapters:
  - Representing information with binary numbers and codes
  - 'Logic functions and Boolean algebra: truth tables, gates and SystemVerilog'
  - 'Minimising logic functions: Karnaugh maps and two-level design'
  - 'Describing hardware in SystemVerilog: structure, behaviour and testbenches'
  - 'Combinational building blocks: multiplexers, decoders and encoders'
  - Arithmetic circuits and the ALU
  - 'Storing a bit: latches, flip-flops and clocked design'
  - Registers, shift registers and counters
  - Finite-state machines
  - Memory
  - Physical implementation of logic
  - 'A simple stored-program computer: SAP-1'

citation: 'Choudhury, S. M. (2027). *Digital Electronics: From Logic to Architecture* (1st ed.). Independently published, Dhaka, Bangladesh. ISBN 978-984-36-3751-2. [https://doi.org/10.5281/zenodo.25251010](https://doi.org/10.5281/zenodo.25251010)'
publication_page: /publication/b-01

# Sourced only from https://sajidlab.org/DE-FLA/ (version 1.0.0). The cover is
# that page's assets/DE-FLA-Cover-Front.png, unmodified; the cover is All
# Rights Reserved, not CC. When print is on sale, update `availability` and
# the Print fact.
---

*Digital Electronics: From Logic to Architecture* is a textbook for the
undergraduate digital electronics course of Electrical and Electronic
Engineering, and for the digital logic design and digital systems design courses
of Computer Science and Engineering.

It begins with a truth table and a circuit that adds two bits. From there the
reader learns how registers hold a result, how a controller chooses the next
step and how memory stores a program. The final chapter puts these parts together
in SAP-1, a small stored-program computer.

SystemVerilog is used alongside the theory: the designs from Chapter 2 onwards
are checked by simulation, and the example code can be downloaded chapter by
chapter. The appendices add a SystemVerilog desk reference, reference tables,
FPGA-board and logic-family data, and a glossary.

## Companion software

- **[SIMILERA](/projects/similera/)** — write, simulate and build the book's
  designs for an FPGA board.
- **[MAVILERA](/projects/mavilera/)** — explore the SAP-1 computer of the final
  chapter in the browser.
- **[Games from the book](https://sajidlab.org/DE-FLA/play/)** — small browser
  puzzles that each turn one idea of a chapter into play.
