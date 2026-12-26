export type Scene =
  | "rome"
  | "river"
  | "park"
  | "london"
  | "paris"
  | "rail"
  | "pantheon"
  | "coach"
  | "castle"
  | "street"
  | "coast"
  | "mountains"
  | "city"
  | "flight";
export type Palette = "apricot" | "lagoon" | "lilac";

export const tones = {
  apricot: [
    "#f6b2ad",
    "#ffe8b5",
    "#ee9d79",
    "#dc7761",
    "#995168",
    "#533f60",
    "#323454",
    "#ffedbe",
  ],
  lagoon: [
    "#91cfd1",
    "#fff1cd",
    "#eca879",
    "#cd7460",
    "#6e8a90",
    "#36566a",
    "#233958",
    "#fff2bf",
  ],
  lilac: [
    "#afa4e5",
    "#ffd2c1",
    "#e69793",
    "#c87386",
    "#905f91",
    "#5c5080",
    "#353459",
    "#ffedc4",
  ],
};

type Colors = string[];
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
const shape = (fill: string, d: string) => `<path fill="${fill}" d="${d}"/>`;
const box = (x: number, y: number, w: number, h: number, c: string, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot = (x: number, y: number, r: number, c: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const at = (x: number, y: number, scale: number, art: string) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
const line = (c: string, d: string, w: number) =>
  `<path stroke="${c}" fill="none" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;

function pine(x: number, y: number, s: number, c: string) {
  return at(
    x,
    y,
    s,
    shape(c, "M-6 0L-2 -108L-31 -142L0 -117L29 -149L3 -108L6 0Z") +
      shape(
        c,
        "M-67 -147Q-76 -166 -45 -166Q-34 -184 -13 -178Q9 -192 36 -173Q65 -176 68 -156Q86 -135 52 -137Q23 -128 1 -138Q-16 -127 -40 -136Q-76 -130 -67 -147",
      ),
  );
}
function cypress(x: number, y: number, s: number, c: string) {
  return at(
    x,
    y,
    s,
    box(-3, -30, 6, 30, c) +
      shape(c, "M0 -170C-12 -154 -33 -17 -1 -17C29 -15 15 -134 0 -170"),
  );
}
function skyline(c: string, y: number) {
  return repeat(26, (i) => {
    const h = ((i * 37) % 47) + 14;
    return at(
      i * 24 - 35,
      y - h,
      1,
      box(0, 0, 25, h + 2, c) +
        box(6, -6, 5, 6, c) +
        shape(c, "M-2 0H27L21 -4H4Z"),
    );
  });
}
function arena(c: Colors) {
  // The arch bays narrow as the facade turns away from the viewer.
  const edge = (i: number) =>
    265 + 263 * Math.sin((i / 15 - 0.5) * Math.PI * 0.88);
  const cornice = (x: number) => 306 + ((x - 265) / 36) ** 2;
  return (
    repeat(15, (i) => {
      const x = edge(i),
        w = edge(i + 1) - x,
        y = cornice(x),
        slope = (cornice(x + w) - y) / w;
      const tiers = i < 2 ? 1 : i < 5 ? 2 : i === 5 ? 2.55 : 3;
      const top = (3 - tiers) * 65;
      const lit = i >= 5;
      const face = lit ? c[2] : c[3];
      return `<g transform="matrix(1 ${slope} 0 1 ${x} ${y})">
      ${box(0, top, w + 1, 282 - top, face)}
      ${tiers === 3 ? box(0, -32, w + 1, 33, face) + box(w * 0.37, -21, w * 0.22, 14, c[4]) + box(0, -34, w + 1, 4, c[7]) : ""}
      ${repeat(3, (j) =>
        j < 3 - Math.floor(tiers)
          ? ""
          : at(
              0,
              j * 65,
              1,
              box(0, 0, w + 1, 6, lit ? c[7] : c[2]) +
                box(0, 6, w + 1, 4, c[3]) +
                box(0, 14, w * 0.12, 48, lit ? "#ffd49c" : c[2]) +
                `<g transform="scale(${w / 56} 1)">
          ${shape(c[4], "M10 63V35A19 19 0 0 1 48 35V63Z")}
          ${shape(j === 0 ? c[5] : c[6], "M17 63V40Q17 17 38 18Q48 24 48 35V63Z")}
          ${box(10, 62, 38, 3, c[3])}
        </g>`,
            ),
      )}
      </g>`;
    }) +
    shape(c[4], "M-10 551Q245 492 560 553V740H-10Z") +
    shape(c[3], "M59 540Q291 499 535 547L307 753H-10Z") +
    shape(c[2], "M319 521Q428 521 441 529Q168 565 405 724H115Q27 577 319 521")
  );
}

function tower(c: string, light: string) {
  return (
    shape(c, "M-7 -242H7Q9 -103 83 0H58Q0 -80 -58 0H-83Q-9 -106 -7 -242Z") +
    box(-3, -268, 6, 29, c) +
    box(-10, -247, 20, 8, c) +
    line(c, "M-26 -106H26M-51 -58H51", 9) +
    line(c, "M-12 -213L12 -213", 3) +
    shape(light, "M0 -168L-10 -112H10ZM-12 -99L-25 -66H25L12 -99Z") +
    line(
      c,
      "M-10 -108L23 -62M10 -108L-23 -62M-7 -115L5 -145M7 -115L-5 -145",
      2.6,
    ) +
    line(
      light,
      "M-68 -3L-42 -50M68 -3L42 -50M-37 -69L-24 -100M37 -69L24 -100",
      2,
    )
  );
}

function dome(c: Colors) {
  return (
    box(-56, -39, 112, 40, c[4]) +
    shape(c[4], "M-56 -42Q-55 -104 0 -115Q55 -104 56 -42Z") +
    shape(c[3], "M-29 -42Q-26 -103 0 -115Q55 -104 56 -42Z") +
    line(c[2], "M-10 -42Q-14 -91 0 -115Q24 -95 30 -42", 3) +
    box(-62, -45, 124, 9, c[5]) +
    box(-8, -126, 16, 13, c[5]) +
    dot(0, -128, 6, c[4]) +
    line(c[5], "M0 -141V-128M-4 -137H4", 2) +
    repeat(7, (i) => box(-48 + 15 * i, -32, 6, 22, c[5], 3))
  );
}

function bigBen(c: Colors) {
  return (
    box(-32, -190, 64, 190, c[4]) +
    box(-24, -168, 47, 168, c[3]) +
    repeat(5, (i) => box(i * 10 - 22, -130, 4, 130, c[5])) +
    box(-37, -215, 74, 74, c[5]) +
    box(-32, -210, 64, 64, c[3]) +
    dot(0, -178, 27, c[7]) +
    line(c[5], "M-13 -183L0 -178V-198", 4) +
    shape(c[5], "M-38 -215L-21 -239V-258L0 -315L21 -258V-239L38 -215Z") +
    box(-23, -253, 46, 8, c[3]) +
    line(c[5], "M0 -332V-301", 3)
  );
}

function garden(c: Colors) {
  return (
    repeat(11, (i) => dot(i * 58, 411 - 32 * Math.cos(i), 56, c[4])) +
    at(
      248,
      488,
      1.1,
      box(-88, -99, 176, 99, c[5]) +
        repeat(6, (i) => box(-89 + i * 33, -100, 13, 98, c[7])) +
        box(-102, -115, 204, 17, c[2]) +
        shape(c[7], "M-113 -115H113L0 -161Z") +
        shape(c[3], "M-86 -119H86L0 -153Z") +
        box(-102, -9, 204, 10, c[2]) +
        box(-120, 0, 240, 12, c[7]),
    ) +
    pine(62, 470, 1.18, c[5]) +
    pine(507, 474, 1.42, c[5]) +
    cypress(405, 479, 0.92, c[5])
  );
}

function water(c: Colors, t: number, park: boolean) {
  const level = park ? 501 : 518;
  return (
    box(-60, level, 660, 255, c[4]) +
    repeat(12, (i) =>
      box(
        120 + 22 * Math.cos(t * 5 + i),
        level + 4 + i * 12,
        65 + i * 5,
        6,
        c[3],
        3,
      ),
    ) +
    repeat(56, (i) =>
      box(
        ((i * 113) % 640) - 60 + 15 * Math.sin(i * 8 + t * 5),
        level + ((i * 47) % 184) + 4,
        12 + ((i * 19) % 54),
        1 + (i % 3),
        [c[1], c[2], c[3], c[5]][i % 4],
        2,
      ),
    ) +
    (park
      ? ""
      : repeat(4, (i) =>
          at(
            i * 160 - 60,
            level - 49,
            1,
            shape(c[5], "M0 -12H162V55H145C139 -4 23 -4 16 55H0Z") +
              box(0, -18, 162, 7, c[3]) +
              box(0, -47, 4, 30, c[5]) +
              dot(2, -49, 5, c[7]),
          ),
        ))
  );
}

function train(c: Colors, t: number) {
  return at(
    535 - 1100 * t,
    398,
    0.94,
    repeat(4, (i) =>
      at(
        171 * i,
        0,
        1,
        (i === 0
          ? shape(c[7], "M0 0Q-35 1 -74 44Q-82 54 -59 55H169V0Z") +
            shape(c[5], "M-8 6Q-31 6 -50 28H-8Z")
          : box(0, 0, 169, 55, c[7], 4)) +
          repeat(7, (k) => box(6 + k * 23, 9, 17, 19, c[5], 4)) +
          box(0, 37, 169, 8, c[3]) +
          box(0, 49, 169, 6, c[5]),
      ),
    ),
  );
}

function pantheon(c: Colors) {
  const facade = at(
    274,
    520,
    1,
    shape(c[4], "M-144 -115C-144 -250 144 -250 144 -115Z") +
      box(-32, -207, 64, 6, c[5]) +
      box(-144, -129, 288, 129, c[5]) +
      box(-26, -92, 52, 92, c[6]) +
      repeat(8, (i) =>
        at(
          -128 + 35 * i,
          -103,
          1,
          box(0, 0, 17, 102, c[2]) +
            box(0, 0, 6, 102, c[7]) +
            box(-3, 0, 23, 9, c[7]) +
            box(-3, 98, 23, 6, c[7]),
        ),
      ) +
      box(-143, -122, 286, 20, c[3]) +
      box(-143, -126, 286, 6, c[7]) +
      shape(c[7], "M-163 -126L0 -196L163 -126Z") +
      shape(c[3], "M-139 -131L0 -189L140 -131Z") +
      shape(c[4], "M-94 -143L0 -184L140 -131Z") +
      repeat(3, (i) => box(-147 - i * 7, i * 7, 294 + i * 14, 5, c[7])),
  );
  const buildings = repeat(2, (i) =>
    at(
      i ? 469 : -52,
      305 + i * 12,
      1,
      box(0, 0, 128, 238, c[3]) +
        box(-9, -13, 146, 13, c[5]) +
        box(0, 75, 128, 6, c[2]) +
        repeat(6, (j) =>
          at(
            13 + (j % 3) * 39,
            18 + Math.floor(j / 3) * 86,
            1,
            box(-5, 0, 31, 41, c[4]) +
              box(0, 0, 21, 41, c[5]) +
              box(-5, 42, 31, 3, c[7]),
          ),
        ) +
        shape(c[1], "M-4 156H132L156 187H-28Z") +
        repeat(6, (k) => box(k * 26 - 18, 158, 12, 29, c[3])) +
        box(8, 187, 111, 58, c[5]),
    ),
  );
  return (
    box(-40, 518, 625, 253, c[3]) +
    facade +
    buildings +
    repeat(20, (i) =>
      box(
        43 + ((i * 157) % 415),
        548 + ((i * 37) % 108),
        12 + (i % 6) * 10,
        3,
        c[2],
        1,
      ),
    ) +
    at(
      261,
      591,
      1,
      box(-8, -91, 16, 68, c[4]) +
        shape(
          c[5],
          "M-60 -42H60Q53 -16 16 -16L25 0H-25L-16 -16Q-53 -16 -60 -42",
        ) +
        box(-67, -46, 134, 6, c[1], 2) +
        shape(c[5], "M-9 -80L0 -142L9 -80Z") +
        line(c[7], "M-9 -61Q-42 -80 -45 -47M9 -61Q42 -80 45 -47", 2),
    )
  );
}

function coach(c: Colors, t: number) {
  const city = repeat(11, (i) =>
    at(
      i * 60 - 31,
      350 + Math.sin(i * 53) * 28,
      1,
      box(0, 0, 61, 165, c[i % 2 === 0 ? 3 : 4]) +
        shape(c[5], "M-3 0L7 -18H53L63 0Z") +
        repeat(9, (j) =>
          box(
            6 + (j % 3) * 19,
            10 + Math.floor(j / 3) * 28,
            9,
            18,
            (i + j) % 4 === 0 ? c[7] : c[5],
            2,
          ),
        ),
    ),
  );
  const bus =
    box(0, 0, 272, 106, c[7], 15) +
    box(8, 11, 259, 50, c[6], 8) +
    repeat(8, (i) => box(16 + i * 27, 15, 23, 40, c[5], 3)) +
    box(236, 14, 4, 84, c[6]) +
    box(249, 69, 21, 7, c[2], 3) +
    box(0, 67, 225, 13, c[3]) +
    repeat(
      2,
      (i) =>
        dot(52 + i * 159, 101, 22, c[6]) + dot(52 + i * 159, 101, 10, c[2]),
    );
  return (
    city +
    box(-40, 487, 624, 235, c[5]) +
    repeat(8, (i) => box(-35 + 93 * i, 551, 51, 4, c[2])) +
    at(-115 + 475 * t, 403, 1, bus)
  );
}

function leaves(x: number, y: number, s: number, color: string) {
  return at(
    x,
    y,
    s,
    repeat(
      8,
      (i) =>
        `<ellipse cx="0" cy="-51" rx="10" ry="53" fill="${color}" transform="rotate(${i * 24 - 83})"/>`,
    ),
  );
}

export function illustration(
  scene: Scene,
  palette: Palette,
  t: number,
  video: boolean,
  seed = 0,
) {
  const c = tones[palette],
    rome = scene === "rome",
    park = scene === "park",
    rail = scene === "rail";
  const flight =
    scene === "flight" || scene === "london" || scene === "paris" || rail;
  const h = video ? 960 : 675;
  const push = (video ? 1.015 + 0.055 * t : 1) + (seed % 11) * 0.004;
  const ox = flight ? 53 + 435 * t : 0;
  const sky =
    `<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs>` +
    box(0, 0, 540, h, "url(#sky)") +
    (palette === "lilac"
      ? repeat(23, (i) =>
          dot(
            (i * 151) % 540,
            ((i * 171) % 345) + 12,
            i % 3 === 0 ? 1.8 : 1,
            "#fff4dc",
          ),
        )
      : "");
  const clouds = repeat(4, (i) =>
    at(
      [44, 456, -98, 344][i] + 55 * t + (seed % 91) - 45,
      [234, 206, 302, 330][i],
      0.68 + i * 0.16,
      shape(
        "#fff1d8",
        "M-73 0Q-63 -10 -37 -11Q-19 -33 7 -19Q35 -25 43 -10Q76 -8 86 0Z",
      ),
    ),
  );
  const birds = repeat(4, (i) =>
    at(
      61 + i * 25 + 64 * t,
      284 - i * 13 + 10 * Math.sin(i + t * 5),
      0.6 + i * 0.08,
      line(
        c[5],
        `M-10 ${-6 + 4 * Math.sin(t * 13 + i)}Q-4 -5 0 0Q3 -5 10 ${-6 + 4 * Math.sin(t * 13 + i)}`,
        2.4,
      ),
    ),
  );
  const plane =
    `<path d="M-22 307 Q22 285 53 277 C204 232 337 232 488 277 L575 310" stroke="#fff7dc" stroke-width="2" stroke-dasharray="6 9" fill="none" opacity=".85"/>` +
    at(
      ox,
      277 - 35 * Math.sin(t * Math.PI),
      0.85,
      `<g transform="rotate(${-17 * Math.cos(t * Math.PI)})">${shape(c[5], "M-30 -11H-25L-14 -3H-2L-16 -24H-9L13 -4H24Q37 0 24 4H13L-9 24H-16L-2 3H-15L-25 10H-30L-24 0Z")}</g>`,
    );
  const landscape =
    shape(c[2], "M-45 435Q32 338 147 377T329 359T585 385V660H-45Z") +
    skyline(c[3], 454) +
    skyline(c[4], 488) +
    box(-40, 485, 620, 260, c[4]);
  const land =
    scene === "street" ||
    scene === "mountains" ||
    rome ||
    scene === "pantheon" ||
    scene === "coach";
  const landmark = [
    "street",
    "castle",
    "city",
    "coast",
    "flight",
    "mountains",
  ].includes(scene)
    ? vista(scene, c, seed)
    : scene === "pantheon"
      ? pantheon(c)
      : scene === "coach"
        ? coach(c, t)
        : rome
          ? arena(c)
          : park
            ? garden(c)
            : (scene === "london"
                ? at(339, 471, 0.72, bigBen(c))
                : scene === "river"
                  ? at(213, 433, 1.32, dome(c)) + skyline(c[5], 461)
                  : at(
                      rail ? 153 : 320,
                      rail ? 414 : 469,
                      rail ? 0.77 : 0.88,
                      tower(c[5], c[2]),
                    )) +
              (rail
                ? train(c, t) +
                  box(-40, 449, 620, 12, c[5]) +
                  box(-40, 461, 620, 4, c[7]) +
                  repeat(10, (i) => box(i * 65, 465, 13, 15, c[5]))
                : "");
  const near = rome
    ? pine(42, 550, 1.09, c[5]) +
      pine(541, 533, 1.21, c[5]) +
      cypress(482, 561, 0.87, c[5]) +
      cypress(510, 570, 0.56, c[6])
    : scene === "river"
      ? pine(492, 479, 1.16, c[5]) + cypress(40, 468, 1.17, c[5])
      : "";
  const boat =
    !land && !park
      ? at(
          116 + (seed % 126) + 145 * t,
          566,
          0.78,
          shape(c[6], "M-65 -10H74L50 7H-45Z") +
            box(-33, -26, 66, 15, c[7]) +
            repeat(5, (i) => box(i * 12 - 27, -24, 6, 10, c[5])) +
            box(-12, -34, 28, 8, c[3]),
        )
      : "";
  const foreground =
    shape(
      c[6],
      "M-50 547Q29 543 74 625Q132 612 164 650Q321 690 394 623Q447 628 507 553L583 529V830H-50Z",
    ) +
    leaves(17, 596, 1.2, c[6]) +
    leaves(492, 617, 0.8, c[6]) +
    leaves(75, 661, 0.54, c[4]) +
    leaves(542, 636, 0.64, c[4]) +
    repeat(9, (i) =>
      dot(
        18 + i * 9,
        624 + 14 * Math.sin(i * 1.9),
        3 + (i % 4),
        i % 3 === 0 ? c[2] : c[3],
      ),
    );
  return (
    sky +
    `<g transform="translate(270 ${video ? 615 : 410}) scale(${push}) translate(-270 -410)">${dot(rome || scene === "london" ? 385 : 175 + (seed % 79) - 39, 321 - 21 * t, 55 + (seed % 24), c[7])}
    <g opacity=".72">${clouds}</g>${scene === "coast" ? "" : landscape}${landmark}${near}${land ? "" : water(c, t, park)}${boat}${flight ? plane : scene === "coach" ? "" : birds}
    ${at(0, video ? 10 * t : 0, 1, foreground)}</g>`
  );
}

function fortress(c: Colors) {
  return (
    box(192, 317, 222, 137, c[3]) +
    box(192, 317, 57, 137, c[4]) +
    box(183, 308, 240, 14, c[5]) +
    repeat(17, (i) => box(185 + i * 14, 298, 9, 13, c[5])) +
    repeat(10, (i) => box(202 + i * 21, 339, 8, 18, c[5], 4)) +
    box(249, 269, 108, 38, c[2]) +
    box(241, 263, 125, 9, c[5]) +
    repeat(5, (i) => box(258 + i * 20, 279, 10, 20, c[5], 5)) +
    shape(
      c[6],
      "M295 263L301 239L280 220Q297 222 302 233Q313 221 325 223L306 241L312 263Z",
    ) +
    dot(304, 231, 5, c[6]) +
    shape(c[5], "M77 474L118 398L222 383H398L493 407L542 482Z") +
    shape(c[4], "M116 410L221 395L236 478H89Z") +
    box(273, 414, 49, 83, c[6], 23) +
    box(-50, 447, 670, 38, c[6]) +
    box(-50, 444, 670, 5, c[7]) +
    repeat(
      9,
      (i) =>
        box(16 + i * 64, 423, 6, 22, c[6]) + dot(19 + i * 64, 423, 6, c[7]),
    )
  );
}
function lane(c: Colors, seed: number) {
  const side = repeat(4, (i) =>
    at(
      196 - i * 74,
      374 - i * 39 + (seed % 19),
      0.57 + i * 0.21,
      box(0, 0, 107, 229, c[2 + (i % 3)]) +
        box(-6, -8, 121, 10, c[5]) +
        repeat(6, (j) =>
          box(
            12 + (j % 3) * 32,
            20 + Math.floor(j / 3) * 54,
            16,
            33,
            (j + seed + i) % 3 ? c[5] : c[7],
            6,
          ),
        ) +
        box(14, 135, 67, 96, c[6], 22) +
        repeat(10, (j) =>
          box(4 + j * 10, 120, 10, 27, j % 2 ? c[7] : c[3], 4),
        ) +
        box(82, 185, 18, 28, c[3]) +
        leaves(91, 184, 0.36, c[5]),
    ),
  );
  return (
    box(-40, 466, 630, 315, c[4]) +
    shape(c[2], "M240 471H300L565 701H-42Z") +
    side +
    '<g transform="translate(540 0) scale(-1 1)">' +
    side +
    "</g>" +
    line(c[5], "M93 284Q252 395 447 284", 2) +
    repeat(11, (i) => dot(93 + i * 35, 289 + 2.2 * i * (10 - i), 5, c[7])) +
    repeat(27, (i) =>
      box(
        212 + ((i * 43) % 115),
        500 + ((i * 23) % 125),
        8 + (i % 6) * 4,
        3,
        c[3],
        1,
      ),
    )
  );
}
function vista(scene: Scene, c: Colors, seed: number) {
  if (scene === "street") return lane(c, seed);
  if (scene === "castle") return fortress(c);
  if (scene === "mountains")
    return (
      shape(c[4], "M-35 430L123 263L200 352L311 221L528 443L580 370V700H-35Z") +
      shape(
        c[7],
        "M231 316L311 221L403 315L334 284L303 320L295 278Z M65 325L123 263L184 333L119 302Z",
      ) +
      shape(c[5], "M-40 390Q282 533 588 404V800H-40Z") +
      repeat(23, (i) =>
        cypress(i * 26, 550 + 25 * Math.sin(i), 0.45 + (i % 4) * 0.15, c[6]),
      )
    );
  if (scene === "coast")
    return (
      shape(
        c[4],
        "M-40 314Q60 312 154 485H-40Z M580 404Q434 383 378 485H580Z",
      ) + pine(45, 388, 0.89, c[5])
    );
  return repeat(11, (i) => {
    const h = 50 + (((seed % 67) + i * 73) % 125);
    return at(
      i * 57 - 29,
      482 - h,
      1,
      box(0, 0, 54, h, c[4 + (i % 2)]) +
        repeat(Math.floor(h / 21) * 3, (j) =>
          box(
            5 + 16 * (j % 3),
            8 + 20 * Math.floor(j / 3),
            8,
            9,
            j % 4 === 0 ? c[7] : c[3],
          ),
        ),
    );
  });
}
