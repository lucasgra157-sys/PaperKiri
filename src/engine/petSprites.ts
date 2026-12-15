import { PAL, bake, bow, cutEdge, ell, flowerP, goldDot, heartP, paper, rr, starP } from './paperCraft';
import type { PetId, Sprite } from './types';

function makePetSprite(id: PetId): Sprite {
  if (id === 'capybara') {
    return bake(240, 240, 120, 196, (tc) => {
      const body = ell(120, 154, 72, 54);
      tc.fillStyle = '#C68B59';
      tc.fill(body);
      paper(tc, 240, 240, 0.5);
      cutEdge(tc, body, { lw: 2.8 });
      const head = ell(132, 92, 52, 42);
      tc.fillStyle = '#C68B59';
      tc.fill(head);
      cutEdge(tc, head, { lw: 2.8 });
      const ear = ell(94, 62, 13, 14);
      tc.fillStyle = '#8D5524';
      tc.fill(ear);
      cutEdge(tc, ear, { lw: 2 });
      const snout = ell(160, 98, 24, 19);
      tc.fillStyle = '#A46A3C';
      tc.fill(snout);
      tc.fillStyle = PAL.ink;
      tc.beginPath();
      tc.arc(134, 86, 4.5, 0, Math.PI * 2);
      tc.fill();
      // Tangerina na cabeça!
      const orange = ell(126, 38, 20, 17);
      tc.fillStyle = '#FF9F1C';
      tc.fill(orange);
      cutEdge(tc, orange, { lw: 2 });
      tc.fillStyle = '#52B788';
      tc.fill(ell(138, 20, 10, 5));
    });
  }

  if (id === 'dragon') {
    return bake(240, 250, 120, 204, (tc) => {
      for (const s of [-1, 1]) {
        const wing = new Path2D();
        wing.moveTo(120, 128);
        wing.lineTo(120 + s * 78, 72);
        wing.lineTo(120 + s * 64, 144);
        wing.closePath();
        tc.fillStyle = '#FFD166';
        tc.fill(wing);
        cutEdge(tc, wing, { lw: 2.2 });
      }
      const body = ell(120, 160, 52, 50);
      tc.fillStyle = '#52B788';
      tc.fill(body);
      cutEdge(tc, body, { lw: 2.8 });
      const head = ell(120, 92, 46, 40);
      tc.fillStyle = '#74C69D';
      tc.fill(head);
      cutEdge(tc, head, { lw: 2.8 });
      for (const s of [-1, 1]) {
        const horn = new Path2D();
        horn.moveTo(120 + s * 22, 58);
        horn.lineTo(120 + s * 36, 26);
        horn.lineTo(120 + s * 8, 52);
        horn.closePath();
        tc.fillStyle = '#FFD166';
        tc.fill(horn);
        cutEdge(tc, horn, { lw: 1.8 });
      }
      tc.fillStyle = PAL.ink;
      tc.beginPath();
      tc.arc(102, 88, 4.5, 0, Math.PI * 2);
      tc.arc(138, 88, 4.5, 0, Math.PI * 2);
      tc.fill();
    });
  }

  if (id === 'unicorn') {
    return bake(240, 250, 120, 206, (tc) => {
      const body = ell(120, 162, 56, 48);
      tc.fillStyle = '#FFFDF7';
      tc.fill(body);
      cutEdge(tc, body, { lw: 2.8 });
      const head = ell(126, 94, 46, 40);
      tc.fillStyle = '#FFFDF7';
      tc.fill(head);
      cutEdge(tc, head, { lw: 2.8 });
      const horn = new Path2D();
      horn.moveTo(120, 58);
      horn.lineTo(136, 16);
      horn.lineTo(142, 60);
      horn.closePath();
      tc.fillStyle = PAL.gold;
      tc.fill(horn);
      cutEdge(tc, horn, { lw: 2 });
      tc.fillStyle = '#FF85B3';
      tc.fill(ell(94, 80, 18, 22));
      tc.fillStyle = '#90E0EF';
      tc.fill(ell(90, 110, 16, 18));
      tc.fillStyle = PAL.ink;
      tc.beginPath();
      tc.arc(136, 92, 4.5, 0, Math.PI * 2);
      tc.fill();
    });
  }

  if (id === 'axolotl') {
    return bake(240, 240, 120, 196, (tc) => {
      for (const s of [-1, 1]) {
        for (let k = -1; k <= 1; k++) {
          const gill = ell(120 + s * 56, 86 + k * 14, 18, 7);
          tc.fillStyle = '#FF4D8D';
          tc.fill(gill);
          cutEdge(tc, gill, { lw: 1.6 });
        }
      }
      const body = ell(120, 160, 48, 44);
      const head = ell(120, 92, 54, 42);
      tc.fillStyle = '#FFB5D0';
      tc.fill(body);
      tc.fill(head);
      cutEdge(tc, body, { lw: 2.6 });
      cutEdge(tc, head, { lw: 2.6 });
      tc.fillStyle = PAL.ink;
      tc.beginPath();
      tc.arc(98, 90, 4.5, 0, Math.PI * 2);
      tc.arc(142, 90, 4.5, 0, Math.PI * 2);
      tc.fill();
    });
  }

  if (id === 'butterfly') {
    return bake(240, 240, 120, 160, (tc) => {
      for (const s of [-1, 1]) {
        const w1 = ell(120 + s * 48, 86, 46, 38);
        const w2 = ell(120 + s * 36, 136, 34, 30);
        tc.fillStyle = s < 0 ? '#FF85B3' : '#72EFDD';
        tc.fill(w1);
        tc.fillStyle = '#FFE45E';
        tc.fill(w2);
        cutEdge(tc, w1, { lw: 2.4 });
        cutEdge(tc, w2, { lw: 2.4 });
      }
      const body = rr(112, 68, 16, 86, 8);
      tc.fillStyle = PAL.navy;
      tc.fill(body);
    });
  }

  // Remaining adorable kirigami pets: kitty, puppy, bunny, fox, owl, redPanda, penguin
  const palette: Record<string, { main: string; belly: string; ear: string; nose: string }> = {
    kitty: { main: '#FFFDF7', belly: '#FFE5EC', ear: '#FF85A1', nose: '#FF5C8A' },
    puppy: { main: '#DDA15E', belly: '#FEFAE0', ear: '#8D5524', nose: '#3D2B1F' },
    bunny: { main: '#FFF0F6', belly: '#FFFFFF', ear: '#FFAFCC', nose: '#FF5C8A' },
    fox: { main: '#F77F00', belly: '#FFFDF7', ear: '#3D2B1F', nose: '#3D2B1F' },
    owl: { main: '#8ECAE6', belly: '#FFF3B0', ear: '#219EBC', nose: '#FFB703' },
    redPanda: { main: '#D64550', belly: '#3D2B1F', ear: '#FFFDF7', nose: '#2B2D42' },
    penguin: { main: '#3D5A80', belly: '#FFFDF7', ear: '#3D5A80', nose: '#FF9F1C' },
  };
  const pal = palette[id] || palette.kitty;

  return bake(240, 240, 120, 196, (tc) => {
    if (id === 'bunny') {
      for (const s of [-1, 1]) {
        const ear = ell(120 + s * 22, 34, 14, 34);
        tc.fillStyle = pal.main;
        tc.fill(ear);
        cutEdge(tc, ear, { lw: 2.4 });
      }
    } else if (id === 'puppy') {
      for (const s of [-1, 1]) {
        const ear = ell(120 + s * 46, 98, 16, 30);
        tc.fillStyle = pal.ear;
        tc.fill(ear);
        cutEdge(tc, ear, { lw: 2.4 });
      }
    } else if (id !== 'penguin') {
      for (const s of [-1, 1]) {
        const ear = new Path2D();
        ear.moveTo(120 + s * 42, 74);
        ear.lineTo(120 + s * 54, 28);
        ear.lineTo(120 + s * 14, 56);
        ear.closePath();
        tc.fillStyle = pal.ear;
        tc.fill(ear);
        cutEdge(tc, ear, { lw: 2.2 });
      }
    }

    const body = ell(120, 158, 52, 48);
    tc.fillStyle = pal.main;
    tc.fill(body);
    paper(tc, 240, 240, 0.45);
    cutEdge(tc, body, { lw: 2.8 });

    const belly = ell(120, 166, 32, 34);
    tc.fillStyle = pal.belly;
    tc.fill(belly);

    const head = ell(120, 92, 50, 44);
    tc.fillStyle = pal.main;
    tc.fill(head);
    cutEdge(tc, head, { lw: 2.8 });

    if (id === 'penguin' || id === 'owl') {
      tc.fillStyle = pal.belly;
      tc.fill(ell(104, 92, 16, 18));
      tc.fill(ell(136, 92, 16, 18));
    }

    tc.fillStyle = PAL.ink;
    tc.beginPath();
    tc.arc(102, 90, 4.8, 0, Math.PI * 2);
    tc.arc(138, 90, 4.8, 0, Math.PI * 2);
    tc.fill();

    tc.fillStyle = pal.nose;
    tc.fill(ell(120, 102, 7, 5));

    if (id === 'kitty' || id === 'bunny') {
      bow(tc, 120, 134, 16, PAL.pink, PAL.pinkD);
    } else if (id === 'owl') {
      tc.fillStyle = PAL.gold;
      tc.fill(starP(120, 158, 10, 4, 4, 0));
    } else if (id === 'fox') {
      tc.fillStyle = PAL.pink;
      tc.fill(flowerP(120, 156, 14));
      goldDot(tc, 120, 156, 4, false);
    } else {
      tc.fillStyle = PAL.pink;
      tc.fill(heartP(120, 158, 12));
    }
  });
}

const petCache = new Map<PetId, Sprite>();

export function buildPetSprites(): Record<PetId, Sprite | null> {
  const ids: PetId[] = [
    'none',
    'capybara',
    'dragon',
    'unicorn',
    'kitty',
    'puppy',
    'bunny',
    'fox',
    'owl',
    'axolotl',
    'redPanda',
    'penguin',
    'butterfly',
  ];
  const out = {} as Record<PetId, Sprite | null>;
  for (const id of ids) {
    if (id === 'none') {
      out[id] = null;
      continue;
    }
    let s = petCache.get(id);
    if (!s) {
      s = makePetSprite(id);
      petCache.set(id, s);
    }
    out[id] = s;
  }
  return out;
}
