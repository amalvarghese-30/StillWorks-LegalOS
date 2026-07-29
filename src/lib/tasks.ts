import { useEffect, useState, useCallback } from "react";
import { useDB } from "@/lib/db";

export interface Task {
  id: number;
  title: string;
  client: string;
  matter: string;
  desc: string;
  deadline: string; // format: "YYYY-MM-DD HH:MM" or empty
  priority: "🔴 High" | "🟡 Medium" | "🟢 Low"; // emoji label
  category: string;
  staff: string;
  agent: string; // empty string if none
  status: "Pending" | "In Progress" | "Done";
  created: string; // format: "YYYY-MM-DD HH:MM"
  checklist: Record<string, boolean>;
  reminded: boolean;
  dl_warned: boolean;
  remind_at: string; // timestamp for reminder or empty
  is_call: boolean;
  files: string[]; // array of file paths/names
}

// Default checklist items from RMDSOFT
export const CHECKLIST_ITEMS = [
  "Agreement",
  "Sale Deed / Soc Doc",
  "CIDCO Doc",
  "CIDCO Transfer",
  "CIDCO Mortgage",
  "Other Work",
  "Heirship Matters",
  "Other Court Work",
] as const;

// Default priorities
export const PRIORITIES = {
  "🔴 High": "RED",
  "🟡 Medium": "ORANGE",
  "🟢 Low": "GREEN",
} as const;

// Default statuses
export const STATUSES = ["Pending", "In Progress", "Done"] as const;

// Default categories (from RMDSOFT)
export const CATEGORIES = [
  "Agreement",
  "Sale Deed / Soc Doc",
  "CIDCO Doc",
  "CIDCO Transfer",
  "CIDCO Mortgage",
  "CIDCO Other",
  "Other Documents",
  "Other Work",
  "All Work",
  "Court Case",
  "Meeting",
  "Personal",
] as const;

// Default staff
export const STAFF = ["Self", "Adv Kiran", "Rashmi", "Komal", "Omkar", "Anurag", "Pooja"] as const;

// Initial seed data from RMDSOFT SSAssociates_tasks.json
const SEED_TASKS: Task[] = [
  {
    id: 1779963731340,
    title: "RUPESH PATADE-GURUSAMRIDHI CHS LTD, SECTOR 14, SANPADA, NAVI MUMBAI",
    client: "RUPESH PATADE-GURUSAMRIDHI CHS LTD, SECTOR 14, SANPADA, NAVI MUMBAI",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🔴 High",
    category: "Personal",
    staff: "Adv Kiran",
    agent: "",
    status: "Done",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: true,
      "Sale Deed / Soc Doc": true,
      "CIDCO Doc": true,
      "CIDCO Transfer": true,
      "CIDCO Mortgage": true,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731342,
    title: "AKASH BARDE -DIMENSION",
    client: "AKASH BARDE -DIMENSION",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Adv Kiran",
    agent: "",
    status: "In Progress",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: true,
      "Sale Deed / Soc Doc": true,
      "CIDCO Doc": true,
      "CIDCO Transfer": true,
      "CIDCO Mortgage": true,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731344,
    title: "KARVIN MEHTA -वाशिवली, ता. खालापुर, जि. रायगड",
    client: "KARVIN MEHTA -वाशिवली, ता. खालापुर, जि. रायगड",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Done",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731347,
    title: "GEETANJALI SACHIN SHINDE_PRIME ROSE CHS LTD_KHARGHAR",
    client: "GEETANJALI SACHIN SHINDE_PRIME ROSE CHS LTD_KHARGHAR",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731350,
    title: "NAVNATH HATEKAR_GORDEEP CHS LTD_SANPADA",
    client: "NAVNATH HATEKAR_GORDEEP CHS LTD_SANPADA",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Done",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731352,
    title: "SAURABH GOEL AND MANJEET SANDHU_PRIYANKA AVENUE BELAPUR",
    client: "SAURABH GOEL AND MANJEET SANDHU_PRIYANKA AVENUE BELAPUR",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Done",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731354,
    title: "NITIN KISAN BELKAR - NIWARA CO-OP. HSG SEC-03, SANPADA",
    client: "NITIN KISAN BELKAR - NIWARA CO-OP. HSG SEC-03, SANPADA",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🔴 High",
    category: "All Work",
    staff: "Omkar",
    agent: "",
    status: "In Progress",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: true,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": true,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731356,
    title: "CHANDRAKANT V NIMBALKAR - SALE CERTIFICATE",
    client: "CHANDRAKANT V NIMBALKAR - SALE CERTIFICATE",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731358,
    title: "ABHIJIT SHEDULKAR- SUYOG RESIDENCY 2, SECTOR 8, SANPADA, NAVI MUMBAI",
    client: "ABHIJIT SHEDULKAR- SUYOG RESIDENCY 2, SECTOR 8, SANPADA, NAVI MUMBAI",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Done",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731361,
    title: "AMOL PHADTARE- MIDC",
    client: "AMOL PHADTARE- MIDC",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731363,
    title: "NANDLAL JAYNATH YADAV_NL TYPE_NERUL",
    client: "NANDLAL JAYNATH YADAV_NL TYPE_NERUL",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731365,
    title: "ABHISHEK KADAM_SHREE HARI CHS LTD",
    client: "ABHISHEK KADAM_SHREE HARI CHS LTD",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Done",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731367,
    title: "AJAY NARSANNA BHANDARI_SHREE HARI CHS LTD",
    client: "AJAY NARSANNA BHANDARI_SHREE HARI CHS LTD",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731369,
    title: "MANJU JOGESHWAR MANDAL_GARDEN CHS LTD_SANPADA",
    client: "MANJU JOGESHWAR MANDAL_GARDEN CHS LTD_SANPADA",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Done",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731372,
    title: "AJIT ETHAPE-MILLENNIUM TOWER B TYPE CHS LTD, SECTOR 9, SAANPADA, NAVI MUMBAI",
    client: "AJIT ETHAPE-MILLENNIUM TOWER B TYPE CHS LTD, SECTOR 9, SAANPADA, NAVI MUMBAI",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731374,
    title: "VAISHALI CHANDRAKANT HINGE_PRIME ROSE CHS LTD_KHARGHAR",
    client: "VAISHALI CHANDRAKANT HINGE_PRIME ROSE CHS LTD_KHARGHAR",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Done",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731376,
    title: "RAVI KUMAR GUPTA_SHIVALAY CHS LTD",
    client: "RAVI KUMAR GUPTA_SHIVALAY CHS LTD",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731378,
    title: "SHAMBHU KUMAR SHAH_SAMATA CHS LTD_SEC-4_SANPADA",
    client: "SHAMBHU KUMAR SHAH_SAMATA CHS LTD_SEC-4_SANPADA",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731380,
    title: "GOPINATH KHANDAGALE_SIMRAN PALACE CHS LTD_SEC_14_PLOT_13_SANPADA",
    client: "GOPINATH KHANDAGALE_SIMRAN PALACE CHS LTD_SEC_14_PLOT_13_SANPADA",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731382,
    title: "BELEL_Q_ISLAND RS_MIDC_MAHAPE",
    client: "BELEL_Q_ISLAND RS_MIDC_MAHAPE",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731384,
    title: "ASHALATA POKHARKHAR- SURBHI NIWAS CHS LTD, SECTOR 8, SANPADA, NAVI MUMBAI",
    client: "ASHALATA POKHARK SURBHI NIWAS CHS LTD, SECTOR 8, SANPADA, NAVI MUMBAI",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731386,
    title: "SHEETAL UMESH KAMBLE_SATRA PLAZA PREMISES CO-OP SOC LTD_VASHI",
    client: "SHEETAL UMESH KAMBLE_SATRA PLAZA PREMISES CO-OP SOC LTD_VASHI",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Done",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731388,
    title: "SUBHAS TUKARAM SHILIMARKAR_KAMDHENU VOG",
    client: "SUBHAS TUKARAM SHILIMARKAR_KAMDHENU VOG",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731390,
    title: "VIJAY S PATIL- ANGARIKA CHS SECTOR 04 VASHI",
    client: "VIJAY S PATIL- ANGARIKA CHS SECTOR 04 VASHI",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731392,
    title: "MOHAMMAD ARIF SANAULLAH SHAIKH_SUKRUTI CHS LTD_SEC 30_VASHI",
    client: "MOHAMMAD ARIF SANAULLAH SHAIKH_SUKRUTI CHS LTD_SEC 30_VASHI",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731395,
    title: "JAGRUT ASHOK SALVE_ASHTAVINAYAK APARTMENT A WING CHS LTD_SEC-5, SANPADA",
    client: "JAGRUT ASHOK SALVE_ASHTAVINAYAK APARTMENT A WING CHS LTD_SEC-5, SANPADA",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
  {
    id: 1779963731397,
    title: "RAM NARSH GUPTA -OMKAR KRUPA CHS LTD.",
    client: "RAM NARSH GUPTA -OMKAR KRUPA CHS LTD.",
    matter: "",
    desc: "",
    deadline: "",
    priority: "🟡 Medium",
    category: "All Work",
    staff: "Self",
    agent: "",
    status: "Pending",
    created: "2026-05-28 15:52",
    checklist: {
      Agreement: false,
      "Sale Deed / Soc Doc": false,
      "CIDCO Doc": false,
      "CIDCO Transfer": false,
      "CIDCO Mortgage": false,
      "Other Work": false,
      "Heirship Matters": false,
      "Other Court Work": false,
    },
    reminded: false,
    dl_warned: false,
    remind_at: "",
    is_call: false,
    files: [],
  },
];

const STORAGE_KEY = "sa.tasks";

function getStoredTasks(): Task[] | null {
  if (typeof window === "undefined") return null;
  try {
    const item = localStorage.getItem(STORAGE_KEY);
    return item ? JSON.parse(item) : null;
  } catch {
    return null;
  }
}

function saveTasks(tasks: Task[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // ignore
  }
}

export function useTasks() {
  const { sqlite } = useDB();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load tasks from database on initial render
  useEffect(() => {
    loadTasks();
  }, [sqlite]);

  const loadTasks = useCallback(async () => {
    if (!sqlite) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Try to get tasks from SQLite database
      const dbTasks = sqlite.findAllTasks();

      if (dbTasks.length > 0) {
        setTasks(dbTasks);
      } else {
        // Database is empty, seed with initial data
        const stored = getStoredTasks();
        if (stored !== null) {
          setTasks(stored);
          // Save to database for future use
          stored.forEach((task) => {
            sqlite.createTask(task);
          });
        } else {
          // No local storage either, use seed data
          setTasks([...SEED_TASKS]);
          // Save to both localStorage and database
          saveTasks(SEED_TASKS);
          SEED_TASKS.forEach((task) => {
            sqlite.createTask(task);
          });
        }
      }
    } catch (err) {
      setError("Failed to load tasks");
      console.error("Error loading tasks:", err);

      // Fallback to localStorage
      const stored = getStoredTasks();
      if (stored !== null) {
        setTasks(stored);
      } else {
        setTasks([...SEED_TASKS]);
        saveTasks(SEED_TASKS);
      }
    } finally {
      setLoading(false);
    }
  }, [sqlite]);

  // Persist changes to database and localStorage
  useEffect(() => {
    if (!loading && tasks.length > 0) {
      try {
        saveTasks(tasks);
        // Sync each task to database
        tasks.forEach((task) => {
          try {
            const existing = sqlite.findTaskById(task.id);
            if (existing) {
              sqlite.updateTask(task.id, task);
            } else {
              sqlite.createTask(task);
            }
          } catch (dbErr) {
            console.warn("Failed to sync task to database:", dbErr);
          }
        });
      } catch (err) {
        console.warn("Failed to persist tasks:", err);
      }
    }
  }, [tasks, loading, sqlite]);

  const addTask = useCallback(
    (task: Task) => {
      setTasks((prev) => {
        const newTasks = [...prev, task];
        // Save to database immediately
        if (sqlite) {
          try {
            sqlite.createTask(task);
          } catch (err) {
            console.warn("Failed to add task to database:", err);
          }
        }
        return newTasks;
      });
    },
    [sqlite],
  );

  const updateTask = useCallback(
    (updated: Task) => {
      setTasks((prev) => {
        const newTasks = prev.map((t) => (t.id === updated.id ? updated : t));
        // Update in database immediately
        if (sqlite) {
          try {
            sqlite.updateTask(updated.id, updated);
          } catch (err) {
            console.warn("Failed to update task in database:", err);
          }
        }
        return newTasks;
      });
    },
    [sqlite],
  );

  const deleteTask = useCallback(
    (id: number) => {
      setTasks((prev) => {
        const newTasks = prev.filter((t) => t.id !== id);
        // Delete from database immediately
        if (sqlite) {
          try {
            sqlite.deleteTask(id);
          } catch (err) {
            console.warn("Failed to delete task from database:", err);
          }
        }
        return newTasks;
      });
    },
    [sqlite],
  );

  const clearCompleted = useCallback(() => {
    setTasks((prev) => {
      const newTasks = prev.filter((t) => t.status !== "Done");
      const deletedIds = prev.filter((t) => t.status === "Done").map((t) => t.id);

      // Delete completed tasks from database
      if (sqlite) {
        deletedIds.forEach((id) => {
          try {
            sqlite.deleteTask(id);
          } catch (err) {
            console.warn("Failed to delete task from database:", err);
          }
        });
      }

      return newTasks;
    });
  }, [sqlite]);

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    clearCompleted,
    // for checkboxes etc.
    setTasks,
    loading,
    error,
  };
}
