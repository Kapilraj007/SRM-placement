export interface CompanyShort {
  company_id: number;
  name: string;
  short_name: string;
  logo_url: string;
  category: "Marquee" | "SuperDream" | "Dream" | "Regular";
  nature_of_company?: string;
  headquarters_address?: string;
  employee_size?: string;
  incorporation_year?: number;
  yoy_growth_rate?: string;
}

export const companies: CompanyShort[] = [
  {
    company_id: 1,
    name: "Accenture plc",
    short_name: "Accenture",
    logo_url: "https://logo.clearbit.com/accenture.com",
    category: "Marquee",
    nature_of_company: "Consulting & IT Services",
    headquarters_address: "Dublin, Ireland",
    employee_size: "740,000+",
    incorporation_year: 1989,
  },
  {
    company_id: 2,
    name: "Google LLC",
    short_name: "Google",
    logo_url: "https://logo.clearbit.com/google.com",
    category: "Marquee",
    nature_of_company: "Product-Based",
    headquarters_address: "Mountain View, USA",
    employee_size: "180,000+",
    incorporation_year: 1998,
  },
  {
    company_id: 3,
    name: "Microsoft Corporation",
    short_name: "Microsoft",
    logo_url: "https://logo.clearbit.com/microsoft.com",
    category: "Marquee",
    nature_of_company: "Product-Based",
    headquarters_address: "Redmond, USA",
    employee_size: "220,000+",
    incorporation_year: 1975,
  },
  {
    company_id: 4,
    name: "Amazon.com Inc.",
    short_name: "Amazon",
    logo_url: "https://logo.clearbit.com/amazon.com",
    category: "Marquee",
    nature_of_company: "Product & Platform",
    headquarters_address: "Seattle, USA",
    employee_size: "1,500,000+",
    incorporation_year: 1994,
  },
  {
    company_id: 5,
    name: "Atlassian Corporation",
    short_name: "Atlassian",
    logo_url: "https://logo.clearbit.com/atlassian.com",
    category: "SuperDream",
    nature_of_company: "Product-Based",
    headquarters_address: "Sydney, Australia",
    employee_size: "12,000+",
    incorporation_year: 2002,
  },
  {
    company_id: 6,
    name: "Adobe Inc.",
    short_name: "Adobe",
    logo_url: "https://logo.clearbit.com/adobe.com",
    category: "SuperDream",
    nature_of_company: "Product-Based",
    headquarters_address: "San Jose, USA",
    employee_size: "29,000+",
    incorporation_year: 1982,
  },
  {
    company_id: 7,
    name: "Salesforce Inc.",
    short_name: "Salesforce",
    logo_url: "https://logo.clearbit.com/salesforce.com",
    category: "SuperDream",
    nature_of_company: "Platform-Based",
    headquarters_address: "San Francisco, USA",
    employee_size: "73,000+",
    incorporation_year: 1999,
  },
  {
    company_id: 8,
    name: "Flipkart",
    short_name: "Flipkart",
    logo_url: "https://logo.clearbit.com/flipkart.com",
    category: "SuperDream",
    nature_of_company: "E-Commerce",
    headquarters_address: "Bengaluru, India",
    employee_size: "45,000+",
    incorporation_year: 2007,
  },
  {
    company_id: 9,
    name: "Deloitte",
    short_name: "Deloitte",
    logo_url: "https://logo.clearbit.com/deloitte.com",
    category: "Dream",
    nature_of_company: "Consulting",
    headquarters_address: "London, UK",
    employee_size: "415,000+",
    incorporation_year: 1845,
  },
  {
    company_id: 10,
    name: "Capgemini",
    short_name: "Capgemini",
    logo_url: "https://logo.clearbit.com/capgemini.com",
    category: "Dream",
    nature_of_company: "IT Services",
    headquarters_address: "Paris, France",
    employee_size: "360,000+",
    incorporation_year: 1967,
  },
  {
    company_id: 11,
    name: "Infosys Limited",
    short_name: "Infosys",
    logo_url: "https://logo.clearbit.com/infosys.com",
    category: "Dream",
    nature_of_company: "IT Services",
    headquarters_address: "Bengaluru, India",
    employee_size: "340,000+",
    incorporation_year: 1981,
  },
  {
    company_id: 12,
    name: "Wipro Limited",
    short_name: "Wipro",
    logo_url: "https://logo.clearbit.com/wipro.com",
    category: "Dream",
    nature_of_company: "IT Services",
    headquarters_address: "Bengaluru, India",
    employee_size: "250,000+",
    incorporation_year: 1945,
  },
  {
    company_id: 13,
    name: "TCS",
    short_name: "TCS",
    logo_url: "https://logo.clearbit.com/tcs.com",
    category: "Regular",
    nature_of_company: "IT Services",
    headquarters_address: "Mumbai, India",
    employee_size: "600,000+",
    incorporation_year: 1968,
  },
  {
    company_id: 14,
    name: "Cognizant",
    short_name: "Cognizant",
    logo_url: "https://logo.clearbit.com/cognizant.com",
    category: "Regular",
    nature_of_company: "IT Services",
    headquarters_address: "Teaneck, USA",
    employee_size: "350,000+",
    incorporation_year: 1994,
  },
  {
    company_id: 15,
    name: "HCL Technologies",
    short_name: "HCL",
    logo_url: "https://logo.clearbit.com/hcltech.com",
    category: "Regular",
    nature_of_company: "IT Services",
    headquarters_address: "Noida, India",
    employee_size: "225,000+",
    incorporation_year: 1976,
  },
  {
    company_id: 16,
    name: "Tech Mahindra",
    short_name: "Tech Mahindra",
    logo_url: "https://logo.clearbit.com/techmahindra.com",
    category: "Regular",
    nature_of_company: "IT Services",
    headquarters_address: "Pune, India",
    employee_size: "150,000+",
    incorporation_year: 1986,
  },
];

export const getCategoryCounts = () => {
  const counts = { total: companies.length, Marquee: 0, SuperDream: 0, Dream: 0, Regular: 0 };
  companies.forEach(c => { counts[c.category]++; });
  return counts;
};

export const getCompanyById = (id: number) => companies.find(c => c.company_id === id);

// Skill set codes mapping
export const SKILL_SET_LABELS: Record<string, string> = {
  COD: "Coding",
  DSA: "Data Structures & Algorithms",
  APTI: "Aptitude & Problem Solving",
  COMM: "Communication Skills",
  OOD: "Object-Oriented Programming & Design",
  AINE: "AI Native Engineering",
  SQL: "SQL & Design",
  SYSD: "System Design & Architecture",
  DEVOPS: "DevOps & Cloud",
  SWE: "Software Engineering",
  NETW: "Computer Networking",
  OS: "Operating System",
};

export const SKILL_SETS = Object.keys(SKILL_SET_LABELS);

// Mock skill ratings for comparison page
export const companySkillRatings: Record<number, Record<string, { rating: number; bloom: string }>> = {
  1: { COD: { rating: 8, bloom: "AP" }, DSA: { rating: 9, bloom: "EV" }, APTI: { rating: 7, bloom: "AN" }, COMM: { rating: 6, bloom: "AP" }, OOD: { rating: 8, bloom: "AN" }, AINE: { rating: 9, bloom: "CR" }, SQL: { rating: 7, bloom: "AP" }, SYSD: { rating: 8, bloom: "EV" }, DEVOPS: { rating: 7, bloom: "AP" }, SWE: { rating: 8, bloom: "AN" }, NETW: { rating: 5, bloom: "CO" }, OS: { rating: 5, bloom: "CO" } },
  2: { COD: { rating: 10, bloom: "CR" }, DSA: { rating: 10, bloom: "CR" }, APTI: { rating: 8, bloom: "AN" }, COMM: { rating: 7, bloom: "AP" }, OOD: { rating: 9, bloom: "EV" }, AINE: { rating: 10, bloom: "CR" }, SQL: { rating: 6, bloom: "AP" }, SYSD: { rating: 10, bloom: "CR" }, DEVOPS: { rating: 8, bloom: "AN" }, SWE: { rating: 9, bloom: "EV" }, NETW: { rating: 7, bloom: "AN" }, OS: { rating: 7, bloom: "AN" } },
  3: { COD: { rating: 9, bloom: "EV" }, DSA: { rating: 9, bloom: "EV" }, APTI: { rating: 7, bloom: "AN" }, COMM: { rating: 7, bloom: "AP" }, OOD: { rating: 9, bloom: "EV" }, AINE: { rating: 9, bloom: "CR" }, SQL: { rating: 7, bloom: "AP" }, SYSD: { rating: 9, bloom: "EV" }, DEVOPS: { rating: 9, bloom: "EV" }, SWE: { rating: 9, bloom: "EV" }, NETW: { rating: 7, bloom: "AN" }, OS: { rating: 7, bloom: "AN" } },
  4: { COD: { rating: 9, bloom: "EV" }, DSA: { rating: 9, bloom: "EV" }, APTI: { rating: 7, bloom: "AN" }, COMM: { rating: 6, bloom: "AP" }, OOD: { rating: 8, bloom: "AN" }, AINE: { rating: 8, bloom: "EV" }, SQL: { rating: 7, bloom: "AP" }, SYSD: { rating: 10, bloom: "CR" }, DEVOPS: { rating: 9, bloom: "EV" }, SWE: { rating: 8, bloom: "AN" }, NETW: { rating: 7, bloom: "AN" }, OS: { rating: 6, bloom: "AP" } },
  5: { COD: { rating: 9, bloom: "EV" }, DSA: { rating: 9, bloom: "EV" }, APTI: { rating: 6, bloom: "AP" }, COMM: { rating: 8, bloom: "AN" }, OOD: { rating: 9, bloom: "EV" }, AINE: { rating: 7, bloom: "AN" }, SQL: { rating: 6, bloom: "AP" }, SYSD: { rating: 9, bloom: "EV" }, DEVOPS: { rating: 8, bloom: "AN" }, SWE: { rating: 9, bloom: "EV" }, NETW: { rating: 6, bloom: "AP" }, OS: { rating: 5, bloom: "CO" } },
  6: { COD: { rating: 8, bloom: "AN" }, DSA: { rating: 7, bloom: "AN" }, APTI: { rating: 6, bloom: "AP" }, COMM: { rating: 7, bloom: "AP" }, OOD: { rating: 8, bloom: "AN" }, AINE: { rating: 8, bloom: "EV" }, SQL: { rating: 5, bloom: "AP" }, SYSD: { rating: 7, bloom: "AN" }, DEVOPS: { rating: 6, bloom: "AP" }, SWE: { rating: 8, bloom: "AN" }, NETW: { rating: 5, bloom: "CO" }, OS: { rating: 4, bloom: "CO" } },
  7: { COD: { rating: 7, bloom: "AP" }, DSA: { rating: 6, bloom: "AP" }, APTI: { rating: 7, bloom: "AN" }, COMM: { rating: 8, bloom: "AN" }, OOD: { rating: 8, bloom: "AN" }, AINE: { rating: 7, bloom: "AN" }, SQL: { rating: 8, bloom: "AN" }, SYSD: { rating: 8, bloom: "AN" }, DEVOPS: { rating: 7, bloom: "AP" }, SWE: { rating: 7, bloom: "AP" }, NETW: { rating: 5, bloom: "CO" }, OS: { rating: 4, bloom: "CO" } },
  8: { COD: { rating: 8, bloom: "AN" }, DSA: { rating: 8, bloom: "AN" }, APTI: { rating: 7, bloom: "AN" }, COMM: { rating: 6, bloom: "AP" }, OOD: { rating: 7, bloom: "AP" }, AINE: { rating: 6, bloom: "AP" }, SQL: { rating: 7, bloom: "AP" }, SYSD: { rating: 8, bloom: "AN" }, DEVOPS: { rating: 7, bloom: "AP" }, SWE: { rating: 7, bloom: "AP" }, NETW: { rating: 6, bloom: "AP" }, OS: { rating: 5, bloom: "CO" } },
  9: { COD: { rating: 6, bloom: "AP" }, DSA: { rating: 5, bloom: "AP" }, APTI: { rating: 8, bloom: "AN" }, COMM: { rating: 9, bloom: "EV" }, OOD: { rating: 6, bloom: "AP" }, AINE: { rating: 6, bloom: "AP" }, SQL: { rating: 7, bloom: "AN" }, SYSD: { rating: 6, bloom: "AP" }, DEVOPS: { rating: 5, bloom: "CO" }, SWE: { rating: 6, bloom: "AP" }, NETW: { rating: 4, bloom: "CO" }, OS: { rating: 3, bloom: "CO" } },
  10: { COD: { rating: 7, bloom: "AP" }, DSA: { rating: 6, bloom: "AP" }, APTI: { rating: 7, bloom: "AN" }, COMM: { rating: 7, bloom: "AP" }, OOD: { rating: 7, bloom: "AP" }, AINE: { rating: 6, bloom: "AP" }, SQL: { rating: 7, bloom: "AP" }, SYSD: { rating: 6, bloom: "AP" }, DEVOPS: { rating: 7, bloom: "AP" }, SWE: { rating: 7, bloom: "AP" }, NETW: { rating: 5, bloom: "CO" }, OS: { rating: 5, bloom: "CO" } },
  11: { COD: { rating: 7, bloom: "AP" }, DSA: { rating: 7, bloom: "AP" }, APTI: { rating: 8, bloom: "AN" }, COMM: { rating: 6, bloom: "AP" }, OOD: { rating: 6, bloom: "AP" }, AINE: { rating: 5, bloom: "CO" }, SQL: { rating: 7, bloom: "AP" }, SYSD: { rating: 5, bloom: "AP" }, DEVOPS: { rating: 6, bloom: "AP" }, SWE: { rating: 6, bloom: "AP" }, NETW: { rating: 5, bloom: "CO" }, OS: { rating: 5, bloom: "CO" } },
  12: { COD: { rating: 6, bloom: "AP" }, DSA: { rating: 6, bloom: "AP" }, APTI: { rating: 7, bloom: "AN" }, COMM: { rating: 6, bloom: "AP" }, OOD: { rating: 5, bloom: "CO" }, AINE: { rating: 5, bloom: "CO" }, SQL: { rating: 6, bloom: "AP" }, SYSD: { rating: 5, bloom: "CO" }, DEVOPS: { rating: 5, bloom: "CO" }, SWE: { rating: 5, bloom: "CO" }, NETW: { rating: 5, bloom: "CO" }, OS: { rating: 4, bloom: "CO" } },
  13: { COD: { rating: 7, bloom: "AP" }, DSA: { rating: 6, bloom: "AP" }, APTI: { rating: 8, bloom: "AN" }, COMM: { rating: 7, bloom: "AP" }, OOD: { rating: 5, bloom: "CO" }, AINE: { rating: 4, bloom: "CO" }, SQL: { rating: 6, bloom: "AP" }, SYSD: { rating: 5, bloom: "CO" }, DEVOPS: { rating: 5, bloom: "CO" }, SWE: { rating: 5, bloom: "CO" }, NETW: { rating: 5, bloom: "CO" }, OS: { rating: 5, bloom: "CO" } },
  14: { COD: { rating: 7, bloom: "AP" }, DSA: { rating: 6, bloom: "AP" }, APTI: { rating: 7, bloom: "AN" }, COMM: { rating: 6, bloom: "AP" }, OOD: { rating: 6, bloom: "AP" }, AINE: { rating: 5, bloom: "CO" }, SQL: { rating: 6, bloom: "AP" }, SYSD: { rating: 5, bloom: "CO" }, DEVOPS: { rating: 6, bloom: "AP" }, SWE: { rating: 6, bloom: "AP" }, NETW: { rating: 5, bloom: "CO" }, OS: { rating: 4, bloom: "CO" } },
  15: { COD: { rating: 6, bloom: "AP" }, DSA: { rating: 6, bloom: "AP" }, APTI: { rating: 7, bloom: "AN" }, COMM: { rating: 6, bloom: "AP" }, OOD: { rating: 5, bloom: "CO" }, AINE: { rating: 4, bloom: "CO" }, SQL: { rating: 6, bloom: "AP" }, SYSD: { rating: 5, bloom: "CO" }, DEVOPS: { rating: 6, bloom: "AP" }, SWE: { rating: 5, bloom: "CO" }, NETW: { rating: 5, bloom: "CO" }, OS: { rating: 5, bloom: "CO" } },
  16: { COD: { rating: 6, bloom: "AP" }, DSA: { rating: 5, bloom: "CO" }, APTI: { rating: 7, bloom: "AN" }, COMM: { rating: 6, bloom: "AP" }, OOD: { rating: 5, bloom: "CO" }, AINE: { rating: 4, bloom: "CO" }, SQL: { rating: 6, bloom: "AP" }, SYSD: { rating: 4, bloom: "CO" }, DEVOPS: { rating: 5, bloom: "CO" }, SWE: { rating: 5, bloom: "CO" }, NETW: { rating: 4, bloom: "CO" }, OS: { rating: 4, bloom: "CO" } },
};
