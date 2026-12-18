// Flyer « Viens ! » — version photo, 1080 × 1350 (4:5) : groupe détouré devant le titre, rayons, autocollants.
const fs = require('fs');
const { chromium } = require('playwright');
const DIR = __dirname + '/';
const logoSvg = require('../souvenirs-viens/logo.js'); // logo vectorisé
const OUT = DIR + 'out/';
fs.mkdirSync(OUT, { recursive: true });
const img = (f) => 'file://' + DIR + 'assets/' + f;
const PHONE = '+237 6 94 43 22 80';

const T = {
  fr: {
    lang: 'fr', org: 'EXERCICE DE PRIÈRE', tag: '45 jours dans la Parole, ça se fête !', ruban: 'RENCONTRE DE CLÔTURE',
    stickers: ['Louange', 'Témoignages', 'Prière', 'Casse-croûte'],
    jour: 'MARDI', mois: 'DÉC. 2026', heure: 'DÈS 14H30', lieu: 'BOIS DE SAINTE ANASTASIE', ville: 'YAOUNDÉ',
    cta: 'INSCRIVEZ-VOUS DANS L’APPLI', url: 'exercice-de-priere.online/rencontre', infos: 'Infos :',
    verse: '« L’Esprit et l’épouse disent : Viens. » Apocalypse 22.17',
  },
  en: {
    lang: 'en', org: 'EXERCICE DE PRIÈRE', tag: '45 days in the Word, let’s celebrate!', ruban: 'CLOSING GATHERING',
    stickers: ['Worship', 'Testimonies', 'Prayer', 'Snacks'],
    jour: 'TUESDAY', mois: 'DEC. 2026', heure: 'FROM 2:30 PM', lieu: 'BOIS DE SAINTE ANASTASIE', ville: 'YAOUNDÉ',
    cta: 'REGISTER IN THE APP', url: 'exercice-de-priere.online/rencontre', infos: 'Info:',
    verse: '“The Spirit and the bride say, Come.” Revelation 22:17',
  },
};

// confettis : semis stable
function confettis() {
  let seed = 11; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cols = ['#ff8a2a', '#ffd27a', '#ffffff', '#ff5a3c', '#7fe0d0'];
  let s = '';
  for (let i = 0; i < 70; i++) {
    const x = r() * 1080, y = 20 + r() * 560;
    if (y > 140 && y < 480 && x > 120 && x < 960) continue; // laisse le titre propre
    const c = cols[i % cols.length], rot = r() * 180, w = 8 + r() * 10;
    s += i % 3 ? `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${(w * 0.45).toFixed(0)}" rx="2" fill="${c}" opacity=".9" transform="rotate(${rot.toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`
      : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(w * 0.35).toFixed(1)}" fill="${c}" opacity=".85"/>`;
  }
  return s;
}

const ICON = {
  horloge: `<svg viewBox="0 0 24 24" width="40" height="40"><circle cx="12" cy="12" r="10" fill="#ff8a2a"/><path d="M12 6v6l4 2.5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
  lieu: `<svg viewBox="0 0 24 24" width="40" height="40"><path d="M12 2c4.4 0 8 3.4 8 7.8C20 15.5 12 22 12 22S4 15.5 4 9.8C4 5.4 7.6 2 12 2z" fill="#ff8a2a"/><circle cx="12" cy="9.6" r="3.2" fill="#fff"/></svg>`,
  tel: `<svg viewBox="0 0 24 24" width="30" height="30"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="#ffd27a"/></svg>`,
  appli: `<svg viewBox="0 0 24 24" width="34" height="34"><rect x="6" y="2" width="12" height="20" rx="2.5" fill="#fff"/><rect x="8" y="5" width="8" height="12" rx="1" fill="#e8601c"/><circle cx="12" cy="19.3" r="1.1" fill="#e8601c"/></svg>`,
};

function html(t) {
  const st = t.stickers;
  return `<!DOCTYPE html><html lang="${t.lang}"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Luckiest+Guy&family=Anton&family=Great+Vibes&family=Montserrat:ital,wght@0,600;0,700;0,800;0,900;1,600&display=block">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
.f{position:relative;width:1080px;height:1350px;overflow:hidden;font-family:Montserrat,sans-serif;color:#fff;
  background:radial-gradient(120% 80% at 50% 58%,#077a72 0%,#03615d 35%,#024542 70%,#012d2b 100%)}
/* rayons de fête */
.rayons{position:absolute;left:540px;top:640px;width:2400px;height:2400px;margin:-1200px 0 0 -1200px;border-radius:50%;
  background:repeating-conic-gradient(from 0deg,rgba(255,200,80,.20) 0 6deg,rgba(255,200,80,0) 6deg 15deg);
  -webkit-mask-image:radial-gradient(circle,#000 0,#000 28%,transparent 62%);mask-image:radial-gradient(circle,#000 0,#000 28%,transparent 62%)}
.halo{position:absolute;left:90px;top:330px;width:900px;height:760px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(255,150,50,.85),rgba(240,110,30,.45) 55%,rgba(240,110,30,0))}
/* trame de points */
.points{position:absolute;width:420px;height:420px;background-image:radial-gradient(rgba(255,255,255,.22) 3px,transparent 3.6px);background-size:22px 22px}
.points.a{left:-60px;top:-60px;-webkit-mask-image:radial-gradient(circle at 0 0,#000,transparent 70%);mask-image:radial-gradient(circle at 0 0,#000,transparent 70%)}
.points.b{right:-60px;top:360px;-webkit-mask-image:radial-gradient(circle at 100% 30%,#000,transparent 70%);mask-image:radial-gradient(circle at 100% 30%,#000,transparent 70%)}
svg.conf{position:absolute;inset:0}
.entete{position:absolute;top:30px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:14px}
.entete svg{filter:drop-shadow(0 3px 6px rgba(0,0,0,.4))}
.entete b{font:900 32px/1 Montserrat;letter-spacing:3px;text-shadow:0 2px 8px rgba(0,0,0,.4)}
.tag{position:absolute;top:104px;left:44px;text-align:left;font:52px/1 'Great Vibes';color:#ffd98a;text-shadow:0 3px 12px rgba(0,0,0,.55)}
.titre{position:absolute;top:168px;left:0;right:0;text-align:center;transform:rotate(-3deg)}
.titre h1{font:normal 300px/0.86 'Luckiest Guy';color:#fff;letter-spacing:6px;
  text-shadow:0 10px 0 #ff7a1a,0 20px 0 #c24a0c,0 30px 40px rgba(0,0,0,.5)}
.ruban{position:absolute;right:70px;top:150px;transform:rotate(7deg);background:#ffd27a;color:#024542;font:30px/1 Anton;letter-spacing:4px;
  padding:12px 22px 14px;border-radius:8px;box-shadow:0 8px 18px rgba(0,0,0,.4);border:3px solid #fff}
.groupe{position:absolute;left:0;top:345px;width:1080px;filter:drop-shadow(0 18px 26px rgba(0,0,0,.45))}
/* autocollants */
.st{position:absolute;font:800 27px/1 Montserrat;padding:12px 22px;border-radius:40px;border:4px solid #fff;box-shadow:0 10px 20px rgba(0,0,0,.4);white-space:nowrap}
.st.s1{left:16px;top:600px;background:#ff7a1a;transform:rotate(-9deg)}
.st.s2{left:24px;top:760px;background:#ffd27a;color:#024542;transform:rotate(5deg)}
.st.s3{right:22px;top:590px;background:#ffffff;color:#024542;border-color:#ff7a1a;transform:rotate(8deg)}
.st.s4{right:18px;top:925px;background:#7a3ae0;transform:rotate(-6deg)}
/* bandeau d'infos */
.bande{position:absolute;left:0;right:0;bottom:0;height:330px}
.bande svg{position:absolute;inset:0}
.cal{position:absolute;left:46px;top:1012px;width:214px;background:#fff;border-radius:22px;overflow:hidden;transform:rotate(-5deg);
  box-shadow:0 16px 30px rgba(0,0,0,.5);text-align:center;color:#024542;border:5px solid #fff}
.cal .h{background:#e8601c;color:#fff;font:900 30px/1 Montserrat;letter-spacing:3px;padding:12px 0 10px}
.cal .n{font:normal 138px/1 'Luckiest Guy';margin-top:14px;color:#024542}
.cal .m{font:900 26px/1 Montserrat;letter-spacing:2px;padding:4px 0 16px;color:#e8601c}
.infos{position:absolute;left:300px;right:44px;top:1052px}
.ligne{display:flex;align-items:center;gap:14px}
.heure{font:58px/1 Anton;letter-spacing:2px;text-shadow:0 3px 10px rgba(0,0,0,.35)}
.lieu{margin-top:8px}
.lieu span{font:900 27px/1.15 Montserrat}
.lieu small{display:block;font:800 22px/1.2 Montserrat;color:#ffd27a;letter-spacing:2px}
.cta{margin-top:12px;display:flex;align-items:center;gap:12px;background:#e8601c;border-radius:16px;padding:10px 16px;box-shadow:0 8px 18px rgba(0,0,0,.35)}
.cta b{display:block;font:900 21px/1.1 Montserrat;letter-spacing:.5px}
.cta span{display:block;font:800 21px/1.25 Montserrat;color:#fff3e0}
.tel{margin-top:10px;display:flex;align-items:center;gap:10px;font:800 27px/1 Montserrat}
.tel em{font-style:normal;color:#ffd27a;font-weight:700;font-size:23px}
.verset{position:absolute;left:0;right:0;bottom:10px;text-align:center;font:italic 600 17px/1 Montserrat;color:rgba(255,240,205,.85)}
</style></head><body><div class="f">
  <div class="rayons"></div><div class="halo"></div>
  <div class="points a"></div><div class="points b"></div>
  <svg class="conf" viewBox="0 0 1080 1350">${confettis()}</svg>
  <div class="entete">${logoSvg({ variante: 'sombre', nom: false, style: 'height:52px;display:block' })}<b>${t.org}</b></div>
  <div class="tag">${t.tag}</div>
  <div class="titre"><h1>VIENS&nbsp;!</h1></div>
  <img class="groupe" src="${img('groupe-detoure.webp')}" alt="">
  <div class="ruban">${t.ruban}</div>
  <div class="st s1">${st[0]}</div><div class="st s2">${st[1]}</div><div class="st s3">${st[2]}</div><div class="st s4">${st[3]}</div>
  <div class="bande"><svg viewBox="0 0 1080 330" preserveAspectRatio="none">
    <path d="M0 70 C 260 10, 520 40, 760 18 S 1010 0, 1080 20 L1080 330 L0 330 Z" fill="#e8601c"/>
    <path d="M0 86 C 260 28, 520 58, 760 36 S 1010 18, 1080 38 L1080 330 L0 330 Z" fill="#01302e"/>
  </svg></div>
  <div class="cal"><div class="h">${t.jour}</div><div class="n">22</div><div class="m">${t.mois}</div></div>
  <div class="infos">
    <div class="ligne">${ICON.horloge}<div class="heure">${t.heure}</div></div>
    <div class="ligne lieu">${ICON.lieu}<div><span>${t.lieu}</span><small>${t.ville}</small></div></div>
    <div class="cta">${ICON.appli}<div><b>${t.cta}</b><span>${t.url}</span></div></div>
    <div class="tel">${ICON.tel}<em>${t.infos}</em> ${PHONE}</div>
  </div>
  <div class="verset">${t.verse}</div>
</div></body></html>`;
}

(async () => {
  const browser = await chromium.launch();
  for (const key of process.argv.slice(2).length ? process.argv.slice(2) : ['fr', 'en']) {
    const file = OUT + `flyer-viens-${key}.html`;
    fs.writeFileSync(file, html(T[key]));
    const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
    page.on('pageerror', (e) => console.log('ERR', e.message));
    await page.goto('file://' + file, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    await page.screenshot({ path: OUT + `flyer-viens-${key}.png` });
    await page.close();
    console.log('ok', key);
  }
  await browser.close();
})();
