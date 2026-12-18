import {
  AnnouncementCategory,
  AnnouncementItem,
  CandidatePairSummary,
  CountdownConfig,
  DocumentationItem,
  ElectionResultsPayload,
  ElectionStage,
  StageStatus,
} from "@/types/pemira";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api";

export interface ApiStage {
  id: number;
  order_number: number;
  title: string;
  period_label: string;
  start_at: string | null;
  end_at: string | null;
  description: string | null;
  status: StageStatus;
}

export interface ApiPublicCandidate {
  id: number;
  scope: "bem" | "jurusan";
  department_name: string | null;
  ballot_number: number | null;
  pair_name: string | null;
  president_name: string;
  president_batch: string | null;
  president_program: string | null;
  president_department: string | null;
  vice_president_name: string;
  vice_president_batch: string | null;
  vice_president_program: string | null;
  vice_president_department: string | null;
  has_photo: boolean;
  photo_version?: number | null;
  vision: string | null;
  missions: string[];
}

export interface ApiAnnouncement {
  id: number;
  title: string;
  slug: string;
  category: AnnouncementCategory;
  published_at: string | null;
  published_by_name: string;
  summary: string;
  content: string[];
  is_pinned: boolean;
}

export interface ApiDocumentation {
  id: number;
  title: string;
  category: DocumentationItem["category"];
  date_label: string;
  location: string;
  description: string;
  photo_count: number;
}

export interface ApiOverviewResponse {
  election: {
    id: number;
    title: string;
    period_label: string;
    theme_title: string;
    is_voting_open: boolean;
    is_results_published: boolean;
  } | null;
  countdown: {
    target_label: string;
    target_iso_date: string | null;
    voting_end_iso_date: string | null;
    is_voting_open: boolean;
    source_status: "api-synced";
  };
  stages: ApiStage[];
  candidates: ApiPublicCandidate[];
  announcements: ApiAnnouncement[];
  documentations: ApiDocumentation[];
}

export interface ApiResultsResponse {
  is_published: boolean;
  published_at: string | null;
  scheduled_announcement_at: string | null;
  official_note: string;
  total_registered_voters?: number;
  total_votes_cast?: number;
  turnout_percentage?: number;
  candidates: Array<{
    candidate_pair_id: number;
    scope: string;
    department_name: string | null;
    ballot_number: number | null;
    pair_name: string | null;
    president_name: string;
    vice_president_name: string;
    votes: number;
    percentage: number;
  }>;
}

export async function fetchPublicJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`API ${path} mengembalikan status ${response.status}.`);
  }

  return response.json() as Promise<T>;
}

export async function postPublicJson<T>(
  path: string,
  payload: unknown
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.message === "string"
        ? data.message
        : `Permintaan gagal dengan kode ${response.status}.`;
    throw new Error(message);
  }

  return data as T;
}

export function mapApiStages(stages: ApiStage[]): ElectionStage[] {
  return stages.map((s) => ({
    id: String(s.id),
    order: s.order_number,
    title: s.title,
    periodLabel: s.period_label,
    startAt: s.start_at ?? "",
    endAt: s.end_at ?? "",
    description: s.description ?? "",
    status: s.status,
  }));
}

export function mapApiCountdown(
  c: ApiOverviewResponse["countdown"],
  fallback: CountdownConfig
): CountdownConfig {
  const activeIso =
    c.is_voting_open && c.voting_end_iso_date
      ? c.voting_end_iso_date
      : c.target_iso_date;

  return {
    targetLabel: c.target_label || fallback.targetLabel,
    targetDescription: c.is_voting_open
      ? "Pemungutan suara sedang berlangsung. Hitung mundur menuju batas penutupan bilik suara resmi."
      : fallback.targetDescription,
    targetIsoDate: activeIso ?? fallback.targetIsoDate,
    sourceStatus: "api-synced",
    votingPortalUrl: fallback.votingPortalUrl,
    isVotingOpen: c.is_voting_open,
  };
}

export function mapApiCandidates(
  items: ApiPublicCandidate[]
): CandidatePairSummary[] {
  return items.map((c, idx) => {
    const num = c.ballot_number ?? idx + 1;
    const fallbackPres =
      num === 1
        ? "/images/candidates/paslon-1-ketua.jpg"
        : "/images/candidates/paslon-2-ketua.jpg";
    const fallbackVice =
      num === 1
        ? "/images/candidates/paslon-1-wakil.jpg"
        : "/images/candidates/paslon-2-wakil.jpg";

    const versionQuery = c.photo_version ? `?v=${c.photo_version}` : "";
    const apiPhoto = c.has_photo
      ? `${API_BASE_URL}/public/candidates/${c.id}/photo${versionQuery}`
      : null;

    return {
      id: String(c.id),
      ballotNumber: num,
      pairName: c.pair_name ?? `Pasangan Calon Nomor Urut ${num}`,
      presidentName: c.president_name,
      presidentBatch: c.president_batch ?? "-",
      presidentProgram: c.president_program ?? "-",
      presidentDepartment: c.president_department ?? "-",
      presidentPhotoUrl: apiPhoto ?? fallbackPres,
      vicePresidentName: c.vice_president_name,
      vicePresidentBatch: c.vice_president_batch ?? "-",
      vicePresidentProgram: c.vice_president_program ?? "-",
      vicePresidentDepartment: c.vice_president_department ?? "-",
      vicePresidentPhotoUrl: apiPhoto ?? fallbackVice,
      tagline: "",
      vision: c.vision ?? "-",
      missions: c.missions ?? [],
      accentColor: num % 2 === 1 ? "#1E5AA8" : "#0B2545",
    };
  });
}

export function mapApiAnnouncements(
  items: ApiAnnouncement[]
): AnnouncementItem[] {
  return items.map((a) => ({
    id: String(a.id),
    slug: a.slug,
    title: a.title,
    category: a.category,
    publishedAt: a.published_at
      ? new Date(a.published_at).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "-",
    publishedBy: a.published_by_name,
    summary: a.summary,
    content: Array.isArray(a.content) ? a.content : [String(a.content)],
    isPinned: a.is_pinned,
  }));
}

const FALLBACK_DOC_COVERS = [
  "/images/documentation/doc-pleno.jpg",
  "/images/documentation/doc-sosialisasi.jpg",
  "/images/documentation/doc-bimtek.jpg",
  "/images/documentation/doc-debat.jpg",
];

const TONES: Array<DocumentationItem["themeTone"]> = [
  "navy",
  "blue",
  "teal",
  "gold",
];

export function mapApiDocumentations(
  items: ApiDocumentation[]
): DocumentationItem[] {
  return items.map((d, idx) => ({
    id: String(d.id),
    title: d.title,
    category: d.category,
    dateLabel: d.date_label,
    location: d.location,
    description: d.description,
    photoCount: d.photo_count,
    coverImageUrl: FALLBACK_DOC_COVERS[idx % FALLBACK_DOC_COVERS.length],
    galleryImages: FALLBACK_DOC_COVERS,
    themeTone: TONES[idx % TONES.length],
  }));
}

export function mapApiResults(r: ApiResultsResponse): ElectionResultsPayload {
  const scheduledLabel = r.scheduled_announcement_at
    ? new Date(r.scheduled_announcement_at).toLocaleString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }) + " WIB"
    : "Menunggu ketetapan Admin KPRM POLINELA";

  return {
    isPublished: r.is_published,
    publishedAt: r.published_at,
    officialNote: r.official_note,
    scheduledAnnouncementLabel: scheduledLabel,
    totalRegisteredVoters: r.total_registered_voters ?? 0,
    totalVotesCast: r.total_votes_cast ?? 0,
    validVotes: r.total_votes_cast ?? 0,
    turnoutPercentage: r.turnout_percentage ?? 0,
    candidates: (r.candidates ?? []).map((c, idx) => ({
      candidatePairId: String(c.candidate_pair_id),
      ballotNumber: c.ballot_number ?? idx + 1,
      pairName: c.pair_name ?? `Pasangan Calon Nomor Urut ${c.ballot_number ?? idx + 1}`,
      presidentName: c.president_name,
      vicePresidentName: c.vice_president_name,
      votes: c.votes,
      percentage: c.percentage,
    })),
  };
}
