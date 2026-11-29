export type EmpStatus = "active" | "leave" | "suspended";
export type Contract = "دائم" | "مؤقت" | "متدرب";

export type Employee = {
  id: string;
  empNo: string;
  name: string;
  title: string;
  department: string;
  deptColor: string;
  contract: Contract;
  status: EmpStatus;
  phone: string;
  email: string;
  hireDate: string;
  salary: number;
  gender: "ذكر" | "أنثى";
  dob: string;
  nationalId: string;
  marital: string;
  address: string;
  emergencyName: string;
  emergencyPhone: string;
  payrollOverride?: any;
};

const deptPalette: Record<string, string> = {
  "الإنتاج": "#00C2BA",
  "المحاسبة": "#0F1E38",
  "الموارد البشرية": "#F7B731",
  "التسويق": "#22C55E",
  "اللوجستيك": "#6366F1",
  "الجودة": "#F43F5E",
};

export const DEPARTMENTS = Object.keys(deptPalette);

const names = [
  ["أحمد بن علي", "مدير الموارد البشرية", "الموارد البشرية", "دائم", "active", "ذكر"],
  ["سارة معروف", "محاسبة أولى", "المحاسبة", "دائم", "active", "أنثى"],
  ["كريم حداد", "مشرف إنتاج", "الإنتاج", "دائم", "active", "ذكر"],
  ["يسمينة بوزيان", "مسؤولة تسويق رقمي", "التسويق", "دائم", "leave", "أنثى"],
  ["رياض لعمري", "عامل إنتاج", "الإنتاج", "مؤقت", "active", "ذكر"],
  ["أمينة طاهر", "مهندسة جودة", "الجودة", "دائم", "active", "أنثى"],
  ["محمد بوعلام", "سائق شاحنة", "اللوجستيك", "دائم", "active", "ذكر"],
  ["ليلى زرقاني", "موظفة استقبال", "الموارد البشرية", "دائم", "active", "أنثى"],
  ["نبيل سعيدي", "مدير الإنتاج", "الإنتاج", "دائم", "active", "ذكر"],
  ["فاطمة عيساوي", "محاسبة", "المحاسبة", "متدرب", "active", "أنثى"],
  ["خالد مرابط", "مسؤول مستودع", "اللوجستيك", "دائم", "suspended", "ذكر"],
  ["نوال بن صالح", "مديرة التسويق", "التسويق", "دائم", "active", "أنثى"],
] as const;

export const generatedEmployees: Employee[] = names.map((n, i) => ({
  id: String(i + 1).padStart(3, "0"),
  empNo: `EMP-${String(i + 1).padStart(4, "0")}`,
  name: n[0],
  title: n[1],
  department: n[2],
  deptColor: deptPalette[n[2]],
  contract: n[3] as Contract,
  status: n[4] as EmpStatus,
  gender: n[5] as "ذكر" | "أنثى",
  phone: `+213 ${50 + i} ${10 + i}${i} ${20 + i}${i} ${30 + i}${i}`,
  email: `${["ahmed", "sara", "karim", "yasmine", "riad", "amina", "mohamed", "leila", "nabil", "fatima", "khaled", "nawal"][i]}@sotras.dz`,
  hireDate: `${10 + i}/0${(i % 9) + 1}/202${i % 6}`,
  salary: 45000 + (i % 6) * 12000 + (n[1].includes("مدير") ? 60000 : 0),
  dob: `${5 + i}/0${(i % 9) + 1}/198${i % 9}`,
  nationalId: `1988${String(1000000 + i * 11317).slice(0, 7)}`,
  marital: i % 3 === 0 ? "أعزب" : i % 3 === 1 ? "متزوج" : "متزوجة",
  address: `حي النصر، شارع رقم ${10 + i}، غرداية، الجزائر`,
  emergencyName: ["محمد", "علي", "حسن", "خديجة"][i % 4] + " " + n[0].split(" ")[1],
  emergencyPhone: `+213 66 ${10 + i}${i} ${20 + i}${i} ${30 + i}${i}`,
}));

export const REAL_EMPLOYEES: Employee[] = [
  {
    id: "101",
    empNo: "EMP-0002",
    name: "عامر لحسن سعيد",
    title: "عامل",
    department: "الإنتاج",
    deptColor: "#00C2BA",
    contract: "دائم",
    status: "active",
    gender: "ذكر",
    phone: "+213 55 123 45 67",
    email: "ameur@sotras.dz",
    hireDate: "10/10/1995",
    salary: 25000,
    dob: "17/08/1986",
    nationalId: "771282000155",
    marital: "متزوج",
    address: "غرداية، الجزائر",
    emergencyName: "علي عامر",
    emergencyPhone: "+213 66 123 45 67",
    payrollOverride: {
      base: 25000,
      housing: 6125, // IND. ZONE GEOG
      transport: 3750, // I.E.P
      bonus: 5000, // RESPONSABILITE
      overtimeHrs: 15, // Approximate
      overtimePay: 7355.91,
      earnings: 47230.91,
      tax: 4720, // IRG
      social: 4250.78, // SECU. SLE
      advance: 0,
      deductions: 8970.78,
      net: 38260.13,
      status: "reviewed",
      labels: {
        housing: "IND. ZONE GEOG.",
        transport: "I.E.P.",
        bonus: "RESPONSABILITE",
        social: "RETENUE SECU. SLE.",
        tax: "RETENUE IRG"
      }
    }
  },
  {
    id: "102",
    empNo: "EMP-0057",
    name: "طاهر بن علي",
    title: "سائق",
    department: "اللوجستيك",
    deptColor: "#6366F1",
    contract: "دائم",
    status: "active",
    gender: "ذكر",
    phone: "+213 55 234 56 78",
    email: "tahar@sotras.dz",
    hireDate: "27/08/2024",
    salary: 25000,
    dob: "05/03/1990",
    nationalId: "199011223344",
    marital: "أعزب",
    address: "غرداية، الجزائر",
    emergencyName: "محمد طاهر",
    emergencyPhone: "+213 66 234 56 78",
    payrollOverride: {
      base: 25000,
      housing: 6125, // IND. ZONE GEOG
      transport: 2500, // I.E.P
      bonus: 5000, // RESPONSABILITE
      overtimeHrs: 15,
      overtimePay: 7355.91,
      earnings: 45980.91,
      tax: 4327, // IRG
      social: 4138.28, // SECU. SLE
      advance: 172.43, // CACOBATH
      deductions: 8637.71,
      net: 37343.20,
      status: "reviewed",
      labels: {
        housing: "IND. ZONE GEOG.",
        transport: "I.E.P.",
        bonus: "RESPONSABILITE",
        social: "RETENUE SECU. SLE.",
        tax: "RETENUE IRG",
        advance: "RETENUE CACOBATH"
      }
    }
  },
  {
    id: "103",
    empNo: "EMP-0033",
    name: "ياسين حمدي",
    title: "عامل",
    department: "الإنتاج",
    deptColor: "#00C2BA",
    contract: "دائم",
    status: "active",
    gender: "ذكر",
    phone: "+213 55 345 67 89",
    email: "yassine@sotras.dz",
    hireDate: "01/04/2021",
    salary: 24000,
    dob: "12/09/1992",
    nationalId: "570311002963",
    marital: "متزوج",
    address: "غرداية، الجزائر",
    emergencyName: "كمال حمدي",
    emergencyPhone: "+213 66 345 67 89",
    payrollOverride: {
      base: 24000,
      housing: 5880, // IND. ZONE GEOG
      transport: 1200, // I.E.P
      bonus: 0,
      overtimeHrs: 0,
      overtimePay: 0,
      earnings: 31080.00,
      tax: 0,
      social: 2797.20, // SECU. SLE
      advance: 0,
      deductions: 2797.20,
      net: 28282.80,
      status: "reviewed",
      labels: {
        housing: "IND. ZONE GEOG.",
        transport: "I.E.P.",
        social: "RETENUE SECU. SLE.",
      }
    }
  }
];

export const EMPLOYEES: Employee[] = [...REAL_EMPLOYEES, ...generatedEmployees];

export const statusMap: Record<EmpStatus, { label: string; dot: string; bg: string; text: string }> = {
  active: { label: "نشط", dot: "#22C55E", bg: "bg-emerald-50", text: "text-emerald-700" },
  leave: { label: "في إجازة", dot: "#3B82F6", bg: "bg-blue-50", text: "text-blue-700" },
  suspended: { label: "موقوف", dot: "#F97316", bg: "bg-orange-50", text: "text-orange-700" },
};

export const initials = (name: string) =>
  name.split(" ").slice(0, 2).map((p) => p[0]).join("");

export const formatDZD = (n: number) =>
  new Intl.NumberFormat("fr-DZ").format(n) + " دج";

export const findEmployee = (id: string) =>
  EMPLOYEES.find((e) => e.id === id || e.empNo.endsWith(id)) ?? EMPLOYEES[0];
