// waktu.js: kurva waktu mulus untuk animasi berbasis JS (dipakai di window.seek(detik)).
// Pasang: <script src="../kit/waktu.js"></script> (atau salin isinya). Tanpa setTimeout/requestAnimationFrame.
// warpU(T, t): waktu t -> posisi 0..1, kubik monoton, diam di awal dan akhir. T = waktu tiba tiap titik kunci (menaik).
function warpU(T, t) {
  const n = T.length; if (n < 2) return 1; if (t <= T[0]) return 0; if (t >= T[n - 1]) return 1;
  const sec = []; for (let i = 0; i < n - 1; i++) sec.push((1 / (n - 1)) / Math.max(1e-4, T[i + 1] - T[i]));
  const m = [0]; for (let i = 1; i < n - 1; i++) m.push(2 * sec[i - 1] * sec[i] / (sec[i - 1] + sec[i])); m.push(0);
  let i = 0; while (i < n - 2 && t > T[i + 1]) i++;
  const h = Math.max(1e-4, T[i + 1] - T[i]), x = (t - T[i]) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * (i / (n - 1)) + (x3 - 2 * x2 + x) * h * m[i] + (-2 * x3 + 3 * x2) * ((i + 1) / (n - 1)) + (x3 - x2) * h * m[i + 1];
}
// jalur(keys, beats, t): keys = deret angka per kunci, mis. [[1, 0],[1.25, -40]] untuk skala dan geser; beats = detik tiba tiap kunci.
// Contoh kamera: const [z, y] = jalur([[1,0],[1.25,-40]], [0, 4], t); kamera.style.transform = `scale(${z}) translateY(${y}px)`;
function jalur(keys, beats, t) {
  const n = keys.length, u = warpU(beats, t) * (n - 1), i = Math.min(n - 2, Math.floor(u)), k = u - i;
  return keys[i].map((v, j) => v + (keys[i + 1][j] - v) * k);
}
