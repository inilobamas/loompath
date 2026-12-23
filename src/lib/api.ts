export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(`/api${path}`, {
    credentials: "same-origin",
    ...rest,
    headers: { ...(json !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });
  const data = res.headers.get("content-type")?.includes("json") ? await res.json() : null;
  if (!res.ok) throw new ApiError(data?.error ?? "Terjadi kesalahan", res.status);
  return data as T;
}

export type KycStatus = "draft" | "pending" | "approved" | "rejected";

export type Member = {
  id: string;
  email: string;
  emailVerified: boolean;
  fullName: string;
  phone: string;
  birthDate: string | null;
  gender: "male" | "female" | null;
  city: string | null;
  primaryActivity: "run" | "strength" | "ride" | "swim" | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  hasPhoto: boolean;
  kycStatus: KycStatus;
  rejectReason: string | null;
  memberNo: string | null;
  approvedAt: string | null;
};

export type Me = { role: "member" | "admin"; member: Member | null };
