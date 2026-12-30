const act = "https://bdlaws.minlaw.gov.bd/act-details-952.html?lang=en";
const lima = "https://lima.dife.gov.bd/en/submit-complaint";
export const rightsVerified = "2026-12-31";

export const rightsTopics = [
  {
    id: "wages", keywords: "salary wages minimum wage pay transparency বেতন মজুরি ন্যূনতম পাওনা",
    title: ["Wage transparency", "মজুরির হিসাব বুঝুন"],
    scope: ["Workers covered by the Bangladesh Labour Act, subject to its scope and exclusions.", "বাংলাদেশ শ্রম আইনের আওতাভুক্ত শ্রমিক। আইনের প্রযোজ্যতা ও ব্যতিক্রম দেখুন।"],
    note: ["Section 121 sets responsibility for paying wages under the Act. A sector, grade, or contract can matter when checking the correct amount. This guide provides no sector-specific rates.", "আইনের অধীনে মজুরি পরিশোধের দায়িত্ব ধারা ১২১-এ বলা হয়েছে। প্রাপ্য মজুরি যাচাইয়ের সময় খাত, গ্রেড ও চুক্তি বিবেচনা করুন। এখানে খাতভিত্তিক মজুরির হার দেওয়া হয়নি।"],
    action: ["Ask for a written breakdown of basic pay, allowances, overtime, and deductions for the same pay period.", "একই মজুরিকালের মূল বেতন, ভাতা, ওভারটাইম ও কর্তনের লিখিত হিসাব চাইতে পারেন।"],
    sources: [{ label: ["Bangladesh Labour Act, sections 1 and 121", "বাংলাদেশ শ্রম আইন, ধারা ১ ও ১২১"], href: act }],
  },
  {
    id: "overtime", keywords: "overtime hours rate piece rate time sheet অতিরিক্ত কাজ অধিকাল ওভারটাইম ঠিকা পিস রেট",
    title: ["Overtime compensation", "ওভারটাইমের পারিশ্রমিক"],
    scope: ["Section 108(1) covers qualifying overtime under the Act. Section 108(2) expressly excludes piece-rate workers from subsection (1).", "আইনের অধীনে নির্ধারিত সময়ের বেশি কাজের ক্ষেত্রে ধারা ১০৮(১) দেখুন। ধারা ১০৮(২) অনুযায়ী, পিস রেটে মজুরি পাওয়া শ্রমিকের ক্ষেত্রে উপধারা (১) প্রযোজ্য নয়।"],
    note: ["Section 108(1) specifies twice the ordinary rate of basic wages, dearness allowance, and any ad hoc or interim wages for qualifying overtime. Confirm which pay components and worker classification apply to you.", "প্রযোজ্য ক্ষেত্রে ধারা ১০৮(১) অনুযায়ী মূল মজুরি, মহার্ঘ ভাতা এবং অ্যাডহক বা অন্তর্বর্তী মজুরি থাকলে সেগুলোর সাধারণ হারের দ্বিগুণ হারে ওভারটাইম ভাতা দিতে হয়। কোন উপাদান ও শ্রমিকের কোন শ্রেণি আপনার ক্ষেত্রে প্রযোজ্য, তা যাচাই করুন।"],
    action: ["Compare your dates and hours with the employer’s time record. Enter a rate in WageGuard only after checking it against the applicable terms.", "কাজের তারিখ ও ঘণ্টা নিয়োগকর্তার হাজিরার রেকর্ডের সঙ্গে মিলিয়ে দেখুন। প্রযোজ্য শর্ত যাচাই করে WageGuard-এ হার লিখুন।"],
    sources: [{ label: ["Bangladesh Labour Act, section 108", "বাংলাদেশ শ্রম আইন, ধারা ১০৮"], href: "https://bdlaws.minlaw.gov.bd/act-print-952/section-print-29435.html" }],
  },
  {
    id: "deductions", keywords: "deduction advance tax absence fine কর্তন কাটা বেতন জরিমানা অগ্রিম",
    title: ["Salary deductions", "বেতন থেকে কর্তন"],
    scope: ["Workers whose wages are covered by the relevant chapter of the Bangladesh Labour Act.", "বাংলাদেশ শ্রম আইনের মজুরি-সংক্রান্ত অধ্যায় যেসব শ্রমিকের ক্ষেত্রে প্রযোজ্য।"],
    note: ["Section 125 limits wage deductions to those authorized by the Act. An unfamiliar deduction or a WageGuard estimate alone cannot establish whether it was authorized.", "ধারা ১২৫ অনুযায়ী, আইনে অনুমোদিত ক্ষেত্রেই মজুরি থেকে টাকা কাটা যায়। অপরিচিত কোনো কর্তন বা WageGuard-এর হিসাব দেখে একাই এর বৈধতা নির্ধারণ করা যায় না।"],
    action: ["If it is safe to ask, request the amount, reason, and basis for each deduction in writing. Keep the reply with your payslip.", "নিরাপদ মনে হলে প্রতিটি কর্তনের পরিমাণ, কারণ ও ভিত্তি লিখিতভাবে জানতে চান। উত্তরটি বেতন স্লিপের সঙ্গে রাখুন।"],
    sources: [{ label: ["Bangladesh Labour Act, section 125", "বাংলাদেশ শ্রম আইন, ধারা ১২৫"], href: "https://bdlaws.minlaw.gov.bd/act-952/section-29452.html?lang=en" }],
  },
  {
    id: "records", keywords: "receipt payslip payment record bank wallet cash document স্লিপ রসিদ ব্যাংক বিকাশ নগদ প্রমাণ নথি",
    title: ["Payment records", "মজুরি পরিশোধের নথি"],
    scope: ["General record-keeping guidance for wage-based workers.", "মজুরিভিত্তিক শ্রমিকদের জন্য নথি রাখার সাধারণ পরামর্শ।"],
    note: ["Keep the pay statement, attendance records, written pay terms, and bank, wallet, or cash receipts for each period. A WageGuard PDF can sit alongside these documents.", "প্রতি মজুরিকালের বেতন স্লিপ, হাজিরার হিসাব, লিখিত চাকরির শর্ত ও ব্যাংক, মোবাইল ওয়ালেট বা নগদ পরিশোধের রসিদ রাখুন। এসব নথির সঙ্গে WageGuard-এর পিডিএফ রাখতে পারেন।"],
    action: ["Keep originals and share only the relevant copies when seeking help. Review a receiving service’s privacy terms before uploading documents.", "মূল নথি নিজের কাছে রাখুন। সহায়তা চাইলে শুধু প্রাসঙ্গিক কপি দিন। নথি আপলোডের আগে সংশ্লিষ্ট সেবার গোপনীয়তার শর্ত পড়ুন।"],
    sources: [{ label: ["DIFE complaint portal and document-handling terms", "ডিআইএফই অভিযোগ পোর্টাল ও নথি ব্যবহারের শর্ত"], href: lima }],
  },
  {
    id: "workplace", keywords: "equal pay disability women men discrimination workplace epz safety নারী পুরুষ প্রতিবন্ধী সমমজুরি কর্মক্ষেত্র নিরাপত্তা ইপিজেড",
    title: ["Workplace rights and coverage", "কর্মক্ষেত্রের অধিকার ও আইনের আওতা"],
    scope: ["Section 345 concerns covered workers. A separate Labour Act applies to workers and employers in industrial establishments in BEPZA zones.", "ধারা ৩৪৫ বাংলাদেশ শ্রম আইনের আওতাভুক্ত শ্রমিকদের জন্য। বেপজার অধীন জোনের শিল্পপ্রতিষ্ঠানের শ্রমিক ও মালিকদের জন্য আলাদা শ্রম আইন রয়েছে।"],
    note: ["Section 345 sets an equal-pay principle for men, women and workers with disabilities for work of the same nature, standard or value. Check coverage before applying a provision to your workplace.", "ধারা ৩৪৫ অনুযায়ী একই প্রকৃতি, মান বা মূল্যের কাজে নারী, পুরুষ ও প্রতিবন্ধী শ্রমিকের সমমজুরির নীতি অনুসরণ করতে হয়। কোনো বিধান আপনার কর্মক্ষেত্রে প্রযোজ্য কি না, তা আগে যাচাই করুন।"],
    action: ["If you work in an EPZ, consult its separate law and seek advice through the appropriate authority for your workplace.", "ইপিজেডে কাজ করলে আলাদা আইনটি দেখুন এবং আপনার কর্মক্ষেত্রের উপযুক্ত কর্তৃপক্ষের পরামর্শ নিন।"],
    sources: [
      { label: ["Bangladesh Labour Act, section 345", "বাংলাদেশ শ্রম আইন, ধারা ৩৪৫"], href: "https://bdlaws.minlaw.gov.bd/act-952/section-26399.html?lang=en" },
      { label: ["Bangladesh EPZ Labour Act, 2019, section 1", "বাংলাদেশ ইপিজেড শ্রম আইন, ২০১৯, ধারা ১"], href: "https://bdlaws.minlaw.gov.bd/act-print-1285.html" },
    ],
  },
  {
    id: "assistance", keywords: "dife complaint help assistance employer arrears contact অভিযোগ সহায়তা ডিআইএফই বকেয়া হেল্পলাইন",
    title: ["Seeking assistance", "সহায়তা নেবেন যেভাবে"],
    scope: ["For workplace matters within the Department of Inspection for Factories and Establishments’ remit. Confirm the appropriate channel for your workplace.", "কলকারখানা ও প্রতিষ্ঠান পরিদর্শন অধিদপ্তরের আওতাভুক্ত কর্মক্ষেত্রের বিষয়ে। আপনার কর্মক্ষেত্রের জন্য কোন সেবা প্রযোজ্য তা যাচাই করুন।"],
    note: ["DIFE’s official LIMA portal lists wage payment, working hours, and workplace safety among its complaint categories. Review its eligibility, anonymity and disclosure terms before deciding what to share.", "ডিআইএফইর সরকারি লিমা পোর্টালে মজুরি পরিশোধ, কর্মঘণ্টা ও কর্মক্ষেত্রের নিরাপত্তা নিয়ে অভিযোগের বিভাগ রয়েছে। তথ্য দেওয়ার আগে কারা আবেদন করতে পারেন, নাম গোপন রাখা ও তথ্য প্রকাশের শর্তগুলো পড়ুন।"],
    action: ["If a concern remains after checking your records, consider contacting DIFE or a qualified adviser. WageGuard does not send a complaint on your behalf.", "নথি যাচাইয়ের পরও সমস্যা থাকলে ডিআইএফই বা যোগ্য পরামর্শকের সঙ্গে যোগাযোগ করতে পারেন। WageGuard আপনার হয়ে অভিযোগ পাঠায় না।"],
    sources: [{ label: ["Official DIFE assistance and complaint portal", "ডিআইএফইর সরকারি সহায়তা ও অভিযোগ পোর্টাল"], href: lima, banglaHref: "https://lima.dife.gov.bd/bn/submit-complaint" }],
  },
] as const;
