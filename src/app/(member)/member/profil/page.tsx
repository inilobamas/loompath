"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useMe } from "@/components/member/useMe";
import { ErrorNote, Field, PageTitle, STATUS_LABEL, btnCls, btnGhostCls, inputCls } from "@/components/member/ui";

export default function ProfilPage() {
  const { me, error, reload } = useMe();
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [photoV, setPhotoV] = useState(0);
  useEffect(() => setErr(error), [error]);

  if (!me?.member) return <p className="text-white/60">{error ?? "Memuat…"}</p>;
  const m = me.member;
  const locked = m.kycStatus === "pending" || m.kycStatus === "approved";

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true); setErr(null); setOk(null);
    try {
      await api("/me", { method: "PUT", json: f });
      setOk("Profil disimpan.");
      await reload();
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  async function upload(file: File) {
    setErr(null); setOk(null);
    const fd = new FormData();
    fd.append("photo", file);
    try {
      await api("/me/photo", { method: "POST", body: fd });
      setPhotoV((v) => v + 1);
      await reload();
    } catch (e) { setErr((e as Error).message); }
  }

  async function submit() {
    setBusy(true); setErr(null); setOk(null);
    try {
      await api("/me/kyc/submit", { method: "POST" });
      setOk("Pengajuan terkirim. Tim kami akan memverifikasi.");
      await reload();
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }

  return (
    <>
      <PageTitle sub={`Status verifikasi: ${STATUS_LABEL[m.kycStatus]}${m.rejectReason ? ` — ${m.rejectReason}` : ""}`}>PROFIL</PageTitle>
      <div className="grid gap-10 md:grid-cols-[14rem_1fr]">
        <div>
          <div className="aspect-[4/5] w-full overflow-hidden bg-ink-soft ring-1 ring-white/15">
            {m.hasPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`/api/me/photo?v=${photoV}`} alt="Foto profil" className="h-full w-full object-cover" />
            ) : (
              <div className="label flex h-full items-center justify-center text-white/40">Belum ada foto</div>
            )}
          </div>
          {!locked && (
            <label className={`${btnGhostCls} mt-3 w-full cursor-pointer`}>
              {m.hasPhoto ? "GANTI FOTO" : "UNGGAH FOTO"}
              <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
            </label>
          )}
          <p className="mt-2 text-xs text-white/40">JPEG/PNG/WebP, maks 3 MB. Foto wajah jelas.</p>
        </div>

        <form onSubmit={save} className="grid gap-5">
          <fieldset disabled={locked} className="grid gap-5">
            <Field label="Nama lengkap"><input name="fullName" defaultValue={m.fullName} required className={inputCls} /></Field>
            <Field label="No. WhatsApp"><input name="phone" defaultValue={m.phone} required className={inputCls} /></Field>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Tanggal lahir"><input name="birthDate" type="date" defaultValue={m.birthDate ?? ""} required className={inputCls} /></Field>
              <Field label="Gender">
                <select name="gender" defaultValue={m.gender ?? ""} required className={inputCls}>
                  <option value="" className="text-ink">Pilih</option>
                  <option value="male" className="text-ink">Laki-laki</option>
                  <option value="female" className="text-ink">Perempuan</option>
                </select>
              </Field>
              <Field label="Kota"><input name="city" defaultValue={m.city ?? ""} required className={inputCls} /></Field>
              <Field label="Aktivitas utama">
                <select name="primaryActivity" defaultValue={m.primaryActivity ?? ""} required className={inputCls}>
                  <option value="" className="text-ink">Pilih</option>
                  {["run", "strength", "ride", "swim"].map((a) => <option key={a} value={a} className="text-ink">{a.toUpperCase()}</option>)}
                </select>
              </Field>
              <Field label="Kontak darurat — nama"><input name="emergencyContactName" defaultValue={m.emergencyContactName ?? ""} required className={inputCls} /></Field>
              <Field label="Kontak darurat — telepon"><input name="emergencyContactPhone" defaultValue={m.emergencyContactPhone ?? ""} required className={inputCls} /></Field>
            </div>
          </fieldset>
          <ErrorNote msg={err} />
          {ok && <p className="text-sm text-orange">{ok}</p>}
          {!locked && (
            <div className="flex flex-wrap gap-3">
              <button className={btnGhostCls} disabled={busy}>SIMPAN</button>
              <button type="button" className={btnCls} disabled={busy} onClick={submit}>AJUKAN VERIFIKASI</button>
            </div>
          )}
          {!m.emailVerified && !locked && <p className="text-sm text-white/50">Verifikasi email diperlukan sebelum mengajukan.</p>}
        </form>
      </div>
    </>
  );
}
