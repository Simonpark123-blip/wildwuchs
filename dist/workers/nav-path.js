// engine/kernel/src/math.ts
var host = globalThis.Math;
var abs = host.abs;
var sqrt = host.sqrt;
var floor = host.floor;
var f64 = new Float64Array(1);
var u32 = new Uint32Array(f64.buffer);
var HI = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1 ? 1 : 0;
var LO = 1 - HI;
var hiWord = (x) => {
  f64[0] = x;
  return u32[HI] | 0;
};
var loWord = (x) => {
  f64[0] = x;
  return u32[LO];
};
var fromWords = (hi, lo) => {
  u32[HI] = hi;
  u32[LO] = lo;
  return f64[0];
};
var withHi = (x, hi) => {
  f64[0] = x;
  u32[HI] = hi;
  return f64[0];
};
var withLo = (x, lo) => {
  f64[0] = x;
  u32[LO] = lo;
  return f64[0];
};
var copysign = (x, y) => hiWord(y) < 0 ? -abs(x) : abs(x);
var HUGE = 1e300;
var TINY = 1e-300;
var TWO24 = 16777216;
var TWON24 = 5960464477539063e-23;
var TWO54 = 18014398509481984;
var TWOM54 = 5551115123125783e-32;
function scalbn(x, n) {
  let hx = hiWord(x);
  const lx = loWord(x);
  let k = (hx & 2146435072) >> 20;
  if (k === 0) {
    if ((lx | hx & 2147483647) === 0) return x;
    x *= TWO54;
    hx = hiWord(x);
    k = ((hx & 2146435072) >> 20) - 54;
    if (n < -5e4) return TINY * x;
  }
  if (k === 2047) return x + x;
  k += n;
  if (k > 2046) return HUGE * copysign(HUGE, x);
  if (k > 0) return withHi(x, hx & 2148532223 | k << 20);
  if (k <= -54) return n > 5e4 ? HUGE * copysign(HUGE, x) : TINY * copysign(TINY, x);
  return withHi(x, hx & 2148532223 | k + 54 << 20) * TWOM54;
}
var TWO_OVER_PI = [
  10680707,
  7228996,
  1387004,
  2578385,
  16069853,
  12639074,
  9804092,
  4427841,
  16666979,
  11263675,
  12935607,
  2387514,
  4345298,
  14681673,
  3074569,
  13734428,
  16653803,
  1880361,
  10960616,
  8533493,
  3062596,
  8710556,
  7349940,
  6258241,
  3772886,
  3769171,
  3798172,
  8675211,
  12450088,
  3874808,
  9961438,
  366607,
  15675153,
  9132554,
  7151469,
  3571407,
  2607881,
  12013382,
  4155038,
  6285869,
  7677882,
  13102053,
  15825725,
  473591,
  9065106,
  15363067,
  6271263,
  9264392,
  5636912,
  4652155,
  7056368,
  13614112,
  10155062,
  1944035,
  9527646,
  15080200,
  6658437,
  6231200,
  6832269,
  16767104,
  5075751,
  3212806,
  1398474,
  7579849,
  6349435,
  12618859
];
var PIO2 = [
  1.570796251296997,
  /* 0x3FF921FB, 0x40000000 */
  7549789415861596e-23,
  /* 0x3E74442D, 0x00000000 */
  5390302529957765e-30,
  /* 0x3CF84698, 0x80000000 */
  3282003415807913e-37,
  /* 0x3B78CC51, 0x60000000 */
  1270655753080676e-44,
  /* 0x39F01B83, 0x80000000 */
  12293330898111133e-52,
  /* 0x387A2520, 0x40000000 */
  27337005381646456e-60,
  /* 0x36E38222, 0x80000000 */
  21674168387780482e-67
  /* 0x3569F31D, 0x00000000 */
];
var iq = new Int32Array(20);
var fr = new Float64Array(20);
var fq = new Float64Array(20);
var qr = new Float64Array(20);
var tx = new Float64Array(3);
var ry = new Float64Array(2);
function kernelRemPio2(e0, nx) {
  const jk = 4, jp = jk, jx = nx - 1;
  let jv = (e0 - 3) / 24 | 0;
  if (jv < 0) jv = 0;
  let q0 = e0 - 24 * (jv + 1);
  for (let i = 0, j = jv - jx; i <= jx + jk; i++, j++) fr[i] = j < 0 ? 0 : TWO_OVER_PI[j];
  for (let i = 0; i <= jk; i++) {
    let fw2 = 0;
    for (let j = 0; j <= jx; j++) fw2 += tx[j] * fr[jx + i - j];
    qr[i] = fw2;
  }
  let jz = jk, z = 0, n = 0, ih = 0, fw = 0;
  for (; ; ) {
    z = qr[jz];
    for (let i = 0, j = jz; j > 0; i++, j--) {
      fw = TWON24 * z | 0;
      iq[i] = z - TWO24 * fw | 0;
      z = qr[j - 1] + fw;
    }
    z = scalbn(z, q0);
    z -= 8 * floor(z * 0.125);
    n = z | 0;
    z -= n;
    ih = 0;
    if (q0 > 0) {
      const i = iq[jz - 1] >> 24 - q0;
      n += i;
      iq[jz - 1] -= i << 24 - q0;
      ih = iq[jz - 1] >> 23 - q0;
    } else if (q0 === 0) ih = iq[jz - 1] >> 23;
    else if (z >= 0.5) ih = 2;
    if (ih > 0) {
      n += 1;
      let carry = 0;
      for (let i = 0; i < jz; i++) {
        const j = iq[i];
        if (carry === 0) {
          if (j !== 0) {
            carry = 1;
            iq[i] = 16777216 - j;
          }
        } else iq[i] = 16777215 - j;
      }
      if (q0 === 1) iq[jz - 1] &= 8388607;
      else if (q0 === 2) iq[jz - 1] &= 4194303;
      if (ih === 2) {
        z = 1 - z;
        if (carry !== 0) z -= scalbn(1, q0);
      }
    }
    if (z === 0) {
      let j = 0;
      for (let i = jz - 1; i >= jk; i--) j |= iq[i];
      if (j === 0) {
        let k = 1;
        while (iq[jk - k] === 0) k++;
        for (let i = jz + 1; i <= jz + k; i++) {
          fr[jx + i] = TWO_OVER_PI[jv + i];
          let f = 0;
          for (let jj = 0; jj <= jx; jj++) f += tx[jj] * fr[jx + i - jj];
          qr[i] = f;
        }
        jz += k;
        continue;
      }
    }
    break;
  }
  if (z === 0) {
    jz -= 1;
    q0 -= 24;
    while (iq[jz] === 0) {
      jz--;
      q0 -= 24;
    }
  } else {
    z = scalbn(z, -q0);
    if (z >= TWO24) {
      fw = TWON24 * z | 0;
      iq[jz] = z - TWO24 * fw | 0;
      jz += 1;
      q0 += 24;
      iq[jz] = fw;
    } else iq[jz] = z | 0;
  }
  fw = scalbn(1, q0);
  for (let i = jz; i >= 0; i--) {
    qr[i] = fw * iq[i];
    fw *= TWON24;
  }
  for (let i = jz; i >= 0; i--) {
    fw = 0;
    for (let k = 0; k <= jp && k <= jz - i; k++) fw += PIO2[k] * qr[i + k];
    fq[jz - i] = fw;
  }
  fw = 0;
  for (let i = jz; i >= 0; i--) fw += fq[i];
  ry[0] = ih === 0 ? fw : -fw;
  fw = fq[0] - fw;
  for (let i = 1; i <= jz; i++) fw += fq[i];
  ry[1] = ih === 0 ? fw : -fw;
  return n & 7;
}
var INVPIO2 = 0.6366197723675814;
var PIO2_1 = 1.5707963267341256;
var PIO2_1T = 6077100506506192e-26;
var PIO2_2 = 6077100506303966e-26;
var PIO2_2T = 20222662487959506e-37;
var PIO2_3 = 20222662487111665e-37;
var PIO2_3T = 84784276603689e-45;
var NPIO2_HW = [
  1073291771,
  1074340347,
  1074977148,
  1075388923,
  1075800698,
  1076025724,
  1076231611,
  1076437499,
  1076643386,
  1076849274,
  1076971356,
  1077074300,
  1077177244,
  1077280187,
  1077383131,
  1077486075,
  1077589019,
  1077691962,
  1077794906,
  1077897850,
  1077968460,
  1078019932,
  1078071404,
  1078122876,
  1078174348,
  1078225820,
  1078277292,
  1078328763,
  1078380235,
  1078431707,
  1078483179,
  1078534651
];
var PIO4_MAX = fromWords(1072243195, 4294967295);
var THREE_PIO4 = fromWords(1073928572, 0);
var PIO2_WORD_LO = fromWords(1073291771, 0);
var PIO2_WORD_HI = fromWords(1073291772, 0);
var MEDIUM_MAX = fromWords(1094263291, 4294967295);
var TWOM27 = fromWords(1044381696, 0);
var TWOM28 = fromWords(1043333120, 0);
function remPio2(x) {
  const ax = abs(x);
  if (ax <= PIO4_MAX) {
    ry[0] = x;
    ry[1] = 0;
    return 0;
  }
  if (ax < THREE_PIO4) {
    const nearPio2 = ax >= PIO2_WORD_LO && ax < PIO2_WORD_HI;
    if (x > 0) {
      let z3 = x - PIO2_1;
      if (!nearPio2) {
        ry[0] = z3 - PIO2_1T;
        ry[1] = z3 - ry[0] - PIO2_1T;
      } else {
        z3 -= PIO2_2;
        ry[0] = z3 - PIO2_2T;
        ry[1] = z3 - ry[0] - PIO2_2T;
      }
      return 1;
    }
    let z2 = x + PIO2_1;
    if (!nearPio2) {
      ry[0] = z2 + PIO2_1T;
      ry[1] = z2 - ry[0] + PIO2_1T;
    } else {
      z2 += PIO2_2;
      ry[0] = z2 + PIO2_2T;
      ry[1] = z2 - ry[0] + PIO2_2T;
    }
    return -1;
  }
  const hx = hiWord(x), ix = hx & 2147483647;
  if (ax <= MEDIUM_MAX) {
    let t = ax;
    const n2 = t * INVPIO2 + 0.5 | 0, fn = n2;
    let r = t - fn * PIO2_1, w = fn * PIO2_1T;
    if (n2 < 32 && ix !== NPIO2_HW[n2 - 1]) ry[0] = r - w;
    else {
      const j = ix >> 20;
      ry[0] = r - w;
      let i = j - (hiWord(ry[0]) >> 20 & 2047);
      if (i > 16) {
        t = r;
        w = fn * PIO2_2;
        r = t - w;
        w = fn * PIO2_2T - (t - r - w);
        ry[0] = r - w;
        i = j - (hiWord(ry[0]) >> 20 & 2047);
        if (i > 49) {
          t = r;
          w = fn * PIO2_3;
          r = t - w;
          w = fn * PIO2_3T - (t - r - w);
          ry[0] = r - w;
        }
      }
    }
    ry[1] = r - ry[0] - w;
    if (hx < 0) {
      ry[0] = -ry[0];
      ry[1] = -ry[1];
      return -n2;
    }
    return n2;
  }
  if (ix >= 2146435072) {
    ry[0] = NaN;
    ry[1] = NaN;
    return 0;
  }
  const e0 = (ix >> 20) - 1046;
  let z = fromWords(ix - (e0 << 20), loWord(x));
  for (let i = 0; i < 2; i++) {
    tx[i] = z | 0;
    z = (z - tx[i]) * TWO24;
  }
  tx[2] = z;
  let nx = 3;
  while (tx[nx - 1] === 0) nx--;
  const n = kernelRemPio2(e0, nx);
  if (hx < 0) {
    ry[0] = -ry[0];
    ry[1] = -ry[1];
    return -n;
  }
  return n;
}
var S1 = -0.16666666666666632;
var S2 = 0.00833333333332249;
var S3 = -1984126982985795e-19;
var S4 = 27557313707070068e-22;
var S5 = -25050760253406863e-24;
var S6 = 158969099521155e-24;
function kSin(x, y, iy) {
  if (abs(x) < TWOM27) return x;
  const z = x * x, v = z * x, r = S2 + z * (S3 + z * (S4 + z * (S5 + z * S6)));
  return iy === 0 ? x + v * (S1 + z * r) : x - (z * (0.5 * y - v * r) - y - v * S1);
}
var C1 = 0.0416666666666666;
var C2 = -0.001388888888887411;
var C3 = 2480158728947673e-20;
var C4 = -27557314351390663e-23;
var C5 = 2087572321298175e-24;
var C6 = -11359647557788195e-27;
var COS_SMALL = fromWords(1070805811, 0);
var COS_BIG = fromWords(1072234497, 0);
function kCos(x, y) {
  const ax = abs(x);
  if (ax < TWOM27) return 1;
  const z = x * x, r = z * (C1 + z * (C2 + z * (C3 + z * (C4 + z * (C5 + z * C6)))));
  if (ax < COS_SMALL) return 1 - (0.5 * z - (z * r - x * y));
  const qx = ax >= COS_BIG ? 0.28125 : fromWords((hiWord(x) & 2147483647) - 2097152, 0);
  const hz = 0.5 * z - qx, a = 1 - qx;
  return a - (hz - (z * r - x * y));
}
var T = [
  0.3333333333333341,
  /* 0x3FD55555, 0x55555563 */
  0.13333333333320124,
  /* 0x3FC11111, 0x1110FE7A */
  0.05396825397622605,
  /* 0x3FABA1BA, 0x1BB341FE */
  0.021869488294859542,
  /* 0x3F9664F4, 0x8406D637 */
  0.0088632398235993,
  /* 0x3F8226E3, 0xE96E8493 */
  0.0035920791075913124,
  /* 0x3F6D6D22, 0xC9560328 */
  0.0014562094543252903,
  /* 0x3F57DBC8, 0xFEE08315 */
  5880412408202641e-19,
  /* 0x3F4344D8, 0xF2F26501 */
  2464631348184699e-19,
  /* 0x3F3026F7, 0x1A8D1068 */
  7817944429395571e-20,
  /* 0x3F147E88, 0xA03792A6 */
  7140724913826082e-20,
  /* 0x3F12B80F, 0x32F0A7E9 */
  -18558637485527546e-21,
  /* 0xBEF375CB, 0xDB605373 */
  2590730518636337e-20
  /* 0x3EFB2A70, 0x74BF7AD4 */
];
var PIO4 = 0.7853981633974483;
var PIO4LO = 3061616997868383e-32;
var TAN_BIG = fromWords(1072010280, 0);
function kTan(x, y, iy) {
  const ax = abs(x), neg = x < 0, big = ax >= TAN_BIG;
  if (ax < TWOM28) {
    if (x === 0 && iy === -1) return 1 / ax;
    if (iy === 1) return x;
    const w2 = x + y, z2 = withLo(w2, 0), v2 = y - (z2 - x), a2 = -1 / w2, t2 = withLo(a2, 0), s2 = 1 + t2 * z2;
    return t2 + a2 * (s2 + t2 * v2);
  }
  if (big) {
    if (neg) {
      x = -x;
      y = -y;
    }
    const z2 = PIO4 - x, w2 = PIO4LO - y;
    x = z2 + w2;
    y = 0;
  }
  const z = x * x, w = z * z;
  let r = T[1] + w * (T[3] + w * (T[5] + w * (T[7] + w * (T[9] + w * T[11]))));
  let v = z * (T[2] + w * (T[4] + w * (T[6] + w * (T[8] + w * (T[10] + w * T[12])))));
  const s = z * x;
  r = y + z * (s * (r + v) + y);
  r += T[0] * s;
  const sum = x + r;
  if (big) {
    v = iy;
    return (neg ? -1 : 1) * (v - 2 * (x - (sum * sum / (sum + v) - r)));
  }
  if (iy === 1) return sum;
  const zz = withLo(sum, 0), vv = r - (zz - x), a = -1 / sum, t = withLo(a, 0), ss = 1 + t * zz;
  return t + a * (ss + t * vv);
}
function sin(x) {
  x = +x;
  const ax = abs(x);
  if (ax <= PIO4_MAX) return kSin(x, 0, 0);
  if (!(ax < Infinity)) return NaN;
  switch (remPio2(x) & 3) {
    case 0:
      return kSin(ry[0], ry[1], 1);
    case 1:
      return kCos(ry[0], ry[1]);
    case 2:
      return -kSin(ry[0], ry[1], 1);
    default:
      return -kCos(ry[0], ry[1]);
  }
}
function cos(x) {
  x = +x;
  const ax = abs(x);
  if (ax <= PIO4_MAX) return kCos(x, 0);
  if (!(ax < Infinity)) return NaN;
  switch (remPio2(x) & 3) {
    case 0:
      return kCos(ry[0], ry[1]);
    case 1:
      return -kSin(ry[0], ry[1], 1);
    case 2:
      return -kCos(ry[0], ry[1]);
    default:
      return kSin(ry[0], ry[1], 1);
  }
}
function tan(x) {
  x = +x;
  const ax = abs(x);
  if (ax <= PIO4_MAX) return kTan(x, 0, 1);
  if (!(ax < Infinity)) return NaN;
  const n = remPio2(x);
  return kTan(ry[0], ry[1], 1 - ((n & 1) << 1));
}
var ATANHI = [
  0.4636476090008061,
  /* atan(0.5)hi 0x3FDDAC67, 0x0561BB4F */
  0.7853981633974483,
  /* atan(1.0)hi 0x3FE921FB, 0x54442D18 */
  0.982793723247329,
  /* atan(1.5)hi 0x3FEF730B, 0xD281F69B */
  1.5707963267948966
  /* atan(inf)hi 0x3FF921FB, 0x54442D18 */
];
var ATANLO = [
  22698777452961687e-33,
  /* atan(0.5)lo 0x3C7A2B7F, 0x222F65E2 */
  3061616997868383e-32,
  /* atan(1.0)lo 0x3C81A626, 0x33145C07 */
  13903311031230998e-33,
  /* atan(1.5)lo 0x3C700788, 0x7AF0CBBD */
  6123233995736766e-32
  /* atan(inf)lo 0x3C91A626, 0x33145C07 */
];
var AT = [
  0.3333333333333293,
  /* 0x3FD55555, 0x5555550D */
  -0.19999999999876483,
  /* 0xBFC99999, 0x9998EBC4 */
  0.14285714272503466,
  /* 0x3FC24924, 0x920083FF */
  -0.11111110405462356,
  /* 0xBFBC71C6, 0xFE231671 */
  0.09090887133436507,
  /* 0x3FB745CD, 0xC54C206E */
  -0.0769187620504483,
  /* 0xBFB3B0F2, 0xAF749A6D */
  0.06661073137387531,
  /* 0x3FB10D66, 0xA0D03D51 */
  -0.058335701337905735,
  /* 0xBFADDE2D, 0x52DEFD9A */
  0.049768779946159324,
  /* 0x3FA97B4B, 0x24760DEB */
  -0.036531572744216916,
  /* 0xBFA2B444, 0x2C6A6C2F */
  0.016285820115365782
  /* 0x3F90AD3A, 0xE322DA11 */
];
function atan(x) {
  x = +x;
  const hx = hiWord(x), ix = hx & 2147483647;
  let id;
  if (ix >= 1141899264) {
    if (x !== x) return NaN;
    return hx > 0 ? ATANHI[3] + ATANLO[3] : -ATANHI[3] - ATANLO[3];
  }
  if (ix < 1071382528) {
    if (ix < 1042284544) return x;
    id = -1;
  } else {
    x = abs(x);
    if (ix < 1072889856) {
      if (ix < 1072037888) {
        id = 0;
        x = (2 * x - 1) / (2 + x);
      } else {
        id = 1;
        x = (x - 1) / (x + 1);
      }
    } else if (ix < 1073971200) {
      id = 2;
      x = (x - 1.5) / (1 + 1.5 * x);
    } else {
      id = 3;
      x = -1 / x;
    }
  }
  const z = x * x, w = z * z;
  const s1 = z * (AT[0] + w * (AT[2] + w * (AT[4] + w * (AT[6] + w * (AT[8] + w * AT[10])))));
  const s2 = w * (AT[1] + w * (AT[3] + w * (AT[5] + w * (AT[7] + w * AT[9]))));
  if (id < 0) return x - x * (s1 + s2);
  const r = ATANHI[id] - (x * (s1 + s2) - ATANLO[id] - x);
  return hx < 0 ? -r : r;
}
var PI = 3.141592653589793;
var PI_O_2 = 1.5707963267948966;
var PI_O_4 = 0.7853981633974483;
var PI_LO = 12246467991473532e-32;
function atan2(y, x) {
  y = +y;
  x = +x;
  if (x !== x || y !== y) return NaN;
  const hx = hiWord(x), ix = hx & 2147483647, lx = loWord(x);
  const hy = hiWord(y), iy = hy & 2147483647, ly = loWord(y);
  if ((hx - 1072693248 | lx) === 0) return atan(y);
  const m = hy >> 31 & 1 | hx >> 30 & 2;
  if ((iy | ly) === 0) {
    switch (m) {
      case 0:
      case 1:
        return y;
      case 2:
        return PI + TINY;
      default:
        return -PI - TINY;
    }
  }
  if ((ix | lx) === 0) return hy < 0 ? -PI_O_2 - TINY : PI_O_2 + TINY;
  if (ix === 2146435072) {
    if (iy === 2146435072) {
      switch (m) {
        case 0:
          return PI_O_4 + TINY;
        case 1:
          return -PI_O_4 - TINY;
        case 2:
          return 3 * PI_O_4 + TINY;
        default:
          return -3 * PI_O_4 - TINY;
      }
    }
    switch (m) {
      case 0:
        return 0;
      case 1:
        return -0;
      case 2:
        return PI + TINY;
      default:
        return -PI - TINY;
    }
  }
  if (iy === 2146435072) return hy < 0 ? -PI_O_2 - TINY : PI_O_2 + TINY;
  const k = iy - ix >> 20;
  let z;
  if (k > 60) z = PI_O_2 + 0.5 * PI_LO;
  else if (hx < 0 && k < -60) z = 0;
  else z = atan(abs(y / x));
  switch (m) {
    case 0:
      return z;
    case 1:
      return -z;
    case 2:
      return PI - (z - PI_LO);
    default:
      return z - PI_LO - PI;
  }
}
var PIO2_HI = 1.5707963267948966;
var PIO2_LO = 6123233995736766e-32;
var PIO4_HI = 0.7853981633974483;
var PS0 = 0.16666666666666666;
var PS1 = -0.3255658186224009;
var PS2 = 0.20121253213486293;
var PS3 = -0.04005553450067941;
var PS4 = 7915349942898145e-19;
var PS5 = 3479331075960212e-20;
var QS1 = -2.403394911734414;
var QS2 = 2.0209457602335057;
var QS3 = -0.6882839716054533;
var QS4 = 0.07703815055590194;
var asinP = (t) => t * (PS0 + t * (PS1 + t * (PS2 + t * (PS3 + t * (PS4 + t * PS5)))));
var asinQ = (t) => 1 + t * (QS1 + t * (QS2 + t * (QS3 + t * QS4)));
function asin(x) {
  x = +x;
  const hx = hiWord(x), ix = hx & 2147483647;
  if (ix >= 1072693248) {
    if ((ix - 1072693248 | loWord(x)) === 0) return x * PIO2_HI + x * PIO2_LO;
    return NaN;
  }
  if (ix < 1071644672) {
    if (ix < 1044381696) return x;
    const t2 = x * x;
    return x + x * (asinP(t2) / asinQ(t2));
  }
  const w = 1 - abs(x), t = w * 0.5, p = asinP(t), q = asinQ(t), s = sqrt(t);
  let r;
  if (ix >= 1072640819) r = PIO2_HI - (2 * (s + s * (p / q)) - PIO2_LO);
  else {
    const ws = withLo(s, 0), c = (t - ws * ws) / (s + ws);
    r = PIO4_HI - (2 * s * (p / q) - (PIO2_LO - 2 * c) - (PIO4_HI - 2 * ws));
  }
  return hx > 0 ? r : -r;
}
function acos(x) {
  x = +x;
  const hx = hiWord(x), ix = hx & 2147483647;
  if (ix >= 1072693248) {
    if ((ix - 1072693248 | loWord(x)) === 0) return hx > 0 ? 0 : PI + 2 * PIO2_LO;
    return NaN;
  }
  if (ix < 1071644672) {
    if (ix <= 1012924416) return PIO2_HI + PIO2_LO;
    const z2 = x * x;
    return PIO2_HI - (x - (PIO2_LO - x * (asinP(z2) / asinQ(z2))));
  }
  if (hx < 0) {
    const z2 = (1 + x) * 0.5, s2 = sqrt(z2), w = asinP(z2) / asinQ(z2) * s2 - PIO2_LO;
    return PI - 2 * (s2 + w);
  }
  const z = (1 - x) * 0.5, s = sqrt(z), df = withLo(s, 0), c = (z - df * df) / (s + df);
  return 2 * (df + (asinP(z) / asinQ(z) * s + c));
}
var O_THRESHOLD = 709.782712893384;
var U_THRESHOLD = -745.1332191019411;
var TWOM1000 = 9332636185032189e-317;
var LN2_HI = 0.6931471803691238;
var LN2_LO = 19082149292705877e-26;
var INVLN2 = 1.4426950408889634;
var P1 = 0.16666666666666602;
var P2 = -0.0027777777777015593;
var P3 = 6613756321437934e-20;
var P4 = -16533902205465252e-22;
var P5 = 41381367970572385e-24;
function exp(x) {
  x = +x;
  let hx = hiWord(x);
  const xsb = hx >>> 31 & 1;
  hx &= 2147483647;
  if (hx >= 1082535490) {
    if (hx >= 2146435072) {
      if ((hx & 1048575 | loWord(x)) !== 0) return NaN;
      return xsb === 0 ? x : 0;
    }
    if (x > O_THRESHOLD) return Infinity;
    if (x < U_THRESHOLD) return 0;
  }
  let hi = 0, lo = 0, k = 0;
  if (hx > 1071001154) {
    if (hx < 1072734898) {
      hi = xsb === 0 ? x - LN2_HI : x + LN2_HI;
      lo = xsb === 0 ? LN2_LO : -LN2_LO;
      k = 1 - xsb - xsb;
    } else {
      k = INVLN2 * x + (xsb === 0 ? 0.5 : -0.5) | 0;
      hi = x - k * LN2_HI;
      lo = k * LN2_LO;
    }
    x = hi - lo;
  } else if (hx < 1043333120) return 1 + x;
  const t = x * x, c = x - t * (P1 + t * (P2 + t * (P3 + t * (P4 + t * P5))));
  if (k === 0) return 1 - (x * c / (c - 2) - x);
  const y = 1 - (lo - x * c / (2 - c) - hi);
  if (k >= -1021) return withHi(y, hiWord(y) + (k << 20));
  return withHi(y, hiWord(y) + (k + 1e3 << 20)) * TWOM1000;
}
var Q1 = -0.03333333333333313;
var Q2 = 0.0015873015872548146;
var Q3 = -793650757867488e-19;
var Q4 = 4008217827329362e-21;
var Q5 = -20109921818362437e-23;
function expm1(x) {
  x = +x;
  let hx = hiWord(x);
  const xsb = hx & 2147483648;
  hx &= 2147483647;
  if (hx >= 1078159482) {
    if (hx >= 1082535490) {
      if (hx >= 2146435072) {
        if ((hx & 1048575 | loWord(x)) !== 0) return NaN;
        return xsb === 0 ? x : -1;
      }
      if (x > O_THRESHOLD) return Infinity;
    }
    if (xsb !== 0) return -1;
  }
  let hi, lo, k, c = 0;
  if (hx > 1071001154) {
    if (hx < 1072734898) {
      if (xsb === 0) {
        hi = x - LN2_HI;
        lo = LN2_LO;
        k = 1;
      } else {
        hi = x + LN2_HI;
        lo = -LN2_LO;
        k = -1;
      }
    } else {
      k = INVLN2 * x + (xsb === 0 ? 0.5 : -0.5) | 0;
      hi = x - k * LN2_HI;
      lo = k * LN2_LO;
    }
    x = hi - lo;
    c = hi - x - lo;
  } else if (hx < 1016070144) return x;
  else k = 0;
  const hfx = 0.5 * x, hxs = x * hfx;
  const r1 = 1 + hxs * (Q1 + hxs * (Q2 + hxs * (Q3 + hxs * (Q4 + hxs * Q5))));
  let t = 3 - r1 * hfx;
  let e = hxs * ((r1 - t) / (6 - x * t));
  if (k === 0) return x - (x * e - hxs);
  e = x * (e - c) - c;
  e -= hxs;
  if (k === -1) return 0.5 * (x - e) - 0.5;
  if (k === 1) return x < -0.25 ? -2 * (e - (x + 0.5)) : 1 + 2 * (x - e);
  let y;
  if (k <= -2 || k > 56) {
    y = 1 - (e - x);
    return withHi(y, hiWord(y) + (k << 20)) - 1;
  }
  if (k < 20) {
    t = fromWords(1072693248 - (2097152 >> k), 0);
    y = t - (e - x);
  } else {
    t = fromWords(1023 - k << 20, 0);
    y = x - (e + t);
    y += 1;
  }
  return withHi(y, hiWord(y) + (k << 20));
}
var LG1 = 0.6666666666666735;
var LG2 = 0.3999999999940942;
var LG3 = 0.2857142874366239;
var LG4 = 0.22222198432149784;
var LG5 = 0.1818357216161805;
var LG6 = 0.15313837699209373;
var LG7 = 0.14798198605116586;
function log(x) {
  x = +x;
  let hx = hiWord(x);
  const lx = loWord(x);
  let k = 0;
  if (hx < 1048576) {
    if ((hx & 2147483647 | lx) === 0) return -Infinity;
    if (hx < 0) return NaN;
    k -= 54;
    x *= TWO54;
    hx = hiWord(x);
  }
  if (hx >= 2146435072) return x + x;
  k += (hx >> 20) - 1023;
  hx &= 1048575;
  let i = hx + 614244 & 1048576;
  x = withHi(x, hx | i ^ 1072693248);
  k += i >> 20;
  const f = x - 1;
  if ((1048575 & 2 + hx) < 3) {
    if (f === 0) return k === 0 ? 0 : k * LN2_HI + k * LN2_LO;
    const r2 = f * f * (0.5 - 0.3333333333333333 * f);
    return k === 0 ? f - r2 : k * LN2_HI - (r2 - k * LN2_LO - f);
  }
  const s = f / (2 + f), dk = k, z = s * s;
  i = hx - 398458;
  const w = z * z, j = 440401 - hx;
  const t1 = w * (LG2 + w * (LG4 + w * LG6)), t2 = z * (LG1 + w * (LG3 + w * (LG5 + w * LG7)));
  i |= j;
  const r = t2 + t1;
  if (i > 0) {
    const hfsq = 0.5 * f * f;
    return k === 0 ? f - (hfsq - s * (hfsq + r)) : dk * LN2_HI - (hfsq - (s * (hfsq + r) + dk * LN2_LO) - f);
  }
  return k === 0 ? f - s * (f - r) : dk * LN2_HI - (s * (f - r) - dk * LN2_LO - f);
}
function log1p(x) {
  x = +x;
  const hx = hiWord(x), ax = hx & 2147483647;
  let k = 1, f = 0, hu = 0, c = 0;
  if (hx < 1071284858) {
    if (ax >= 1072693248) return x === -1 ? -Infinity : NaN;
    if (ax < 1042284544) {
      if (ax < 1016070144) return x;
      return x - x * x * 0.5;
    }
    if (hx > 0 || hx <= (3218259651 | 0)) {
      k = 0;
      f = x;
      hu = 1;
    }
  }
  if (hx >= 2146435072) return x + x;
  if (k !== 0) {
    let u;
    if (hx < 1128267776) {
      u = 1 + x;
      hu = hiWord(u);
      k = (hu >> 20) - 1023;
      c = k > 0 ? 1 - (u - x) : x - (u - 1);
      c /= u;
    } else {
      u = x;
      hu = hiWord(u);
      k = (hu >> 20) - 1023;
      c = 0;
    }
    hu &= 1048575;
    if (hu < 434334) u = withHi(u, hu | 1072693248);
    else {
      k += 1;
      u = withHi(u, hu | 1071644672);
      hu = 1048576 - hu >> 2;
    }
    f = u - 1;
  }
  const hfsq = 0.5 * f * f;
  if (hu === 0) {
    if (f === 0) return k === 0 ? 0 : k * LN2_HI + (c + k * LN2_LO);
    const r2 = hfsq * (1 - 0.6666666666666666 * f);
    return k === 0 ? f - r2 : k * LN2_HI - (r2 - (k * LN2_LO + c) - f);
  }
  const s = f / (2 + f), z = s * s;
  const r = z * (LG1 + z * (LG2 + z * (LG3 + z * (LG4 + z * (LG5 + z * (LG6 + z * LG7))))));
  return k === 0 ? f - (hfsq - s * (hfsq + r)) : k * LN2_HI - (hfsq - (s * (hfsq + r) + (k * LN2_LO + c)) - f);
}
var IVLN10 = 0.4342944819032518;
var LOG10_2HI = 0.30102999566361177;
var LOG10_2LO = 3694239077158931e-28;
function log10(x) {
  x = +x;
  let hx = hiWord(x);
  const lx = loWord(x);
  let k = 0;
  if (hx < 1048576) {
    if ((hx & 2147483647 | lx) === 0) return -Infinity;
    if (hx < 0) return NaN;
    k -= 54;
    x *= TWO54;
    hx = hiWord(x);
  }
  if (hx >= 2146435072) return x + x;
  k += (hx >> 20) - 1023;
  const i = k >>> 31 & 1;
  x = withHi(x, hx & 1048575 | 1023 - i << 20);
  const y = k + i;
  return y * LOG10_2LO + IVLN10 * log(x) + y * LOG10_2HI;
}
function log2(x) {
  x = +x;
  let hx = hiWord(x);
  const lx = loWord(x);
  let k = 0;
  if (hx < 1048576) {
    if ((hx & 2147483647 | lx) === 0) return -Infinity;
    if (hx < 0) return NaN;
    k -= 54;
    x *= TWO54;
    hx = hiWord(x);
  }
  if (hx >= 2146435072) return x + x;
  k += (hx >> 20) - 1023;
  hx &= 1048575;
  const i = hx + 614244 & 1048576;
  x = withHi(x, hx | i ^ 1072693248);
  k += i >> 20;
  return x === 1 ? k : k + log(x) * INVLN2;
}
var BP = [1, 1.5];
var DP_H = [0, 0.5849624872207642];
var DP_L = [0, 1350039202129749e-23];
var TWO53 = 9007199254740992;
var L1 = 0.5999999999999946;
var L2 = 0.4285714285785502;
var L3 = 0.33333332981837743;
var L4 = 0.272728123808534;
var L5 = 0.23066074577556175;
var L6 = 0.20697501780033842;
var LG2C = 0.6931471805599453;
var LG2_H = 0.6931471824645996;
var LG2_L = -1904654299957768e-24;
var OVT = 8008566259537294e-32;
var CP = 0.9617966939259756;
var CP_H = 0.9617967009544373;
var CP_L = -7028461650952758e-24;
var IVLN2_H = 1.4426950216293335;
var IVLN2_L = 19259629911266175e-24;
function powBig(x, y) {
  if (typeof x !== "bigint" || typeof y !== "bigint") throw new TypeError("Cannot mix BigInt and other types, use explicit conversions");
  if (y < 0n) throw new RangeError("Exponent must be non-negative");
  let r = 1n, b = x, e = y;
  while (e > 0n) {
    if (e & 1n) r *= b;
    e >>= 1n;
    if (e > 0n) b *= b;
  }
  return r;
}
function pow(x, y) {
  if (typeof x === "bigint" || typeof y === "bigint") return powBig(x, y);
  x = +x;
  y = +y;
  if (y === 2) return x * x;
  if (y === 1) return x;
  const hx = hiWord(x), lx = loWord(x), hy = hiWord(y), ly = loWord(y);
  let ix = hx & 2147483647;
  const iy = hy & 2147483647;
  if ((iy | ly) === 0) return 1;
  if (x !== x || y !== y) return NaN;
  let yisint = 0;
  if (hx < 0) {
    if (iy >= 1128267776) yisint = 2;
    else if (iy >= 1072693248) {
      const k2 = (iy >> 20) - 1023;
      if (k2 > 20) {
        const j2 = ly >>> 52 - k2;
        if (j2 << 52 - k2 >>> 0 === ly) yisint = 2 - (j2 & 1);
      } else if (ly === 0) {
        const j2 = iy >> 20 - k2;
        if (j2 << 20 - k2 === iy) yisint = 2 - (j2 & 1);
      }
    }
  }
  if (ly === 0) {
    if (iy === 2146435072) {
      if ((ix - 1072693248 | lx) === 0) return NaN;
      if (ix >= 1072693248) return hy >= 0 ? y : 0;
      return hy < 0 ? -y : 0;
    }
    if (iy === 1072693248) return hy < 0 ? 1 / x : x;
    if (hy === 1073741824) return x * x;
    if (hy === 1071644672 && hx >= 0) return sqrt(x);
  }
  let ax = abs(x);
  if (lx === 0 && (ix === 2146435072 || ix === 0 || ix === 1072693248)) {
    let z2 = hy < 0 ? 1 / ax : ax;
    if (hx < 0) {
      if ((ix - 1072693248 | yisint) === 0) z2 = NaN;
      else if (yisint === 1) z2 = -z2;
    }
    return z2;
  }
  let n = (hx >> 31) + 1;
  if ((n | yisint) === 0) return NaN;
  const s = (n | yisint - 1) === 0 ? -1 : 1;
  let t1, t2;
  if (iy > 1105199104) {
    if (iy > 1139802112) {
      if (ix <= 1072693247) return hy < 0 ? Infinity : 0;
      if (ix >= 1072693248) return hy > 0 ? Infinity : 0;
    }
    if (ix < 1072693247) return hy < 0 ? s * Infinity : s * 0;
    if (ix > 1072693248) return hy > 0 ? s * Infinity : s * 0;
    const t3 = ax - 1;
    const w2 = t3 * t3 * (0.5 - t3 * (0.3333333333333333 - t3 * 0.25));
    const u2 = IVLN2_H * t3, v2 = t3 * IVLN2_L - w2 * INVLN2;
    t1 = withLo(u2 + v2, 0);
    t2 = v2 - (t1 - u2);
  } else {
    n = 0;
    if (ix < 1048576) {
      ax *= TWO53;
      n -= 53;
      ix = hiWord(ax);
    }
    n += (ix >> 20) - 1023;
    const j2 = ix & 1048575;
    let k2;
    ix = j2 | 1072693248;
    if (j2 <= 235662) k2 = 0;
    else if (j2 < 767610) k2 = 1;
    else {
      k2 = 0;
      n += 1;
      ix -= 1048576;
    }
    ax = withHi(ax, ix);
    let u2 = ax - BP[k2], v2 = 1 / (ax + BP[k2]);
    const ss = u2 * v2, sh = withLo(ss, 0);
    let th = fromWords((ix >> 1 | 536870912) + 524288 + (k2 << 18), 0);
    let tl = ax - (th - BP[k2]);
    const sl = v2 * (u2 - sh * th - sh * tl);
    let s2 = ss * ss;
    let r2 = s2 * s2 * (L1 + s2 * (L2 + s2 * (L3 + s2 * (L4 + s2 * (L5 + s2 * L6)))));
    r2 += sl * (sh + ss);
    s2 = sh * sh;
    th = withLo(3 + s2 + r2, 0);
    tl = r2 - (th - 3 - s2);
    u2 = sh * th;
    v2 = sl * th + tl * ss;
    const ph2 = withLo(u2 + v2, 0), pl2 = v2 - (ph2 - u2);
    const zh = CP_H * ph2, zl = CP_L * ph2 + pl2 * CP + DP_L[k2];
    const t3 = n;
    t1 = withLo(zh + zl + DP_H[k2] + t3, 0);
    t2 = zl - (t1 - t3 - DP_H[k2] - zh);
  }
  const y1 = withLo(y, 0);
  const pl = (y - y1) * t1 + y * t2;
  let ph = y1 * t1;
  let z = pl + ph;
  let j = hiWord(z);
  const i = loWord(z);
  if (j >= 1083179008) {
    if ((j - 1083179008 | i) !== 0) return s * Infinity;
    if (pl + OVT > z - ph) return s * Infinity;
  } else if ((j & 2147483647) >= 1083231232) {
    if ((j - 3230714880 | i) !== 0) return s * 0;
    if (pl <= z - ph) return s * 0;
  }
  const ii = j & 2147483647;
  let k = (ii >> 20) - 1023;
  n = 0;
  if (ii > 1071644672) {
    n = j + (1048576 >> k + 1);
    k = ((n & 2147483647) >> 20) - 1023;
    const t3 = fromWords(n & ~(1048575 >> k), 0);
    n = (n & 1048575 | 1048576) >> 20 - k;
    if (j < 0) n = -n;
    ph -= t3;
  }
  const t = withLo(pl + ph, 0);
  const u = t * LG2_H, v = (pl - (t - ph)) * LG2C + t * LG2_L;
  z = u + v;
  const w = v - (z - u), tt = z * z;
  const tp = z - tt * (P1 + tt * (P2 + tt * (P3 + tt * (P4 + tt * P5))));
  const r = z * tp / (tp - 2) - (w + z * w);
  z = 1 - (r - z);
  j = hiWord(z) + (n << 20);
  if (j >> 20 <= 0) z = scalbn(z, n);
  else z = withHi(z, j);
  return s * z;
}
function sinh(x) {
  x = +x;
  const jx = hiWord(x), ix = jx & 2147483647;
  if (ix >= 2146435072) return x + x;
  const h = jx < 0 ? -0.5 : 0.5;
  if (ix < 1077280768) {
    if (ix < 1043333120) return x;
    const t = expm1(abs(x));
    if (ix < 1072693248) return h * (2 * t - t * t / (t + 1));
    return h * (t + t / (t + 1));
  }
  if (ix < 1082535490) return h * exp(abs(x));
  if (ix < 1082536910 || ix === 1082536910 && loWord(x) <= 2411329661) {
    const w = exp(0.5 * abs(x));
    return h * w * w;
  }
  return x * Infinity;
}
function cosh(x) {
  x = +x;
  const ix = hiWord(x) & 2147483647;
  if (ix >= 2146435072) return x * x;
  if (ix < 1071001155) {
    const t = expm1(abs(x)), w = 1 + t;
    if (ix < 1015021568) return w;
    return 1 + t * t / (w + w);
  }
  if (ix < 1077280768) {
    const t = exp(abs(x));
    return 0.5 * t + 0.5 / t;
  }
  if (ix < 1082535490) return 0.5 * exp(abs(x));
  if (ix < 1082536910 || ix === 1082536910 && loWord(x) <= 2411329661) {
    const w = exp(0.5 * abs(x));
    return 0.5 * w * w;
  }
  return Infinity;
}
function tanh(x) {
  x = +x;
  const jx = hiWord(x), ix = jx & 2147483647;
  if (ix >= 2146435072) {
    if (x !== x) return NaN;
    return jx >= 0 ? 1 : -1;
  }
  let z;
  if (ix < 1077280768) {
    if (ix < 1015021568) return x * (1 + x);
    if (ix >= 1072693248) {
      const t = expm1(2 * abs(x));
      z = 1 - 2 / (t + 2);
    } else {
      const t = expm1(-2 * abs(x));
      z = -t / (t + 2);
    }
  } else z = 1 - TINY;
  return jx >= 0 ? z : -z;
}
var LN2 = 0.6931471805599453;
function asinh(x) {
  x = +x;
  const hx = hiWord(x), ix = hx & 2147483647;
  if (ix >= 2146435072) return x + x;
  if (ix < 1043333120) return x;
  let w;
  if (ix > 1102053376) w = log(abs(x)) + LN2;
  else if (ix > 1073741824) {
    const t = abs(x);
    w = log(2 * t + 1 / (sqrt(x * x + 1) + t));
  } else {
    const t = x * x;
    w = log1p(abs(x) + t / (1 + sqrt(1 + t)));
  }
  return hx > 0 ? w : -w;
}
function acosh(x) {
  x = +x;
  const hx = hiWord(x);
  if (hx < 1072693248) return NaN;
  if (hx >= 1102053376) return hx >= 2146435072 ? x + x : log(x) + LN2;
  if ((hx - 1072693248 | loWord(x)) === 0) return 0;
  if (hx > 1073741824) return log(2 * x - 1 / (x + sqrt(x * x - 1)));
  const t = x - 1;
  return log1p(t + sqrt(2 * t + t * t));
}
function atanh(x) {
  x = +x;
  const hx = hiWord(x), ix = hx & 2147483647;
  if (x !== x || ix > 1072693248 || ix === 1072693248 && loWord(x) !== 0) return NaN;
  if (ix === 1072693248) return x > 0 ? Infinity : -Infinity;
  if (ix < 1043333120) return x;
  const ax = abs(x);
  const t = ix < 1071644672 ? 0.5 * log1p(ax + ax + (ax + ax) * ax / (1 - ax)) : 0.5 * log1p((ax + ax) / (1 - ax));
  return hx >= 0 ? t : -t;
}
var B1 = 715094163;
var B2 = 696219795;
var CB_C = 0.5428571428571428;
var CB_D = -0.7053061224489796;
var CB_E = 1.4142857142857144;
var CB_F = 1.6071428571428572;
var CB_G = 0.35714285714285715;
function cbrt(x) {
  x = +x;
  let hx = hiWord(x);
  const sign = hx & 2147483648;
  hx ^= sign;
  if (hx >= 2146435072) return x + x;
  if ((hx | loWord(x)) === 0) return x;
  x = withHi(x, hx);
  let t;
  if (hx < 1048576) {
    t = fromWords(1129316352, 0) * x;
    t = withHi(t, (hiWord(t) / 3 | 0) + B2);
  } else t = fromWords((hx / 3 | 0) + B1, 0);
  let r = t * t / x;
  let s = CB_C + r * t;
  t *= CB_G + CB_F / (s + CB_E + CB_D / s);
  t = fromWords(hiWord(t) + 1, 0);
  s = t * t;
  r = x / s;
  const w = t + t;
  r = (r - t) / (w + r);
  t = t + t * r;
  return sign !== 0 ? -t : t;
}
var TWO500 = fromWords(1596981248, 0);
var TWOM500 = fromWords(548405248, 0);
var TWO600 = fromWords(1701838848, 0);
var TWOM600 = fromWords(443547648, 0);
function hypot2(x, y) {
  let ha = hiWord(x) & 2147483647, hb = hiWord(y) & 2147483647;
  let a, b;
  if (hb > ha) {
    a = y;
    b = x;
    const j = ha;
    ha = hb;
    hb = j;
  } else {
    a = x;
    b = y;
  }
  a = withHi(a, ha);
  b = withHi(b, hb);
  if (ha - hb > 62914560) return a + b;
  let k = 0;
  if (ha > 1596981248) {
    if (ha >= 2146435072) {
      if ((ha & 1048575 | loWord(a)) === 0) return a;
      if ((hb ^ 2146435072 | loWord(b)) === 0) return b;
      return NaN;
    }
    ha -= 629145600;
    hb -= 629145600;
    k += 600;
    a = withHi(a, ha);
    b = withHi(b, hb);
  }
  if (hb < 548405248) {
    if (hb <= 1048575) {
      if ((hb | loWord(b)) === 0) return a;
      const t1 = fromWords(2144337920, 0);
      b *= t1;
      a *= t1;
      k -= 1022;
    } else {
      ha += 629145600;
      hb += 629145600;
      k -= 600;
      a = withHi(a, ha);
      b = withHi(b, hb);
    }
  }
  let w = a - b;
  if (w > b) {
    const t1 = fromWords(ha, 0), t2 = a - t1;
    w = sqrt(t1 * t1 - (b * -b - t2 * (a + t1)));
  } else {
    a = a + a;
    const y1 = fromWords(hb, 0), y2 = b - y1, t1 = fromWords(ha + 1048576, 0), t2 = a - t1;
    w = sqrt(t1 * y1 - (w * -w - (t1 * y2 + t2 * b)));
  }
  return k !== 0 ? fromWords(1072693248 + (k << 20), 0) * w : w;
}
function hypot(x, y) {
  const n = arguments.length;
  if (n === 2) return hypot2(+x, +y);
  if (n === 0) return 0;
  const values = [];
  for (let i = 0; i < n; i++) values.push(+arguments[i]);
  if (n === 1) return abs(values[0]);
  let max = 0, nan = false;
  for (const v of values) {
    const a = abs(v);
    if (a === Infinity) return Infinity;
    if (a !== a) nan = true;
    else if (a > max) max = a;
  }
  if (nan) return NaN;
  if (max === 0) return 0;
  const scale = max > TWO500 ? TWOM600 : max < TWOM500 ? TWO600 : 1;
  let sum = 0, carry = 0;
  for (const v of values) {
    const a = v * scale, term = a * a - carry, next = sum + term;
    carry = next - sum - term;
    sum = next;
  }
  return sqrt(sum) / scale;
}
var FUNCTIONS = {
  acos,
  acosh,
  asin,
  asinh,
  atan,
  atan2,
  atanh,
  cbrt,
  cos,
  cosh,
  exp,
  expm1,
  hypot,
  log,
  log10,
  log1p,
  log2,
  pow,
  sin,
  sinh,
  tan,
  tanh
};
var DETERMINISTIC_MATH_FUNCTIONS = Object.freeze(Object.keys(FUNCTIONS));
var deterministicMath = (() => {
  const m = Object.create(Object.getPrototypeOf(host));
  for (const key of Reflect.ownKeys(host)) Object.defineProperty(m, key, Object.getOwnPropertyDescriptor(host, key));
  for (const [name, fn] of Object.entries(FUNCTIONS)) {
    Object.defineProperty(fn, "length", { value: name === "atan2" || name === "pow" || name === "hypot" ? 2 : 1 });
    Object.defineProperty(m, name, { value: fn, writable: true, enumerable: false, configurable: true });
  }
  return m;
})();

// engine/packs/logic/nav/src/navgrid.ts
var SQRT2 = deterministicMath.SQRT2;
var FIT_SLACK = 1e-9;
var SPOTS = [[0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
function checkRadius(r, who) {
  if (!Number.isFinite(r) || r < 0) throw new Error(`${who}: radius must be a finite number, 0 or more (got ${r})`);
  return r;
}
var NavGridCore = class {
  /** The number of cells across. */
  cols;
  /** The number of cells down (along Z on a NavGrid, Y on a NavGrid2d). */
  rows;
  /** The size of one square cell, in world units. */
  cell;
  /** Walkability of each cell, row by row: 1 walkable, 0 blocked. Change it with setWalkable(), or call
   * invalidate() after editing it in place. */
  walk;
  /** The default walker radius, in world units, for queries that do not give their own. 0 is a point. */
  radius;
  /** The surface height of each cell, row by row (all 0 on a NavGrid2d). */
  levels;
  /** The largest height step between adjacent cells that is still walkable. */
  maxStep;
  /** The cost multiplier for climbing. */
  slopePenalty;
  room = null;
  centers = null;
  stamps = null;
  stampId = 0;
  /** Allocates the walk mask; the grid fills it, and `levels`, in its own constructor. */
  constructor(cols, rows, cell, levels, maxStep, slopePenalty, radius) {
    this.cols = cols;
    this.rows = rows;
    this.cell = cell;
    this.radius = radius;
    this.levels = levels;
    this.walk = new Uint8Array(cols * rows);
    this.maxStep = maxStep;
    this.slopePenalty = slopePenalty;
  }
  /**
   * The distance from each cell's center to the nearest unwalkable cell or the grid's edge, in world units,
   * row by row (0 on an unwalkable cell). A body of radius r can stand at a cell's center when its clearance is
   * at least r. Worked out on first use, and again after a change to `walk`.
   */
  get clearance() {
    if (this.centers) return this.centers;
    const { cols, rows } = this, lat = this.lattice(), W = 2 * cols + 1, out = new Float32Array(cols * rows);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) out[row * cols + col] = lat[(2 * row + 1) * W + 2 * col + 1];
    }
    return this.centers = out;
  }
  /** Forget the cached clearance, after `walk` has been edited in place. setWalkable() does this itself. */
  invalidate() {
    this.room = null;
    this.centers = null;
  }
  /** Make cell `i` walkable or not, and forget the cached clearance. Throws for an index off the grid. */
  setWalkable(i, walkable) {
    if (!Number.isInteger(i) || i < 0 || i >= this.walk.length) throw new Error(`nav setWalkable: no cell ${i} on a ${this.cols} \xD7 ${this.rows} grid`);
    const v = walkable ? 1 : 0;
    if (this.walk[i] !== v) {
      this.walk[i] = v;
      this.invalidate();
    }
  }
  /** Returns true when a body of `radius` (default the grid's) can stand somewhere in cell `i`: at its center,
   * an edge midpoint or a corner, that far from every unwalkable cell and the grid's edge. */
  fits(i, radius) {
    const r = this.rad(radius, "fits");
    return this.onGrid(i) && this.spot(i, r) >= 0;
  }
  /**
   * Walkable line of sight between two cells, by index, for a body of `radius` (default the grid's): true only
   * when a body that size can slide straight from where it stands in one to where it stands in the other
   * without touching an unwalkable cell or leaving the grid. Exact, not sampled.
   */
  lineOfSight(a, b, radius) {
    const r = this.rad(radius, "lineOfSight");
    return this.onGrid(a) && this.onGrid(b) && this.sight(a, b, r, this.spots(r));
  }
  /** String-pull: drop interior cells the previous kept cell can see directly — for a body of `radius`
   * (default the grid's), so a route is straightened only where the whole body fits. */
  stringPull(cells, radius) {
    const r = this.rad(radius, "stringPull");
    return this.pull(cells, r, this.spots(r));
  }
  /** clear() in cell coordinates (x across, y down, cell centers on whole numbers): false off the grid. */
  clearAt(ax, ay, bx, by, r) {
    const { cols, rows } = this;
    const inside = (x, y) => x >= -0.5 && x <= cols - 0.5 && y >= -0.5 && y <= rows - 0.5;
    if (!inside(ax, ay) || !inside(bx, by)) return false;
    const col = deterministicMath.min(cols - 1, deterministicMath.max(0, deterministicMath.round(ax))), row = deterministicMath.min(rows - 1, deterministicMath.max(0, deterministicMath.round(ay)));
    return this.slide(ax, ay, bx, by, row * cols + col, r);
  }
  /** The radius a query uses: its own when given (checked), else the grid's. */
  rad(radius, who) {
    return radius === void 0 ? this.radius : checkRadius(radius, `nav ${who}`);
  }
  /** True if the height STEP between adjacent walkable cells is passable. */
  edgeOk(a, b) {
    if (this.walk[a] !== 1 || this.walk[b] !== 1) return false;
    return deterministicMath.abs(this.levels[a] - this.levels[b]) <= this.maxStep;
  }
  /** Where a body of radius r stands in each cell, cached for one query. */
  spots(r) {
    if (r <= 0) return (i) => this.walk[i] === 1 ? this.center(i) : -1;
    const cache = new Int32Array(this.walk.length).fill(-2);
    return (i) => {
      let s = cache[i];
      if (s === -2) cache[i] = s = this.spot(i, r);
      return s;
    };
  }
  /** The lattice point cell `i` has at its center. */
  center(i) {
    return (2 * (i / this.cols | 0) + 1) * (2 * this.cols + 1) + 2 * (i % this.cols) + 1;
  }
  /** A lattice point as cell coordinates: x across, y down, cell centers on whole numbers. */
  where(p) {
    const W = 2 * this.cols + 1;
    return { x: p % W / 2 - 0.5, y: (p / W | 0) / 2 - 0.5 };
  }
  /**
   * The cell a route for radius r starts or ends in, near (col, row). A point takes the nearest walkable cell
   * by ring search. A body takes the nearest cell it fits in that it can WALK to from there,
   * through walkable cells, so it never snaps through a wall; -1 when there is none.
   */
  nearestOpen(col, row, r, spots) {
    const { cols, rows } = this;
    const ok = (c, w) => c >= 0 && w >= 0 && c < cols && w < rows && this.walk[w * cols + c] === 1;
    let near = -1;
    if (ok(col, row)) near = row * cols + col;
    for (let k = 1; near < 0 && k < deterministicMath.max(cols, rows); k++) {
      for (let dz = -k; near < 0 && dz <= k; dz++) {
        for (let dx = -k; dx <= k; dx++) {
          if (deterministicMath.max(deterministicMath.abs(dx), deterministicMath.abs(dz)) !== k) continue;
          if (ok(col + dx, row + dz)) {
            near = (row + dz) * cols + col + dx;
            break;
          }
        }
      }
    }
    if (near < 0 || r <= 0 || spots(near) >= 0) return near;
    const n = cols * rows, dist = new Float32Array(n).fill(Infinity), open = new MinHeap(n);
    dist[near] = 0;
    open.set(near, 0);
    while (open.size > 0) {
      const cur = open.pop();
      if (spots(cur) >= 0) return cur;
      const cx = cur % cols, cz = cur / cols | 0;
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dz === 0) continue;
          const nx = cx + dx, nz = cz + dz;
          if (nx < 0 || nz < 0 || nx >= cols || nz >= rows) continue;
          const nb = nz * cols + nx;
          if (!this.edgeOk(cur, nb)) continue;
          if (dx !== 0 && dz !== 0 && (!this.edgeOk(cur, cz * cols + nx) || !this.edgeOk(cur, nz * cols + cx))) continue;
          const d = dist[cur] + (dx !== 0 && dz !== 0 ? SQRT2 : 1);
          if (d < dist[nb]) {
            dist[nb] = d;
            open.set(nb, d);
          }
        }
      }
    }
    return -1;
  }
  /** The planned route between two cells near (scol, srow) and (gcol, grow), string-pulled: the lattice point
   * of each cell kept, and the cell, or null when there is no route. */
  plan(sx, sy, gx, gy, r, partial = false) {
    const spots = this.spots(r);
    const s = this.endCell(sx, sy, r, spots), g = this.endCell(gx, gy, r, spots);
    if (s < 0 || g < 0) return null;
    const cells = this.search(s, g, r, spots, partial);
    return cells ? this.pull(cells, r, spots).map((cell) => ({ cell, at: spots(cell) })) : null;
  }
  /**
   * The cell a route starts or ends in for a point in cell coordinates (x across, y down). A point takes its
   * nearest cell. A body takes, of the cells whose squares hold the point, the one where it
   * stands nearest the point, so a walker standing on an edge or corner where its last route ended starts its
   * next one there; failing that, the nearest cell it fits in that it can walk to.
   */
  endCell(x, y, r, spots) {
    const { cols, rows } = this;
    const col = deterministicMath.min(cols - 1, deterministicMath.max(0, deterministicMath.round(x))), row = deterministicMath.min(rows - 1, deterministicMath.max(0, deterministicMath.round(y)));
    if (r > 0) {
      let best = -1, near = Infinity;
      for (let cy = deterministicMath.ceil(y - 0.5); cy <= deterministicMath.floor(y + 0.5); cy++) {
        for (let cx = deterministicMath.ceil(x - 0.5); cx <= deterministicMath.floor(x + 0.5); cx++) {
          if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) continue;
          const p = spots(cy * cols + cx);
          if (p < 0) continue;
          const w = this.where(p), d = deterministicMath.hypot(w.x - x, w.y - y);
          if (d < near) {
            near = d;
            best = cy * cols + cx;
          }
        }
      }
      if (best >= 0) return best;
    }
    return this.nearestOpen(col, row, r, spots);
  }
  /** A* over 8-connected cells from one cell index to another, for a body of radius r, between the points it
   * stands on. Returns the cell indices start→goal, or null if unreachable; with `partial`, the route to the cell it
   * reached nearest the goal instead (the one whose heuristic is least, the nearer of two by cost). */
  search(start, goal, r, spots, partial = false) {
    const { cols, rows } = this, n = cols * rows;
    const gScore = new Float32Array(n).fill(Infinity);
    const fScore = new Float32Array(n).fill(Infinity);
    const came = new Int32Array(n).fill(-1);
    const open = new MinHeap(n);
    const inOpen = new Uint8Array(n);
    const cell = this.cell, slopeK = this.slopePenalty, h = this.levels;
    const hx0 = goal % cols, hz0 = goal / cols | 0, end = r > 0 ? this.where(spots(goal)) : null;
    const heur = (i) => {
      if (end) {
        const p = this.where(spots(i));
        return deterministicMath.hypot(p.x - end.x, p.y - end.y) * cell;
      }
      const dx = deterministicMath.abs(i % cols - hx0), dz = deterministicMath.abs((i / cols | 0) - hz0);
      const lo = deterministicMath.min(dx, dz), hi = deterministicMath.max(dx, dz);
      return (SQRT2 * lo + (hi - lo)) * cell;
    };
    gScore[start] = 0;
    fScore[start] = heur(start);
    open.push(start, fScore[start]);
    inOpen[start] = 1;
    let nearest = start, nearestH = heur(start);
    while (open.size > 0) {
      const cur = open.pop();
      inOpen[cur] = 0;
      if (cur === goal) return reconstruct(came, cur);
      if (partial) {
        const hc = heur(cur);
        if (hc < nearestH || hc === nearestH && gScore[cur] < gScore[nearest]) {
          nearest = cur;
          nearestH = hc;
        }
      }
      const cx = cur % cols, cz = cur / cols | 0;
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dz === 0) continue;
          const nx = cx + dx, nz = cz + dz;
          if (nx < 0 || nz < 0 || nx >= cols || nz >= rows) continue;
          const nb = nz * cols + nx;
          if (r > 0 ? !this.move(cur, nb, dx, dz, r, spots) : !this.pointStep(cur, nb, dx, dz)) continue;
          const rise = deterministicMath.abs(h[nb] - h[cur]);
          const length = r > 0 ? this.span(cur, nb, dx, dz, spots) : (dx !== 0 && dz !== 0 ? SQRT2 : 1) * cell;
          const step = gScore[cur] + length * (1 + slopeK * rise / cell);
          if (step < gScore[nb]) {
            came[nb] = cur;
            gScore[nb] = step;
            fScore[nb] = step + heur(nb);
            if (!inOpen[nb]) {
              open.push(nb, fScore[nb]);
              inOpen[nb] = 1;
            } else open.decrease(nb, fScore[nb]);
          }
        }
      }
    }
    return partial ? reconstruct(came, nearest) : null;
  }
  /**
   * Flow-field integration toward one cell (or none, at -1) for a body of radius r: cost-to-goal by Dijkstra
   * over the cells it fits in, then a per-cell direction toward the cheapest neighbor it can step to (never
   * diagonally past a blocked corner). With a radius, cells too tight for the body that still border the field
   * (by falling clearance, so never through a gap) get a cost and a direction back out into it, so a body
   * pressed against a wall is never left without one.
   */
  integrate(goal, r, spots) {
    const { cols, rows } = this, n = cols * rows;
    const cost = new Float32Array(n).fill(Infinity);
    const da = new Float32Array(n);
    const db = new Float32Array(n);
    if (goal < 0) return { cost, da, db };
    const cell = this.cell, slopeK = this.slopePenalty, h = this.levels;
    const clr = r > 0 ? this.clearance : null;
    const open = new MinHeap(n);
    cost[goal] = 0;
    open.set(goal, 0);
    for (let pass = 0; pass < 3; pass++) {
      if (pass === 1) {
        if (!clr) continue;
        for (let i = 0; i < n; i++) if (cost[i] < Infinity) open.set(i, cost[i]);
      }
      for (let k = 0; pass === 2 ? k < n : open.size > 0; k++) {
        const cur = pass === 2 ? k : open.pop();
        if (pass === 2 && (this.walk[cur] !== 1 || cost[cur] === Infinity)) continue;
        const squeezed = pass === 1 || r > 0 && spots(cur) < 0;
        const cx = cur % cols, cz = cur / cols | 0;
        let best = cost[cur], bx = 0, bz = 0;
        for (let dz = -1; dz <= 1; dz++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dz === 0) continue;
            const nx = cx + dx, nz = cz + dz;
            if (nx < 0 || nz < 0 || nx >= cols || nz >= rows) continue;
            const nb = nz * cols + nx;
            if (pass === 2 && cost[nb] >= best) continue;
            if (pass === 1 && (spots(nb) >= 0 || clr[nb] >= clr[cur])) continue;
            if (squeezed || r <= 0 ? !this.pointStep(cur, nb, dx, dz) : !this.move(cur, nb, dx, dz, r, spots)) continue;
            if (pass === 2) {
              best = cost[nb];
              bx = dx;
              bz = dz;
              continue;
            }
            const length = squeezed || r <= 0 ? (dx !== 0 && dz !== 0 ? SQRT2 : 1) * cell : this.span(cur, nb, dx, dz, spots);
            const step = cost[cur] + length * (1 + slopeK * deterministicMath.abs(h[nb] - h[cur]) / cell);
            if (step < cost[nb]) {
              cost[nb] = step;
              open.set(nb, step);
            }
          }
        }
        if (pass === 2) {
          const l = deterministicMath.hypot(bx, bz) || 1;
          da[cur] = bx / l;
          db[cur] = bz / l;
        }
      }
    }
    return { cost, da, db };
  }
  /** A point's step between neighboring cells: walkable, and never diagonally past a blocked corner. */
  pointStep(a, b, dx, dz) {
    return this.edgeOk(a, b) && (dx === 0 || dz === 0 || this.edgeOk(a, a + dx) && this.edgeOk(a, a + dz * this.cols));
  }
  /** The half-cell lattice of clearance, in world units: every cell's center, edge midpoints and corners. */
  lattice() {
    if (this.room) return this.room;
    const { cols, rows, walk } = this, W = 2 * cols + 1, H = 2 * rows + 1;
    const across = new Float64Array(rows * W), covered = new Uint8Array(W);
    for (let row = 0; row < rows; row++) {
      covered.fill(0);
      covered[0] = 1;
      covered[W - 1] = 1;
      for (let col = 0; col < cols; col++) {
        if (walk[row * cols + col] !== 1) {
          covered[2 * col] = 1;
          covered[2 * col + 1] = 1;
          covered[2 * col + 2] = 1;
        }
      }
      const o = row * W;
      let wall = 0;
      for (let x = 0; x < W; x++) {
        if (covered[x]) wall = x;
        across[o + x] = x - wall;
      }
      wall = W - 1;
      for (let x = W - 1; x >= 0; x--) {
        if (covered[x]) wall = x;
        const d2 = deterministicMath.min(across[o + x], wall - x);
        across[o + x] = d2 * d2;
      }
    }
    const out = new Float32Array(W * H);
    const f = new Float64Array(H), d = new Float64Array(H), v = new Int32Array(H), z = new Float64Array(H + 1);
    for (let x = 0; x < W; x++) {
      for (let y = 0; y < H; y++) {
        f[y] = y === 0 || y === H - 1 ? 0 : y & 1 ? across[(y - 1 >> 1) * W + x] : deterministicMath.min(across[(y / 2 - 1) * W + x], across[y / 2 * W + x]);
      }
      envelope(f, d, v, z, H);
      for (let y = 0; y < H; y++) out[y * W + x] = deterministicMath.sqrt(d[y]) / 2 * this.cell;
    }
    return this.room = out;
  }
  /** The lattice point a body of radius r stands on in cell i: its center when it fits there, else the roomiest
   * of the cell's edge midpoints and corners that it fits on; -1 when it fits on none. */
  spot(i, r) {
    if (this.walk[i] !== 1) return -1;
    const c = this.center(i);
    if (r <= 0) return c;
    const lat = this.lattice(), need = r - FIT_SLACK * this.cell, W = 2 * this.cols + 1;
    if (lat[c] >= need) return c;
    let best = -1;
    for (const [dx, dy] of SPOTS) {
      const p = c + dy * W + dx;
      if (lat[p] >= need && (best < 0 || lat[p] > lat[best])) best = p;
    }
    return best;
  }
  onGrid(i) {
    return Number.isInteger(i) && i >= 0 && i < this.walk.length;
  }
  /** Can a body of radius r step from cell a to its neighbor b, (dx, dz) cells away, between where it stands in
   * each? Centers a body fits at need no sweep straight across, nor diagonally between two more such cells
   * (the move stays inside the four); anything else is swept exactly. */
  move(a, b, dx, dz, r, spots) {
    if (!this.edgeOk(a, b)) return false;
    const pa = spots(a), pb = spots(b);
    if (pa < 0 || pb < 0) return false;
    if (pa === this.center(a) && pb === this.center(b)) {
      if (dx === 0 || dz === 0) return true;
      const sa = a + dx, sb = a + dz * this.cols;
      if (this.edgeOk(a, sa) && this.edgeOk(a, sb) && spots(sa) === this.center(sa) && spots(sb) === this.center(sb)) return true;
      if (r <= 0) return false;
    }
    return this.sweep(pa, pb, a, r);
  }
  /** The length of a step from cell a to b, in world units, between where the body stands in each. */
  span(a, b, dx, dz, spots) {
    const pa = spots(a), pb = spots(b);
    if (pa === this.center(a) && pb === this.center(b)) return (dx !== 0 && dz !== 0 ? SQRT2 : 1) * this.cell;
    const p = this.where(pa), q = this.where(pb);
    return deterministicMath.hypot(q.x - p.x, q.y - p.y) * this.cell;
  }
  sight(a, b, r, spots) {
    const pa = spots(a), pb = spots(b);
    return pa >= 0 && pb >= 0 && this.sweep(pa, pb, a, r);
  }
  pull(cells, r, spots) {
    if (cells.length <= 2) return cells;
    const out = [cells[0]];
    let anchor = 0;
    for (let i = 2; i < cells.length; i++) {
      if (!this.sight(cells[anchor], cells[i], r, spots)) {
        out.push(cells[i - 1]);
        anchor = i - 1;
      }
    }
    out.push(cells[cells.length - 1]);
    return out;
  }
  /**
   * Can a body of radius r slide straight between two lattice points, the first in cell `from`? Exact: the
   * swept disc (a capsule; a segment for a point) must not touch any unwalkable cell's square or leave the
   * grid, and every step between the cells the line crosses must be walkable, height steps included.
   */
  sweep(pa, pb, from, r) {
    const a = this.where(pa), b = this.where(pb);
    return this.slide(a.x, a.y, b.x, b.y, from, r);
  }
  /** Can a body of radius r slide straight between two points in cell coordinates (x across, y down), the
   * first in cell `from`? As clear() and sweep() ask it. */
  slide(ax, ay, bx, by, from, r) {
    const { cols, rows, walk } = this;
    const rc = r / this.cell;
    if (deterministicMath.min(ax, bx) + 0.5 < rc || cols - 0.5 - deterministicMath.max(ax, bx) < rc) return false;
    if (deterministicMath.min(ay, by) + 0.5 < rc || rows - 0.5 - deterministicMath.max(ay, by) < rc) return false;
    const clr = rc > 0 ? this.clearance : null, roomy = (rc + deterministicMath.SQRT1_2) * this.cell, reach = deterministicMath.floor(rc + 1), rc2 = rc * rc;
    const stamps = this.stamps ??= new Uint32Array(cols * rows);
    if (++this.stampId === 4294967295) {
      stamps.fill(0);
      this.stampId = 1;
    }
    const id = this.stampId;
    const dx = bx - ax, dy = by - ay, sx = deterministicMath.sign(dx), sy = deterministicMath.sign(dy);
    let x = from % cols, y = from / cols | 0, prev = from;
    const tdx = dx !== 0 ? 1 / deterministicMath.abs(dx) : Infinity, tdy = dy !== 0 ? 1 / deterministicMath.abs(dy) : Infinity;
    let tx2 = dx > 0 ? (x + 0.5 - ax) / dx : dx < 0 ? (x - 0.5 - ax) / dx : Infinity;
    let ty = dy > 0 ? (y + 0.5 - ay) / dy : dy < 0 ? (y - 0.5 - ay) / dy : Infinity;
    for (let guard = cols + rows + 4; guard > 0; guard--) {
      const i = y * cols + x;
      if (!this.edgeOk(prev, i)) return false;
      prev = i;
      if (!clr || clr[i] < roomy) {
        const y0 = deterministicMath.max(0, y - reach), y1 = deterministicMath.min(rows - 1, y + reach);
        const x0 = deterministicMath.max(0, x - reach), x1 = deterministicMath.min(cols - 1, x + reach);
        for (let qy = y0; qy <= y1; qy++) {
          for (let qx = x0; qx <= x1; qx++) {
            const q = qy * cols + qx;
            if (walk[q] === 1 || stamps[q] === id) continue;
            stamps[q] = id;
            const d2 = segmentToCell2(ax, ay, bx, by, qx, qy);
            if (d2 < rc2 || d2 === 0) return false;
          }
        }
      }
      if (deterministicMath.min(tx2, ty) >= 1 - 1e-9) return true;
      if (tx2 === ty) {
        x += sx;
        y += sy;
        tx2 += tdx;
        ty += tdy;
      } else if (tx2 < ty) {
        x += sx;
        tx2 += tdx;
      } else {
        y += sy;
        ty += tdy;
      }
      if (x < 0 || y < 0 || x >= cols || y >= rows) return false;
    }
    return true;
  }
};
function envelope(f, d, v, z, n) {
  const cross = (q, p) => (f[q] + q * q - (f[p] + p * p)) / (2 * q - 2 * p);
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = cross(q, v[k]);
    while (s <= z[k]) {
      k--;
      s = cross(q, v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const t = q - v[k];
    d[q] = t * t + f[v[k]];
  }
}
function pointToCell2(px, py, cx, cy) {
  const gx = deterministicMath.max(0, deterministicMath.abs(px - cx) - 0.5), gy = deterministicMath.max(0, deterministicMath.abs(py - cy) - 0.5);
  return gx * gx + gy * gy;
}
function segmentToCell2(ax, ay, bx, by, cx, cy) {
  const x0 = cx - 0.5, x1 = cx + 0.5, y0 = cy - 0.5, y1 = cy + 0.5;
  const dx = bx - ax, dy = by - ay;
  let t0 = 0, t1 = 1;
  if (dx === 0) {
    if (ax < x0 || ax > x1) t0 = 2;
  } else {
    const ta = (x0 - ax) / dx, tb = (x1 - ax) / dx;
    t0 = deterministicMath.max(t0, deterministicMath.min(ta, tb));
    t1 = deterministicMath.min(t1, deterministicMath.max(ta, tb));
  }
  if (dy === 0) {
    if (ay < y0 || ay > y1) t0 = 2;
  } else {
    const ta = (y0 - ay) / dy, tb = (y1 - ay) / dy;
    t0 = deterministicMath.max(t0, deterministicMath.min(ta, tb));
    t1 = deterministicMath.min(t1, deterministicMath.max(ta, tb));
  }
  if (t0 <= t1) return 0;
  let best = deterministicMath.min(pointToCell2(ax, ay, cx, cy), pointToCell2(bx, by, cx, cy));
  const len2 = dx * dx + dy * dy;
  for (let c = 0; c < 4; c++) {
    const px = c & 1 ? x1 : x0, py = c & 2 ? y1 : y0;
    const t = len2 > 0 ? deterministicMath.min(1, deterministicMath.max(0, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0;
    const ex = ax + t * dx - px, ey = ay + t * dy - py;
    best = deterministicMath.min(best, ex * ex + ey * ey);
  }
  return best;
}
function reconstruct(came, cur) {
  const out = [cur];
  while (came[cur] !== -1) {
    cur = came[cur];
    out.push(cur);
  }
  out.reverse();
  return out;
}
var NavGrid = class _NavGrid extends NavGridCore {
  /** The number of cells per side of the square grid. */
  res;
  /** The world X of the center of cell (0,0). */
  ox;
  // world X of cell (0,0) center
  /** The world Z of the center of cell (0,0). */
  oz;
  /** The sampled surface height of each cell, indexed by idx(). */
  height;
  constructor(o) {
    const res = deterministicMath.max(2, deterministicMath.floor(o.res ?? 64));
    const cell = o.size / res;
    super(res, res, cell, new Float32Array(res * res), o.maxStep ?? cell * 1.2, o.slopePenalty ?? 3, checkRadius(o.radius ?? 0, "nav.grid"));
    this.res = res;
    this.height = this.levels;
    const cx = o.center?.x ?? 0, cz = o.center?.z ?? 0;
    this.ox = cx - o.size / 2 + cell / 2;
    this.oz = cz - o.size / 2 + cell / 2;
    for (let iz = 0; iz < res; iz++) {
      for (let ix = 0; ix < res; ix++) {
        const wx = this.ox + ix * cell, wz = this.oz + iz * cell;
        const h = o.heightAt(wx, wz);
        const i = iz * res + ix;
        this.height[i] = h;
        let ok = true;
        if (o.minY !== void 0 && h < o.minY) ok = false;
        if (ok && o.blocked && o.blocked(wx, wz)) ok = false;
        this.walk[i] = ok ? 1 : 0;
      }
    }
  }
  /** A structured-cloneable copy of the grid, for a worker. */
  snapshot() {
    return {
      res: this.res,
      size: this.cell * this.res,
      center: { x: this.ox + this.cell * (this.res - 1) / 2, z: this.oz + this.cell * (this.res - 1) / 2 },
      maxStep: this.maxStep,
      slopePenalty: this.slopePenalty,
      height: this.height.slice(),
      walk: this.walk.slice(),
      radius: this.radius
    };
  }
  /** Rebuilds a grid from snapshot(). */
  static fromSnapshot(s) {
    if (s.height.length !== s.res * s.res || s.walk.length !== s.height.length) throw new Error("nav: malformed grid snapshot");
    const g = new _NavGrid({ size: s.size, res: s.res, center: s.center, maxStep: s.maxStep, slopePenalty: s.slopePenalty, radius: s.radius ?? 0, heightAt: () => 0 });
    g.height.set(s.height);
    g.walk.set(s.walk);
    g.invalidate();
    return g;
  }
  /** Returns the flat array index of the cell (ix, iz). */
  idx(ix, iz) {
    return iz * this.res + ix;
  }
  /** Returns true when the cell (ix, iz) is inside the grid. */
  inBounds(ix, iz) {
    return ix >= 0 && iz >= 0 && ix < this.res && iz < this.res;
  }
  /** Returns the world center of the cell, with y set to the cell's surface height. */
  cellCenter(ix, iz) {
    const i = this.idx(ix, iz);
    return { x: this.ox + ix * this.cell, y: this.height[i], z: this.oz + iz * this.cell };
  }
  /** Returns the cell nearest to a world XZ, clamped to the grid. */
  worldToCell(x, z) {
    return {
      ix: deterministicMath.min(this.res - 1, deterministicMath.max(0, deterministicMath.round((x - this.ox) / this.cell))),
      iz: deterministicMath.min(this.res - 1, deterministicMath.max(0, deterministicMath.round((z - this.oz) / this.cell)))
    };
  }
  /** Returns true when the cell is inside the grid and walkable. */
  walkableCell(ix, iz) {
    return this.inBounds(ix, iz) && this.walk[this.idx(ix, iz)] === 1;
  }
  /** The world point a route for a body of `radius` (default the grid's) passes through in cell `i`: its center
   * when the body fits there, else the cell's roomiest edge midpoint or corner the body fits on, at the cell's
   * surface height; null when it fits nowhere in the cell. */
  waypoint(i, radius) {
    const r = this.rad(radius, "waypoint"), p = Number.isInteger(i) && i >= 0 && i < this.walk.length ? this.spots(r)(i) : -1;
    return p < 0 ? null : this.toWorld(i, p);
  }
  /** Can a body of `options.radius` (default the grid's) slide straight from one world point to another over
   * X/Z, without touching an unwalkable cell, crossing an impassable step or leaving the grid? Exact. A follower
   * asks it to turn for the next waypoint as soon as it can reach it directly. */
  clear(from, to, options) {
    const r = this.rad(options?.radius, "clear"), c = this.cell;
    return this.clearAt((from.x - this.ox) / c, (from.z - this.oz) / c, (to.x - this.ox) / c, (to.z - this.oz) / c, r);
  }
  /** The nearest cell to (ix,iz) a body of `radius` (default the grid's) fits in (start/goal snap). A point
   * takes the nearest walkable cell by ring search; a body, the nearest cell it fits in that it can walk to
   * from there. */
  nearestWalkable(ix, iz, radius) {
    const r = this.rad(radius, "nearestWalkable");
    const i = this.nearestOpen(ix, iz, r, this.spots(r));
    return i < 0 ? null : { ix: i % this.res, iz: i / this.res | 0 };
  }
  /** A* over 8-connected cells between two world XZ points, for a body of `radius` (default the grid's).
   * Returns a list of cell indices start→goal, or null if unreachable (a cliff-ringed peak refuses a path). */
  astar(startX, startZ, goalX, goalZ, radius) {
    const r = this.rad(radius, "astar"), spots = this.spots(r), c = this.cell;
    const s = this.endCell((startX - this.ox) / c, (startZ - this.oz) / c, r, spots), g = this.endCell((goalX - this.ox) / c, (goalZ - this.oz) / c, r, spots);
    return s < 0 || g < 0 ? null : this.search(s, g, r, spots);
  }
  /** Full plan start→goal as WORLD waypoints at surface height, for a body of `options.radius` (default the
   * grid's): cell centers, or for a body too wide for a cell's center, the point of that cell it fits on.
   * Empty array when no path exists. */
  path(start, goal, options) {
    const r = this.rad(options?.radius, "path"), c = this.cell;
    return (this.plan((start.x - this.ox) / c, (start.z - this.oz) / c, (goal.x - this.ox) / c, (goal.z - this.oz) / c, r, options?.partial) ?? []).map((w) => this.toWorld(w.cell, w.at));
  }
  /** Build a flow field: cost-to-goal by Dijkstra, then a per-cell direction toward the cheapest neighbor,
   * for bodies of `options.radius` (default the grid's). Every agent samples it O(1). */
  flowField(goal, options) {
    const r = this.rad(options?.radius, "flowField"), spots = this.spots(r), c = this.cell;
    const { cost, da, db } = this.integrate(this.endCell((goal.x - this.ox) / c, (goal.z - this.oz) / c, r, spots), r, spots);
    return new FlowField(this, cost, da, db);
  }
  toWorld(i, p) {
    const c = this.where(p);
    return { x: this.ox + c.x * this.cell, y: this.height[i], z: this.oz + c.y * this.cell };
  }
};
var NavGrid2d = class _NavGrid2d extends NavGridCore {
  /** The world X of the center of cell (0,0). */
  ox;
  /** The world Y of the center of cell (0,0). */
  oy;
  corner;
  constructor(o) {
    const { cols, rows } = o, cell = o.cell ?? 1;
    if (!Number.isInteger(cols) || !Number.isInteger(rows) || cols < 1 || rows < 1) throw new Error(`nav.grid2d: cols and rows must be whole numbers, 1 or more (got ${cols} \xD7 ${rows})`);
    if (!Number.isFinite(cell) || cell <= 0) throw new Error(`nav.grid2d: cell must be a finite size above 0 (got ${cell})`);
    if (o.walkable && o.walkable.length !== cols * rows) throw new Error(`nav.grid2d: walkable has ${o.walkable.length} entries; a ${cols} \xD7 ${rows} grid needs ${cols * rows}`);
    super(cols, rows, cell, new Float32Array(cols * rows), Infinity, 0, checkRadius(o.radius ?? 0, "nav.grid2d"));
    this.corner = { x: o.origin?.x ?? 0, y: o.origin?.y ?? 0 };
    this.ox = this.corner.x + cell / 2;
    this.oy = this.corner.y + cell / 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col;
        let ok = o.walkable ? !!o.walkable[i] : true;
        if (ok && o.blocked && o.blocked(this.ox + col * cell, this.oy + row * cell)) ok = false;
        this.walk[i] = ok ? 1 : 0;
      }
    }
  }
  /** A structured-cloneable copy of the grid, for a worker. */
  snapshot() {
    return {
      kind: "2d",
      cols: this.cols,
      rows: this.rows,
      cell: this.cell,
      origin: { ...this.corner },
      radius: this.radius,
      walk: this.walk.slice()
    };
  }
  /** Rebuilds a grid from snapshot(). */
  static fromSnapshot(s) {
    if (s.kind !== "2d" || s.walk.length !== s.cols * s.rows) throw new Error("nav: malformed 2D grid snapshot");
    return new _NavGrid2d({ cols: s.cols, rows: s.rows, cell: s.cell, origin: s.origin, radius: s.radius, walkable: s.walk });
  }
  /** Returns the flat array index of the cell (col, row). */
  idx(col, row) {
    return row * this.cols + col;
  }
  /** Returns true when the cell (col, row) is inside the grid. */
  inBounds(col, row) {
    return col >= 0 && row >= 0 && col < this.cols && row < this.rows;
  }
  /** Returns the world center of the cell. */
  cellCenter(col, row) {
    return { x: this.ox + col * this.cell, y: this.oy + row * this.cell };
  }
  /** Returns the cell under a world XY, clamped to the grid. */
  worldToCell(x, y) {
    return {
      col: deterministicMath.min(this.cols - 1, deterministicMath.max(0, deterministicMath.round((x - this.ox) / this.cell))),
      row: deterministicMath.min(this.rows - 1, deterministicMath.max(0, deterministicMath.round((y - this.oy) / this.cell)))
    };
  }
  /** Returns true when the cell is inside the grid and walkable. */
  walkableCell(col, row) {
    return this.inBounds(col, row) && this.walk[this.idx(col, row)] === 1;
  }
  /** The world point a route for a body of `radius` (default the grid's) passes through in cell `i`: its center
   * when the body fits there, else the cell's roomiest edge midpoint or corner the body fits on; null when it
   * fits nowhere in the cell. */
  waypoint(i, radius) {
    const r = this.rad(radius, "waypoint"), p = Number.isInteger(i) && i >= 0 && i < this.walk.length ? this.spots(r)(i) : -1;
    return p < 0 ? null : this.toWorld(p);
  }
  /** Can a body of `options.radius` (default the grid's) slide straight from one world point to another without
   * touching an unwalkable cell or leaving the grid? Exact. A follower asks it to turn for the next waypoint as
   * soon as it can reach it directly. */
  clear(from, to, options) {
    const r = this.rad(options?.radius, "clear"), c = this.cell;
    return this.clearAt((from.x - this.ox) / c, (from.y - this.oy) / c, (to.x - this.ox) / c, (to.y - this.oy) / c, r);
  }
  /** The nearest cell to (col, row) a body of `radius` (default the grid's) fits in. A point takes the nearest
   * walkable cell by ring search; a body, the nearest cell it fits in that it can walk to from there. */
  nearestWalkable(col, row, radius) {
    const r = this.rad(radius, "nearestWalkable");
    const i = this.nearestOpen(col, row, r, this.spots(r));
    return i < 0 ? null : { col: i % this.cols, row: i / this.cols | 0 };
  }
  /** A* over 8-connected cells between two world XY points, for a body of `radius` (default the grid's).
   * Returns a list of cell indices start→goal, or null if unreachable. */
  astar(startX, startY, goalX, goalY, radius) {
    const r = this.rad(radius, "astar"), spots = this.spots(r), c = this.cell;
    const s = this.endCell((startX - this.ox) / c, (startY - this.oy) / c, r, spots), g = this.endCell((goalX - this.ox) / c, (goalY - this.oy) / c, r, spots);
    return s < 0 || g < 0 ? null : this.search(s, g, r, spots);
  }
  /** Full plan start→goal as world XY waypoints, string-pulled for a body of `options.radius` (default the
   * grid's): cell centers, or for a body too wide for a cell's center, the point of that cell it fits on.
   * Empty array when no path exists. */
  path(start, goal, options) {
    const r = this.rad(options?.radius, "path"), c = this.cell;
    return (this.plan((start.x - this.ox) / c, (start.y - this.oy) / c, (goal.x - this.ox) / c, (goal.y - this.oy) / c, r, options?.partial) ?? []).map((w) => this.toWorld(w.at));
  }
  /** Build a flow field toward one goal for bodies of `options.radius` (default the grid's). Every agent
   * samples it O(1). */
  flowField(goal, options) {
    const r = this.rad(options?.radius, "flowField"), spots = this.spots(r), c = this.cell;
    const { cost, da, db } = this.integrate(this.endCell((goal.x - this.ox) / c, (goal.y - this.oy) / c, r, spots), r, spots);
    return new FlowField2d(this, cost, da, db);
  }
  toWorld(p) {
    const c = this.where(p);
    return { x: this.ox + c.x * this.cell, y: this.oy + c.y * this.cell };
  }
};
var FlowField = class {
  constructor(grid, cost, dirx, dirz) {
    this.grid = grid;
    this.cost = cost;
    this.dirx = dirx;
    this.dirz = dirz;
  }
  /** Steering direction at a world XZ (zero where unreachable/at goal). */
  dirAt(x, z) {
    const { ix, iz } = this.grid.worldToCell(x, z);
    const i = this.grid.idx(ix, iz);
    return { x: this.dirx[i], z: this.dirz[i] };
  }
  /** Whether a world XZ can reach the goal at all (finite cost). */
  reachable(x, z) {
    const { ix, iz } = this.grid.worldToCell(x, z);
    return this.cost[this.grid.idx(ix, iz)] < Infinity;
  }
};
var FlowField2d = class {
  constructor(grid, cost, dirx, diry) {
    this.grid = grid;
    this.cost = cost;
    this.dirx = dirx;
    this.diry = diry;
  }
  /** Steering direction at a world XY (zero where unreachable/at goal). */
  dirAt(x, y) {
    const { col, row } = this.grid.worldToCell(x, y);
    const i = this.grid.idx(col, row);
    return { x: this.dirx[i], y: this.diry[i] };
  }
  /** Whether a world XY can reach the goal at all (finite cost). */
  reachable(x, y) {
    const { col, row } = this.grid.worldToCell(x, y);
    return this.cost[this.grid.idx(col, row)] < Infinity;
  }
};
var MinHeap = class {
  items;
  prio;
  pos;
  // item → heap index (-1 = absent)
  size = 0;
  constructor(capacity) {
    this.items = new Int32Array(capacity);
    this.prio = new Float32Array(capacity);
    this.pos = new Int32Array(capacity).fill(-1);
  }
  push(item, p) {
    let i = this.size++;
    this.items[i] = item;
    this.prio[i] = p;
    this.pos[item] = i;
    this.up(i);
  }
  decrease(item, p) {
    const i = this.pos[item];
    if (i < 0 || p >= this.prio[i]) return;
    this.prio[i] = p;
    this.up(i);
  }
  /** Push, or lower the score of an item already queued; the heap never holds an item twice. */
  set(item, p) {
    if (this.pos[item] < 0) this.push(item, p);
    else this.decrease(item, p);
  }
  pop() {
    const top = this.items[0];
    this.pos[top] = -1;
    const last = --this.size;
    if (last > 0) {
      this.items[0] = this.items[last];
      this.prio[0] = this.prio[last];
      this.pos[this.items[0]] = 0;
      this.down(0);
    }
    return top;
  }
  up(i) {
    while (i > 0) {
      const parent = i - 1 >> 1;
      if (this.prio[i] >= this.prio[parent]) break;
      this.swap(i, parent);
      i = parent;
    }
  }
  down(i) {
    for (; ; ) {
      const l = i * 2 + 1, r = l + 1;
      let m = i;
      if (l < this.size && this.prio[l] < this.prio[m]) m = l;
      if (r < this.size && this.prio[r] < this.prio[m]) m = r;
      if (m === i) break;
      this.swap(i, m);
      i = m;
    }
  }
  swap(a, b) {
    const it = this.items[a];
    this.items[a] = this.items[b];
    this.items[b] = it;
    const pr = this.prio[a];
    this.prio[a] = this.prio[b];
    this.prio[b] = pr;
    this.pos[this.items[a]] = a;
    this.pos[this.items[b]] = b;
  }
};

// engine/packs/logic/nav/src/path.worker.ts
function path(input) {
  const options = { radius: input.radius ?? input.grid.radius ?? 0, ...input.partial ? { partial: true } : {} };
  if ("kind" in input.grid && input.grid.kind === "2d") return NavGrid2d.fromSnapshot(input.grid).path(input.start, input.goal, options);
  return NavGrid.fromSnapshot(input.grid).path(input.start, input.goal, options);
}

// engine/packs/logic/nav/nav-path-entry.ts
self.onmessage = async ({ data }) => {
  try {
    const value = await path(data.input);
    self.postMessage({ id: data.id, value });
  } catch (error) {
    self.postMessage({ id: data.id, error: error instanceof Error ? error.message : String(error) });
  }
};
/*!
 * Phaser AE kernel (https://phaser.io)
 * Required Notice: Copyright (c) 2026 Phaser Studio Inc. (https://phaser.io)
 * Licensed under the PolyForm Shield License 1.0.0 (https://polyformproject.org/licenses/shield/1.0.0),
 * with an additional permission to make and sell games: see LICENSE.md in the kernel's folder.
 */
/*!
 * The functions below are ported from fdlibm 5.3 (http://www.netlib.org/fdlibm):
 * Copyright (C) 1993 by Sun Microsystems, Inc. All rights reserved.
 * Developed at SunSoft, a Sun Microsystems, Inc. business.
 * Permission to use, copy, modify, and distribute this software is freely granted, provided that this notice
 * is preserved.
 */
