'use strict';

// Fauna autóctona animada, personajes regionales típicos, objetos locales y público vivo 3D
// para eliminar la monotonía y dar identidad real a cada ciudad y región.

function buildActorByTag(tag, b, {T, ell, box, round, pipe, sign}) {
  if (!tag) return null;
  const g = new T.Group();
  const joint = (name, x, y, z) => {
    const bone = new T.Group();
    bone.name = name;
    bone.position.set(x, y, z);
    g.add(bone);
    return bone;
  };
  const ivory = 0xfff3e6, ink = 0x1e2238;
  function eyes(head, x, y, z, angle = 0, scale = 1) {
    for (const side of [-1, 1]) {
      ell(head, side * x, y, z, .088 * scale, .105 * scale, .055 * scale, ivory);
      ell(head, side * x + angle, y + .004, z + .038 * scale, .045 * scale, .058 * scale, .025 * scale, ink);
      ell(head, side * x + angle - .013, y + .030 * scale, z + .052 * scale, .015 * scale, .018 * scale, .012 * scale, 0xffffff, 'light');
    }
  }

  // 1. AVES REGIONALES: Pingüino, Tucán, Guacamayo, Cóndor, Flamenco, Pelícano
  if (['penguin', 'toucan', 'macaw', 'condor', 'flamingo', 'pelican'].includes(tag)) {
    const penguin = tag === 'penguin', flamingo = tag === 'flamingo', condor = tag === 'condor', pelican = tag === 'pelican';
    const plumage = penguin ? 0x1f2b48 : tag === 'toucan' ? 0x192030 : tag === 'macaw' ? 0xd92b4b :
      condor ? 0x262936 : flamingo ? 0xff6f9c : 0xf3f5f8;
    const belly = penguin ? ivory : tag === 'toucan' ? 0xffd43b : tag === 'macaw' ? 0xffb703 :
      condor ? 0x3b3f52 : flamingo ? 0xff9ebb : 0xdbe4ee;
    const legH = flamingo ? .62 : condor ? .22 : .12;
    const bodyY = flamingo ? .86 : condor ? .56 : penguin ? .39 : .44;
    for (const side of [-1, 1]) {
      if (flamingo) {
        pipe(g, side * .11, .34, .02, .032, .64, 0xf28482);
        ell(g, side * .11, .04, .09, .08, .035, .14, 0xe76f51);
      } else {
        ell(g, side * .15, .062, .16, .11, .062, .22, penguin || pelican ? 0xff9f1c : 0x485e76);
      }
    }
    ell(g, 0, bodyY, 0, condor ? .40 : .33, flamingo ? .28 : .40, flamingo ? .36 : .30, plumage);
    ell(g, 0, bodyY - .02, .14, .25, flamingo ? .22 : .31, .18, belly);
    if (condor) {
      // Collar blanco de peluche del cóndor andino
      ell(g, 0, bodyY + .24, .06, .30, .09, .27, 0xf8fafc);
    }
    for (const side of [-1, 1]) {
      const limb = joint(side < 0 ? 'limb-left' : 'limb-right', side * (condor ? .34 : .24), bodyY + .08, -.01);
      const wingW = condor ? .48 : flamingo ? .22 : .17;
      const wingH = condor ? .16 : .29;
      ell(limb, side * (condor ? .34 : .12), condor ? .02 : -.12, -.02, wingW, wingH, condor ? .26 : .095,
        tag === 'macaw' ? 0x1d7dfa : flamingo ? 0xff4d88 : pelican ? 0xcbd5e1 : plumage);
      if (tag === 'macaw') {
        ell(limb, side * .21, -.22, -.05, .14, .18, .065, 0xfacc15);
        ell(limb, side * .25, -.30, -.07, .10, .14, .05, 0x16a34a);
      } else if (condor) {
        for (let f = 0; f < 3; f++) box(limb, side * (.66 + f * .07), .01 - f * .02, -.04 + f * .06, .18, .035, .07, 0x111827);
      }
    }
    if (flamingo) {
      pipe(g, 0, 1.20, .14, .058, .54, 0xff7aa8);
    }
    const headY = flamingo ? 1.48 : condor ? .92 : .73;
    const head = joint('actor-head', 0, headY, flamingo ? .22 : .05);
    ell(head, 0, 0, .01, condor ? .21 : .24, .22, .21, condor ? 0x9f4a54 : plumage);
    eyes(head, .102, .04, .182, 0, flamingo ? .88 : 1);
    if (tag === 'toucan') {
      const bk = ell(head, .04, -.04, .34, .13, .11, .34, 0xff8800);
      bk.rotation.y = .14;
      ell(head, .06, -.04, .56, .065, .06, .09, 0x111827);
    } else if (pelican) {
      ell(head, 0, -.05, .34, .11, .06, .32, 0xfbbf24);
      ell(head, 0, -.15, .31, .13, .13, .26, 0xf59e0b);
      ell(head, 0, .20, 0, .22, .08, .22, 0x1d4ed8); // gorra marinera
    } else if (flamingo) {
      ell(head, 0, -.05, .24, .08, .07, .18, 0xffe5ec);
      const tip = ell(head, 0, -.13, .33, .065, .08, .12, 0x181825);
      tip.rotation.x = .5;
    } else {
      ell(head, 0, -.05, .22, penguin ? .09 : .13, .08, penguin ? .15 : .22, 0xffae34);
    }
    if (tag === 'macaw') {
      ell(head, 0, .20, -.01, .048, .16, .06, 0xef4444);
      box(g, 0, .18, -.28, .14, .06, .46, 0x2563eb);
    }

  // 2. CARPINCHO CON MATE (Capybara), TATÚ CARRETA (Armadillo), RANA, TORTUGA, DRAGÓN GAUDÍ, MONO
  } else if (['capybara', 'armadillo', 'turtle', 'frog', 'dragon', 'monkey'].includes(tag)) {
    if (tag === 'capybara') {
      const fur = 0x9c6644, muzzle = 0x7f4f24;
      ell(g, 0, .44, -.06, .44, .36, .66, fur);
      for (const side of [-1, 1]) {
        const leg = joint(side < 0 ? 'limb-left' : 'limb-right', side * .27, .22, .24);
        pipe(leg, 0, -.08, 0, .09, .24, muzzle);
        pipe(g, side * .28, .16, -.38, .095, .26, muzzle);
      }
      const head = joint('actor-head', 0, .66, .44);
      round(head, 0, 0, .08, .44, .38, .50, .14, fur);
      round(head, 0, -.03, .28, .34, .28, .22, .08, muzzle);
      eyes(head, .17, .09, .18, 0, .78);
      for (const side of [-1, 1]) {
        ell(head, side * .18, .20, -.06, .06, .08, .05, muzzle);
        ell(head, side * .08, .02, .39, .03, .04, .02, ink);
      }
      // Matecito verde con bombilla plateada equilibrado en la cabeza del carpincho
      pipe(head, 0, .26, .02, .11, .14, 0x2d6a4f);
      pipe(head, 0, .33, .02, .115, .035, 0xd4a373);
      const bomb = pipe(head, .05, .42, .04, .018, .18, 0xe2e8f0, 'y', 'metal');
      bomb.rotation.z = -.38;
      // Naranja/mandarina adicional al lomo
      ell(g, 0, .82, -.12, .11, .10, .11, 0xff8800);
    } else if (tag === 'armadillo') {
      const shell = 0x8d7b68, band = 0xb8a38e;
      ell(g, 0, .38, -.05, .46, .36, .62, shell, 'metal');
      for (let k = -2; k <= 2; k++) {
        const ring = pipe(g, 0, .40, k * .14, .45 - Math.abs(k) * .04, .07, k % 2 ? band : 0x6c5ce7 === 0 ? shell : 0x6f5e4d, 'z');
        ring.scale.y = .78;
      }
      const head = joint('actor-head', 0, .34, .56);
      const snout = new T.Mesh(new T.ConeGeometry(.18, .48, 10), new T.MeshStandardMaterial({color: band, roughness: .5}));
      snout.rotation.x = Math.PI / 2; snout.position.set(0, 0, .16); head.add(snout);
      eyes(head, .11, .06, .08, 0, .72);
      for (const side of [-1, 1]) {
        ell(head, side * .12, .19, -.05, .055, .15, .04, band);
        const leg = joint(side < 0 ? 'limb-left' : 'limb-right', side * .30, .16, .20);
        ell(leg, 0, -.06, 0, .09, .13, .12, 0x5c4d3c);
      }
      pipe(g, 0, .20, -.76, .07, .46, band, 'z');
    } else if (tag === 'turtle') {
      ell(g, 0, .36, 0, .58, .32, .68, 0x2d6a4f, 'metal');
      ell(g, 0, .22, 0, .62, .10, .72, 0xd8f3dc);
      for (let k = -1; k <= 1; k++) box(g, k * .24, .52, 0, .18, .08, .46, 0x52b788);
      const head = joint('actor-head', 0, .38, .66);
      ell(head, 0, .04, .12, .19, .18, .24, 0x74c69d);
      eyes(head, .11, .08, .26, 0, .82);
      for (const side of [-1, 1]) {
        const fin = joint(side < 0 ? 'limb-left' : 'limb-right', side * .54, .22, .22);
        ell(fin, side * .18, -.03, .05, .26, .06, .15, 0x52b788);
      }
    } else if (tag === 'frog') {
      const green = 0x38b000;
      ell(g, 0, .34, -.04, .40, .30, .46, green);
      ell(g, 0, .26, .10, .31, .20, .34, 0xd9ed92);
      const head = joint('actor-head', 0, .52, .22);
      ell(head, 0, 0, .08, .36, .22, .32, green);
      for (const side of [-1, 1]) {
        ell(head, side * .22, .16, .14, .12, .13, .11, 0xff2a55, 'light');
        ell(head, side * .24, .16, .22, .045, .08, .03, ink);
        const leg = joint(side < 0 ? 'limb-left' : 'limb-right', side * .38, .22, -.12);
        ell(leg, side * .08, -.12, .14, .14, .10, .26, 0xff7b00);
      }
    } else if (tag === 'monkey') {
      const brown = 0x7f4f24, face = 0xf3d5b5;
      ell(g, 0, .48, 0, .28, .36, .25, brown);
      ell(g, 0, .45, .11, .20, .26, .15, face);
      const head = joint('actor-head', 0, .86, .05);
      ell(head, 0, 0, 0, .25, .24, .23, brown);
      ell(head, 0, -.03, .11, .20, .18, .15, face);
      eyes(head, .09, .03, .21, 0, .85);
      for (const side of [-1, 1]) {
        ell(head, side * .25, .02, 0, .08, .10, .05, face);
        const arm = joint(side < 0 ? 'limb-left' : 'limb-right', side * .26, .66, .04);
        pipe(arm, side * .08, -.18, .08, .065, .36, brown);
        if (side === 1) ell(arm, .14, -.34, .22, .07, .18, .08, 0xfacc15); // banana
        pipe(g, side * .14, .16, .04, .07, .28, brown);
      }
      const tail = pipe(g, .18, .55, -.34, .045, .58, brown); tail.rotation.x = -.7;
    } else {
      // Dragón / Salamandra mosaico trencadís (Barcelona)
      const cols = [0x06b6d4, 0xf97316, 0xec4899, 0xfacc15, 0x22c55e];
      for (let k = 0; k < 7; k++) {
        ell(g, Math.sin(k * .6) * .16, .26 + (k < 3 ? .06 : 0), .42 - k * .22, .34 - k * .03, .22, .24, cols[k % cols.length], 'metal');
        box(g, Math.sin(k * .6) * .16, .46, .42 - k * .22, .09, .14, .11, cols[(k + 2) % cols.length], 'light');
      }
      const head = joint('actor-head', 0, .42, .68);
      round(head, 0, 0, .12, .46, .28, .44, .10, 0x2563eb, 'metal');
      eyes(head, .16, .10, .26, 0, .9);
      for (const side of [-1, 1]) {
        const leg = joint(side < 0 ? 'limb-left' : 'limb-right', side * .38, .18, .25);
        ell(leg, side * .10, -.06, 0, .14, .12, .18, 0xf97316);
      }
    }

  // 3. YACARÉ / CAIMÁN / IGUANA / TIBURÓN / VÍBORA
  } else if (['caiman', 'iguana', 'shark', 'snake'].includes(tag)) {
    if (tag === 'shark') {
      ell(g, 0, .34, .02, .53, .37, .92, 0x3b82f6, 'metal');
      ell(g, 0, .26, .30, .48, .24, .62, 0xe2e8f0);
      const fin = new T.Mesh(new T.ConeGeometry(.33, .72, 6), new T.MeshStandardMaterial({color: 0x1d4ed8, roughness: .35}));
      fin.position.set(0, .77, -.22); fin.rotation.x = -.40; g.add(fin);
      const tail = joint('actor-head', 0, .35, -.70);
      ell(tail, 0, .18, -.28, .14, .40, .24, 0x2563eb);
      for (const side of [-1, 1]) {
        ell(g, side * .34, .42, .57, .04, .045, .05, ink);
        const limb = joint(side < 0 ? 'limb-left' : 'limb-right', side * .35, .30, .01);
        const wing = ell(limb, side * .20, -.04, 0, .32, .07, .24, 0x2563eb); wing.rotation.z = side * -.22;
      }
      // Corona de espuma marina
      for (let s = -2; s <= 2; s++) ell(g, s * .24, .09, .78 - Math.abs(s) * .12, .16, .09, .14, 0xffffff, 'light');
    } else if (tag === 'snake') {
      for (let i = 0; i < 9; i++) {
        const jx = Math.sin(i * .7) * .56;
        ell(g, jx, .13, -i * .11, .21 - i * .011, .11, .21, i % 2 ? 0x2d6a4f : 0xd9ed92);
      }
      const head = joint('actor-head', 0, .24, .22);
      ell(head, 0, .07, .10, .23, .14, .28, 0x40916c);
      eyes(head, .115, .11, .26);
      box(head, 0, .045, .42, .03, .012, .16, 0xff4d6d, 'light');
    } else {
      // Yacaré / Caimán / Iguana verde
      const green = tag === 'iguana' ? 0x4ade80 : 0x3f6212;
      const ridge = tag === 'iguana' ? 0xfacc15 : 0xa3e635;
      for (let k = 0; k < 6; k++) {
        const z = .24 - k * .26, r = .36 - k * .045;
        ell(g, Math.sin(k * .5) * .08, .24, z, r, .20 - k * .02, .26, green);
        box(g, Math.sin(k * .5) * .08, .42 - k * .02, z, .06, .13, .11, ridge);
      }
      const head = joint('actor-head', 0, .28, .54);
      round(head, 0, .02, .20, .38, .18, .56, .07, green);
      round(head, 0, -.07, .20, .34, .09, .50, .04, 0xd9f99d);
      // Dientes blancos para yacaré o papada naranja para iguana
      if (tag === 'caiman') {
        for (let t = -2; t <= 2; t++) box(head, t * .07, -.03, .44, .03, .05, .03, 0xffffff);
      } else {
        ell(head, 0, -.14, .16, .05, .14, .18, 0xf97316);
      }
      eyes(head, .14, .13, .12, 0, .82);
      for (const side of [-1, 1]) {
        const leg = joint(side < 0 ? 'limb-left' : 'limb-right', side * .36, .16, .18);
        ell(leg, side * .08, -.06, 0, .13, .10, .18, green);
        ell(g, side * .34, .12, -.34, .13, .10, .18, green);
      }
    }

  // 4. MAMÍFEROS GRANDES: Lobo marino, Llama/Alpaca, Coyote, Vaca, Toro, Búfalo, Oso Polar, Reno, San Bernardo
  } else if (['seal', 'llama', 'coyote', 'bison', 'bull', 'cow', 'polarbear', 'reindeer', 'saintbernard'].includes(tag)) {
    const seal = tag === 'seal', llama = tag === 'llama', polar = tag === 'polarbear', deer = tag === 'reindeer', dog = tag === 'saintbernard';
    const hoof = ['bull', 'bison', 'cow', 'reindeer'].includes(tag);
    const hide = seal ? 0x64748b : llama ? 0xf5ebe0 : tag === 'coyote' ? 0xb07d56 : tag === 'cow' ? 0xf8fafc :
      polar ? 0xf1f5f9 : deer ? 0x8d5b4c : dog ? 0xd97706 : tag === 'bull' ? 0x292524 : 0x5c3a21;
    const torsoY = seal ? .46 : dog || tag === 'coyote' ? .70 : .88;
    ell(g, 0, torsoY, -.30, hoof || polar ? .68 : .48, polar ? .54 : .47, .84, hide);
    ell(g, 0, torsoY + .06, .20, tag === 'bison' || polar ? .58 : .46, tag === 'bison' ? .58 : .46, .54, tag === 'bison' ? 0x3f2718 : hide);
    if (tag === 'cow') {
      ell(g, -.36, 1.06, -.46, .31, .23, .39, 0x1e293b);
      ell(g, .39, .99, .04, .25, .23, .32, 0x1e293b);
      ell(g, 0, .62, .42, .12, .14, .10, 0xfbbf24, 'metal'); // cencerro dorado
    }
    if (llama) {
      // Manta aguayo andina multicolor sobre el lomo
      box(g, 0, 1.12, -.16, .92, .34, .78, 0xe11d48);
      box(g, 0, 1.14, -.16, .94, .12, .56, 0xfacc15);
      box(g, 0, 1.15, -.16, .95, .05, .32, 0x06b6d4);
    }
    if (polar) {
      // Bufanda roja invernal
      pipe(g, 0, 1.02, .34, .44, .16, 0xef4444);
    }
    if (dog) {
      ell(g, 0, .74, -.18, .48, .30, .52, 0xffffff);
      // Barrilito alpino de rescate/chocolate en el collar
      pipe(g, 0, .52, .48, .14, .28, 0x92400e, 'x', 'metal');
    }
    if (!seal) {
      for (const side of [-1, 1]) {
        const leg = joint(side < 0 ? 'limb-left' : 'limb-right', side * .32, torsoY - .24, .30);
        pipe(leg, 0, -.24, 0, polar ? .14 : .105, .48, dog ? 0xffffff : hide);
        ell(leg, 0, -.50, .04, .14, .09, .17, polar ? 0xcbd5e1 : ink);
        pipe(g, side * .32, .34, -.74, polar ? .13 : .095, .56, dog ? 0xffffff : hide);
      }
    } else {
      for (const side of [-1, 1]) ell(g, side * .48, .17, .20, .32, .12, .27, hide);
      // Pelota playera equilibrada en la nariz de algunos lobos marinos
    }
    if (llama || deer) ell(g, 0, 1.32, .36, .23, .54, .24, hide);
    const head = joint('actor-head', 0, llama || deer ? 1.72 : seal ? .74 : polar ? 1.28 : dog ? 1.05 : 1.24, .40);
    ell(head, 0, .04, .10, hoof || polar ? .42 : .32, .32, .34, hide);
    ell(head, 0, -.09, .34, hoof ? .34 : .25, .17, .23, polar ? 0xe2e8f0 : tag === 'cow' ? 0xfda4af : 0xc29477);
    eyes(head, hoof || polar ? .19 : .145, .12, .36);
    ell(head, 0, -.06, .53, .12, .07, .06, deer ? 0xef4444 : ink, deer ? 'light' : undefined);
    for (const side of [-1, 1]) {
      const ear = ell(head, side * .25, .31, .06, .085, llama ? .32 : polar ? .11 : .17, .07, hide);
      ear.rotation.z = side * -.45;
      if (llama) ell(head, side * .33, .44, .06, .065, .065, .065, side < 0 ? 0xf43f5e : 0x06b6d4, 'light'); // borlas andinas
      if (tag === 'bull' || tag === 'bison' || tag === 'cow') {
        const span = tag === 'bull' ? .46 : .36;
        const horn = ell(head, side * span, .34, .08, tag === 'bull' ? .28 : .20, .07, .09, ivory);
        horn.rotation.z = side * .52;
      }
      if (deer) {
        // Astas ramificadas de reno siberiano
        pipe(head, side * .26, .48, .02, .035, .48, 0xd6ccc2).rotation.z = side * -.38;
        pipe(head, side * .42, .62, .06, .028, .26, 0xd6ccc2).rotation.z = side * -.85;
        pipe(head, side * .32, .56, .14, .025, .22, 0xd6ccc2).rotation.x = .55;
      }
      if (seal) for (let j = 0; j < 3; j++) {
        const w = box(head, side * .24, -.10 + j * .04, .46, .23, .012, .013, 0xf1f5f9);
        w.rotation.z = side * (j - 1) * .21;
      }
    }

  // 5. OBJETOS REGIONALES BAJOS (kind 0 alternativos: canastos, barricas, tacos, fichas, muñecos, cofres)
  } else if (['barrels', 'tacos', 'terere', 'slotchips', 'matryoshka', 'cannonchest', 'flowerbasket', 'hydrant'].includes(tag)) {
    round(g, 0, .14, 0, 2.28, .22, .94, .07, 0x2b2540);
    if (tag === 'barrels') {
      for (const x of [-.68, 0, .68]) {
        pipe(g, x, .52, 0, .28, .58, 0x92400e);
        for (const y of [.36, .68]) pipe(g, x, y, 0, .295, .045, 0x475569, 'y', 'metal');
        ell(g, x, .86, 0, .18, .12, .18, 0x7e22ce); // racimos de uva
      }
    } else if (tag === 'tacos') {
      box(g, 0, .52, 0, 1.95, .56, .74, 0xf97316);
      pipe(g, -.45, .98, 0, .16, .42, 0xdc2626); // trompo al pastor
      ell(g, -.45, 1.23, 0, .14, .07, .14, 0xfacc15); // piña arriba
      for (const x of [.18, .58]) ell(g, x, .86, .05, .17, .10, .15, 0xfde047);
      sign(g, 'TACOS 2×1', 0, .52, .40, 1.56, .28, 0xfffbeb, 0x991b1b);
    } else if (tag === 'terere') {
      // Termo forrado gigante + guampa con bombilla + canasto de chipas
      pipe(g, -.58, .60, 0, .25, .74, 0x16a34a, 'y', 'metal');
      pipe(g, -.58, 1.00, 0, .16, .12, 0xef4444);
      pipe(g, .05, .48, .05, .16, .38, 0x92400e);
      pipe(g, .12, .76, .05, .022, .30, 0xe2e8f0, 'y', 'metal').rotation.z = -.32;
      ell(g, .68, .44, 0, .30, .20, .28, 0xd97706);
      for (const dx of [.56, .68, .80]) ell(g, dx, .60, 0, .09, .07, .09, 0xfbbf24);
      sign(g, 'TERERÉ & CHIPA', 0, .20, .50, 1.78, .25, 0xfffbeb, 0x1e3a8a);
    } else if (tag === 'slotchips') {
      const cols = [0xef4444, 0x10b981, 0xf59e0b];
      for (const [k, x] of [-.72, 0, .72].entries()) {
        const chip = joint(k === 0 ? 'limb-left' : k === 2 ? 'limb-right' : 'actor-head', x, .58, 0);
        pipe(chip, 0, 0, 0, .33, .12, cols[k], 'z', 'metal');
        pipe(chip, 0, 0, .01, .21, .13, 0xffffff, 'z', 'light');
      }
    } else if (tag === 'matryoshka') {
      const cols = [0xe11d48, 0x2563eb, 0x16a34a];
      for (const [k, x] of [-.70, 0, .70].entries()) {
        const s = 1 - Math.abs(k - 1) * .14;
        ell(g, x, .44 * s, 0, .26 * s, .32 * s, .25 * s, cols[k]);
        ell(g, x, .74 * s, 0, .19 * s, .20 * s, .18 * s, cols[k]);
        ell(g, x, .74 * s, .08, .13 * s, .13 * s, .12 * s, 0xfde2c4);
      }
    } else if (tag === 'cannonchest') {
      round(g, -.42, .48, 0, .86, .52, .62, .08, 0x92400e, 'metal');
      box(g, -.42, .50, .32, .18, .18, .05, 0xfacc15, 'light');
      for (const x of [.34, .74]) ell(g, x, .38, 0, .20, .20, .20, 0x1f2937, 'metal');
    } else if (tag === 'hydrant') {
      for (const x of [-.72, .72]) {
        pipe(g, x, .52, 0, .16, .64, 0xdc2626, 'y', 'metal');
        ell(g, x, .86, 0, .17, .12, .17, 0xef4444, 'metal');
      }
      round(g, 0, .48, 0, .72, .48, .26, .05, 0xfacc15, 'metal');
      sign(g, 'TAXI VIP', 0, .48, .15, .64, .22, 0x111827, 0xfacc15);
    } else {
      // Canastas gigantes de flores (Medellín / Antigua / Primavera)
      for (const [k, x] of [-.68, 0, .68].entries()) {
        pipe(g, x, .38, 0, .24, .34, 0xb45309);
        for (let f = 0; f < 5; f++) {
          const a = f * 1.25;
          ell(g, x + Math.cos(a) * .13, .62, Math.sin(a) * .13, .12, .10, .12, [0xf43f5e, 0xfacc15, 0xa855f7, 0x38bdf8, 0xfb923c][(f + k) % 5], 'light');
        }
      }
    }

  // 6. PERSONAJES HUMANOS REGIONALES Y AGENTES VIALES
  } else {
    const isZorro = tag === 'officer' || tag === 'marshal';
    const palettes = {
      officer:   {coat: 0x475569, skirt: 0, skin: 0xd4a373, hat: 0x1e293b, badge: 'ZORRO'},
      marshal:   {coat: 0x1d4ed8, skirt: 0, skin: 0xd4a373, hat: 0x1e3a8a, badge: 'CONTROL'},
      conductor: {coat: 0x312e81, skirt: 0, skin: 0xf3d5b5, hat: 0x475569, badge: 'SIBERIA'},
      oxygen:    {coat: 0xea580c, skirt: 0, skin: 0xd4a373, hat: 0xfacc15, badge: 'AUXILIO O₂'},
      chipera:   {coat: 0xffffff, skirt: 0xe11d48, skin: 0xd4a373, hat: 0xf59e0b, badge: 'CHIPA'},
      cebador:   {coat: 0x38bdf8, skirt: 0, skin: 0xe6b89c, hat: 0x1e293b, badge: 'MATE LISTO'},
      samba:     {coat: 0xfacc15, skirt: 0xec4899, skin: 0xc68642, hat: 0x06b6d4, badge: 'CARNAVAL'},
      mariachi:  {coat: 0x18181b, skirt: 0, skin: 0xd4a373, hat: 0x18181b, badge: 'MARIACHI'},
      silletero: {coat: 0xfef3c7, skirt: 0, skin: 0xd4a373, hat: 0xfde68a, badge: 'FERIA FLORES'},
      palenquera:{coat: 0xfacc15, skirt: 0x2563eb, skin: 0x6f4518, hat: 0xef4444, badge: 'FRUTA FRESCA'},
      cholita:   {coat: 0xd946ef, skirt: 0x0ea5e9, skin: 0xc68642, hat: 0x451a03, badge: 'ALTIPLANO'},
      cowboy:    {coat: 0x92400e, skirt: 0, skin: 0xe6b89c, hat: 0xd6ccc2, badge: 'RANCHO'},
      jazz:      {coat: 0x312e81, skirt: 0, skin: 0x6f4518, hat: 0xfacc15, badge: 'JAZZ CLUB'},
      showman:   {coat: 0xf8fafc, skirt: 0, skin: 0xe6b89c, hat: 0xfacc15, badge: 'SHOW VIP'}
    };
    const p = palettes[tag] || palettes.officer;
    for (const side of [-1, 1]) {
      pipe(g, side * .22, .36, .04, .128, .62, p.skirt ? p.skin : 0x1e293b);
      ell(g, side * .22, .09, .15, .18, .08, .24, ink);
    }
    if (p.skirt) {
      const sk = new T.Mesh(new T.ConeGeometry(.68, .72, 14), new T.MeshStandardMaterial({color: p.skirt, roughness: .45}));
      sk.position.set(0, .62, 0); g.add(sk);
      if (tag === 'palenquera') {
        const sk2 = new T.Mesh(new T.ConeGeometry(.58, .44, 14), new T.MeshStandardMaterial({color: 0xef4444, roughness: .45}));
        sk2.position.set(0, .78, 0); g.add(sk2);
      }
    }
    round(g, 0, 1.04, 0, .96, .82, .58, .20, p.coat);
    if (isZorro) {
      box(g, 0, 1.05, .30, .80, .54, .035, 0xb9ff46, 'light');
      box(g, 0, 1.05, .32, .80, .09, .02, 0xffffff, 'light');
    } else if (tag === 'cebador') {
      box(g, -.20, 1.05, .30, .16, .74, .03, 0xffffff);
      box(g, .20, 1.05, .30, .16, .74, .03, 0xffffff);
    } else if (tag === 'mariachi') {
      for (let y = .80; y <= 1.28; y += .16) {
        for (const side of [-1, 1]) ell(g, side * .28, y, .30, .035, .035, .02, 0xfacc15, 'light');
      }
      box(g, 0, 1.34, .30, .24, .14, .04, 0xef4444); // moño rojo
    } else if (tag === 'silletero') {
      // Gran silleta redonda repleta de flores detrás de la espalda
      pipe(g, 0, 1.35, -.34, .92, .12, 0x16a34a, 'z');
      const fCols = [0xf43f5e, 0xfacc15, 0xa855f7, 0x38bdf8, 0xffffff, 0xfb923c];
      for (let ring = 0; ring < 10; ring++) {
        const a = ring * Math.PI * .2;
        ell(g, Math.cos(a) * .66, 1.35 + Math.sin(a) * .66, -.27, .17, .17, .09, fCols[ring % fCols.length], 'light');
      }
      ell(g, 0, 1.35, -.25, .28, .28, .10, 0xfacc15, 'light');
    } else if (tag === 'samba') {
      // Resplandor gigante de plumas de carnaval detrás
      const fCols = [0xec4899, 0x06b6d4, 0xfacc15, 0x22c55e, 0xa855f7];
      for (let k = -4; k <= 4; k++) {
        const a = k * .28;
        const plume = ell(g, Math.sin(a) * .95, 1.45 + Math.cos(a) * .72, -.26, .13, .48, .06, fCols[(k + 5) % 5], 'light');
        plume.rotation.z = -a;
      }
    } else if (tag === 'oxygen') {
      for (const side of [-1, 1]) pipe(g, side * .22, 1.12, -.34, .13, .66, 0x38bdf8, 'y', 'metal');
    }

    for (const side of [-1, 1]) {
      const limb = joint(side < 0 ? 'limb-left' : 'limb-right', side * .48, 1.28, .05);
      ell(limb, side * .085, -.24, .075, .13, .29, .13, p.coat);
      ell(limb, side * .14, -.46, .18, .13, .12, .12, p.skin);
      if (isZorro && side === 1) {
        pipe(limb, .16, -.54, .30, .028, .34, 0xeeeeee);
        ell(limb, .16, -.72, .32, .17, .17, .04, 0xff3b4e, 'light');
      } else if (tag === 'cebador' && side === -1) {
        pipe(limb, -.12, -.38, .22, .09, .34, 0xdc2626, 'y', 'metal'); // termo bajo el brazo
      } else if (tag === 'cebador' && side === 1) {
        pipe(limb, .14, -.44, .28, .08, .12, 0x78350f); // mate
      } else if (tag === 'mariachi' && side === 1) {
        pipe(limb, .15, -.42, .42, .045, .42, 0xfacc15, 'z', 'metal'); // trompeta dorada
        ell(limb, .15, -.42, .64, .13, .13, .06, 0xfacc15, 'metal');
      } else if (tag === 'jazz' && side === 1) {
        pipe(limb, .12, -.46, .34, .055, .44, 0xfacc15, 'y', 'metal'); // saxofón
        ell(limb, .16, -.62, .44, .12, .12, .10, 0xfde047, 'metal');
      } else if (tag === 'cowboy' && side === 1) {
        const lasso = new T.Mesh(new T.TorusGeometry(.36, .025, 8, 20), new T.MeshStandardMaterial({color: 0xfef08a}));
        lasso.rotation.x = Math.PI / 2; lasso.position.set(.20, .38, .10); limb.add(lasso);
      }
    }

    const head = joint('actor-head', 0, 1.60, .065);
    ell(head, 0, .08, 0, .31, .32, .28, p.skin);
    eyes(head, .118, .10, .265);
    ell(head, 0, .02, .30, .07, .075, .07, p.skin);
    ell(head, 0, -.075, .275, .12, .036, .04, 0x824b53);

    // Sombreros, canastos y tocados típicos en la cabeza
    if (tag === 'chipera') {
      pipe(head, 0, .44, 0, .36, .24, 0xd97706); // canasto de mimbre
      for (const dx of [-.18, 0, .18]) for (const dz of [-.12, .12]) {
        ell(head, dx, .60, dz, .11, .07, .10, 0xfbbf24); // chipas doradas
      }
    } else if (tag === 'palenquera') {
      pipe(head, 0, .42, 0, .38, .16, 0xe2e8f0, 'y', 'metal');
      ell(head, -.14, .55, .04, .15, .13, .14, 0x16a34a); // sandía
      ell(head, .14, .56, -.02, .13, .16, .13, 0xfacc15); // piña
      ell(head, 0, .54, .16, .14, .09, .08, 0xf97316); // papaya
    } else if (tag === 'mariachi' || tag === 'cowboy' || tag === 'silletero') {
      const brim = tag === 'mariachi' ? .64 : .48;
      pipe(head, 0, .28, 0, brim, .045, p.hat);
      ell(head, 0, .40, 0, .26, .18, .26, p.hat);
      if (tag === 'mariachi') pipe(head, 0, .31, 0, brim - .03, .03, 0xfacc15, 'y', 'light');
    } else if (tag === 'cholita') {
      pipe(head, 0, .30, 0, .34, .04, p.hat);
      ell(head, 0, .42, 0, .22, .17, .22, p.hat); // bombín paceño
      for (const side of [-1, 1]) pipe(head, side * .26, -.08, -.04, .045, .42, 0x18181b); // trenzas
    } else if (tag === 'conductor') {
      round(head, 0, .32, 0, .66, .28, .58, .09, 0x475569); // ushanka rusa
      ell(head, 0, .34, .30, .06, .06, .03, 0xef4444, 'light');
    } else if (tag === 'samba') {
      for (let k = -2; k <= 2; k++) ell(head, k * .11, .46 + Math.cos(k * .5) * .10, .06, .06, .24, .04, k % 2 ? 0xfacc15 : 0x06b6d4, 'light');
    } else {
      ell(head, 0, .31, 0, .38, .13, .34, p.hat);
      ell(head, 0, .23, .25, .29, .04, .18, p.hat);
    }

    const badge = isZorro ? (b?.zorroClip === 'jaque-caminera' ? 'CAMINERA' : b?.zorroClip === 'jaque-radar' ? 'RADAR' : p.badge) : p.badge;
    sign(g, badge, 0, 1.08, .35, .58, .19, ivory, ink);
  }
  g.userData.actor = tag;
  return g;
}

function livingObstacle(b, kind, kit, useAlt = false) {
  const tag = kind === 0 ? (useAlt ? (b.altLowActor || b.lowActor) : b.lowActor) :
              kind === 2 ? (useAlt ? (b.altTallActor || b.tallActor) : b.tallActor) : null;
  return buildActorByTag(tag, b, kit);
}

// Público vivo 3D con camiseta y banderín de los colores de cada ciudad/país
function buildRoadsideSpectator(colors, {T, ell, box, round, pipe}) {
  const g = new T.Group();
  const [c1, c2, skin] = colors;
  for (const side of [-1, 1]) pipe(g, side * .14, .22, 0, .08, .38, 0x1e293b);
  round(g, 0, .66, 0, .54, .52, .34, .12, c1);
  box(g, 0, .66, .175, .20, .50, .02, c2, 'light');
  const head = new T.Group(); head.name = 'actor-head'; head.position.set(0, 1.06, 0); g.add(head);
  ell(head, 0, 0, 0, .20, .21, .19, skin || 0xd4a373);
  ell(head, 0, .16, 0, .22, .09, .21, c2);
  for (const side of [-1, 1]) {
    const arm = new T.Group(); arm.name = side < 0 ? 'limb-left' : 'limb-right';
    arm.position.set(side * .30, .86, 0); g.add(arm);
    pipe(arm, side * .08, .20, 0, .065, .36, c1);
    if (side === 1) {
      pipe(arm, .10, .48, 0, .022, .52, 0xf8fafc);
      box(arm, .32, .62, 0, .42, .26, .03, c1, 'light');
      box(arm, .32, .62, .02, .42, .09, .02, c2, 'light');
    }
  }
  g.userData.actor = 'fan';
  return g;
}

function animateLivingObstacle(model, time, phase) {
  const tag = model?.userData?.actor;
  if (!tag) return 0;
  const fast = ['penguin', 'monkey', 'frog', 'samba', 'fan'].includes(tag);
  const angle = time * (fast ? 11.5 : 8.5) + phase;
  const l = model.getObjectByName('limb-left'), r = model.getObjectByName('limb-right'), head = model.getObjectByName('actor-head');
  const flight = ['macaw', 'toucan', 'condor', 'shark', 'pelican'].includes(tag);
  if (tag === 'fan') {
    if (l) l.rotation.z = -.45 + Math.sin(angle * 1.3) * .45;
    if (r) r.rotation.z = .45 - Math.sin(angle * 1.3) * .55;
    if (head) head.rotation.y = Math.sin(angle * .6) * .25;
    return Math.abs(Math.sin(angle)) * .16;
  }
  if (tag === 'slotchips') {
    if (l) l.rotation.y = time * 4 + phase;
    if (r) r.rotation.y = -time * 4 + phase;
    if (head) head.rotation.y = time * 5 + phase;
    return 0;
  }
  if (l) l.rotation.z = Math.sin(angle) * (flight ? .52 : .35);
  if (r) r.rotation.z = ['officer', 'marshal', 'chipera', 'samba', 'cowboy'].includes(tag) ?
    .48 + Math.sin(angle * 1.4) * .32 : -Math.sin(angle) * (flight ? .52 : .35);
  if (head) head.rotation.y = Math.sin(angle * .42) * .24;
  model.rotation.z = Math.sin(angle) * (tag === 'samba' ? .09 : .042);
  return flight ? Math.max(0, Math.sin(angle * .65)) * (tag === 'condor' ? .62 : tag === 'shark' ? .48 : .34) :
    tag === 'frog' ? Math.max(0, Math.sin(angle * .85)) * .38 : Math.abs(Math.sin(angle)) * .062;
}

function roadBike({T, ell, box, round, pipe}) {
  const g = new T.Group(), rubber = 0x242238, body = 0xe11d48;
  for (const z of [-.71, .66]) {
    pipe(g, 0, .32, z, .31, .23, rubber, 'x', 'rubber');
    pipe(g, 0, .32, z, .15, .25, 0x94a3b8, 'x', 'metal');
  }
  round(g, 0, .53, 0, .51, .30, 1.00, .09, body, 'metal');
  // Caja de reparto/encomienda detrás del asiento para darle sabor latinoamericano real
  round(g, 0, .86, -.52, .54, .44, .48, .06, 0xfacc15);
  pipe(g, 0, .63, .53, .087, .61, 0x94a9c2);
  ell(g, 0, .64, .54, .15, .16, .11, 0xffedb9, 'light');
  box(g, 0, .89, .39, .64, .052, .084, 0x505066);
  ell(g, 0, .98, -.06, .26, .34, .23, 0x2563eb);
  const head = new T.Group(); head.name = 'actor-head'; head.position.set(0, 1.28, .02); g.add(head);
  ell(head, 0, 0, 0, .26, .255, .23, 0x1e293b);
  ell(head, 0, -.04, .151, .238, .117, .10, 0x38bdf8, 'metal');
  for (const side of [-1, 1]) {
    ell(g, side * .21, .70, -.02, .102, .24, .12, 0x353955);
    const arm = ell(g, side * .25, .96, .19, .073, .10, .25, 0x2563eb);
    arm.rotation.x = .22;
  }
  g.userData.actor = 'rider';
  return g;
}
