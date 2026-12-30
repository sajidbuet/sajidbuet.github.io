---
title: Scholar Profile Exporter
summary: 'Google Scholar প্রোফাইলকে Publish or Perish ধাঁচের CSV ফাইলে রূপান্তর করার ইউজারস্ক্রিপ্ট, যাতে সাইটেশন সংখ্যা স্বয়ংক্রিয়ভাবে প্রকাশনার তালিকায় যোগ করা যায়।'
description: 'একটি TamperMonkey ইউজারস্ক্রিপ্ট, যা Google Scholar প্রোফাইল পাতায় চলে এবং সাইটেশনের তথ্য Publish or Perish ধাঁচের CSV ও BibTeX লিংক হিসেবে দেয়, যাতে স্ক্রিপ্ট দিয়ে সিভি ও প্রকাশনার তালিকা হালনাগাদ করা যায়।'

# The Bengali page of content/en/projects/scholar-profile-exporter: keep the two in step.
# Pictures come from the English page.
date: 2026-01-24
lastmod: 2026-01-24

project_category: research-software
status: active
featured: true

technologies:
  - JavaScript
  - TamperMonkey

project_links:
  repository: https://github.com/sajidbuet/scholar-profile-exporter

collaborators:
  - me

related_research:
  - computing
---

## কেন তৈরি

সিভি বা প্রকাশনার তালিকায় প্রতিটি প্রবন্ধের সাইটেশন সংখ্যা হাতে হালনাগাদ রাখা ক্লান্তিকর। আগে Publish or Perish নামের ডেস্কটপ টুল দিয়ে কাজটি করা যেত। কিন্তু Google Scholar এখন ক্রমেই সাইন-ইন করা সেশন বা CAPTCHA চায়, যা ওই টুল সামলাতে পারে না।

## কী করে

স্ক্রিপ্টটি লোড হওয়া Google Scholar প্রোফাইল পাতার ওপর TamperMonkey ইউজারস্ক্রিপ্ট হিসেবে চলে, তাই সাইন-ইন করা সাধারণ ব্রাউজার সেশনেই কাজ করে। এটি প্রোফাইলের তথ্য Publish or Perish ধাঁচের CSV ফাইলে এবং BibTeX লিংকসহ দেয়। আগে থেকে থাকা স্ক্রিপ্টগুলো ঠিক এই ধাঁচের CSV-ই নেয়, তাই প্রকাশনার তালিকা ও BibTeX হালনাগাদের পরের ধাপগুলো বদলাতে হয় না।

## বর্তমান অবস্থা

চলমান। সোর্স কোড GitHub-এ আছে; চালাতে TamperMonkey ব্রাউজার এক্সটেনশন লাগবে।
