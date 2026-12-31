// 사다리의 확률. n: 세로줄, 가로줄 하나는 n-1개 틈 가운데 아무 데나 고르게 놓인다고 본다
// 아래에서 위로: 꽝(goal)에서 시작해 가로줄을 하나씩 올라가며 "이 높이의 이 세로줄에서 내려가면 꽝에 닿을 확률"을 구한다
function climb(n, k, goal) { let p = Array(n).fill(0); p[goal] = 1; const L = [p]; for (let t = 0; t < k; t++) { const q = p.map((v, i) => { let s = 0, d = 0; if (i > 0) { s += p[i - 1]; d++; } if (i < n - 1) { s += p[i + 1]; d++; } return (s + v * (n - 1 - d)) / (n - 1); }); L.push(p = q); } return L; }
const times = p => Math.max(...p) / Math.min(...p); // 가장 잘 걸리는 자리가 가장 안 걸리는 자리의 몇 배인가
// 꽝이 어디에 있든 그 배수가 lim 아래로 내려가는 가장 적은 가로줄 수. 두 사람이면 영영 안 된다(가로줄의 홀짝으로 정해짐)
function need(n, lim, cap = 20000) { if (n < 3) return Infinity; let P = Array.from({ length: n }, (_, g) => climb(n, 0, g)[0]); for (let k = 0; k <= cap; k++) { if (Math.max(...P.map(times)) < lim) return k; P = P.map(p => { const L = p.map((v, i) => { let s = 0, d = 0; if (i > 0) { s += p[i - 1]; d++; } if (i < n - 1) { s += p[i + 1]; d++; } return (s + v * (n - 1 - d)) / (n - 1); }); return L; }); } return Infinity; }
// 씨앗이 있는 무작위와 가로줄
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rungs = (n, k, seed) => { const r = rng(seed); return Array.from({ length: k }, () => Math.floor(r() * (n - 1))); };
// 위에서 i번 줄로 출발해 지나는 자리들. R[0]이 맨 위 가로줄
function walk(R, i) { const P = [i]; for (const g of R) { if (g === i) i++; else if (g === i - 1) i--; P.push(i); } return P; }
// 공평한 규칙: k번째 사람을 앞의 k-1명 사이에 끼워 넣듯, 정해진 자리마다 확률을 달리해 긋는다. 왼쪽에서 j번째(0부터) 틈은 (j+1)/(j+2)
const slots = n => { const S = []; for (let k = 1; k < n; k++) for (let j = k - 1; j >= 0; j--) S.push({ j, p: (j + 1) / (j + 2) }); return S; };
const fairRungs = (n, seed) => { const r = rng(seed); return slots(n).map(s => r() < s.p ? s.j : -9); }; // -9는 긋지 않은 자리
function climbFair(n, goal) { let p = Array(n).fill(0); p[goal] = 1; const L = [p]; for (const { j, p: w } of slots(n).reverse()) { const q = p.slice(); q[j] = (1 - w) * p[j] + w * p[j + 1]; q[j + 1] = (1 - w) * p[j + 1] + w * p[j]; L.push(p = q); } return L; }
if (typeof module !== 'undefined') module.exports = { climb, times, need, rungs, walk, rng, slots, fairRungs, climbFair };
