---
title: Alumni
url: /team/alumni/
aliases:
  - /authors/alumni/
date: 2022-10-24

type: landing

description: "Former postgraduate and undergraduate members of SAJID Lab at BUET EEE, with their thesis topics and graduation years."

sections:
  # Phase 5: supplies the page's only <h1>; `type: landing` does not render
  # `.Content`, so this page previously had no heading at all.
  - block: markdown
    id: intro
    content:
      text: |-
        # Alumni

        Postgraduate and undergraduate researchers who have completed their
        work with the group.
    design:
      spacing:
        padding: ["3rem", 0, "1rem", 0]

  - block: team-showcase
    content:
      title: PG Alumni
      # Choose which groups/teams of users to display.
      #   Edit `user_groups` in each user's profile to add them to one or more of these groups.
      user_groups:
          - Alumni
      sort_by: Params.graduation_year
      sort_ascending: false
    design:
      show_interests: false
      show_role: true
      show_social: false
      show_thesis: true

  - block: student_list1
    title: UG Alumni
    student_batches:
    - batch: "2020"
      students:
        - name: "Md. Solaiman (2006008) and Md. Azim Sikder (2006022)"
          year: "2026"
          title: "Quantum Tokens for Anti-counterfeit System"
        - name: "Meherin Tasfia (2006175)"
          year: "2026"
          title: "Deep Learning-Assisted Photonic Biosensor for Tear-Based Diabetic Retinopathy Detection​"
        - name: "Md. Sakif Imam (2006173)"
          year: "2026"
          title: "Physics Informed Neural Network for Photonic Design"
        - name: "Md. Tanvirul Islam (2006095)"
          year: "2026"
          title: "Security-Corrected Carbon Aware Optimal Power Flow Framework with Supercritical CO2 Turbines"
        - name: "Nafis Ahmed (2006192)"
          year: "2026"
          title: "Physics-constrained adaptive personalized federated learning for cross-domain prognostics of Li-ion batteries"          
    - batch: "2019"
      students:
        - name: "Subhan Zawad Bihan and Anindya Kishore Choudhury"
          year: "2025"
          title: "Performance Analysis of Different Stabilizer Codes in Code Concatenation Approach for One-Way Quantum Repeaters"      
        - name: "Dipika Rani Nath"
          year: "2025"
          title: "A Tunable Polarization-Insensitive Varifocal Metalens Assisted by Phase-Change Material Ge2Sb2Te5 (GST)"      
        - name: "Md Muidul Alam"
          year: "2025"
          title: "Simulation Analysis of Global Horizontal Irridiance (GHI) for Solar Power Plant Optimization in Bangladesh"
        - name: "Mir Noushad Hussain"
          year: "2025"
          title: "Implementation of a Dynamic Adaptive Load Shedding Scheme with Spinning Reserve Support in a PV Penetrated Grid to Mitigate  Cascading Failure"
        - name: "Shahriyer Hasan"
          year: "2025"
          title: "Enhancing grid resiliency by optimum usage of distributed energy resources for service restoration of critical loads"
    - batch: "2018"
      students:
        - name: "Tonmoy Hossain"
          year: "2024"
          title: "Deep Learning Approach for Photovoltaic Power Prediction and Generators Optimum Power Scheduling"
        - name: "Nafiul Alam"
          year: "2024"
          title: "Enhanced Fault Location Detection in Transmission Lines Using Travelling Wave Mechanisms and Adaptive Neuro-Fuzzy Inference Systems (ANFIS)"
        - name: "Shihab Wahed"
          year: "2024"
          title: "N-1 Contingency Analysis to Study Bus and Line Performance during each Line Outage in an Electrical Transmission System Using Pandapower Open Source Tool"
        - name: "Naved Sadat Yamin"
          year: "2024"
          title: "Numerical Study of Silicon Valley Photonic Topological Insulator for Fluorescence Endoscopy"
        - name: "Kushol Roy Pritom"
          year: "2024"
          title: "A Polarization-Insensitive Achromatic Metalens Operating at Two Wavelengths in the Visible Regime"
        - name: "Md Al Shahriar Shakil"
          year: "2024"
          title: "Full Adder Circuit Implementation Using Quantum Photonics"
    - batch: "2017"
      students:
        - name: "Abdul Mukit"
          title: "Exploring On-chip Photonic Quantum Computing for Arithmetic Operations"
          year: "2023"
        - name: "Md. Sabbir Hossain (Bijoy)"
          title: "-DO-"
          year: "2023"
        - name: "Prithu Mahmud"
          year: "2023"
          title: "Plasmonic Modulator based on Photonic Topological Insulator"
          note: "Faculty Member, BRAC University"
        - name: "Kaniz Fatema Supti"
          title: "-DO-"
          year: "2023"
          note: "Faculty Member, BRAC University"      
    - batch: "2016"
      students:
        - name: "Ehsanul Karim"
          year: "2022"
          title: "Low-cost Plasmonic biosensor Fabrication using DVD-RAM"
          note: "Faculty Member, BRAC University"
        - name: "Himaddri Roy"
          year: "2022"
          title: "-DO-"
          note: "Faculty Member, BRAC University"
        - name: "Sujoy Mondol"
          year: "2022"
          title: "-DO-"
          note: "PhD Student, Georgia Institute of Technology"
        - name: "Md. Jahid Hasan Khan"
          title: "Battery-less low-maintenance Off-grid Solar Irrigation System"
          year: "2022"
        - name: "Md. Jahid Hasan Naiem"
          title: "-DO-"
          year: "2022"
          note: "Engineer (EEE), BAERA"
    
    - batch: "2015"
      students:
        - name: "Ayon Sarker"
          year: "2021"
          title: "Structurally Tunable Gear-Shaped Plasmonic Sensor"
          note: "Faculty Member, BRAC University"
        - name: "Shamima Akter Mitu"
          year: "2021"
          title: "-DO-"
          note: "PhD Student, North Western University"
        - name: "Purbayan Das"
          year: "2021"
          title: "-DO-"
          note: "Faculty Member, BRAC University"
        - name: "Yasir Fatah Abed"
          year: "2021"
          title: "T-grating on a nano-cavity array based refractive-index sensor"
          note: "PhD Student, University of Minnesota Twin Cities"
        - name: "Md Asif Hossain Bhuiyan"
          year: "2021"
          title: "-DO-"
          note: "Faculty Member, BRAC University, PhD Student, Boise State University"
---