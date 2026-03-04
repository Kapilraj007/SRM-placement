import { supabase } from "@/lib/supabase";

export interface CompanySkillCell {
  rating: number;
  bloom: string;
}

export interface CompanySkillMatrix {
  skillKeys: string[];
  skillLabels: Record<string, string>;
  ratingsByCompany: Record<number, Record<string, CompanySkillCell>>;
}

type GenericRow = Record<string, unknown>;

interface ProficiencyMeta {
  code: string | null;
  level: number | null;
}

interface SkillMeta {
  skillSetId: number | null;
  key: string;
  label: string;
  sortOrder: number;
}

const FALLBACK_SKILL_LABELS: Record<string, string> = {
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

const DEFAULT_SKILL_ORDER = Object.keys(FALLBACK_SKILL_LABELS);
const BLOOM_CODES = new Set(["CO", "AP", "AN", "EV", "CR"]);

function getNumberValue(row: GenericRow, keys: string[]): number | null {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === "string") {
      const parsed = Number(value);
      if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }

  return null;
}

function getStringValue(row: GenericRow, keys: string[]): string | null {
  for (const key of keys) {
    const value = row[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }

  return null;
}

function clampRating(value: number | null): number {
  if (value == null) {
    return 5;
  }

  if (value < 1) {
    return 1;
  }

  if (value > 10) {
    return 10;
  }

  return Math.round(value);
}

function normalizeBloomCode(rawCode: string | null): string | null {
  if (!rawCode) {
    return null;
  }

  const upper = rawCode.toUpperCase().trim();

  if (BLOOM_CODES.has(upper)) {
    return upper;
  }

  if (upper.startsWith("COMPRE")) {
    return "CO";
  }
  if (upper.startsWith("APPLIC")) {
    return "AP";
  }
  if (upper.startsWith("ANALY")) {
    return "AN";
  }
  if (upper.startsWith("EVAL")) {
    return "EV";
  }
  if (upper.startsWith("CREAT")) {
    return "CR";
  }

  return null;
}

function bloomFromLevel(level: number | null): string {
  if (level == null) {
    return "AN";
  }

  if (level <= 2) {
    return "CO";
  }
  if (level <= 4) {
    return "AP";
  }
  if (level <= 6) {
    return "AN";
  }
  if (level <= 8) {
    return "EV";
  }

  return "CR";
}

function ratingFromBloom(bloomCode: string): number {
  switch (bloomCode) {
    case "CO":
      return 2;
    case "AP":
      return 4;
    case "AN":
      return 6;
    case "EV":
      return 8;
    case "CR":
      return 10;
    default:
      return 5;
  }
}

function normalizeSkillMeta(row: GenericRow): SkillMeta {
  const skillSetId = getNumberValue(row, ["skill_set_id", "id", "skill_id"]);
  const rawCode = getStringValue(row, ["skill_set_code", "code", "skill_code", "short_code"]);
  const normalizedCode = rawCode ? rawCode.toUpperCase().replace(/\s+/g, "_") : null;
  const rawLabel = getStringValue(row, ["skill_set_name", "skill_name", "name", "title", "label"]);

  const key = normalizedCode || (skillSetId != null ? `SKILL_${skillSetId}` : "UNKNOWN_SKILL");
  const label =
    rawLabel ||
    (normalizedCode ? FALLBACK_SKILL_LABELS[normalizedCode] : null) ||
    normalizedCode ||
    (skillSetId != null ? `Skill ${skillSetId}` : "Unknown Skill");

  const explicitOrder = getNumberValue(row, ["display_order", "sort_order", "order_index", "sequence"]);
  const fallbackIndex = normalizedCode ? DEFAULT_SKILL_ORDER.indexOf(normalizedCode) : -1;
  const sortOrder =
    explicitOrder != null
      ? explicitOrder
      : fallbackIndex >= 0
        ? fallbackIndex
        : Number.MAX_SAFE_INTEGER;

  return {
    skillSetId,
    key,
    label,
    sortOrder,
  };
}

function normalizeProficiencyMeta(row: GenericRow): ProficiencyMeta {
  const code = normalizeBloomCode(
    getStringValue(row, [
      "proficiency_level_code",
      "proficiency_code",
      "code",
      "bloom_code",
      "short_code",
      "name",
      "proficiency_level_name",
    ]),
  );

  const level = getNumberValue(row, ["level", "level_no", "rank", "order_index", "value"]);

  return {
    code,
    level,
  };
}

function compareSkillKeys(a: string, b: string, labels: Record<string, string>, sortOrderByKey: Record<string, number>) {
  const sortA = sortOrderByKey[a] ?? Number.MAX_SAFE_INTEGER;
  const sortB = sortOrderByKey[b] ?? Number.MAX_SAFE_INTEGER;

  if (sortA !== sortB) {
    return sortA - sortB;
  }

  return (labels[a] || a).localeCompare(labels[b] || b);
}

export async function fetchCompanySkillMatrix(): Promise<CompanySkillMatrix> {
  const [companySkillLevelsRes, skillSetMasterRes, proficiencyLevelsRes] = await Promise.all([
    supabase
      .from("company_skill_levels")
      .select("company_id, skill_set_id, required_level, required_proficiency_level_id")
      .returns<GenericRow[]>(),
    supabase.from("skill_set_master").select("*").returns<GenericRow[]>(),
    supabase.from("proficiency_levels").select("*").returns<GenericRow[]>(),
  ]);

  if (companySkillLevelsRes.error) {
    throw companySkillLevelsRes.error;
  }

  if (skillSetMasterRes.error) {
    console.error("Error loading skill_set_master:", skillSetMasterRes.error);
  }

  if (proficiencyLevelsRes.error) {
    console.error("Error loading proficiency_levels:", proficiencyLevelsRes.error);
  }

  const companySkillLevelRows = companySkillLevelsRes.data || [];
  const skillSetRows = skillSetMasterRes.data || [];
  const proficiencyRows = proficiencyLevelsRes.data || [];

  const skillMetaById = new Map<number, SkillMeta>();
  const skillLabels: Record<string, string> = {};
  const sortOrderByKey: Record<string, number> = {};

  for (const row of skillSetRows) {
    const skillMeta = normalizeSkillMeta(row);
    skillLabels[skillMeta.key] = skillMeta.label;
    sortOrderByKey[skillMeta.key] = skillMeta.sortOrder;

    if (skillMeta.skillSetId != null) {
      skillMetaById.set(skillMeta.skillSetId, skillMeta);
    }
  }

  const proficiencyById = new Map<number, ProficiencyMeta>();

  for (const row of proficiencyRows) {
    const proficiencyId = getNumberValue(row, ["proficiency_level_id", "id", "level_id"]);
    if (proficiencyId == null) {
      continue;
    }

    proficiencyById.set(proficiencyId, normalizeProficiencyMeta(row));
  }

  const ratingsByCompany: Record<number, Record<string, CompanySkillCell>> = {};

  for (const row of companySkillLevelRows) {
    const companyId = getNumberValue(row, ["company_id"]);
    if (companyId == null) {
      continue;
    }

    const skillSetId = getNumberValue(row, ["skill_set_id"]);
    const requiredLevel = getNumberValue(row, ["required_level"]);
    const proficiencyId = getNumberValue(row, ["required_proficiency_level_id"]);

    let skillMeta: SkillMeta | undefined;

    if (skillSetId != null) {
      skillMeta = skillMetaById.get(skillSetId);
    }

    if (!skillMeta) {
      const fallbackSkill: GenericRow = {
        skill_set_id: skillSetId,
        skill_set_code: skillSetId != null ? `SKILL_${skillSetId}` : null,
        skill_set_name: skillSetId != null ? `Skill ${skillSetId}` : "Unknown Skill",
      };
      skillMeta = normalizeSkillMeta(fallbackSkill);
      skillLabels[skillMeta.key] = skillMeta.label;
      sortOrderByKey[skillMeta.key] = skillMeta.sortOrder;
    }

    const proficiency = proficiencyId != null ? proficiencyById.get(proficiencyId) : undefined;
    const bloom =
      normalizeBloomCode(proficiency?.code || null) ||
      bloomFromLevel(requiredLevel ?? proficiency?.level ?? null);

    const numericRating =
      requiredLevel ??
      proficiency?.level ??
      ratingFromBloom(bloom);

    if (!ratingsByCompany[companyId]) {
      ratingsByCompany[companyId] = {};
    }

    ratingsByCompany[companyId][skillMeta.key] = {
      rating: clampRating(numericRating),
      bloom,
    };
  }

  const allSkillKeys = Array.from(
    new Set([
      ...Object.keys(skillLabels),
      ...Object.values(ratingsByCompany).flatMap((ratings) => Object.keys(ratings)),
    ]),
  ).sort((a, b) => compareSkillKeys(a, b, skillLabels, sortOrderByKey));

  return {
    skillKeys: allSkillKeys,
    skillLabels,
    ratingsByCompany,
  };
}

export function subscribeToCompanySkillLevelChanges(onChange: () => void): () => void {
  const channel = supabase
    .channel(`company-skill-levels-live-${Date.now()}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "company_skill_levels",
      },
      () => {
        onChange();
      },
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "skill_set_master",
      },
      () => {
        onChange();
      },
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "proficiency_levels",
      },
      () => {
        onChange();
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
