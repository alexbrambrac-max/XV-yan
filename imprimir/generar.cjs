// Genera las tarjetas de mesa con el QR (PDF carta 4 por hoja, PDF 10x15 cm y vista previa PNG).
const qrcode = require("../docs/vendor/qrcode.js"); const { chromium } = require("playwright"); const fs = require("fs"); const path = require("path");
const URL_INVITADOS = "https://alexbrambrac-max.github.io/XV-yan/";
const q = qrcode(0, "Q"); q.addData(URL_INVITADOS); q.make();
const n = q.getModuleCount(); let d = "";
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
const QR = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fffaf0"/><path d="${d}" fill="#2a0611"/></svg>`;
const tarjeta = () => `
<div class="t"><div class="marco">
  <div class="ceja">MIS XV AÑOS</div>
  <div class="yan">Yan</div>
  <div class="ape">LEGORRETA</div>
  <div class="orn"><i></i><b></b><i></i></div>
  <div class="lema">Comparte tu selfie y<br>aparece en la pantalla</div>
  <div class="qr"><div>${QR}</div></div>
  <div class="apunta">ESCANEA CON LA CÁMARA DE TU CELULAR</div>
  <div class="pasos"><span><em>1</em>Escanea</span><span><em>2</em>Tómate una selfie</span><span><em>3</em>¡Aparece!</span></div>
  <div class="sinapp">No necesitas descargar ninguna app</div>
</div></div>`;
const css = (w, h, s) => `
@page{size:${w} ${h};margin:0}
*{box-sizing:border-box}html,body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:"Cormorant Garamond",Georgia,serif;color:#2a0611;background:#fff}
.t{width:var(--w);height:var(--h);padding:calc(14px*${s});display:flex;overflow:hidden}
.marco{flex:1;position:relative;border-radius:calc(10px*${s});background:#fbf6ec;border:calc(2px*${s}) solid #b98a35;outline:calc(1px*${s}) solid #b98a35;outline-offset:calc(-7px*${s});
  display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:calc(10px*${s}) calc(14px*${s})}
.ceja{font:600 calc(8.5px*${s}) Montserrat,sans-serif;letter-spacing:.45em;padding-left:.45em;color:#9c7a2e}
.yan{font-family:"Pinyon Script",cursive;font-size:calc(58px*${s});line-height:1.05;color:#7a1b34;margin:calc(-2px*${s}) 0 calc(-8px*${s})}
.ape{font-size:calc(13px*${s});letter-spacing:.42em;padding-left:.42em;color:#2a0611}
.orn{display:flex;align-items:center;gap:calc(6px*${s});margin:calc(6px*${s}) 0 calc(6px*${s})}
.orn i{width:calc(42px*${s});height:1px;background:#b98a35}.orn b{width:calc(5px*${s});height:calc(5px*${s});background:#b98a35;transform:rotate(45deg)}
.lema{font-style:italic;font-size:calc(16px*${s});line-height:1.1;color:#4a0f1f}
.qr{margin:calc(9px*${s}) 0 calc(6px*${s});padding:calc(4px*${s});border-radius:calc(12px*${s});background:linear-gradient(135deg,#f6e3a8,#b98a35 50%,#f6e3a8)}
.qr>div{width:calc(150px*${s});height:calc(150px*${s});border-radius:calc(9px*${s});background:#fffaf0;padding:calc(6px*${s})}
.qr svg{display:block;width:100%;height:100%}
.apunta{font:600 calc(6.6px*${s}) Montserrat,sans-serif;letter-spacing:.2em;color:#7a1b34}
.pasos{display:flex;gap:calc(9px*${s});margin-top:calc(8px*${s});font-size:calc(11px*${s});color:#2a0611}
.pasos span{display:flex;align-items:center;gap:calc(4px*${s});white-space:nowrap}
.pasos em{font-style:normal;width:calc(15px*${s});height:calc(15px*${s});border-radius:50%;border:1px solid #b98a35;display:inline-flex;align-items:center;justify-content:center;font-size:calc(9px*${s});font-weight:600;color:#7a1b34}
.sinapp{margin-top:calc(5px*${s});font-style:italic;font-size:calc(10px*${s});color:#6b4a3a}`;
const fuentes = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=Montserrat:wght@500;600&display=swap">`;
// Carta: 2x2 tarjetas de 4.25x5.5 in con guías de corte
const carta = `<!doctype html><html><head><meta charset="utf-8">${fuentes}<style>${css("8.5in", "11in", 1.22)}
:root{--w:4.25in;--h:5.5in}.hoja{width:8.5in;height:11in;display:grid;grid-template-columns:4.25in 4.25in;grid-template-rows:5.5in 5.5in;position:relative;overflow:hidden}
.hoja::before,.hoja::after{content:"";position:absolute;border:0 dashed #c9b28a}
.hoja::before{left:50%;top:0;bottom:0;border-left-width:1px}.hoja::after{top:50%;left:0;right:0;border-top-width:1px}
</style></head><body><div class="hoja">${tarjeta().repeat(4)}</div></body></html>`;
// Individual 10x15 cm
const sola = `<!doctype html><html><head><meta charset="utf-8">${fuentes}<style>${css("10cm", "15cm", 1.37)}:root{--w:10cm;--h:15cm}</style></head><body>${tarjeta()}</body></html>`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  for (const [html, nombre, w, h] of [[carta, "mesas-carta-4-por-hoja", "8.5in", "11in"], [sola, "mesa-10x15cm", "10cm", "15cm"]]) {
    await p.setContent(html, { waitUntil: "networkidle" }); await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: nombre + ".pdf", width: w, height: h, printBackground: true, preferCSSPageSize: true });
  }
  await p.setViewportSize({ width: 378, height: 567 }); await p.setContent(sola, { waitUntil: "networkidle" }); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "vista-previa.png", fullPage: true, scale: "device" });
  await b.close(); console.log("ok", n, "módulos");
})();
