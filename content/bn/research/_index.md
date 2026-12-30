---
title: গবেষণা
date: 2022-10-24
type: landing

# The same sections as content/en/research/_index.md: keep the two in step.
# Links are written without /bn/; the templates open the Bengali page.

sections:
  - block: hero-qpacers
    id: overview
    content:
      title: গবেষণা
      image:
        filename: Q-PACER.svg
      text: |
        ল্যাবের গবেষণা **Q-PACERS** কাঠামোর অধীনে পরিচালিত হয়:
        [কোয়ান্টাম](quantum) (**Q**uantum), [ফোটোনিক](photonics) (**P**hotonic),
        [অ্যান্টেনা](antenna) (**A**ntenna), [কম্পিউটিং](computing) (**C**omputing),
        [এম্বেডেড](embedded) (**E**mbedded) ও
        [নবায়নযোগ্য শক্তি](renewable) (**R**enewable-energy) সিস্টেম (**S**ystems)।

        ছয়টি ক্ষেত্র আলাদাভাবে চলে না; গবেষণা-পদ্ধতি ও গবেষকেরা এগুলোর মধ্যে
        অভিন্ন। ফোটোনিক ডিভাইসের নকশা কোয়ান্টাম গবেষণায় কাজে লাগে, কম্পিউটিং ও
        কৃত্রিম বুদ্ধিমত্তার কাজ ফোটোনিক ও মেটাসারফেস নকশায় সহায়তা করে, আর
        এম্বেডেড ও নবায়নযোগ্য শক্তির কাজ এসব নকশাকে হার্ডওয়্যারে রূপ দেয়।
        প্রতিটি ক্ষেত্রের পাতায় সেই ক্ষেত্রের প্রকাশনার তালিকা আছে।

  - block: research-area-qpacers
    id: areas
    content:
      title: গবেষণার ক্ষেত্র
      items:
        - name: কোয়ান্টাম কম্পিউটিং ও কোয়ান্টাম ফোটোনিক্স
          description: ফোটোনিক কিউবিট, কোয়ান্টাম ত্রুটি সংশোধন ও ডিভাইস আর্কিটেকচার; বিশেষ গুরুত্ব অ্যালগরিদম ও হার্ডওয়্যারের সমন্বিত নকশায়।
          icon: hero/quantum
          status: emerging
          topics: [ফোটোনিক কিউবিট, কোয়ান্টাম ত্রুটি সংশোধন, অপটিক্যাল কোয়ান্টাম সিস্টেম]
          cta:
            url: /research/quantum

        - name: ফোটোনিক্স ও ন্যানোফোটোনিক্স
          description: সেন্সিং, যোগাযোগ ও আলো–পদার্থ মিথস্ক্রিয়ার জন্য প্লাজমোনিক কাঠামো, মেটাসারফেস ও অপটিক্যাল মডুলেটর।
          icon: hero/photonics
          status: active
          topics: [মেটাসারফেস, অপটিক্যাল মডুলেটর, অপটিক্যাল সেন্সিং]
          cta:
            url: /research/photonics

        - name: অ্যান্টেনা ও তড়িৎচৌম্বকীয় সিস্টেম
          description: যোগাযোগ ও সেন্সিংয়ের জন্য ফ্র‍্যাক্টাল অ্যান্টেনা ও পুনর্বিন্যাসযোগ্য মেটাসারফেস।
          icon: hero/antenna
          status: past
          topics: [ফ্র‍্যাক্টাল অ্যান্টেনা, তড়িৎচৌম্বকীয় মডেলিং, তারবিহীন সিস্টেম]
          cta:
            url: /research/antenna

        - name: ভৌত সিস্টেমের জন্য কম্পিউটিং ও কৃত্রিম বুদ্ধিমত্তা
          description: ফোটোনিক ও হার্ডওয়্যার নকশায় মেশিন লার্নিং, অপ্টিমাইজেশন ও পদার্থবিজ্ঞান-নির্ভর গণনার প্রয়োগ।
          icon: hero/computing
          status: planning
          topics: [ফোটোনিক্সে কৃত্রিম বুদ্ধিমত্তা, কম্পিউটার আর্কিটেকচার, অপ্টিমাইজেশন অ্যালগরিদম]
          cta:
            url: /research/computing

        - name: এম্বেডেড সিস্টেম ও আইওটি
          description: পরিবেশ পর্যবেক্ষণ ও স্বাস্থ্যসেবার জন্য এম্বেডেড প্ল্যাটফর্ম ও বুদ্ধিমান সেন্সিং।
          icon: hero/embedded
          status: active
          topics: [এম্বেডেড সিস্টেমের নকশা, এজ কম্পিউটিং, হার্ডওয়্যার প্রোটোটাইপিং]
          cta:
            url: /research/embedded

        - name: নবায়নযোগ্য শক্তি ও টেকসই সিস্টেম
          description: ন্যানোফোটোনিক্স ও শক্তি-সচেতন নকশার মাধ্যমে ফটোভোলটাইক প্রযুক্তি ও শক্তি আহরণ।
          icon: hero/renewable
          status: active
          topics: [ফটোভোলটাইক, শক্তি আহরণ, ফটোক্যাটালাইসিস]
          cta:
            url: /research/renewable
    design:
      show_status: true

  - block: grants-summary
    id: funding
    content:
      title: অর্থায়ন ও অনুদান
      text: প্রতিযোগিতামূলক অভ্যন্তরীণ ও জাতীয় অনুদানের সহায়তায় গবেষণা পরিচালিত হয়।
      count: 3
      cta:
        text: সকল অর্থায়ন ও অনুদান
        url: /research/funding/

  - block: logos
    id: collaborations
    content:
      title: সহযোগী প্রতিষ্ঠান
      logos:
        - name: বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয় (বুয়েট)
          image: partners/BUET_LOGO.svg
          url: https://eee.buet.ac.bd
        - name: পার্ডু বিশ্ববিদ্যালয়
          image: partners/Purdue_University.svg
          url: https://www.purdue.edu
        - name: ব্র‍্যাক বিশ্ববিদ্যালয়
          image: partners/BRAC_University.svg
          url: https://www.bracu.ac.bd
        - name: ইউনাইটেড ইন্টারন্যাশনাল ইউনিভার্সিটি
          image: partners/UIU.svg
          url: https://www.uiu.ac.bd

  - block: markdown
    id: opportunities
    content:
      title: গবেষণার সুযোগ
      text: |
        গবেষণা তত্ত্বাবধান ও যৌথ প্রকল্পে আগ্রহী শিক্ষার্থী, গবেষক ও সহযোগীরা
        যোগাযোগ করতে পারেন।

        [ড. সাজিদ মুহাইমিন চৌধুরীকে ইমেইল করুন](mailto:sajid@eee.buet.ac.bd)
---
