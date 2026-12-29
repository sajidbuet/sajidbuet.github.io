---
title: "Ring to Dip: Build a Simulation, Then Check It"
summary: "Browser exercises for a talk at BRAC University on 30 January 2027: change a photon source on a chip, predict what happens to the Hong-Ou-Mandel dip, and see which answers were checked."
description: "Workshop page for Ring to Dip, a free browser app that links a microring photon-pair source to the Hong-Ou-Mandel dip, with five exercises, a glossary and a list of what is not checked."
date: 2027-01-30
publishDate: 2026-12-29
type: docs
toc: true
---

This page goes with the talk **Cheap to Build, Hard to Trust: AI-Built Simulation Tools from Chip Design to Photonic Quantum Computing**, by Sajid Muhaimin Choudhury (Department of EEE, BUET), at BRAC University on Saturday, 30 January 2027. You can also use it without the talk. You need basic circuits and waves; no quantum mechanics is assumed.

<p><a class="sj-btn sj-btn--primary" href="/ring-to-dip/">Open Ring to Dip</a></p>

[![The Ring to Dip page: controls for a ring, a photon pair and the dip, side by side](images/ring-to-dip.png)](/ring-to-dip/)

The app runs in your browser. There is nothing to install, and your settings stay on your device. Like the rest of this site, the page loads a visit counter from Cloudflare. It works on a phone, but a laptop shows all three steps side by side.

## What the app shows

A ring on a chip, pumped by a laser pulse, can make a pair of photons. Detecting one announces the other. Take one announced photon from each of two identical rings and send them into a beam splitter. If the two photons are alike, they leave together, and the count of "one on each side" falls. That fall is the **Hong-Ou-Mandel dip**, first measured in [1987](https://doi.org/10.1103/PhysRevLett.59.2044).

1. **Ring:** coupling and loss set the linewidth.
2. **Photon pair:** the linewidth and the pump's bandwidth set the purity.
3. **Dip:** the purity and the beam splitter set how deep the dip is.

## Exercises

Press **Reset** before each one. Write down your prediction first: will the dip get deeper or shallower, wider or narrower?

### 1. Couple the ring more strongly

Change the self-coupling *r* from 0.995 to 0.99.

<details><summary>Answer</summary>

The dip gets narrower, 178 to 121 ps, and slightly shallower, 0.900 to 0.872. Light leaves the ring sooner, so each photon is shorter. The pump is now less broad compared with the ring, so the purity falls a little.

</details>

### 2. Lose half of the photons

Change the transmission per photon *η* from 1 to 0.5.

<details><summary>Answer</summary>

The visibility stays at 0.900, and the counts fall to a quarter, because both photons must arrive. This holds only in this simple model. With noise or more than one pair at a time, loss does lower the visibility.

</details>

### 3. Use a narrower pump

Change the pump bandwidth from 10 to 1 GHz.

<details><summary>Answer</summary>

The dip gets much shallower, 0.900 to 0.471, and wider, 178 to 511 ps. The colours of the two photons in a pair are now linked, so the purity falls.

</details>

### 4. Look for the limit

Tick **broadband pump**. Then press Reset and set the pump linewidth ratio *r*<sub>p</sub> to 2.

<details><summary>Answer</summary>

With one very broad pulse and equal linewidths, the visibility stops at 0.917, which is 11/12. The app also warns that such a pump is no longer narrow compared with the spacing of the ring's resonances. Changing the ring does better: 0.950 with a ratio of 2 at 10 GHz.

</details>

### 5. Check the app

Press **Run checks**. Then ask what a green result does not tell you.

<details><summary>Answer</summary>

The 46 cases have expected values that were written down before the code. They cover 46 settings, not every slider position. We also broke the program in 18 ways on purpose, and these 46 cases noticed only 3 of them. A larger set of tests, which is not in the app, notices all 18.

</details>

## What is not checked

- **Not in the model:** more than one pair at a time, detector noise, rings that differ from each other, and two-pulse pumping. **Assumptions** in the app has the full list.
- **Not compared with an experiment:** the expected values come from equations, some of them derived for this project.
- **Rests on one method:** the dip widths at a finite pump bandwidth.
- **Not covered by the checks in the app:** settings between the 46 cases, and ring constants other than the defaults.

Use it for teaching and first estimates. It is not a design tool. Claude Code wrote the app, its tests and a first draft of this page.

## Glossary

| Term | Meaning |
| --- | --- |
| Ring resonator | A waveguide bent into a circle that stores light at certain wavelengths |
| Linewidth | The width of a ring's resonance at half its depth |
| Beam splitter, coupler | Sends light to two outputs; on a chip, two waveguides that run close together |
| Pump, signal, idler | The laser light that goes in; the two photons of the pair that comes out |
| Purity | The chance that two photons match in shape |
| Coincidence | Both detectors click together |
| Visibility | The depth of the dip divided by the level far away |

## Sources and related tools

- Joint spectrum and purity of photon pairs from a ring: [arXiv:1711.02401](https://arxiv.org/abs/1711.02401)
- Visibility and purity: [arXiv:1711.00080](https://arxiv.org/abs/1711.00080)
- [SIMILERA](https://sajidlab.org/similera/), an FPGA design lab, and [MAVILERA](https://sajidlab.org/mavilera/), a microprocessor architecture lab
- [Digital Electronics: From Logic to Architecture](https://sajidlab.org/DE-FLA/), a free textbook

The app is released under the [Apache License 2.0](/ring-to-dip/LICENSE).
