/**
 * PHOTO SLOTS
 * -----------
 * Semua foto di landing page diatur dari sini. Selama `src` bernilai `null`,
 * website menampilkan placeholder yang jelas bisa diganti (tidak ada foto stok
 * atau foto karangan).
 *
 * Cara mengganti:
 *   1. Taruh foto asli komunitas di folder /public/photos
 *      (mis. /public/photos/hero-1.jpg).
 *   2. Ubah `src` jadi "/photos/hero-1.jpg" dan isi `alt` yang deskriptif.
 *   3. Isi width/height asli foto agar tidak ada layout shift.
 *
 * Disarankan foto candid, grain/hitam-putih atau bernuansa hangat, rasio sesuai `ratio`.
 */

export type PhotoSlot = {
  id: string;
  /** path di /public, mis. "/photos/run-01.jpg". null = tampilkan placeholder */
  src: string | null;
  alt: string;
  width?: number;
  height?: number;
  /** label pada placeholder, hanya tampil saat src null */
  hint: string;
};

export const PHOTOS = {
  hero: [
    { id: "hero-1", src: null, alt: "Anggota LOOMPATH berlari bersama", hint: "Hero · lari bersama" },
    { id: "hero-2", src: null, alt: "Momen candid anggota LOOMPATH", hint: "Hero · candid" },
    { id: "hero-3", src: null, alt: "Sesi latihan bersama LOOMPATH", hint: "Hero · latihan" },
  ],
  about: { id: "about-1", src: null, alt: "Anggota LOOMPATH berkumpul sebelum latihan", hint: "Tentang · kumpul sebelum latihan" },
  activities: {
    run: { id: "act-run", src: null, alt: "Komunitas berlari bersama", hint: "RUN" },
    strength: { id: "act-strength", src: null, alt: "Sesi strength training bersama", hint: "STRENGTH" },
    ride: { id: "act-ride", src: null, alt: "Bersepeda bersama di jalur baru", hint: "RIDE" },
    swim: { id: "act-swim", src: null, alt: "Sesi berenang komunitas", hint: "SWIM" },
  },
  community: [
    { id: "com-1", src: null, alt: "Latihan grup LOOMPATH", hint: "Group training" },
    { id: "com-2", src: null, alt: "Community run LOOMPATH", hint: "Community runs" },
    { id: "com-3", src: null, alt: "Sesi strength LOOMPATH", hint: "Strength sessions" },
    { id: "com-4", src: null, alt: "Aktivitas bersepeda LOOMPATH", hint: "Cycling activities" },
    { id: "com-5", src: null, alt: "Sesi berenang LOOMPATH", hint: "Swimming sessions" },
    { id: "com-6", src: null, alt: "Momen candid antaranggota", hint: "Candid moments" },
  ],
} satisfies {
  hero: PhotoSlot[];
  about: PhotoSlot;
  activities: Record<"run" | "strength" | "ride" | "swim", PhotoSlot>;
  community: PhotoSlot[];
};
