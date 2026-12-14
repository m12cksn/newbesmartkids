/**
 * Video pelajaran per bab. Kunci = id bab.
 * tayang: true hanya jika video di YouTube berstatus Publik atau Tidak Publik (unlisted).
 * Video berstatus Pribadi tidak bisa diputar di website, jadi biarkan false: panelnya tidak ditampilkan.
 */
export type ChapterVideoItem = { youtubeId: string; title: string; menit: number; isi: string; poster: string; tayang: boolean };

export const chapterVideos: Record<string, ChapterVideoItem> = {
  "kelas-1-membilang-10": { youtubeId: "r7gpbVa_Ti0", title: "Ayo Membilang sampai dengan 10", menit: 3, isi: "Membilang benda, membandingkan banyak benda, dan pasangan bilangan bersama Upe.", poster: "/video-bab/kelas-1-bab-1.webp", tayang: false },
  "kelas-2-membilang-50": { youtubeId: "joNaxMvaXHQ", title: "Ayo Membilang sampai dengan 50", menit: 3, isi: "Membilang dengan ikatan sepuluh, mengenal puluhan dan satuan, lalu membandingkan bilangan.", poster: "/video-bab/kelas-2-bab-1.webp", tayang: false },
  "kelas-3-bilangan-cacah-1000": { youtubeId: "VOq4zD8f5Uo", title: "Bilangan Cacah sampai 1.000", menit: 4, isi: "Membaca bilangan, nilai tempat, membandingkan, lalu menjumlah, mengurang, mengali, dan membagi.", poster: "/video-bab/kelas-3-bab-1.webp", tayang: false },
  "kelas-8-bilangan-berpangkat": { youtubeId: "DrLgAgk4Yqc", title: "Bilangan Berpangkat", menit: 15, isi: "Semua materi bab ini: pangkat dan sifatnya, bentuk akar, serta bentuk baku, lengkap dengan contoh soal.", poster: "/video-bab/kelas-8-bab-1.webp", tayang: true },
};

export function chapterVideo(materialId: string): ChapterVideoItem | null {
  const v = chapterVideos[materialId];
  return v?.tayang ? v : null;
}
