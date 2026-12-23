---
# Leave the homepage title empty to use the site title
title: ''
date: 2022-10-24
type: landing

design:
  # Phase 3: default section rhythm from the approved spacing scale.
  # Was '6rem' (96px), which produced ~12,800px of homepage.
  spacing: '4.5rem'

sections:
  # ── 1. Hero / Identity ────────────────────────────────────────────────
  - block: hero-with-stats
    id: about
    content:
      # This title is no longer rendered as a visible heading. The wordmark IS the
      # <h1> now (see hero-with-stats/block.html) and this string is its
      # accessible name, so the page keeps exactly one h1 — zero h1 on the
      # homepage was visual-audit P0-03 and Phase 7 gates on h1 === 1.
      title: 'SAJID Lab — Smart & Advanced Junction of Intelligent Devices'
      eyebrow: 'Department of EEE · BUET'
      text: |
        We research photonic and quantum devices, embedded computing and energy systems, and build open-source teaching software.
      # Book, software, PI: blank lines make paragraphs, <br> breaks a line.
      details: |
        **New book:** [*Digital Electronics: From Logic to Architecture*](/books/digital-electronics/), free to read online

        [MAVILERA](/projects/mavilera/): watch processors run programs in your browser<br>[SIMILERA](/projects/similera/): design and simulate FPGA circuits on Windows

        Led by [Prof. Sajid Muhaimin Choudhury, PhD](/authors/me)
      primary_action:
        text: Explore Our Research
        url: '/research/'
        icon: hero/beaker
      secondary_action:
        text: Browse Our Software
        url: '/projects/'
        icon: hero/code-bracket
      # items removed on purpose: publication / citation / h-index metrics no
      # longer belong in the hero. The figures still live on /publication/ and
      # /authors/me/, so nothing is lost.
    design:
      # Phase 8 polish. The top padding is deliberately 0 here and supplied
      # INSIDE the hero instead (see .sj-hero-section .sj-hero__inner in
      # assets/css/homepage.css).
      #
      # HugoBlox emits `design.spacing.padding` as an inline style on the outer
      # <section class="hbb-section ...">, but the hero's gradient lives on the
      # inner `.sj-hero` div. With '3rem' here those 48px rendered as bare page
      # background between the navbar's bottom border and the top of the
      # gradient - a white band at every viewport, in both themes. Moving the
      # same 48px inside the gradient makes the hero start flush under the
      # navbar without moving the wordmark a single pixel.
      #
      # `sj-hero-section` scopes that internal padding to this block instance,
      # so the Bengali homepage (which keeps the default section padding) and
      # every inner page are unaffected.
      #
      # Visual polish VP-12: the bottom is 0 as well. The 2rem rendered as a
      # white strip between the hero's border-bottom and the Research band's
      # border-top — two parallel hairlines at every width. The band supplies
      # its own top padding, so the strip was pure gap.
      css_class: 'sj-hero-section'
      spacing:
        padding: [0, 0, 0, 0]

  # ── 2. Research at a Glance ───────────────────────────────────────────
  - block: research-area-qpacers
    id: research
    content:
      title: Research
      subtitle: ''
      text: Research runs under the Q-PACERS framework — Quantum, Photonic, Antenna, Computing, Embedded and Renewable-energy Systems.
      items:
        - name: Quantum Computing & Quantum Photonics
          description: Photonic qubits, quantum error correction and device architectures, with emphasis on algorithm–hardware co-design.
          icon: hero/quantum
          status: emerging
          topics:
            - Photonic Qubits
            - Quantum Error Correction
            - Optical Quantum Systems
          cta:
            url: /research/quantum

        - name: Photonics & Nanophotonics
          description: Plasmonic structures, metasurfaces and optical modulators for sensing, communication and light–matter interaction.
          icon: hero/photonics
          status: active
          topics:
            - Metasurfaces
            - Optical Modulators
            - Optical Sensing
          cta:
            url: /research/photonics

        - name: Antenna & Electromagnetic Systems
          description: Fractal antennas and reconfigurable metasurfaces for communication and sensing applications.
          icon: hero/antenna
          status: past
          topics:
            - Fractal Antennas
            - Electromagnetic Modeling
            - Wireless Systems
          cta:
            url: /research/antenna

        - name: Computing & AI for Physical Systems
          description: Machine learning, optimisation and physics-informed computation applied to photonic and hardware design.
          icon: hero/computing
          status: planning
          topics:
            - AI for Photonics
            - Computer Architecture
            - Optimization Algorithms
          cta:
            url: /research/computing

        - name: Embedded Systems & IoT
          description: Embedded platforms and intelligent sensing for environmental monitoring and healthcare systems.
          icon: hero/embedded
          status: active
          topics:
            - Embedded Systems Design
            - Edge Computing
            - Hardware Prototyping
          cta:
            url: /research/embedded

        - name: Renewable Energy & Sustainable Systems
          description: Photovoltaic technologies and energy harvesting using nanophotonics and energy-aware design.
          icon: hero/renewable
          status: active
          topics:
            - Photovoltaics
            - Energy Harvesting
            - Photocatalysis
          cta:
            text: All research areas
            url: /research/
    design:
      layout: cards
      css_class: 'sj-band'
      spacing:
        padding: ['4.5rem', 0, '4.5rem', 0]

  # ── 3. Selected Publications ──────────────────────────────────────────
  # Curated via `featured: true` in publication front matter — not
  # most-recent. See docs/redesign/implementation-roadmap.md (Phase 3).
  - block: collection
    id: publication
    content:
      title: Selected Publications
      text: ''
      filters:
        folders:
          - publication
        featured_only: true
      count: 4
      archive:
        text: View all publications
    design:
      view: citation
      spacing:
        padding: ['4.5rem', 0, '4.5rem', 0]

  # ── 3b. Books ─────────────────────────────────────────────────────────
  # Shows the newest `featured: true` book in content/en/books/.
  - block: books-featured
    id: books
    content:
      title: Books
      count: 1
    design:
      spacing:
        padding: ['0', 0, '4.5rem', 0]

  # ── 4. Featured Projects (placeholder until Phase 4) ──────────────────
  - block: projects-featured
    id: projects-portfolio
    content:
      title: Projects & Engineering Work
      subtitle: ''
      count: 3
      # Shown first, in this order; the rest follow newest first.
      pinned: [mavilera, similera]
      text: |
        Selected open-source software, research software and engineering tools from the lab will be showcased here.
      cta:
        text: View all projects
        url: /projects/
    design:
      css_class: 'sj-band'
      spacing:
        padding: ['4.5rem', 0, '4.5rem', 0]

  # ── 5. Team ───────────────────────────────────────────────────────────
  - block: team-showcase-admin
    id: team
    content:
      title: Team
      subtitle: ''
      text: ''
      user_groups:
        - Principal Investigator
      sort_by: 'Params.last_name'
      sort_ascending: true
      cta:
        text: View all team members
        url: /authors/
        icon: user-group
    design:
      show_role: true
      show_organizations: false
      show_interests: false
      show_social: true
      css_class: 'sj-team-compact'
      spacing:
        padding: ['4.5rem', 0, '4.5rem', 0]

  # ── 6. Teaching & Notes ───────────────────────────────────────────────
  - block: collection
    id: teaching
    content:
      title: Teaching
      subtitle: ''
      text: ''
      filters:
        folders:
          - teaching
        exclude_past: false
      count: 3
      sort_by: Date
      sort_ascending: false
      archive:
        text: View teaching
    design:
      view: compact
      show_date: false
      show_read_time: false
      show_read_more: false
      css_class: 'sj-band sj-compact-list'
      spacing:
        padding: ['4.5rem', 0, '4.5rem', 0]

  # ── 7. Latest News ────────────────────────────────────────────────────
  - block: collection
    id: news
    content:
      title: Latest News
      subtitle: ''
      text: ''
      filters:
        folders:
          - news
        exclude_past: false
      count: 3
      sort_by: Date
      sort_ascending: false
      archive:
        text: View all news
    design:
      view: compact
      show_date: true
      show_read_time: false
      show_read_more: false
      css_class: 'sj-compact-list'
      spacing:
        padding: ['4.5rem', 0, '4.5rem', 0]

  # ── 8. Collaborators & Partners ───────────────────────────────────────
  - block: logos
    id: partners
    content:
      title: Collaborators & Partners
      subtitle: ''
      text: ''
      logos:
        - name: BUET
          image: partners/BUET_LOGO.svg
          url: https://eee.buet.ac.bd
          external: true
          description: Bangladesh University of Engineering and Technology
        - name: Purdue University
          image: partners/Purdue_University.svg
          url: https://www.purdue.edu
          external: true
          description: Purdue University
        - name: BRAC University
          image: partners/BRAC_University.svg
          url: https://www.bracu.ac.bd
          external: true
          description: BRAC University
        - name: United International University
          image: partners/UIU.svg
          url: https://www.uiu.ac.bd
          external: true
          description: United International University
    design:
      display_mode: grid
      show_pattern: false
      css_class: 'sj-band sj-partners'
      spacing:
        padding: ['3rem', 0, '3rem', 0]

  # ── 9. Contact ────────────────────────────────────────────────────────
  - block: contact-info
    id: contact
    content:
      title: Contact
      subtitle: For research collaboration, academic enquiries and student supervision.
      visit_title: Visit Office
      connect_title: Connect Online
      address:
        lines:
          - Department of EEE, BUET
          - EEE 222, ECE Building
          - Dhaka 1205, Bangladesh
      email: sajid@eee.buet.ac.bd
      social:
        - icon: brands/linkedin
          url: https://linkedin.com/in/sajidmc
        - icon: academicons/google-scholar
          url: https://scholar.google.com/citations?user=Fu8Hkb4AAAAJ&hl=en
        - icon: academicons/orcid
          url: https://orcid.org/0000-0002-0216-7125
      show_form: false
    design:
      css_class: 'sj-contact-compact'
      spacing:
        padding: ['3rem', 0, '3rem', 0]

# ── Removed from the homepage in Phase 3 ────────────────────────────────
#   * block: collection id: projects  (full Research Grants list, 1852px)
#       -> grants remain at /projects/ and on /research/ until Phase 4
#          migrates Funding to /research/funding/.
#   * block: stats  (576px standalone card section)
#       -> folded into the hero as a compact strip.
#   * block: cta-button-list  (orphan 288px section for one button)
#       -> replaced by inline section links.
#   * block: sajid-general-links-blog id: outreach  (1108px, a verbatim
#     duplicate of content/outreach/_index.md)
#       -> Phase 5: that section is now /resources/, linked from the navbar
#          and the footer. /outreach/ remains only as an alias.
---
