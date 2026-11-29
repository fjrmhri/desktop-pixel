import { kotak, type Ctx } from '../gambar';
import { MANIFEST } from '../manifest';
import { PALET, type NamaWarna } from '../palet';

export function gambarBingkaiJendela(ctx: Ctx) {
  const { bingkai, kaca, tiangX, palangY, lebarTiang, ambang, warnaBingkai } = MANIFEST.jendela;
  const dasar = PALET[warnaBingkai[0] as NamaWarna];
  const sorot = PALET[warnaBingkai[1] as NamaWarna];
  kotak(ctx, bingkai.x, bingkai.y, bingkai.w, bingkai.tebal, dasar);
  kotak(ctx, bingkai.x, bingkai.y + bingkai.h - bingkai.tebal, bingkai.w, bingkai.tebal, dasar);
  kotak(ctx, bingkai.x, bingkai.y, bingkai.tebal, bingkai.h, dasar);
  kotak(ctx, bingkai.x + bingkai.w - bingkai.tebal, bingkai.y, bingkai.tebal, bingkai.h, dasar);
  kotak(ctx, kaca.x, kaca.y, kaca.w, 1, sorot);
  kotak(ctx, kaca.x, kaca.y, 1, kaca.h, sorot);
  for (const x of tiangX) {
    kotak(ctx, x, kaca.y, lebarTiang, kaca.h, dasar);
    kotak(ctx, x, kaca.y, 1, kaca.h, sorot);
  }
  kotak(ctx, kaca.x, palangY, kaca.w, 2, dasar);
  kotak(ctx, kaca.x, palangY, kaca.w, 1, sorot);
  kotak(ctx, ambang.x, ambang.y, ambang.w, ambang.h, PALET.coklatTua);
  kotak(ctx, ambang.x, ambang.y, ambang.w, 1, PALET.coklat);
  kotak(ctx, ambang.x, ambang.y + ambang.h - 1, ambang.w, 1, PALET.hitam);
}

export function gambarLampuGantung(ctx: Ctx) {
  const { x, kabelAtas, kapY, kapW, kapH } = MANIFEST.lampuGantung;
  kotak(ctx, x, kabelAtas, 1, kapY - kabelAtas, PALET.hitam);
  for (let i = 0; i < kapH; i++) {
    const lebar = Math.round(6 + ((kapW - 6) * i) / (kapH - 1));
    const sx = x + Math.round((1 - lebar) / 2);
    kotak(ctx, sx, kapY + i, lebar, 1, PALET.emas);
    kotak(ctx, sx, kapY + i, 1, 1, PALET.cahaya);
  }
  kotak(ctx, x - Math.floor(kapW / 2), kapY + kapH, kapW, 1, PALET.jingga);
  kotak(ctx, x - 1, kapY - 2, 3, 2, PALET.coklatTua);
}
