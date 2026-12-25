import { chapter } from "../src/data/grade-eleven-matrices.ts";
import { K, verify } from "./grade-eleven-verify-kit.mjs";

const build = (r, c, f) => Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => f(i + 1, j + 1)));
const T = A => A[0].map((_, j) => A.map(r => r[j])), lin = (p, A, q, B) => A.map((r, i) => r.map((v, j) => p * v + q * B[i][j]));
const X = (A, B) => { if (A[0].length !== B.length) throw new Error("ordo"); return A.map(r => T(B).map(c => r.reduce((s, v, k) => s + v * c[k], 0))); };
const minor = (A, i, j) => A.filter((_, r) => r !== i).map(r => r.filter((_, c) => c !== j));
const det = A => (A.length === 1 ? A[0][0] : A[0].reduce((s, v, j) => s + (j % 2 ? -1 : 1) * v * det(minor(A, 0, j)), 0));
const cof = (A, i, j) => ((i + j) % 2 ? -1 : 1) * det(minor(A, i, j)), inv = A => (A.length === 2 ? [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]].map(r => r.map(v => v / det(A))) : T(A.map((r, i) => r.map((_, j) => cof(A, i, j)))).map(r => r.map(v => v / det(A))));
const pow = (A, n) => (n === 1 ? A : X(A, pow(A, n - 1))), trace = A => A.reduce((s, r, i) => s + r[i], 0), sum = A => A.flat().reduce((a, b) => a + b, 0);
const sc = (q, i = 0) => q.scene.items[i].rows, P = chapter.practice, E = chapter.assessment, col = v => v.map(x => [x]);
const p = (s, i) => P[s][i], A = q => sc(q, 0), B = q => sc(q, 1);
const scan = (ok, r = 60) => Array.from({ length: 2 * r + 1 }, (_, i) => i - r).filter(ok);
const down = A => [0, 1, 2].reduce((s, j) => s + A[0][j] * A[1][(j + 1) % 3] * A[2][(j + 2) % 3], 0), up = A => down(A) - det(A);
const type = A => (A.every((r, i) => r.every((v, j) => v === (i === j ? 1 : 0))) ? "Identitas" : A.every((r, i) => r.every((v, j) => i === j || v === 0)) ? "Diagonal, bukan identitas" : A.every((r, i) => r.every((v, j) => i <= j || v === 0)) ? "Segitiga atas, bukan diagonal" : "?");
const ord = { A: [2, 3], B: [3, 4], C: [4, 2] }, C3 = build(3, 3, (i, j) => (i <= j ? i + j : 0)), sgn = build(4, 4, (i, j) => (-1) ** (i + j));
const M = [[0.8, 0.1], [0.2, 0.9]], W = sc(E[22], 1), inv2 = q => inv(A(q));

verify("Bab 3 Matriks", chapter, {
  "p0.0": [2, 3, A(p(0, 0))[1][2], A(p(0, 0))[0][1]], "p0.1": [build(2, 3, (i, j) => 3 * i - j)],
  "p0.2": [[0, 1, 2].map(i => type(sc(p(0, 2), i)))], "p0.3": [scan(d => d > 0 && 12 % d === 0).length, [Number.isInteger(Math.sqrt(12)), true]],
  "p1.0": [T(A(p(1, 0)))], "p1.1": [6 - 2, -6 / 2, 9 - 4], "p1.2": [(5 + 1) / 2, 3 - 4], "p1.3": [K],
  "p2.0": [lin(1, A(p(2, 0)), 1, B(p(2, 0)))], "p2.1": [lin(3, A(p(2, 1)), -2, B(p(2, 1)))], "p2.2": [lin(-0.5, A(p(2, 2)), 0.5, B(p(2, 2)))],
  "p2.3": [K, 1.2 * 150],
  "p3.0": [X(A(p(3, 0)), B(p(3, 0)))], "p3.1": [["AB", "BA", "BC", "CB", "CA"].map(([a, b]) => (ord[a][1] === ord[b][0] ? "Terdefinisi" : "Tidak terdefinisi"))],
  "p3.2": X(A(p(3, 2)), B(p(3, 2))).flat(), "p3.3": [pow(A(p(3, 3)), 2), [false]],
  "p4.0": [det(A(p(4, 0))), det(B(p(4, 0)))], "p4.1": [down(A(p(4, 1))), up(A(p(4, 1))), det(A(p(4, 1)))],
  "p4.2": [det([[2, 3], [4, 1]]), det([[19, 3], [18, 1]]), det([[2, 19], [4, 18]]), X(inv([[2, 3], [4, 1]]), col([19, 18])).flat()],
  "p4.3": [scan(k => det([[k, 4], [1, k]]) === 0)],
  "p5.0": [det(A(p(5, 0))), inv2(p(5, 0))], "p5.1": [K, X(inv2(p(5, 1)), B(p(5, 1)))],
  "p5.2": [[0, 1, 2].map(i => (det(sc(p(5, 2), i)) === 0 ? "Singular" : "Nonsingular"))], "p5.3": [4 * -3, 1 / 4, det([[8, 0], [0, 2]]), [false]],
  e0: [A(E[0])[1][2], A(E[0])[2][0], [trace(A(E[0])) === 0]], e1: [lin(1, A(E[1]), -2, B(E[1]))],
  e2: [det([[5, 1], [2, 4]]), Math.abs(det([[5, 1], [2, 4]]))], e3: [T(B(E[3]))[0][0] - 3, T(B(E[3]))[1][1] / 5],
  e4: [X(A(E[4]), B(E[4]))], e5: [inv([[4, 7], [1, 2]]), K], e6: [C3[1][2], trace(C3), "segitiga atas"],
  e7: [lin(1, A(E[7]), -1, B(E[7])), sum(lin(1, A(E[7]), -1, B(E[7])))], e8: [det(A(E[8])), [det(T(A(E[8]))) === det(A(E[8]))]],
  e9: [[[0, 6], [-6, 0]]], e10: [pow([[1, 2], [0, 1]], 2), pow([[1, 2], [0, 1]], 5)],
  e11: [inv([[5, 3], [3, 2]]), X(inv([[5, 3], [3, 2]]), col([21, 13])).flat()], e12: [K],
  e13: [lin(0.5, A(E[13]), 0.5, B(E[13])), lin(0.5, A(E[13]), -0.5, B(E[13]))], e14: [scan(k => det([[2, k], [6, 9]]) === 0)[0], K],
  e15: [11, 22, [true]], e16: [X(A(E[16]), B(E[16])), X(B(E[16]), A(E[16])), [false]],
  e17: [K, X(B(E[17]), inv2(E[17]))], e18: [sgn[2][3], sum(sgn), trace(sgn)],
  e19: [...X(inv([[1, 3], [2, 1]]), col([-1, 3])).flat(), 4 * 2 + 3 * -1], e20: [scan(k => Math.abs(det([[6, 2], [k, 5]])) / 2 === 11)],
  e21: [scan(x => x * x === 9), 5 + 1], e22: [X(M, W)[0][0], X(M, W)[1][0], X(M, X(M, W))[0][0]],
  e23: [det(A(E[23])), cof(A(E[23]), 0, 0), cof(A(E[23]), 0, 1), cof(A(E[23]), 1, 2), inv(A(E[23]))[2][1]],
});
