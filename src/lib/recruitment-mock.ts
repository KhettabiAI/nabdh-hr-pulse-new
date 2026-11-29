export type JobStatus = "active" | "paused" | "closed";
export type CandidateStage = "new" | "review" | "interview" | "offer";

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  status: JobStatus;
  salaryMin: number;
  salaryMax: number;
  postedAt: string;
  deadline: string;
  description: string;
  skills: string[];
  experienceYears: number;
  education: string;
  applicationsCount: number;
}

export interface Candidate {
  id: string;
  jobId: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  city: string;
  appliedAt: string;
  experienceYears: number;
  stage: CandidateStage;
  matchScore: number;
  scoreBreakdown: { skills: number; experience: number; education: number; soft: number };
  topSkills: string[];
  allSkills: string[];
  strengths: string[];
  gaps: string[];
  recommendation: string;
  education: { degree: string; school: string; year: string }[];
  experience: { role: string; company: string; period: string; desc: string }[];
  summary: string;
  notes: string[];
}

export const JOBS: Job[] = [
  {
    id: "JOB-001",
    title: "مهندس إنتاج أول",
    department: "الإنتاج",
    location: "غرداية، الجزائر",
    status: "active",
    salaryMin: 90000,
    salaryMax: 130000,
    postedAt: "2025-05-15",
    deadline: "2025-07-15",
    description: "نبحث عن مهندس إنتاج ذو خبرة لقيادة فرق الإنتاج وتحسين الكفاءة التشغيلية في مصانع الصناعات الغذائية.",
    skills: ["إدارة الإنتاج", "Lean Manufacturing", "ISO 22000", "إدارة الفرق", "تحليل البيانات"],
    experienceYears: 5,
    education: "ماجستير في الهندسة الصناعية",
    applicationsCount: 24,
  },
  {
    id: "JOB-002",
    title: "محاسب مالي",
    department: "المحاسبة",
    location: "غرداية، الجزائر",
    status: "active",
    salaryMin: 65000,
    salaryMax: 90000,
    postedAt: "2025-05-20",
    deadline: "2025-06-30",
    description: "محاسب لإدارة الحسابات اليومية، إعداد التقارير المالية، والامتثال للوائح الضريبية الجزائرية.",
    skills: ["SAP", "Excel متقدم", "الضرائب الجزائرية", "IFRS", "تحليل مالي"],
    experienceYears: 3,
    education: "ليسانس محاسبة",
    applicationsCount: 18,
  },
  {
    id: "JOB-003",
    title: "مسؤول تسويق رقمي",
    department: "التسويق",
    location: "غرداية، الجزائر",
    status: "active",
    salaryMin: 70000,
    salaryMax: 100000,
    postedAt: "2025-05-10",
    deadline: "2025-07-01",
    description: "إدارة الحملات الرقمية على منصات التواصل وتحليل أداء المحتوى.",
    skills: ["Meta Ads", "Google Analytics", "SEO", "محتوى عربي", "Canva"],
    experienceYears: 2,
    education: "ليسانس تسويق",
    applicationsCount: 31,
  },
  {
    id: "JOB-004",
    title: "مسؤول لوجستي",
    department: "اللوجستيك",
    location: "غرداية، الجزائر",
    status: "paused",
    salaryMin: 60000,
    salaryMax: 85000,
    postedAt: "2025-04-25",
    deadline: "2025-06-25",
    description: "إدارة سلسلة التوريد، تنسيق الشحنات، وإدارة المخزون.",
    skills: ["إدارة المخزون", "WMS", "تنسيق نقل", "تفاوض موردين"],
    experienceYears: 4,
    education: "ليسانس لوجستيك",
    applicationsCount: 12,
  },
  {
    id: "JOB-005",
    title: "أخصائي موارد بشرية",
    department: "الموارد البشرية",
    location: "غرداية، الجزائر",
    status: "active",
    salaryMin: 70000,
    salaryMax: 95000,
    postedAt: "2025-05-28",
    deadline: "2025-07-20",
    description: "إدارة دورة حياة الموظف من التوظيف إلى التطوير المهني.",
    skills: ["التوظيف", "تطوير الموظفين", "قانون العمل الجزائري", "HRIS"],
    experienceYears: 3,
    education: "ليسانس موارد بشرية",
    applicationsCount: 22,
  },
  {
    id: "JOB-006",
    title: "مراقب جودة",
    department: "الجودة",
    location: "غرداية، الجزائر",
    status: "closed",
    salaryMin: 55000,
    salaryMax: 75000,
    postedAt: "2025-03-15",
    deadline: "2025-05-15",
    description: "مراقبة جودة المنتجات الغذائية وفقاً للمعايير الدولية.",
    skills: ["HACCP", "ISO 9001", "تحليل مخبري", "تقارير جودة"],
    experienceYears: 2,
    education: "ليسانس علوم غذائية",
    applicationsCount: 15,
  },
];

const ARAB_NAMES = [
  "أحمد بن علي", "سارة معروف", "كريم حداد", "يسمينة بوزيان", "رياض لعمري",
  "أمينة طاهر", "محمد الأمين", "ليلى بن صالح", "يوسف قاسمي", "نوال بوشامة",
  "إلياس مرابط", "فاطمة الزهراء", "بلال عمارة", "خديجة ساحلي", "هشام بلقاسم",
  "ريم زيدان", "وليد بن يحيى", "أسماء حمدي", "زكريا بوعلام", "إيمان شريف",
];

const SKILL_POOL: Record<string, string[]> = {
  "JOB-001": ["إدارة الإنتاج", "Lean Manufacturing", "ISO 22000", "إدارة الفرق", "SAP", "تحليل البيانات", "Six Sigma", "AutoCAD"],
  "JOB-002": ["SAP", "Excel متقدم", "الضرائب الجزائرية", "IFRS", "Sage", "تدقيق", "تحليل مالي"],
  "JOB-003": ["Meta Ads", "Google Analytics", "SEO", "محتوى عربي", "Canva", "TikTok Ads", "تصوير", "Photoshop"],
  "JOB-004": ["إدارة المخزون", "WMS", "تنسيق نقل", "تفاوض موردين", "Excel", "SAP MM"],
  "JOB-005": ["التوظيف", "تطوير الموظفين", "قانون العمل الجزائري", "HRIS", "تدريب", "تقييم أداء"],
  "JOB-006": ["HACCP", "ISO 9001", "تحليل مخبري", "تقارير جودة", "ISO 22000"],
};

function pickStage(i: number): CandidateStage {
  const r = i % 10;
  if (r < 4) return "new";
  if (r < 7) return "review";
  if (r < 9) return "interview";
  return "offer";
}

function pickJob(i: number): string {
  const activeJobs = ["JOB-001", "JOB-002", "JOB-003", "JOB-004", "JOB-005", "JOB-006"];
  return activeJobs[i % activeJobs.length];
}

export const CANDIDATES: Candidate[] = ARAB_NAMES.map((name, i) => {
  const jobId = pickJob(i);
  const skills = SKILL_POOL[jobId];
  const score = 45 + ((i * 13) % 50);
  const stage = pickStage(i);
  const exp = 1 + (i % 8);
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  const cities = ["عنابة", "قسنطينة", "الجزائر العاصمة", "وهران", "سطيف"];
  const recCity = cities[i % cities.length];
  const matched = skills.slice(0, 3 + (i % 3));
  const missing = skills.slice(3 + (i % 3), 5 + (i % 3));

  return {
    id: `CAN-${String(i + 1).padStart(3, "0")}`,
    jobId,
    name,
    initials,
    email: `candidate${i + 1}@email.dz`,
    phone: `+213 ${5 + (i % 5)}${i}${i} ${i}${i} ${i}${i} ${i}${i}`,
    city: recCity,
    appliedAt: `2025-${String(5 + (i % 2)).padStart(2, "0")}-${String(1 + ((i * 3) % 28)).padStart(2, "0")}`,
    experienceYears: exp,
    stage,
    matchScore: score,
    scoreBreakdown: {
      skills: Math.min(98, score + 5 + (i % 7)),
      experience: Math.min(95, score + (i % 10)),
      education: Math.min(99, score + 8),
      soft: Math.max(40, score - 10 + (i % 12)),
    },
    topSkills: matched.slice(0, 2),
    allSkills: matched,
    strengths: matched,
    gaps: missing.length ? missing : ["خبرة دولية"],
    recommendation:
      score >= 75
        ? "مرشح ممتاز يطابق متطلبات الوظيفة بشكل كبير. ننصح بدعوته للمقابلة الفنية في أقرب وقت ممكن مع التركيز على تقييم الكفاءات القيادية."
        : score >= 50
          ? "مرشح واعد بمؤهلات جيدة، لكن يحتاج إلى تطوير في بعض المهارات التقنية. يُنصح بإجراء مقابلة تمهيدية لتقييم القدرة على التعلم."
          : "المرشح لا يطابق المتطلبات الأساسية للوظيفة. يمكن النظر فيه لمناصب أخرى ذات متطلبات مختلفة.",
    education: [
      { degree: "ماجستير", school: `جامعة ${recCity}`, year: `${2020 - (i % 3)}` },
      { degree: "ليسانس", school: `جامعة ${recCity}`, year: `${2018 - (i % 3)}` },
    ],
    experience: [
      { role: "مهندس", company: `شركة ${["النور", "الفجر", "الأمل", "الوفاء"][i % 4]}`, period: `2022 - الآن`, desc: "قيادة فريق وإدارة مشاريع متعددة." },
      { role: "مهندس مبتدئ", company: `مجموعة ${["الجزائر", "عنابة", "الشرق"][i % 3]}`, period: `2019 - 2022`, desc: "تنفيذ المهام التشغيلية اليومية." },
    ],
    summary: `محترف ${exp >= 5 ? "ذو خبرة واسعة" : "في بداية مساره المهني"} مع ${exp} سنوات من الخبرة في ${SKILL_POOL[jobId][0]}.`,
    notes: [],
  };
});

export const STAGE_META: Record<CandidateStage, { label: string; icon: string; color: string }> = {
  new: { label: "طلبات جديدة", icon: "📥", color: "border-blue-300 bg-blue-50" },
  review: { label: "قيد المراجعة", icon: "🔍", color: "border-amber-300 bg-amber-50" },
  interview: { label: "المقابلات", icon: "🎤", color: "border-purple-300 bg-purple-50" },
  offer: { label: "العروض", icon: "✅", color: "border-emerald-300 bg-emerald-50" },
};

export const STATUS_META: Record<JobStatus, { label: string; color: string }> = {
  active: { label: "نشط", color: "bg-emerald-500" },
  paused: { label: "متوقف", color: "bg-amber-500" },
  closed: { label: "مغلق", color: "bg-slate-400" },
};
