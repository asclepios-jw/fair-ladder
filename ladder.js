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
// 연달아 긋지 않기: 방금 그은 틈만 빼고 고르게 고른다. 상태는 (자리, 방금 그은 틈). 두 사람은 틈이 하나라 쓸 수 없고, 세 사람은 두 틈을 번갈아 긋게 되어 결과가 정해진다. 네 사람부터
function skipStep(S, n) { const m = n - 1, T = Array.from({ length: m }, () => Array(n).fill(0)); for (let i = 0; i < n; i++) { let all = 0; for (let g = 0; g < m; g++) all += S[g][i]; for (let g = 0; g < m; g++) { const w = (all - S[g][i]) / (m - 1), j = i === g ? g + 1 : i === g + 1 ? g : i; T[g][j] += w; } } return T; }
const skipSum = (S, n) => Array.from({ length: n }, (_, i) => S.reduce((a, r) => a + r[i], 0));
function climbSkip(n, k, goal) { const m = n - 1, e = Array(n).fill(0); e[goal] = 1; const L = [e]; let S = Array.from({ length: m }, (_, g) => { const r = Array(n).fill(0); r[goal === g ? g + 1 : goal === g + 1 ? g : goal] = 1 / m; return r; }); for (let t = 1; t <= k; t++) { if (t > 1) S = skipStep(S, n); L.push(skipSum(S, n)); } return L; }
function needSkip(n, lim, cap = 3000) { if (n < 4) return Infinity; let W = Array.from({ length: n }, (_, g) => { const m = n - 1; return Array.from({ length: m }, (_, q) => { const r = Array(n).fill(0); r[g === q ? q + 1 : g === q + 1 ? q : g] = 1 / m; return r; }); }); for (let k = 1; k <= cap; k++) { if (k > 1) W = W.map(S => skipStep(S, n)); if (Math.max(...W.map(S => times(skipSum(S, n)))) < lim && k > 1) return k; } return Infinity; }
const skipRungs = (n, k, seed) => { const r = rng(seed), R = []; for (let i = 0; i < k; i++) { let g; do g = Math.floor(r() * (n - 1)); while (i && g === R[i - 1]); R.push(g); } return R; };
// 손버릇: 그은 차례에서 "이 틈 다음에 저 틈"의 비율을 센다. 적은 자료라 골고루 조금씩(add) 더해 부드럽게 한다
function habit(R, n, add = .5) { const m = n - 1, A = Array.from({ length: m }, () => Array(m).fill(add)), F = Array(m).fill(add); R.forEach((g, i) => { F[g]++; if (i) A[R[i - 1]][g]++; }); const nm = r => { const s = r.reduce((a, b) => a + b, 0); return r.map(v => v / s); }; return { first: nm(F), next: A.map(nm), count: Array.from({ length: m }, (_, g) => R.filter(x => x === g).length), same: R.slice(1).filter((g, i) => g === R[i]).length }; }
// 그 버릇으로 위에서부터 k개를 그을 때, i에서 출발한 사람이 꽝에 닿을 확률
function habitOdds(H, n, k, goal) { const m = n - 1, mv = (i, g) => i === g ? g + 1 : i === g + 1 ? g : i; return Array.from({ length: n }, (_, s) => { if (!k) return +(s === goal); let S = Array.from({ length: m }, (_, g) => { const r = Array(n).fill(0); r[mv(s, g)] = H.first[g]; return r; }); for (let t = 1; t < k; t++) { const T = Array.from({ length: m }, () => Array(n).fill(0)); for (let a = 0; a < m; a++) for (let i = 0; i < n; i++) if (S[a][i]) for (let g = 0; g < m; g++) T[g][mv(i, g)] += S[a][i] * H.next[a][g]; S = T; } return S.reduce((a, r) => a + r[goal], 0); }); }
if (typeof module !== 'undefined') module.exports = { climb, times, need, rungs, walk, rng, slots, fairRungs, climbFair, climbSkip, needSkip, skipRungs, habit, habitOdds };
