// Şehir Patronu v34.0 — Ortak 3B Model Motoru (60 FPS Mobil Önbellekli Sürüm)
// Zemin hizası: y = 0 | Ön yön: -Z | Şeffaf cam, koltuklu iç mekan, 52 plaka, gece ışıkları ve canlı animasyonlar
(function (global) {
  const SP = (global.SP3D = global.SP3D || {});
  global.SEHIR_PATRONU_ASSETS = global.SEHIR_PATRONU_ASSETS || {};

  const signTexCache = {};
  const flagTexCache = {};
  const wheelGeoCache = {};
  const boxGeoCache = {};
  const cylGeoCache = {};
  const planeGeoCache = {};
  const dodecGeoCache = {};
  const profileGeoCache = {};
  const spMatCache = {};
  const facadeTexCache = {};
  const wheelRimMatCache = {};
  let grilleMatCache = null;
  let containerRibBumpTex = null;
  let contactShadowMat = null;

  function tagCached(obj) {
    if (obj) obj.__cached = true;
    return obj;
  }

  // v42.0 — Otomotiv Yandan Profil Ekstrüzyonu (Eğimli Kaput, Yatık Ön Cam, Pahlı Kenarlar — %100 Önbellekli!)
  function getProfileGeo(THREE, key, pts, width, bevel) {
    if (profileGeoCache[key]) return profileGeoCache[key];
    const bv = bevel || 0;
    const extDepth = Math.max(0.06, width - bv * 2);
    const sh = new THREE.Shape();
    sh.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      if (p.length === 4) {
        sh.quadraticCurveTo(p[0], p[1], p[2], p[3]);
      } else {
        sh.lineTo(p[0], p[1]);
      }
    }
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: extDepth,
      bevelEnabled: bv > 0,
      bevelThickness: bv,
      bevelSize: bv * 0.72,
      bevelSegments: 2,
      curveSegments: 6
    });
    geo.translate(0, 0, -extDepth / 2);
    geo.rotateY(-Math.PI / 2); // u(z) -> +Z (ön=-L/2, arka=+L/2), v(y) -> +Y, depth -> X
    geo.computeVertexNormals();
    profileGeoCache[key] = tagCached(geo);
    return geo;
  }

  // v42.0 — 256px 5 Çift Kollu Alaşım Jant + Fren Diski + Kaliper + Lastik Yanağı Dokusu (Tek Draw Call/Teker!)
  function getAlloyWheelFaceMat(THREE, rimColor, whitewall) {
    const k = "rim_" + (rimColor || 0xdbe2ea) + "_" + (whitewall ? 1 : 0);
    if (wheelRimMatCache[k]) return wheelRimMatCache[k];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    const cx = 128;
    const cy = 128;
    // Koyu kauçuk lastik yanağı
    g.fillStyle = "#16191f";
    g.fillRect(0, 0, 256, 256);
    g.beginPath();
    g.arc(cx, cy, 122, 0, Math.PI * 2);
    g.fillStyle = "#1c2028";
    g.fill();
    // İnce yanak kabartması
    g.strokeStyle = "rgba(255,255,255,0.06)";
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx, cy, 108, 0, Math.PI * 2);
    g.stroke();
    if (whitewall) {
      g.strokeStyle = "#f1f5f9";
      g.lineWidth = 10;
      g.beginPath();
      g.arc(cx, cy, 98, 0, Math.PI * 2);
      g.stroke();
    }
    // Jant iç karanlık derinlik & metalik fren diski + kırmızı/gri fren kaliperi
    g.beginPath();
    g.arc(cx, cy, 86, 0, Math.PI * 2);
    g.fillStyle = "#0b0e14";
    g.fill();
    g.beginPath();
    g.arc(cx, cy, 66, 0, Math.PI * 2);
    g.fillStyle = "#3f4754";
    g.fill();
    g.beginPath();
    g.arc(cx, cy, 52, 0, Math.PI * 2);
    g.strokeStyle = "#262c36";
    g.lineWidth = 3;
    g.stroke();
    // Fren kaliperi (sportif dokunuş)
    g.beginPath();
    g.arc(cx, cy, 56, -0.5, 0.45);
    g.strokeStyle = "#b91c1c";
    g.lineWidth = 16;
    g.stroke();

    // Alaşım jant rengi
    const rimHex = "#" + (typeof rimColor === "number" ? rimColor.toString(16).padStart(6, "0") : "dbe2ea");
    // Dış jant çemberi
    g.strokeStyle = rimHex;
    g.lineWidth = 11;
    g.beginPath();
    g.arc(cx, cy, 82, 0, Math.PI * 2);
    g.stroke();
    // 5 Çift Kollu Modern Sportif Alaşım Jant Kolları
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      [-0.14, 0.14].forEach(function (off) {
        const ang = a + off;
        g.strokeStyle = rimHex;
        g.lineWidth = 8;
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
        g.lineTo(cx + Math.cos(ang) * 80, cy + Math.sin(ang) * 80);
        g.stroke();
      });
    }
    // Göbek kapağı + 5 bijon somunu
    g.beginPath();
    g.arc(cx, cy, 24, 0, Math.PI * 2);
    g.fillStyle = rimHex;
    g.fill();
    g.beginPath();
    g.arc(cx, cy, 12, 0, Math.PI * 2);
    g.fillStyle = "#111827";
    g.fill();
    for (let b = 0; b < 5; b++) {
      const ba = (b / 5) * Math.PI * 2 + 0.3;
      g.beginPath();
      g.arc(cx + Math.cos(ba) * 17, cy + Math.sin(ba) * 17, 2.8, 0, Math.PI * 2);
      g.fillStyle = "#1e293b";
      g.fill();
    }
    const tex = tagCached(new THREE.CanvasTexture(c));
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    const mat = tagCached(new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.28,
      metalness: 0.72
    }));
    wheelRimMatCache[k] = mat;
    return mat;
  }

  function getFrontGrilleMat(THREE) {
    if (grilleMatCache) return grilleMatCache;
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 96;
    const g = c.getContext("2d");
    g.fillStyle = "#0b0f17";
    g.fillRect(0, 0, 256, 96);
    // Yatay siyah ızgara lamelleri
    g.fillStyle = "#1f2937";
    for (let y = 14; y < 84; y += 14) {
      g.fillRect(10, y, 236, 6);
    }
    // İnce krom çerçeve & ortada marka amblemi
    g.strokeStyle = "#e2e8f0";
    g.lineWidth = 7;
    g.strokeRect(5, 5, 246, 86);
    g.fillStyle = "#e5e7eb";
    g.fillRect(16, 44, 224, 7);
    g.beginPath();
    g.arc(128, 48, 16, 0, Math.PI * 2);
    g.fillStyle = "#0f172a";
    g.fill();
    g.strokeStyle = "#f1f5f9";
    g.lineWidth = 4;
    g.stroke();
    const tex = tagCached(new THREE.CanvasTexture(c));
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    grilleMatCache = tagCached(new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.26,
      metalness: 0.78
    }));
    return grilleMatCache;
  }

  function getContainerRibBump(THREE) {
    if (containerRibBumpTex) return containerRibBumpTex;
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 64;
    const g = c.getContext("2d");
    g.fillStyle = "#808080";
    g.fillRect(0, 0, 128, 64);
    for (let x = 0; x < 128; x += 8) {
      g.fillStyle = "#bdbdbd";
      g.fillRect(x, 3, 3, 58);
      g.fillStyle = "#484848";
      g.fillRect(x + 3, 3, 3, 58);
    }
    const tex = tagCached(new THREE.CanvasTexture(c));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1);
    containerRibBumpTex = tex;
    return tex;
  }

  function getWheelGeo(THREE, r, w, seg) {
    const k = r.toFixed(3) + "_" + w.toFixed(3) + "_" + seg;
    if (!wheelGeoCache[k]) wheelGeoCache[k] = tagCached(new THREE.CylinderGeometry(r, r, w, seg));
    return wheelGeoCache[k];
  }

  function getBoxGeo(THREE, w, h, d) {
    const k = w.toFixed(2) + "_" + h.toFixed(2) + "_" + d.toFixed(2);
    if (!boxGeoCache[k]) boxGeoCache[k] = tagCached(new THREE.BoxGeometry(w, h, d));
    return boxGeoCache[k];
  }

  function getCylGeo(THREE, rt, rb, h, seg) {
    const k = rt.toFixed(2) + "_" + rb.toFixed(2) + "_" + h.toFixed(2) + "_" + (seg || 10);
    if (!cylGeoCache[k]) cylGeoCache[k] = tagCached(new THREE.CylinderGeometry(rt, rb, h, seg || 10));
    return cylGeoCache[k];
  }

  function getPlaneGeo(THREE, w, h) {
    const k = w.toFixed(2) + "_" + h.toFixed(2);
    if (!planeGeoCache[k]) planeGeoCache[k] = tagCached(new THREE.PlaneGeometry(w, h));
    return planeGeoCache[k];
  }

  function getDodecGeo(THREE, r) {
    const k = r.toFixed(2);
    if (!dodecGeoCache[k]) dodecGeoCache[k] = tagCached(new THREE.DodecahedronGeometry(r, 1));
    return dodecGeoCache[k];
  }

  function getContactShadowMat(THREE) {
    if (contactShadowMat) return contactShadowMat;
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(64, 64, 10, 64, 64, 62);
    grad.addColorStop(0, "rgba(4, 8, 18, 0.56)");
    grad.addColorStop(0.65, "rgba(4, 8, 18, 0.24)");
    grad.addColorStop(1, "rgba(4, 8, 18, 0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = tagCached(new THREE.CanvasTexture(c));
    contactShadowMat = tagCached(
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3
      })
    );
    return contactShadowMat;
  }

  SP.addContactShadow = function (THREE, parent, w, d, x, z) {
    const m = new THREE.Mesh(getPlaneGeo(THREE, w, d), getContactShadowMat(THREE));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x || 0, 0.008, z || 0);
    m.renderOrder = 1;
    m.castShadow = false;
    m.receiveShadow = false;
    parent.add(m);
    return m;
  };

  function getBuildingWindowFacadeMat(THREE, cols, rows, isNightLit) {
    const key = cols + "_" + rows + "_" + (isNightLit ? 1 : 0);
    if (facadeTexCache[key]) return facadeTexCache[key];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    const cw = 256 / Math.max(1, cols);
    const ch = 256 / Math.max(1, rows);
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const px = col * cw + cw * 0.16;
        const py = r * ch + ch * 0.18;
        const ww = cw * 0.68;
        const wh = ch * 0.62;
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(px - 2, py - 2, ww + 4, wh + 4);
        const lit = (r + col) % 2 === 0;
        ctx.fillStyle = lit ? "#93c5fd" : "#1e3a5f";
        ctx.fillRect(px, py, ww, wh);
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        ctx.fillRect(px + 2, py + 2, ww - 4, Math.max(3, wh * 0.18));
      }
    }
    const tex = tagCached(new THREE.CanvasTexture(c));
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    const mat = tagCached(
      new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        roughness: 0.08,
        metalness: 0.82,
        emissive: new THREE.Color(0xfef08a),
        emissiveMap: tex,
        emissiveIntensity: 0.08,
        depthWrite: false
      })
    );
    facadeTexCache[key] = mat;
    return mat;
  }

  SP.setNightWindowIntensity = function (val) {
    const v = Math.max(0.05, Math.min(2.2, Number(val) || 0.08));
    for (const k in facadeTexCache) {
      if (facadeTexCache[k]) facadeTexCache[k].emissiveIntensity = v;
    }
  };

  SP.register = function (id, meta, factory) {
    global.SEHIR_PATRONU_ASSETS[id] = {
      id: id,
      name: meta.name,
      category: meta.category,
      group: meta.group,
      number: meta.number,
      spec: meta.spec || null,
      createAsset3D: factory
    };
  };

  SP.mat = function (THREE, color, opts) {
    opts = opts || {};
    const rough = opts.roughness !== undefined ? opts.roughness : 0.45;
    const metal = opts.metalness !== undefined ? opts.metalness : 0.2;
    const em = opts.emissive !== undefined ? opts.emissive : 0x000000;
    const emInt = opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0;
    const tr = !!opts.transparent;
    const op = opts.opacity !== undefined ? opts.opacity : 1.0;
    const side = opts.side || THREE.FrontSide;
    if (!opts.unique) {
      const k = color + "_" + rough.toFixed(2) + "_" + metal.toFixed(2) + "_" + em + "_" + emInt.toFixed(2) + "_" + (tr ? 1 : 0) + "_" + op.toFixed(2) + "_" + side;
      if (spMatCache[k]) return spMatCache[k];
      const m = tagCached(new THREE.MeshStandardMaterial({
        color: color,
        roughness: rough,
        metalness: metal,
        emissive: em,
        emissiveIntensity: emInt,
        transparent: tr,
        opacity: op,
        side: side
      }));
      spMatCache[k] = m;
      return m;
    }
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: rough,
      metalness: metal,
      emissive: em,
      emissiveIntensity: emInt,
      transparent: tr,
      opacity: op,
      side: side
    });
  };

  // v40.0 — Yansımalı Gerçekçi Otomotiv / Mimari Cam (Sıfır Şeffaflık Overdraw + Gökyüzü Yansıması!)
  SP.glassMat = function (THREE, tint) {
    const col = tint !== undefined ? tint : 0x0d1f38;
    const k = "glass_v40_" + col;
    if (spMatCache[k]) return spMatCache[k];
    const m = tagCached(
      new THREE.MeshStandardMaterial({
        color: 0x0b192c,
        roughness: 0.05,
        metalness: 0.9,
        envMapIntensity: 1.45,
        side: THREE.FrontSide
      })
    );
    spMatCache[k] = m;
    return m;
  };

  SP.makeSignTexture = function (THREE, text, bgColor, textColor, opts) {
    opts = opts || {};
    const w = opts.w || 512;
    const h = opts.h || 128;
    const cacheKey = [text, bgColor || "", textColor || "", w, h, opts.trStrip ? 1 : 0, opts.borderColor || ""].join("|");
    if (signTexCache[cacheKey]) return signTexCache[cacheKey];

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = bgColor || "#0f172a";
    ctx.fillRect(0, 0, w, h);

    if (opts.borderColor) {
      ctx.strokeStyle = opts.borderColor;
      ctx.lineWidth = opts.borderWidth || 8;
      ctx.strokeRect(5, 5, w - 10, h - 10);
    }

    if (opts.trStrip) {
      ctx.fillStyle = "#1d4ed8";
      ctx.fillRect(0, 0, Math.round(w * 0.14), h);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold " + Math.round(h * 0.40) + "px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("TR", Math.round(w * 0.07), h * 0.56);
    }

    ctx.fillStyle = textColor || "#ffffff";
    const lines = String(text).split("\n");
    const maxLineW = w * (opts.trStrip ? 0.80 : 0.91);
    let fontSize = opts.fontSize || Math.round(h * (lines.length > 1 ? 0.32 : 0.45));
    const minFont = Math.max(14, Math.round(h * 0.21));
    while (fontSize > minFont) {
      ctx.font = "bold " + fontSize + "px -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
      let fits = true;
      for (let li = 0; li < lines.length; li++) {
        if (ctx.measureText(lines[li]).width > maxLineW) {
          fits = false;
          break;
        }
      }
      if (fits) break;
      fontSize -= 2;
    }
    ctx.font = "bold " + fontSize + "px -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const centerX = opts.trStrip ? w * 0.56 : w * 0.5;
    lines.forEach(function (line, i) {
      const y = lines.length === 1 ? h * 0.53 : (h / (lines.length + 1)) * (i + 1);
      ctx.fillText(line, centerX, y, maxLineW);
    });

    const tex = tagCached(new THREE.CanvasTexture(canvas));
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    signTexCache[cacheKey] = tex;
    return tex;
  };

  SP.makeSignMesh = function (THREE, w, h, text, bgColor, textColor, opts) {
    opts = opts || {};
    const tex = SP.makeSignTexture(THREE, text, bgColor, textColor, opts);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.32,
      metalness: 0.1,
      emissive: opts.nightGlow ? new THREE.Color(opts.glowColor || "#ffffff") : new THREE.Color(0x000000),
      emissiveMap: opts.nightGlow ? tex : null,
      emissiveIntensity: opts.dayGlow !== undefined ? opts.dayGlow : 0.18
    });
    const mesh = new THREE.Mesh(getPlaneGeo(THREE, w, h), mat);
    if (opts.nightGlow) {
      mesh.userData.nightGlow = opts.glowIntensity || 1.35;
      mesh.userData.dayGlow = opts.dayGlow !== undefined ? opts.dayGlow : 0.18;
    }
    return mesh;
  };

  SP.makeBox = function (THREE, w, h, d, mat, x, y, z) {
    const m = new THREE.Mesh(getBoxGeo(THREE, w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    // Akıllı gölge kuralı: yalnızca ana gövde & bina kütleleri gölge düşürür (%80 daha az gölge üçgeni!)
    const bigMass = w >= 1.6 && h >= 0.65 && d >= 1.6;
    m.castShadow = bigMass;
    m.receiveShadow = true;
    return m;
  };

  SP.makeCyl = function (THREE, rt, rb, h, seg, mat, x, y, z) {
    const m = new THREE.Mesh(getCylGeo(THREE, rt, rb, h, seg || 10), mat);
    m.position.set(x || 0, y || 0, z || 0);
    m.castShadow = Math.max(rt, rb) >= 0.45 && h >= 1.5;
    m.receiveShadow = true;
    return m;
  };

  // v42.0 — 5 Çift Kollu Gerçekçi Alaşım Jantlı Tekerlek (1 Tek Mesh = 2x Daha Hızlı + Fren Diskli!)
  SP.addWheel = function (THREE, parent, x, y, z, radius, width, rimColor, whitewall) {
    const tireMat = SP.mat(THREE, 0x16191f, { roughness: 0.9, metalness: 0.04 });
    const faceMat = getAlloyWheelFaceMat(THREE, rimColor || 0xdbe2ea, whitewall);
    const wheel = new THREE.Mesh(getWheelGeo(THREE, radius, width, 16), [tireMat, faceMat, faceMat]);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, y, z);
    wheel.castShadow = false;
    wheel.receiveShadow = true;
    parent.add(wheel);
    return wheel;
  };

  SP.addInterior = function (THREE, parent, cfg) {
    cfg = cfg || {};
    // Trafikteki uzak araçlarda görünmeyen 15–81 koltuk mesh'ini atla (yalnızca Showroom / detaylı modda kur!)
    if (!cfg.detailedInterior) return;
    const seatMat = SP.mat(THREE, cfg.seatColor || 0x334155, { roughness: 0.78 });
    const dashMat = SP.mat(THREE, 0x181c24, { roughness: 0.65 });
    const y0 = cfg.floorY || 0.50;
    const zFront = cfg.frontZ || -0.35;
    const rows = cfg.rows || 2;
    const cols = cfg.cols || 2;
    const rowSpacing = cfg.rowSpacing || 0.82;
    const xSpan = cfg.xSpan || 0.42;

    parent.add(SP.makeBox(THREE, xSpan * 2 + 0.52, 0.32, 0.34, dashMat, 0, y0 + 0.30, zFront - 0.52));
    for (let r = 0; r < rows; r++) {
      const z = zFront + r * rowSpacing;
      for (let c = 0; c < cols; c++) {
        const x = cols === 1 ? 0 : (-xSpan + (c / (cols - 1)) * xSpan * 2);
        parent.add(SP.makeBox(THREE, 0.42, 0.13, 0.44, seatMat, x, y0 + 0.12, z));
        parent.add(SP.makeBox(THREE, 0.40, 0.45, 0.11, seatMat, x, y0 + 0.37, z + 0.18));
      }
    }
  };

  SP.addPlate = function (THREE, parent, plateText, zFront, zBack, yFront, yBack) {
    const f = SP.makeSignMesh(THREE, 0.54, 0.125, plateText, "#f8fafc", "#0f172a", {
      w: 256, h: 64, trStrip: true, borderColor: "#0f172a", borderWidth: 4, fontSize: 30,
      nightGlow: true, glowColor: "#ffffff", glowIntensity: 0.55, dayGlow: 0.05
    });
    f.position.set(0, yFront || 0.48, zFront);
    f.rotation.y = Math.PI;
    parent.add(f);

    const b = SP.makeSignMesh(THREE, 0.54, 0.125, plateText, "#f8fafc", "#0f172a", {
      w: 256, h: 64, trStrip: true, borderColor: "#0f172a", borderWidth: 4, fontSize: 30,
      nightGlow: true, glowColor: "#ffffff", glowIntensity: 0.55, dayGlow: 0.05
    });
    b.position.set(0, yBack || 0.52, zBack);
    parent.add(b);
  };

  SP.addHeadAndTailLights = function (THREE, parent, halfW, yF, zF, yB, zB, nightLights, fullTailBar) {
    const hlMat = SP.mat(THREE, 0xf8fafc, { emissive: 0xe0f2fe, emissiveIntensity: 0.6, roughness: 0.08, metalness: 0.3 });
    const drlMat = SP.mat(THREE, 0xffffff, { emissive: 0xbae6fd, emissiveIntensity: 0.95, roughness: 0.1 });
    const ambMat = SP.mat(THREE, 0xf59e0b, { emissive: 0xf59e0b, emissiveIntensity: 0.35, roughness: 0.2 });
    const tlMat = SP.mat(THREE, 0x991b1b, { emissive: 0xef4444, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.2 });
    const housingMat = SP.mat(THREE, 0x0f172a, { roughness: 0.25, metalness: 0.6 });
    [-1, 1].forEach(function (s) {
      // Koyu far yuvası + LED projektör + gündüz farı (DRL) kaşı + sinyal köşesi
      parent.add(SP.makeBox(THREE, 0.42, 0.17, 0.07, housingMat, s * (halfW - 0.31), yF, zF + 0.01));
      parent.add(SP.makeBox(THREE, 0.32, 0.11, 0.08, hlMat, s * (halfW - 0.29), yF - 0.01, zF - 0.01));
      parent.add(SP.makeBox(THREE, 0.36, 0.038, 0.085, drlMat, s * (halfW - 0.31), yF + 0.06, zF - 0.012));
      parent.add(SP.makeBox(THREE, 0.08, 0.10, 0.08, ambMat, s * (halfW - 0.12), yF - 0.01, zF - 0.005));
      // Arka LED stop lambası
      parent.add(SP.makeBox(THREE, 0.44, 0.15, 0.08, tlMat, s * (halfW - 0.30), yB, zB));
    });
    if (fullTailBar) {
      // Modern araçlarda boydan boya kesintisiz LED arka ışık şeridi!
      parent.add(SP.makeBox(THREE, halfW * 1.66, 0.06, 0.075, tlMat, 0, yB + 0.01, zB + 0.005));
    }
    nightLights.push({ mat: hlMat, day: 0.6, night: 3.1 });
    nightLights.push({ mat: drlMat, day: 0.95, night: 2.8 });
    nightLights.push({ mat: tlMat, day: 0.55, night: 2.5 });
  };

  SP.addLightbar = function (THREE, parent, y, z, colorLeft, colorRight, animList) {
    parent.add(SP.makeBox(THREE, 1.12, 0.06, 0.24, SP.mat(THREE, 0x1e293b, { metalness: 0.5 }), 0, y, z));
    const lMat = SP.mat(THREE, colorLeft, { emissive: colorLeft, emissiveIntensity: 1.1, transparent: true, opacity: 0.92 });
    const rMat = SP.mat(THREE, colorRight, { emissive: colorRight, emissiveIntensity: 1.1, transparent: true, opacity: 0.92 });
    parent.add(SP.makeBox(THREE, 0.44, 0.12, 0.20, lMat, -0.28, y + 0.08, z));
    parent.add(SP.makeBox(THREE, 0.44, 0.12, 0.20, rMat, 0.28, y + 0.08, z));
    animList.push(function (t, isNight) {
      const boost = isNight ? 3.2 : 1.6;
      const p = Math.sin(t * 10);
      lMat.emissiveIntensity = p > 0 ? boost : 0.22;
      rMat.emissiveIntensity = p <= 0 ? boost : 0.22;
    });
  };

  SP.addFlag = function (THREE, parent, x, y, z, height, isTurkish, animList) {
    parent.add(SP.makeCyl(THREE, 0.032, 0.045, height, 8, SP.mat(THREE, 0xe2e8f0, { metalness: 0.85, roughness: 0.2 }), x, y + height / 2, z));
    const fKey = isTurkish !== false ? "TR" : "SP";
    let tex = flagTexCache[fKey];
    if (!tex) {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 160;
      const ctx = canvas.getContext("2d");
      if (isTurkish !== false) {
        ctx.fillStyle = "#E30A17";
        ctx.fillRect(0, 0, 256, 160);
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath(); ctx.arc(96, 80, 40, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#E30A17";
        ctx.beginPath(); ctx.arc(107, 80, 32, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 44px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("★", 148, 82);
      } else {
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(0, 0, 256, 160);
        ctx.fillStyle = "#fbbf24";
        ctx.font = "bold 44px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("ŞP", 128, 84);
      }
      tex = tagCached(new THREE.CanvasTexture(canvas));
      if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
      flagTexCache[fKey] = tex;
    }
    const flagW = Math.min(1.65, height * 0.28);
    const flagH = flagW * 0.62;
    const pivot = new THREE.Group();
    pivot.position.set(x, y + height - flagH / 2 - 0.06, z);
    const flag = new THREE.Mesh(
      getPlaneGeo(THREE, flagW, flagH),
      new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.5 })
    );
    flag.position.x = flagW / 2;
    pivot.add(flag);
    parent.add(pivot);
    if (animList) {
      animList.push(function (t) {
        pivot.rotation.y = Math.sin(t * 3.0 + x) * 0.16;
      });
    }
  };

  SP.addTree = function (THREE, parent, x, z, scale) {
    scale = scale || 1;
    const g = new THREE.Group();
    g.add(SP.makeCyl(THREE, 0.14 * scale, 0.2 * scale, 1.45 * scale, 6, SP.mat(THREE, 0x6b4226, { roughness: 0.9 }), 0, 0.72 * scale, 0));
    const s1 = new THREE.Mesh(getDodecGeo(THREE, 0.92 * scale), SP.mat(THREE, 0x2e7d32, { roughness: 0.84 }));
    s1.position.set(0, 1.9 * scale, 0);
    s1.castShadow = false;
    const s2 = new THREE.Mesh(getDodecGeo(THREE, 0.65 * scale), SP.mat(THREE, 0x388e3c, { roughness: 0.84 }));
    s2.position.set(0.42 * scale, 2.3 * scale, 0.18 * scale);
    s2.castShadow = false;
    g.add(s1, s2);
    g.position.set(x, 0, z);
    parent.add(g);
  };

  SP.addStreetLamp = function (THREE, parent, x, z, h, nightLights) {
    h = h || 4.8;
    const poleMat = SP.mat(THREE, 0x334155, { metalness: 0.7, roughness: 0.35 });
    parent.add(SP.makeCyl(THREE, 0.06, 0.1, h, 7, poleMat, x, h / 2, z));
    parent.add(SP.makeBox(THREE, 0.65, 0.08, 0.12, poleMat, x - 0.28, h, z));
    const bulbMat = SP.mat(THREE, 0xfef3c7, { emissive: 0xfde68a, emissiveIntensity: 0.15 });
    parent.add(SP.makeBox(THREE, 0.42, 0.1, 0.18, bulbMat, x - 0.45, h - 0.07, z));
    nightLights.push({ mat: bulbMat, day: 0.15, night: 2.8 });
  };

  SP.attachController = function (group, nightLights, animList, glowMeshes) {
    glowMeshes = glowMeshes || [];
    // Akşam/sabah geçişinde traverse() takılmasını sıfırlamak için nightGlow nesnelerini 1 kez topla!
    const nightGlowObjs = [];
    group.traverse(function (obj) {
      if (obj.userData && obj.userData.nightGlow && obj.material) {
        nightGlowObjs.push(obj);
      }
    });
    group.userData = group.userData || {};
    group.userData.isSP3D = true;
    group.userData.isNight = false;
    group.userData.hasAnims = animList.length > 0;
    group.userData.setNight = function (isNight) {
      group.userData.isNight = !!isNight;
      for (let i = 0; i < nightLights.length; i++) {
        nightLights[i].mat.emissiveIntensity = isNight ? nightLights[i].night : nightLights[i].day;
      }
      for (let i = 0; i < glowMeshes.length; i++) {
        glowMeshes[i].visible = !!isNight;
      }
      for (let i = 0; i < nightGlowObjs.length; i++) {
        const obj = nightGlowObjs[i];
        obj.material.emissiveIntensity = isNight ? obj.userData.nightGlow : (obj.userData.dayGlow || 0.18);
      }
    };
    group.userData.update = function (dt, t, isNight) {
      if (isNight !== undefined && isNight !== group.userData.isNight) {
        group.userData.setNight(isNight);
      }
      for (let i = 0; i < animList.length; i++) {
        animList[i](t, group.userData.isNight, dt);
      }
    };
    return group;
  };

  // --- v42.0 FOTO-GERÇEKÇİ 50 ARAÇ MOTORU (Eğimli Kaput, Yatık Cam, Pahlı Gövde, 5 Kollu Alaşım Jant — Mobil 60 FPS!) ---
  SP.buildVehicle = function (THREE, spec, overrideColor) {
    const g = new THREE.Group();
    const nightLights = [];
    const animList = [];
    const glowMeshes = [];

    const mainCol = overrideColor !== undefined && overrideColor !== null ? overrideColor : spec.color;
    const bodyMat = SP.mat(THREE, mainCol, {
      unique: !!spec.allowRecolor,
      roughness: spec.roughness !== undefined ? Math.min(0.18, spec.roughness) : 0.14,
      metalness: spec.metalness !== undefined ? Math.max(0.55, spec.metalness) : 0.62
    });
    if (bodyMat) bodyMat.envMapIntensity = 1.55;
    const secMat = SP.mat(THREE, spec.secondaryColor || 0x1e293b, { roughness: 0.42, metalness: 0.38 });
    const trimDark = SP.mat(THREE, 0x111827, { roughness: 0.72, metalness: 0.22 });
    const chromeMat = SP.mat(THREE, 0xe5e7eb, { roughness: 0.1, metalness: 0.95 });
    const glass = SP.glassMat(THREE, spec.glassTint || 0x091628);
    const grilleMat = getFrontGrilleMat(THREE);

    const W = spec.width || 1.95;
    const L = spec.length || 4.55;
    const H = spec.bodyH || 0.72;
    const wr = spec.wheelR || 0.36;
    const ww = spec.wheelW || 0.26;
    const baseY = wr + (spec.groundClearance || 0.06);
    SP.addContactShadow(THREE, g, W * 1.38, L * 1.16, 0, 0);

    const kind = spec.kind || "sedan";

    if (kind === "motorcycle") {
      // Gerçekçi Aerodinamik Kurye Motosikleti + Kasklı Sürücü + Alaşım Jantlar
      const fairingPts = [
        [-0.82, 0.42], [-0.72, 0.76], [-0.42, 0.98], [-0.15, 0.72],
        [0.45, 0.78], [0.78, 0.74], [0.72, 0.48], [-0.35, 0.36]
      ];
      const fairing = new THREE.Mesh(getProfileGeo(THREE, "moto_fairing_v42", fairingPts, 0.48, 0.05), bodyMat);
      fairing.castShadow = false;
      g.add(fairing);
      // Ön çatal, gidon & eğimli siperlik camı
      const fork = SP.makeCyl(THREE, 0.04, 0.04, 0.72, 6, chromeMat, 0, 0.62, -0.62);
      fork.rotation.x = 0.34;
      g.add(fork);
      g.add(SP.makeBox(THREE, 0.78, 0.05, 0.06, chromeMat, 0, 1.04, -0.46));
      const wScreen = SP.makeBox(THREE, 0.38, 0.34, 0.04, glass, 0, 1.12, -0.58);
      wScreen.rotation.x = 0.42;
      g.add(wScreen);
      // Sele & kasklı motosiklet sürücüsü
      g.add(SP.makeBox(THREE, 0.42, 0.16, 0.66, trimDark, 0, 0.84, 0.06));
      const riderTorso = SP.makeBox(THREE, 0.44, 0.56, 0.32, SP.mat(THREE, 0x1e293b, { roughness: 0.7 }), 0, 1.18, 0.02);
      riderTorso.rotation.x = -0.18;
      const helmet = new THREE.Mesh(
        tagCached(new THREE.SphereGeometry(0.18, 10, 8)),
        SP.mat(THREE, 0xfacc15, { roughness: 0.18, metalness: 0.35 })
      );
      helmet.position.set(0, 1.58, -0.04);
      const visor = SP.makeBox(THREE, 0.24, 0.11, 0.16, glass, 0, 1.58, -0.14);
      g.add(riderTorso, helmet, visor);
      // Kurye çantası
      g.add(SP.makeBox(THREE, 0.58, 0.52, 0.56, SP.mat(THREE, spec.boxColor || 0xf97316, { roughness: 0.3 }), 0, 1.14, 0.64));
      const sign = SP.makeSignMesh(THREE, 0.52, 0.32, spec.sideText || "HIZLI\nKURYE", "#ea580c", "#ffffff", { nightGlow: true, fontSize: 38 });
      sign.position.set(0, 1.14, 0.93);
      g.add(sign);
      SP.addWheel(THREE, g, 0, 0.30, -0.74, 0.30, 0.15, 0xe5e7eb);
      SP.addWheel(THREE, g, 0, 0.30, 0.68, 0.30, 0.17, 0xe5e7eb);
      const hl = SP.mat(THREE, 0xf8fafc, { emissive: 0xe0f2fe, emissiveIntensity: 0.65 });
      const tl = SP.mat(THREE, 0x991b1b, { emissive: 0xef4444, emissiveIntensity: 0.5 });
      g.add(SP.makeBox(THREE, 0.22, 0.14, 0.08, hl, 0, 0.88, -0.78));
      g.add(SP.makeBox(THREE, 0.20, 0.11, 0.08, tl, 0, 0.72, 0.82));
      nightLights.push({ mat: hl, day: 0.65, night: 2.8 }, { mat: tl, day: 0.5, night: 2.2 });
      SP.addPlate(THREE, g, spec.plate || "52 KR 0039", -0.84, 0.95, 0.56, 0.56);
      SP.attachController(g, nightLights, animList, glowMeshes);
      g.userData.bodyMat = spec.allowRecolor ? bodyMat : null;
      return g;
    }

    // Alt şasi & aerodinamik marşpiyel (rocker panel)
    g.add(SP.makeBox(THREE, W - 0.14, 0.16, L - 0.36, trimDark, 0, baseY + 0.05, 0));

    // 5 Çift Kollu Alaşım Jantlı Tekerlekler + Çamurluk Kemeri Çerçeveleri
    const axles = spec.axles || [-L * 0.31, L * 0.31];
    axles.forEach(function (az) {
      SP.addWheel(THREE, g, -W / 2 + ww / 2 - 0.01, wr, az, wr, ww, spec.rimColor || 0xdbe2ea, spec.whitewall);
      SP.addWheel(THREE, g, W / 2 - ww / 2 + 0.01, wr, az, wr, ww, spec.rimColor || 0xdbe2ea, spec.whitewall);
      if (kind === "suv" || kind === "pickup" || kind === "hatch" || kind === "sedan" || kind === "coupe") {
        // Koyu çamurluk davlumbaz kemeri (tekeri gerçekçi çerçeveler!)
        [-1, 1].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.06, 0.14, wr * 1.92, trimDark, sx * (W / 2 - 0.005), wr * 1.92, az));
        });
      }
    });

    // Gece Far Hüzmesi (0 PointLight = Mobil 60 FPS!)
    const beamCone = new THREE.Mesh(
      new THREE.ConeGeometry(W * 0.72, 3.8, 8, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide })
    );
    beamCone.rotation.x = Math.PI / 2;
    beamCone.position.set(0, 0.22, -L / 2 - 1.9);
    beamCone.visible = false;
    g.add(beamCone);
    glowMeshes.push(beamCone);

    const isPassenger =
      kind === "sedan" || kind === "coupe" || kind === "cabrio" || kind === "limo" ||
      kind === "suv" || kind === "hatch" || kind === "retro" || kind === "supercar";

    if (isPassenger) {
      const cabW = W - 0.22;
      const cabH = spec.cabH || (kind === "suv" ? 0.80 : (kind === "supercar" ? 0.50 : (kind === "coupe" ? 0.58 : 0.64)));
      const cabL = spec.cabL || (kind === "limo" ? L * 0.62 : (kind === "suv" || kind === "hatch" ? L * 0.58 : L * 0.50));
      const cabZ = spec.cabZ !== undefined ? spec.cabZ : (kind === "suv" || kind === "hatch" ? 0.34 : 0.18);
      const cabY = baseY + H;
      const roofY = cabY + cabH;

      // 1) Pahlı ve Aerodinamik Yandan Profil Gövde (Eğimli Kaput + Kavisli Tamponlar + Kaslı Arka Çamurluk!)
      const halfL = L / 2;
      const noseH = kind === "supercar" ? baseY + H * 0.44 : (kind === "suv" ? baseY + H * 0.84 : baseY + H * 0.64);
      const hoodBaseZ = cabZ - cabL * 0.50;
      const rearTopH = kind === "supercar" ? cabY + 0.04 : (kind === "suv" || kind === "hatch" ? cabY - 0.02 : cabY - 0.06);
      const bodyPts = [
        [-halfL + 0.10, baseY + 0.04],
        [-halfL, baseY + 0.22],
        [-halfL + 0.04, noseH - 0.06, -halfL + 0.18, noseH],
        [hoodBaseZ, cabY],
        [halfL - 0.16, rearTopH],
        [halfL, rearTopH - 0.14],
        [halfL - 0.04, baseY + 0.12],
        [halfL - 0.16, baseY + 0.04]
      ];
      const bKey = "pbody_" + kind + "_" + W.toFixed(2) + "_" + H.toFixed(2) + "_" + L.toFixed(2) + "_" + baseY.toFixed(2);
      const bodyMesh = new THREE.Mesh(getProfileGeo(THREE, bKey, bodyPts, W, 0.07), bodyMat);
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      g.add(bodyMesh);

      // Ön spoyler dudağı & arka difüzör + çift krom egzoz çıkışı
      g.add(SP.makeBox(THREE, W - 0.08, 0.11, 0.22, trimDark, 0, baseY + 0.06, -halfL + 0.12));
      g.add(SP.makeBox(THREE, W - 0.08, 0.16, 0.22, trimDark, 0, baseY + 0.09, halfL - 0.10));
      [-W * 0.30, W * 0.30].forEach(function (ex) {
        const pipe = SP.makeCyl(THREE, 0.055, 0.055, 0.16, 8, chromeMat, ex, baseY + 0.10, halfL + 0.02);
        pipe.rotation.x = Math.PI / 2;
        g.add(pipe);
      });

      // Ön Panjur (Petek Izgara + Krom Çerçeve + Amblem) + LED Farlar + Arka LED Stop Şeridi + 52 Plaka (Pah Dışında = Sıfır Z-Fighting!)
      const grilleW = kind === "supercar" ? W * 0.56 : W * 0.44;
      const grilleH = kind === "suv" ? 0.30 : (kind === "supercar" ? 0.18 : 0.22);
      const grilleY = baseY + (noseH - baseY) * 0.58;
      const gMesh = new THREE.Mesh(getBoxGeo(THREE, grilleW, grilleH, 0.06), grilleMat);
      gMesh.position.set(0, grilleY, -halfL - 0.082);
      g.add(gMesh);
      const fullTail = kind === "supercar" || kind === "suv" || kind === "limo" || kind === "hatch";
      SP.addHeadAndTailLights(THREE, g, W / 2, grilleY + 0.04, -halfL - 0.082, rearTopH - 0.14, halfL + 0.082, nightLights, fullTail);
      SP.addPlate(THREE, g, spec.plate || "52 SP 0001", -halfL - 0.108, halfL + 0.108, baseY + 0.17, baseY + 0.22);

      // 2) Yatık Ön Camlı & Aerodinamik Tavanlı Gerçek Kabin (Artık Kutu Dikme Yok!)
      const fBaseZ = cabZ - cabL * 0.52;
      const bBaseZ = cabZ + cabL * 0.52;
      const fRake = kind === "supercar" ? 0.40 : (kind === "suv" ? 0.24 : 0.32);
      const bRake = kind === "suv" ? 0.14 : (kind === "hatch" ? 0.18 : (kind === "supercar" || kind === "coupe" ? 0.38 : 0.28));
      const fTopZ = fBaseZ + cabL * fRake;
      const bTopZ = bBaseZ - cabL * bRake;

      if (kind !== "cabrio") {
        // Tek Parça Yatık Koyu Yansımalı Cam Sera (Beveled Greenhouse)
        const glassPts = [
          [fBaseZ, cabY - 0.03],
          [fTopZ, roofY - 0.06],
          [(fTopZ + bTopZ) * 0.5, roofY - 0.02, bTopZ, roofY - 0.06],
          [bBaseZ, cabY - 0.03]
        ];
        const gKey = "pcabg2_" + kind + "_" + cabW.toFixed(2) + "_" + cabH.toFixed(2) + "_" + cabL.toFixed(2) + "_" + cabZ.toFixed(2);
        const glassDome = new THREE.Mesh(getProfileGeo(THREE, gKey, glassPts, cabW, 0.04), glass);
        glassDome.castShadow = false;
        glassDome.receiveShadow = true;
        g.add(glassDome);

        // Gövde Renginde Kavisli Tavan Kabuğu (Camın net üstünde, sıfır çakışma!)
        const roofPts = [
          [fTopZ - 0.03, roofY - 0.03],
          [(fTopZ + bTopZ) * 0.5, roofY + 0.08, bTopZ + 0.03, roofY - 0.03],
          [bTopZ + 0.01, roofY - 0.05],
          [fTopZ - 0.01, roofY - 0.05]
        ];
        const rKey = "proof2_" + kind + "_" + cabW.toFixed(2) + "_" + cabH.toFixed(2) + "_" + cabL.toFixed(2) + "_" + cabZ.toFixed(2);
        const roofCap = new THREE.Mesh(getProfileGeo(THREE, rKey, roofPts, cabW - 0.09, 0.03), bodyMat);
        roofCap.castShadow = true;
        g.add(roofCap);

        // Parlak Siyah B-Sütunu cam bölmesi + Köpekbalığı yüzgeci anten
        [-1, 1].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.03, cabH * 0.88, 0.12, trimDark, sx * (cabW / 2 - 0.005), cabY + cabH * 0.44, cabZ));
        });
        g.add(SP.makeBox(THREE, 0.05, 0.09, 0.18, trimDark, 0, roofY + 0.06, bTopZ - 0.12));

        // SUV Tavan Rayları
        if (kind === "suv") {
          [-cabW * 0.42, cabW * 0.42].forEach(function (rx) {
            g.add(SP.makeBox(THREE, 0.06, 0.06, (bTopZ - fTopZ) * 0.86, chromeMat, rx, roofY + 0.07, (fTopZ + bTopZ) * 0.5));
          });
        }
      } else {
        // Üstü Açık Roadster / Cabrio: Yatık Krom Çerçeveli Ön Cam + Deri Koltuklar + İkiz Roll-Bar!
        const wsTilt = 0.46;
        const wsMesh = SP.makeBox(THREE, cabW - 0.08, cabH * 0.78, 0.04, glass, 0, cabY + cabH * 0.36, fBaseZ + 0.18);
        wsMesh.rotation.x = wsTilt;
        const wsTopBar = SP.makeBox(THREE, cabW - 0.04, 0.06, 0.06, chromeMat, 0, cabY + cabH * 0.70, fBaseZ + 0.34);
        g.add(wsMesh, wsTopBar);
        // Görünür Deri Kokpit (Cabrio üstü açık olduğu için koltuklar net görünür!)
        const seatMat = SP.mat(THREE, spec.seatColor || 0x7c2d12, { roughness: 0.65 });
        [-W * 0.22, W * 0.22].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.44, 0.42, 0.14, seatMat, sx, cabY + 0.16, cabZ + 0.32));
          const hoop = new THREE.Mesh(tagCached(new THREE.TorusGeometry(0.16, 0.032, 6, 12, Math.PI)), chromeMat);
          hoop.position.set(sx, cabY + 0.32, cabZ + 0.46);
          g.add(hoop);
        });
      }

      // Aerodinamik Yan Dikiz Aynaları (Her iki kapıda!)
      [-1, 1].forEach(function (sx) {
        g.add(SP.makeBox(THREE, 0.16, 0.10, 0.18, bodyMat, sx * (W / 2 + 0.07), cabY + 0.06, fBaseZ + 0.18));
        g.add(SP.makeBox(THREE, 0.09, 0.05, 0.08, trimDark, sx * (W / 2 - 0.01), cabY + 0.03, fBaseZ + 0.18));
      });

      // Süper Spor / Coupe Arka Karbon Kanat & Cam Motor Kapağı
      if (kind === "supercar" || spec.spoiler) {
        const spY = rearTopH + 0.28;
        g.add(SP.makeBox(THREE, W - 0.06, 0.06, 0.30, trimDark, 0, spY, halfL - 0.24));
        [-W * 0.32, W * 0.32].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.07, 0.28, 0.16, trimDark, sx, spY - 0.14, halfL - 0.24));
        });
      }
      if (kind === "supercar") {
        g.add(SP.makeBox(THREE, 0.88, 0.16, 0.92, SP.mat(THREE, 0xdc2626, { metalness: 0.72, roughness: 0.2 }), 0, rearTopH - 0.02, L * 0.26));
        g.add(SP.makeBox(THREE, 1.04, 0.04, 1.06, glass, 0, rearTopH + 0.06, L * 0.26));
      }
      if (spec.underGlow) {
        const ugMat = SP.mat(THREE, spec.underGlow, { emissive: spec.underGlow, emissiveIntensity: 0.35 });
        g.add(SP.makeBox(THREE, W - 0.2, 0.04, L - 0.4, ugMat, 0, 0.08, 0));
        nightLights.push({ mat: ugMat, day: 0.35, night: 2.5 });
      }
    } else if (kind === "van" || kind === "bus" || kind === "doublebus" || kind === "camper" || kind === "foodtruck") {
      const lowerH = spec.lowerH || 0.85;
      const winH = spec.winH || 0.86;
      const totalH = lowerH + winH + 0.14;
      const roofY = baseY + totalH;
      const halfL = L / 2;
      const noseSlope = kind === "van" ? 0.55 : 0.38;

      // 1) Aerodinamik Kavisli Burunlu Otobüs / Minibüs Gövdesi (Tek Pahlı Profil!)
      const busPts = [
        [-halfL + 0.08, baseY + 0.04],
        [-halfL, baseY + lowerH * 0.55],
        [-halfL + noseSlope * 0.25, baseY + lowerH + 0.04],
        [-halfL + noseSlope, roofY - 0.12],
        [-halfL + noseSlope + 0.24, roofY, halfL - 0.22, roofY],
        [halfL, roofY - 0.10],
        [halfL, baseY + 0.12],
        [halfL - 0.12, baseY + 0.04]
      ];
      const busKey = "pbus_" + kind + "_" + W.toFixed(2) + "_" + totalH.toFixed(2) + "_" + L.toFixed(2);
      const busBody = new THREE.Mesh(getProfileGeo(THREE, busKey, busPts, W, 0.08), bodyMat);
      busBody.castShadow = true;
      busBody.receiveShadow = true;
      g.add(busBody);

      // 2) Kesintisiz Panoramik Koyu Cam Şeridi (Gövde pahından net öne taşık = Sıfır Z-Fighting!)
      const bWinPts = [
        [-halfL + noseSlope * 0.12 - 0.05, baseY + lowerH + 0.02],
        [-halfL + noseSlope - 0.09, roofY - 0.16],
        [halfL - 0.18, roofY - 0.16],
        [halfL - 0.18, baseY + lowerH + 0.04]
      ];
      const bwKey = "pbusw2_" + kind + "_" + W.toFixed(2) + "_" + totalH.toFixed(2) + "_" + L.toFixed(2);
      const winWrap = new THREE.Mesh(getProfileGeo(THREE, bwKey, bWinPts, W + 0.08, 0.02), glass);
      winWrap.castShadow = false;
      g.add(winWrap);

      // Ön Panjur, Tampon, Farlar, Stop & Plaka (Pah Dışında = Sıfır Titreme!)
      const gMesh = new THREE.Mesh(getBoxGeo(THREE, W * 0.52, 0.28, 0.06), grilleMat);
      gMesh.position.set(0, baseY + lowerH * 0.44, -halfL - 0.09);
      g.add(gMesh);
      g.add(SP.makeBox(THREE, W + 0.04, 0.18, 0.20, trimDark, 0, baseY + 0.12, -halfL + 0.06));
      g.add(SP.makeBox(THREE, W + 0.04, 0.18, 0.20, trimDark, 0, baseY + 0.12, halfL - 0.06));
      SP.addHeadAndTailLights(THREE, g, W / 2, baseY + lowerH * 0.46, -halfL - 0.09, baseY + lowerH * 0.52, halfL + 0.09, nightLights, false);
      SP.addPlate(THREE, g, spec.plate || "52 BB 0006", -halfL - 0.115, halfL + 0.115, baseY + 0.16, baseY + 0.22);

      // Uzun Otobüs / Minibüs Yan Aynaları + Tavan Klima Ünitesi
      [-1, 1].forEach(function (sx) {
        g.add(SP.makeBox(THREE, 0.10, 0.34, 0.14, trimDark, sx * (W / 2 + 0.14), baseY + lowerH + 0.32, -halfL + noseSlope * 0.4));
        g.add(SP.makeBox(THREE, 0.16, 0.05, 0.06, trimDark, sx * (W / 2 + 0.06), baseY + lowerH + 0.42, -halfL + noseSlope * 0.4));
      });
      if (kind === "bus" || kind === "van") {
        g.add(SP.makeBox(THREE, W * 0.62, 0.20, Math.min(2.6, L * 0.32), SP.mat(THREE, 0xe2e8f0, { roughness: 0.3 }), 0, roofY + 0.10, -L * 0.05));
      }

      if (kind === "doublebus") {
        const deckY = roofY + 0.04;
        [-1, 1].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.08, 0.68, L - 0.5, bodyMat, sx * (W / 2 - 0.04), deckY + 0.34, 0.1));
        });
        g.add(SP.makeBox(THREE, W, 0.68, 0.08, bodyMat, 0, deckY + 0.34, halfL - 0.12));
        const dWs = SP.makeBox(THREE, W - 0.1, 0.52, 0.06, glass, 0, deckY + 0.26, -halfL + noseSlope + 0.1);
        dWs.rotation.x = 0.25;
        g.add(dWs);
      }
      if (kind === "foodtruck") {
        const awning = SP.makeBox(THREE, 0.95, 0.08, 2.4, SP.mat(THREE, 0xef4444), W / 2 + 0.45, roofY - 0.18, 0.2);
        awning.rotation.z = -0.3;
        g.add(awning);
        g.add(SP.makeBox(THREE, 0.45, 0.08, 2.3, SP.mat(THREE, 0xfef3c7), W / 2 + 0.2, baseY + lowerH, 0.2));
      }
      if (kind === "camper") {
        g.add(SP.makeBox(THREE, 1.3, 0.06, 1.8, SP.mat(THREE, 0x1e3a8a, { metalness: 0.6 }), 0, roofY + 0.12, 0.2));
      }
      if (spec.ledText) {
        const led = SP.makeSignMesh(THREE, W * 0.72, 0.24, spec.ledText, "#09090b", "#fbbf24", {
          nightGlow: true, glowColor: "#fbbf24", fontSize: 38, dayGlow: 0.45
        });
        led.position.set(0, roofY - 0.20, -halfL + noseSlope - 0.06);
        led.rotation.y = Math.PI;
        g.add(led);
      }
    } else {
      // 3) AVRUPA TİPİ AERODİNAMİK KAMYON / TIR / TANKER / İTFAİYE / PİKAP KABİNİ
      const cabL = spec.cabL || 2.15;
      const cabH = spec.cabH || 1.72;
      const halfL = L / 2;
      const cabFrontZ = -halfL;
      const cabBackZ = cabFrontZ + cabL;
      const cabColor = spec.cabColor !== undefined ? spec.cabColor : mainCol;
      const cabMat = SP.mat(THREE, cabColor, {
        unique: !!spec.allowRecolor,
        roughness: 0.18,
        metalness: 0.55
      });
      if (cabMat) cabMat.envMapIntensity = 1.45;
      const isPickup = kind === "pickup";

      if (isPickup) {
        // Pikap: Uzun kaslı SUV kaputu + eğimli çift kabin!
        const pHoodZ = cabFrontZ + cabL * 0.42;
        const pPts = [
          [cabFrontZ + 0.06, baseY + 0.04],
          [cabFrontZ, baseY + 0.64],
          [pHoodZ, baseY + 0.78],
          [pHoodZ + 0.32, baseY + cabH],
          [cabBackZ, baseY + cabH],
          [cabBackZ, baseY + 0.04]
        ];
        const pkKey = "ppick_" + W.toFixed(2) + "_" + cabH.toFixed(2) + "_" + cabL.toFixed(2);
        const pkCab = new THREE.Mesh(getProfileGeo(THREE, pkKey, pPts, W, 0.06), cabMat);
        pkCab.castShadow = true;
        pkCab.receiveShadow = true;
        g.add(pkCab);
        const pkWinPts = [
          [pHoodZ - 0.07, baseY + 0.78],
          [pHoodZ + 0.24, baseY + cabH - 0.10],
          [cabBackZ - 0.08, baseY + cabH - 0.10],
          [cabBackZ - 0.08, baseY + 0.78]
        ];
        const pkwKey = "ppickw2_" + W.toFixed(2) + "_" + cabH.toFixed(2) + "_" + cabL.toFixed(2);
        g.add(new THREE.Mesh(getProfileGeo(THREE, pkwKey, pkWinPts, W + 0.08, 0.02), glass));
      } else {
        // Modern Euro Kamyon / Tır Kabini (Hafif yatık ön cam + tavan rüzgarlığı + güneşlik!)
        const cPts = [
          [cabFrontZ + 0.06, baseY + 0.04],
          [cabFrontZ, baseY + 0.86],
          [cabFrontZ + 0.24, baseY + cabH - 0.08],
          [cabFrontZ + 0.42, baseY + cabH, cabBackZ, baseY + cabH],
          [cabBackZ, baseY + 0.04]
        ];
        const tcKey = "ptcab_" + W.toFixed(2) + "_" + cabH.toFixed(2) + "_" + cabL.toFixed(2);
        const cabMesh = new THREE.Mesh(getProfileGeo(THREE, tcKey, cPts, W, 0.07), cabMat);
        cabMesh.castShadow = true;
        cabMesh.receiveShadow = true;
        g.add(cabMesh);

        // Yatık panoramik tır ön & yan camı (Gövde pahından net öne taşık = Sıfır Z-Fighting!)
        const cwPts = [
          [cabFrontZ - 0.055, baseY + 0.90],
          [cabFrontZ + 0.15, baseY + cabH - 0.16],
          [cabBackZ - 0.22, baseY + cabH - 0.16],
          [cabBackZ - 0.22, baseY + 0.92]
        ];
        const tcwKey = "ptcabw2_" + W.toFixed(2) + "_" + cabH.toFixed(2) + "_" + cabL.toFixed(2);
        g.add(new THREE.Mesh(getProfileGeo(THREE, tcwKey, cwPts, W + 0.08, 0.02), glass));
        // Ön güneşlik (sun visor) + Aerodinamik tavan rüzgarlığı
        g.add(SP.makeBox(THREE, W - 0.06, 0.14, 0.18, trimDark, 0, baseY + cabH - 0.06, cabFrontZ + 0.14));
        if (kind === "truck" || kind === "tanker" || !spec.lightbar) {
          const defl = SP.makeBox(THREE, W - 0.22, 0.34, cabL * 0.55, cabMat, 0, baseY + cabH + 0.14, cabBackZ - cabL * 0.28);
          defl.rotation.x = 0.28;
          g.add(defl);
        }
      }

      // Kamyon Ön Tampon, Geniş Izgara, Uzun Aynalar, Farlar, Stop & Plaka (Pah Dışında = Sıfır Titreme!)
      g.add(SP.makeBox(THREE, W + 0.06, 0.26, 0.24, trimDark, 0, baseY + 0.16, cabFrontZ + 0.06));
      g.add(SP.makeBox(THREE, W + 0.04, 0.20, 0.18, trimDark, 0, baseY + 0.14, halfL - 0.06));
      const tGrille = new THREE.Mesh(getBoxGeo(THREE, W * 0.62, 0.44, 0.06), grilleMat);
      tGrille.position.set(0, baseY + 0.54, cabFrontZ - 0.085);
      g.add(tGrille);
      [-1, 1].forEach(function (sx) {
        g.add(SP.makeBox(THREE, 0.10, 0.38, 0.12, trimDark, sx * (W / 2 + 0.16), baseY + 1.18, cabFrontZ + 0.36));
        g.add(SP.makeBox(THREE, 0.18, 0.04, 0.05, trimDark, sx * (W / 2 + 0.08), baseY + 1.32, cabFrontZ + 0.36));
      });
      SP.addHeadAndTailLights(THREE, g, W / 2, baseY + 0.44, cabFrontZ - 0.085, baseY + 0.36, halfL + 0.085, nightLights, false);
      SP.addPlate(THREE, g, spec.plate || "52 TR 0028", cabFrontZ - 0.112, halfL + 0.112, baseY + 0.16, baseY + 0.20);

      // Kasa / Tanker / Özel Üst Yapı
      const bedL = L - cabL - 0.18;
      const bedZ = cabBackZ + 0.14 + bedL / 2;
      const bedMat = SP.mat(THREE, spec.bedColor || spec.secondaryColor || 0x475569, { roughness: 0.38, metalness: 0.35 });

      // Şasi Yan Yakıt Tankı & Alt Koruma Demiri
      if (!isPickup && bedL > 2.2) {
        const fuelTank = SP.makeCyl(THREE, 0.24, 0.24, Math.min(1.4, bedL * 0.35), 10, chromeMat, -W / 2 + 0.24, baseY + 0.14, bedZ - bedL * 0.24);
        fuelTank.rotation.x = Math.PI / 2;
        g.add(fuelTank);
        g.add(SP.makeBox(THREE, 0.06, 0.16, bedL * 0.55, chromeMat, W / 2 - 0.06, baseY + 0.14, bedZ));
      }

      if (kind === "tanker") {
        // Parlak Krom Yakıt Tankeri + Yarım Küre Başlıklar + 3 Çelik Kuşak + Üst Yürüyüş Yolu!
        const tankMat = SP.mat(THREE, spec.bedColor || 0xdbe2ea, { roughness: 0.16, metalness: 0.86 });
        const tr = W * 0.46;
        const tank = SP.makeCyl(THREE, tr, tr, bedL - 0.5, 20, tankMat, 0, baseY + 1.08, bedZ);
        tank.rotation.x = Math.PI / 2;
        tank.castShadow = true;
        g.add(tank);
        const domeGeo = tagCached(new THREE.SphereGeometry(tr, 16, 10));
        [-1, 1].forEach(function (sd) {
          const dome = new THREE.Mesh(domeGeo, tankMat);
          dome.scale.set(1, 1, 0.45);
          dome.position.set(0, baseY + 1.08, bedZ + sd * (bedL * 0.5 - 0.25));
          g.add(dome);
        });
        [-bedL * 0.28, 0, bedL * 0.28].forEach(function (bz) {
          const ring = SP.makeCyl(THREE, tr + 0.03, tr + 0.03, 0.12, 18, trimDark, 0, baseY + 1.08, bedZ + bz);
          ring.rotation.x = Math.PI / 2;
          g.add(ring);
        });
        g.add(SP.makeBox(THREE, 0.62, 0.08, bedL * 0.76, trimDark, 0, baseY + 1.08 + tr + 0.04, bedZ));
      } else if (kind === "mixer") {
        const drumGroup = new THREE.Group();
        const drum = SP.makeCyl(THREE, W * 0.34, W * 0.47, bedL * 0.92, 16, SP.mat(THREE, 0xf59e0b, { roughness: 0.32, metalness: 0.3 }), 0, 0, 0);
        drum.rotation.x = Math.PI / 2;
        drumGroup.add(drum);
        const stripe = SP.makeCyl(THREE, W * 0.45, W * 0.45, 0.48, 16, trimDark, 0, 0, 0);
        stripe.rotation.x = Math.PI / 2;
        drumGroup.add(stripe);
        drumGroup.position.set(0, baseY + 1.25, bedZ);
        drumGroup.rotation.x = -0.18;
        g.add(drumGroup);
        animList.push(function (t) { drumGroup.rotation.z = t * 1.8; });
      } else if (kind === "garbage") {
        g.add(SP.makeBox(THREE, W, 1.58, bedL * 0.78, bedMat, 0, baseY + 0.96, bedZ - bedL * 0.1));
        const hopper = SP.makeBox(THREE, W - 0.08, 1.28, bedL * 0.32, SP.mat(THREE, 0x15803d, { roughness: 0.35 }), 0, baseY + 0.86, bedZ + bedL * 0.36);
        hopper.rotation.x = 0.28;
        g.add(hopper);
      } else if (kind === "firetruck") {
        g.add(SP.makeBox(THREE, W, 1.48, bedL, bodyMat, 0, baseY + 0.94, bedZ));
        // İki yanda gümüş alüminyum ekipman panjurları + tavan merdiveni
        [-1, 1].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.05, 0.92, bedL * 0.76, chromeMat, sx * (W / 2 + 0.01), baseY + 0.88, bedZ));
        });
        const ladder = SP.makeBox(THREE, 0.65, 0.22, bedL + 1.2, chromeMat, 0, baseY + 1.84, bedZ - 0.2);
        ladder.rotation.x = 0.14;
        g.add(ladder);
      } else if (kind === "crane") {
        g.add(SP.makeBox(THREE, W, 0.42, bedL, secMat, 0, baseY + 0.42, bedZ));
        const boom = SP.makeBox(THREE, 0.35, 0.35, bedL * 1.15, SP.mat(THREE, 0xfacc15, { metalness: 0.4 }), 0, baseY + 1.35, bedZ - 0.2);
        boom.rotation.x = 0.32;
        g.add(boom);
        g.add(SP.makeBox(THREE, 0.95, 0.85, 0.85, SP.mat(THREE, 0xf8fafc), 0, baseY + 2.15, bedZ - bedL * 0.45));
      } else if (kind === "tow") {
        const ramp = SP.makeBox(THREE, W, 0.18, bedL, secMat, 0, baseY + 0.38, bedZ);
        ramp.rotation.x = 0.08;
        g.add(ramp);
        g.add(SP.makeBox(THREE, W * 0.7, 0.28, 0.32, trimDark, 0, baseY + 0.66, bedZ - bedL * 0.4));
      } else if (kind === "dump") {
        g.add(SP.makeBox(THREE, W, 1.18, bedL, bedMat, 0, baseY + 0.82, bedZ));
        const sand = new THREE.Mesh(new THREE.ConeGeometry(W * 0.45, 0.65, 6), SP.mat(THREE, 0xd6b07c, { roughness: 0.95 }));
        sand.position.set(0, baseY + 1.52, bedZ);
        sand.scale.set(1, 0.7, bedL / W);
        g.add(sand);
      } else if (kind === "pickup" || kind === "flatbed") {
        // Pikap kasası: gövde rengi yan duvarlar + koyu kasa içi + krom roll-bar!
        g.add(SP.makeBox(THREE, W, 0.56, bedL, isPickup ? cabMat : bedMat, 0, baseY + 0.46, bedZ));
        g.add(SP.makeBox(THREE, W - 0.20, 0.08, bedL - 0.20, trimDark, 0, baseY + 0.74, bedZ));
        if (isPickup) {
          g.add(SP.makeBox(THREE, W - 0.18, 0.08, 0.08, chromeMat, 0, baseY + cabH - 0.08, cabBackZ + 0.22));
          [-W * 0.42, W * 0.42].forEach(function (rx) {
            g.add(SP.makeBox(THREE, 0.07, 0.78, 0.08, chromeMat, rx, baseY + 1.12, cabBackZ + 0.22));
          });
        }
        if (spec.cargoBoxes) {
          g.add(SP.makeBox(THREE, 0.75, 0.65, 0.75, SP.mat(THREE, 0xb45309), -0.35, baseY + 0.85, bedZ - 0.3));
          g.add(SP.makeBox(THREE, 0.72, 0.55, 0.72, SP.mat(THREE, 0xd97706), 0.36, baseY + 0.80, bedZ + 0.35));
        }
      } else if (kind === "sweeper") {
        g.add(SP.makeBox(THREE, W - 0.1, 1.25, bedL, bedMat, 0, baseY + 0.82, bedZ));
        [-0.78, 0.78].forEach(function (bx) {
          const brush = SP.makeCyl(THREE, 0.42, 0.42, 0.18, 10, SP.mat(THREE, 0xfacc15), bx, 0.14, -halfL - 0.25);
          g.add(brush);
          animList.push(function (t) { brush.rotation.y = t * 5 * (bx > 0 ? 1 : -1); });
        });
      } else if (kind === "snowplow") {
        g.add(SP.makeBox(THREE, W, 1.05, bedL, bedMat, 0, baseY + 0.75, bedZ));
        const blade = SP.makeBox(THREE, W + 0.65, 0.78, 0.16, SP.mat(THREE, 0xf97316, { metalness: 0.4 }), 0, 0.48, -halfL - 0.48);
        blade.rotation.y = 0.22;
        g.add(blade);
      } else {
        // Nervürlü Çelik Konteyner / Lojistik Dorsesi (bumpMap Kabartmalı!)
        const boxH = spec.boxH || 1.85;
        const ribMatKey = "ribbox_" + (spec.bedColor || spec.secondaryColor || 0x475569);
        if (!spMatCache[ribMatKey]) {
          spMatCache[ribMatKey] = tagCached(new THREE.MeshStandardMaterial({
            color: spec.bedColor || spec.secondaryColor || 0x475569,
            bumpMap: getContainerRibBump(THREE),
            bumpScale: 0.06,
            roughness: 0.42,
            metalness: 0.34
          }));
        }
        const cargoBox = new THREE.Mesh(getBoxGeo(THREE, W + 0.04, boxH, bedL), spMatCache[ribMatKey]);
        cargoBox.position.set(0, baseY + boxH / 2 + 0.22, bedZ);
        cargoBox.castShadow = true;
        cargoBox.receiveShadow = true;
        g.add(cargoBox);
        // Alüminyum üst köşe çıtaları
        g.add(SP.makeBox(THREE, W + 0.08, 0.08, bedL + 0.04, chromeMat, 0, baseY + boxH + 0.22, bedZ));
      }
    }

    if (spec.sideText) {
      const sw = Math.min(L * 0.56, 3.5);
      const sh = 0.54;
      const sy = spec.sideY || (baseY + 1.05);
      const sz = spec.sideZ || 0.35;
      [-1, 1].forEach(function (sx) {
        const sMesh = SP.makeSignMesh(THREE, sw, sh, spec.sideText, spec.sideBg || "#1e293b", spec.sideFg || "#ffffff", { fontSize: 42 });
        sMesh.position.set(sx * (W / 2 + 0.03), sy, sz);
        sMesh.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
        g.add(sMesh);
      });
    }

    let taxiSignRef = null;
    if (spec.taxiSign) {
      taxiSignRef = SP.makeSignMesh(THREE, 0.62, 0.24, "TAKSİ", "#facc15", "#111827", { nightGlow: true, glowColor: "#fef08a", fontSize: 48, dayGlow: 0.35 });
      taxiSignRef.position.set(0, baseY + H + (spec.cabH || 0.64) + 0.16, 0.16);
      taxiSignRef.rotation.y = Math.PI;
      g.add(taxiSignRef);
      const tSignB = taxiSignRef.clone();
      tSignB.rotation.y = 0;
      g.add(tSignB);
    }

    if (spec.lightbar) {
      const lbY = spec.lightbarY || (baseY + H + (spec.cabH || 0.64) + 0.06);
      const lbZ = spec.lightbarZ !== undefined ? spec.lightbarZ : 0.08;
      SP.addLightbar(THREE, g, lbY, lbZ, spec.lightbar[0], spec.lightbar[1], animList);
    }

    if (spec.flags) {
      [-1, 1].forEach(function (sx) {
        SP.addFlag(THREE, g, sx * (W / 2 - 0.14), baseY + H * 0.82, -L / 2 + 0.44, 0.58, true, animList);
      });
    }

    if (spec.satelliteDish) {
      const dish = new THREE.Group();
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), SP.mat(THREE, 0xf8fafc));
      bowl.rotation.x = Math.PI * 0.72;
      dish.add(bowl);
      dish.position.set(0, baseY + (spec.boxH || 1.85) + 0.55, 0.5);
      g.add(dish);
      animList.push(function (t) { dish.rotation.y = t * 1.2; });
    }

    SP.attachController(g, nightLights, animList, glowMeshes);
    g.userData.bodyMat = spec.allowRecolor ? bodyMat : null;
    g.userData.roofMat = spec.allowRecolor ? bodyMat : null;
    g.userData.headlightBeam = beamCone;
    if (taxiSignRef) g.userData.taxiSign = taxiSignRef;
    return g;
  };

  // --- 32 FARKLI BİNA TİPİNİ İNŞA EDEN MOTOR (Sıfır PointLight + Çift Cephe Okunaklı Tabela!) ---
  SP.buildBuilding = function (THREE, spec, opts) {
    opts = opts || {};
    const g = new THREE.Group();
    const nightLights = [];
    const animList = [];
    const glowMeshes = [];

    const pw = spec.plotW || 16;
    const pd = spec.plotD || 14;
    if (!opts.noBasePad) {
      const groundMat = SP.mat(THREE, spec.groundColor || 0x475569, { roughness: 0.92, metalness: 0.05 });
      g.add(SP.makeBox(THREE, pw, 0.16, pd, groundMat, 0, 0.08, 0));
    }

    const wallMat = SP.mat(THREE, opts.wallColor || spec.wallColor || 0xe2e8f0, { roughness: 0.62, metalness: 0.1 });
    const accentMat = SP.mat(THREE, opts.accentColor || spec.accentColor || 0x1e3a8a, { roughness: 0.38, metalness: 0.28 });
    const roofMat = SP.mat(THREE, spec.roofColor || 0x334155, { roughness: 0.72 });
    const glass = SP.glassMat(THREE, spec.glassTint || 0x93c5fd, 0.38);

    const bw = spec.w || 11;
    const bh = (spec.h || 7.5) * (opts.heightMult || 1.0);
    const bd = spec.d || 8.5;
    const bz = spec.zOffset || 0.8;

    if (spec.arch === "park") {
      g.add(SP.makeBox(THREE, pw - 0.6, 0.18, pd - 0.6, SP.mat(THREE, 0x2e7d32, { roughness: 0.95 }), 0, 0.1, 0));
      g.add(SP.makeBox(THREE, 2.4, 0.2, pd - 0.6, SP.mat(THREE, 0xd6d3d1), 0, 0.11, 0));
      g.add(SP.makeBox(THREE, pw - 0.6, 0.2, 2.4, SP.mat(THREE, 0xd6d3d1), 0, 0.11, 0));
      g.add(SP.makeCyl(THREE, 2.5, 2.7, 0.6, 18, SP.mat(THREE, 0xe2e8f0), 0, 0.4, 0));
      const waterMat = SP.mat(THREE, 0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.1 });
      g.add(SP.makeCyl(THREE, 2.2, 2.2, 0.12, 18, waterMat, 0, 0.66, 0));
      nightLights.push({ mat: waterMat, day: 0.35, night: 1.5 });
      const jet = SP.makeCyl(THREE, 0.12, 0.36, 2.2, 10, SP.mat(THREE, 0xbae6fd, { transparent: true, opacity: 0.75 }), 0, 1.75, 0);
      g.add(jet);
      animList.push(function (t) { jet.scale.y = 0.85 + Math.sin(t * 6) * 0.22; });
      g.add(SP.makeCyl(THREE, 1.8, 1.8, 0.15, 6, SP.mat(THREE, 0x92400e), -4.8, 2.5, -3.5));
      [-5.6, -4.0].forEach(function (kx) {
        g.add(SP.makeCyl(THREE, 0.08, 0.08, 2.4, 8, SP.mat(THREE, 0x78350f), kx, 1.25, -3.5));
      });
      [[-5.5, 3.8], [5.5, 3.8], [5.2, -3.6], [-5.2, -3.8]].forEach(function (p) { SP.addTree(THREE, g, p[0], p[1], 1.15); });
      SP.addStreetLamp(THREE, g, -2.5, -4.5, 4.4, nightLights);
      SP.addStreetLamp(THREE, g, 2.5, 4.5, 4.4, nightLights);
    } else if (spec.arch === "stadium") {
      const pitchMat = SP.mat(THREE, 0x16a34a, { emissive: 0x15803d, emissiveIntensity: 0.15, roughness: 0.85 });
      g.add(SP.makeBox(THREE, 13, 0.22, 9, pitchMat, 0, 0.12, 0));
      nightLights.push({ mat: pitchMat, day: 0.15, night: 0.75 });
      g.add(SP.makeBox(THREE, 0.12, 0.24, 8.6, SP.mat(THREE, 0xffffff), 0, 0.13, 0));
      g.add(SP.makeBox(THREE, 15, 3.4, 2.2, wallMat, 0, 1.8, 5.5));
      g.add(SP.makeBox(THREE, 15, 3.4, 2.2, wallMat, 0, 1.8, -5.5));
      g.add(SP.makeBox(THREE, 2.2, 3.0, 11, accentMat, -7.2, 1.6, 0));
      g.add(SP.makeBox(THREE, 2.2, 3.0, 11, accentMat, 7.2, 1.6, 0));
      const sb = SP.makeSignMesh(THREE, 4.6, 1.6, opts.signText || "ŞEHİR SPOR  3 - 1  KONUK", "#0f172a", "#4ade80", {
        nightGlow: true, glowColor: "#4ade80", fontSize: 36, dayGlow: 0.45
      });
      sb.position.set(0, 4.5, 5.4);
      sb.rotation.y = Math.PI;
      g.add(sb);
      [[-7.8, -5.8], [7.8, -5.8], [-7.8, 5.8], [7.8, 5.8]].forEach(function (p) {
        g.add(SP.makeCyl(THREE, 0.16, 0.24, 8.5, 8, SP.mat(THREE, 0x94a3b8, { metalness: 0.7 }), p[0], 4.25, p[1]));
        const lm = SP.mat(THREE, 0xfef9c3, { emissive: 0xffffff, emissiveIntensity: 0.35 });
        g.add(SP.makeBox(THREE, 1.1, 0.55, 0.35, lm, p[0], 8.6, p[1]));
        nightLights.push({ mat: lm, day: 0.35, night: 3.4 });
      });
    } else if (spec.arch === "energy") {
      g.add(SP.makeBox(THREE, 5.5, 3.2, 4.5, wallMat, -4.2, 1.7, 2.5));
      for (let i = 0; i < 3; i++) {
        const panel = SP.makeBox(THREE, 2.6, 0.12, 1.6, SP.mat(THREE, 0x1d4ed8, { metalness: 0.6, roughness: 0.2 }), -4 + i * 3.8, 1.1, -3.2);
        panel.rotation.x = 0.35;
        g.add(panel);
      }
      [[4.2, 2.0], [1.2, 3.8]].forEach(function (p, idx) {
        g.add(SP.makeCyl(THREE, 0.22, 0.42, 9.5, 10, SP.mat(THREE, 0xf8fafc), p[0], 4.8, p[1]));
        const hub = new THREE.Group();
        hub.position.set(p[0], 9.5, p[1] - 0.35);
        for (let b = 0; b < 3; b++) {
          const blade = SP.makeBox(THREE, 0.28, 3.2, 0.08, SP.mat(THREE, 0xffffff), 0, 1.6, 0);
          const holder = new THREE.Group();
          holder.rotation.z = (b * Math.PI * 2) / 3;
          holder.add(blade);
          hub.add(holder);
        }
        g.add(hub);
        animList.push(function (t) { hub.rotation.z = -t * (1.8 + idx * 0.4); });
      });
    } else if (spec.arch === "lunapark") {
      g.add(SP.makeBox(THREE, 4.5, 2.6, 3.2, accentMat, -4.5, 1.4, 3.2));
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(1.5, 6.2, 0.5);
      const ringMat = SP.mat(THREE, 0xfacc15, { emissive: 0xf59e0b, emissiveIntensity: 0.4 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.14, 8, 24), ringMat);
      nightLights.push({ mat: ringMat, day: 0.4, night: 2.2 });
      wheelGroup.add(ring);
      const gondolas = [];
      const colors = [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0xa855f7];
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2;
        const spoke = SP.makeBox(THREE, 0.08, 4.4, 0.08, SP.mat(THREE, 0xe2e8f0), Math.cos(ang) * 2.2, Math.sin(ang) * 2.2, 0);
        spoke.rotation.z = ang - Math.PI / 2;
        wheelGroup.add(spoke);
        const pod = SP.makeBox(THREE, 0.72, 0.82, 0.68, SP.mat(THREE, colors[i % colors.length]), Math.cos(ang) * 4.4, Math.sin(ang) * 4.4, 0);
        wheelGroup.add(pod);
        gondolas.push(pod);
      }
      g.add(wheelGroup);
      [-1.4, 1.4].forEach(function (dx) {
        const leg = SP.makeBox(THREE, 0.28, 6.6, 0.28, SP.mat(THREE, 0x334155), 1.5 + dx, 3.2, 0.5);
        leg.rotation.z = dx > 0 ? 0.22 : -0.22;
        g.add(leg);
      });
      animList.push(function (t) {
        wheelGroup.rotation.z = t * 0.45;
        for (let gi = 0; gi < gondolas.length; gi++) gondolas[gi].rotation.z = -t * 0.45;
      });
    } else if (spec.arch === "fuel" || spec.arch === "ev") {
      const canopyH = 4.6;
      g.add(SP.makeBox(THREE, 11.5, 0.65, 6.2, accentMat, 0, canopyH, -1.5));
      const stripMat = SP.mat(THREE, spec.stripColor || 0xfacc15, { emissive: spec.stripColor || 0xfacc15, emissiveIntensity: 0.45 });
      g.add(SP.makeBox(THREE, 11.6, 0.16, 6.3, stripMat, 0, canopyH - 0.25, -1.5));
      nightLights.push({ mat: stripMat, day: 0.45, night: 2.5 });
      [[-4.2, -1.5], [4.2, -1.5]].forEach(function (p) {
        g.add(SP.makeCyl(THREE, 0.28, 0.32, canopyH, 10, SP.mat(THREE, 0xe2e8f0), p[0], canopyH / 2, p[1]));
      });
      for (let i = 0; i < 4; i++) {
        const px = -3.0 + i * 2.0;
        g.add(SP.makeBox(THREE, 0.62, 1.65, 0.48, SP.mat(THREE, spec.arch === "ev" ? 0x10b981 : 0xef4444), px, 0.95, -1.5));
        const scr = SP.mat(THREE, 0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 0.55 });
        g.add(SP.makeBox(THREE, 0.42, 0.32, 0.04, scr, px, 1.35, -1.76));
        nightLights.push({ mat: scr, day: 0.55, night: 2.0 });
      }
      g.add(SP.makeBox(THREE, 9.5, 3.4, 3.8, wallMat, 0, 1.8, 4.2));
      g.add(SP.makeBox(THREE, 7.6, 2.3, 0.08, glass, 0, 1.35, 2.28));
      g.add(SP.makeBox(THREE, 1.6, 6.8, 0.45, accentMat, 6.2, 3.4, -4.6));
      const totemSign = SP.makeSignMesh(THREE, 1.48, 3.2, spec.arch === "ev" ? "EV ŞARJ\nDC 350kW\n8.90 ₺" : "ŞEHİR PETROL\nBENZİN 44.50\nMOTORİN 43.80", "#0f172a", "#fde047", {
        nightGlow: true, glowColor: "#fde047", w: 256, h: 512, fontSize: 34, dayGlow: 0.35
      });
      totemSign.position.set(6.2, 4.4, -4.85);
      totemSign.rotation.y = Math.PI;
      g.add(totemSign);
    } else if (spec.arch === "mosque") {
      g.add(SP.makeBox(THREE, 9.5, 5.2, 9.5, wallMat, 0, 2.7, 0.8));
      const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), SP.mat(THREE, 0x64748b, { metalness: 0.35 }));
      dome.position.set(0, 5.3, 0.8);
      g.add(dome);
      [-5.6, 5.6].forEach(function (mx) {
        g.add(SP.makeCyl(THREE, 0.48, 0.62, 11.5, 12, wallMat, mx, 5.8, -2.6));
        const sMat = SP.mat(THREE, 0xfef08a, { emissive: 0xfde047, emissiveIntensity: 0.28 });
        g.add(SP.makeCyl(THREE, 0.78, 0.72, 0.55, 12, sMat, mx, 8.6, -2.6));
        nightLights.push({ mat: sMat, day: 0.28, night: 2.2 });
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.6, 12), SP.mat(THREE, 0x475569));
        cone.position.set(mx, 12.8, -2.6);
        g.add(cone);
      });
      const mahya = SP.makeSignMesh(THREE, 8.2, 0.75, "HOŞ GELDİNİZ", "#0f172a", "#fde047", {
        nightGlow: true, glowColor: "#fde047", fontSize: 52, dayGlow: 0.35
      });
      mahya.position.set(0, 9.6, -2.6);
      mahya.rotation.y = Math.PI;
      g.add(mahya);
      g.add(SP.makeCyl(THREE, 1.4, 1.4, 0.9, 8, SP.mat(THREE, 0xd6d3d1), 0, 0.5, -5.2));
      g.add(SP.makeCyl(THREE, 0.1, 1.8, 0.9, 8, SP.mat(THREE, 0x64748b), 0, 2.6, -5.2));
    } else if (spec.arch === "ilce_belediye") {
      // 🏛️ TÜRK İLÇE BELEDİYE BAŞKANLIĞI HİZMET BİNASI (Kiremit Çatılı, Saat Kuleli, Kemerli Girişli, Başkanlık Balkonlu & Tören Anıtlı!)
      const creamMat = SP.mat(THREE, opts.wallColor || 0xfef3c7, { roughness: 0.48, metalness: 0.08 });
      const stoneMat = SP.mat(THREE, 0xe2e8f0, { roughness: 0.42, metalness: 0.12 });
      const tileRoofMat = SP.mat(THREE, 0x9a3412, { roughness: 0.62, metalness: 0.12 });
      const tealTrimMat = SP.mat(THREE, opts.trimColor || 0x0284c7, { emissive: opts.trimColor || 0x0284c7, emissiveIntensity: 0.25, roughness: 0.3 });
      const goldMat = SP.mat(THREE, 0xfacc15, { emissive: 0xeab308, emissiveIntensity: 0.35, metalness: 0.72, roughness: 0.22 });
      nightLights.push({ mat: tealTrimMat, day: 0.25, night: 1.4 }, { mat: goldMat, day: 0.35, night: 1.6 });

      // Ana Gövde (3 Katlı) + İki Yan İleri Çıkma Kanat (U-Avlu Planı)
      const mainH = 6.0 * (opts.heightMult || 1.0);
      g.add(SP.makeBox(THREE, 13.6, mainH, 6.8, creamMat, 0, mainH / 2 + 0.18, 0.8));
      [-5.1, 5.1].forEach(function (wx) {
        g.add(SP.makeBox(THREE, 3.6, mainH * 0.96, 2.2, creamMat, wx, (mainH * 0.96) / 2 + 0.18, -3.1));
        g.add(SP.makeBox(THREE, 3.9, 0.35, 2.5, tileRoofMat, wx, mainH * 0.96 + 0.32, -3.1));
      });

      // Kiremit Çatı + Yatay Turkuaz Kurumsal Kuşak
      g.add(SP.makeBox(THREE, 14.2, 0.45, 7.4, tileRoofMat, 0, mainH + 0.38, 0.8));
      const hipRoof = new THREE.Mesh(new THREE.ConeGeometry(6.4, 1.85, 4), tileRoofMat);
      hipRoof.rotation.y = Math.PI / 4;
      hipRoof.scale.set(1.55, 1, 0.82);
      hipRoof.position.set(0, mainH + 1.45, 0.8);
      g.add(hipRoof);
      g.add(SP.makeBox(THREE, 13.8, 0.24, 7.0, tealTrimMat, 0, mainH - 0.15, 0.8));

      // Merkez Saat Kulesi (Belediye Meydan Saati!)
      g.add(SP.makeBox(THREE, 2.6, 2.4, 2.4, stoneMat, 0, mainH + 1.5, -1.2));
      const turretCap = new THREE.Mesh(new THREE.ConeGeometry(1.95, 1.35, 4), tileRoofMat);
      turretCap.rotation.y = Math.PI / 4;
      turretCap.position.set(0, mainH + 3.35, -1.2);
      g.add(turretCap);
      const clockMat = SP.mat(THREE, 0xfef9c3, { emissive: 0xfde047, emissiveIntensity: 0.55 });
      const clockFace = SP.makeCyl(THREE, 0.72, 0.72, 0.18, 16, clockMat, 0, mainH + 1.65, -2.42);
      clockFace.rotation.x = Math.PI / 2;
      g.add(clockFace);
      nightLights.push({ mat: clockMat, day: 0.55, night: 2.4 });

      // Tören Merdivenleri, 4 Taş Sütunlu Kemerli Protokol Girişi & 2. Kat Başkanlık Balkonu!
      g.add(SP.makeBox(THREE, 5.8, 0.36, 1.9, stoneMat, 0, 0.24, -3.5));
      [-2.1, -0.7, 0.7, 2.1].forEach(function (cx) {
        g.add(SP.makeCyl(THREE, 0.22, 0.26, 3.1, 10, stoneMat, cx, 1.75, -3.85));
      });
      // Başkanlık Balkonu Tabanı & Altın Korkuluk
      g.add(SP.makeBox(THREE, 5.6, 0.32, 1.8, stoneMat, 0, 3.38, -3.55));
      g.add(SP.makeBox(THREE, 5.6, 0.42, 0.12, goldMat, 0, 3.72, -4.38));
      // Cam Giriş Kapısı + Balkon Kapısı
      const lobbyGlow = SP.mat(THREE, 0xfef3c7, { emissive: 0xfde68a, emissiveIntensity: 0.32 });
      g.add(SP.makeBox(THREE, 3.4, 2.3, 0.12, glass, 0, 1.4, -2.62));
      g.add(SP.makeBox(THREE, 3.0, 2.0, 0.1, lobbyGlow, 0, 1.35, -2.48));
      g.add(SP.makeBox(THREE, 2.2, 1.9, 0.12, glass, 0, 4.45, -2.62));
      nightLights.push({ mat: lobbyGlow, day: 0.32, night: 2.0 });

      // Ön, Yan Kanat ve Arka Cephe Pencereleri
      const winOn = SP.mat(THREE, 0xbae6fd, { emissive: 0xfef08a, emissiveIntensity: 0.2, roughness: 0.16 });
      const winOff = SP.mat(THREE, 0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.08, roughness: 0.16 });
      nightLights.push({ mat: winOn, day: 0.2, night: 1.85 }, { mat: winOff, day: 0.08, night: 0.65 });
      for (let fl = 0; fl < 2; fl++) {
        const wy = 2.0 + fl * 2.25;
        [-5.1, 5.1].forEach(function (wx, wIdx) {
          const m = (fl + wIdx) % 2 === 0 ? winOn : winOff;
          g.add(SP.makeBox(THREE, 1.9, 1.15, 0.08, m, wx, wy, -4.22));
        });
        for (let bx = -5.2; bx <= 5.2; bx += 2.6) {
          const bm = Math.abs(bx) < 1.5 ? winOn : winOff;
          g.add(SP.makeBox(THREE, 1.5, 1.15, 0.08, bm, bx, wy + 0.3, 4.22));
        }
      }

      // Ön Meydan Tören Anıtı (Mermer Kaide + Altın Büst) & Çift Bayrak Direği (Türk Bayrağı + Belediye Sancağı)
      g.add(SP.makeBox(THREE, 1.5, 0.45, 1.5, stoneMat, 0, 0.32, -5.6));
      g.add(SP.makeBox(THREE, 0.85, 1.15, 0.85, SP.mat(THREE, 0x334155), 0, 1.05, -5.6));
      g.add(SP.makeCyl(THREE, 0.32, 0.26, 0.55, 10, goldMat, 0, 1.88, -5.6));

      SP.addFlag(THREE, g, -3.6, 0.18, -5.6, 5.8, true, animList);
      // Sağ Direk: Turkuaz-Altın İlçe Belediyesi Sancağı
      g.add(SP.makeCyl(THREE, 0.06, 0.09, 5.8, 8, stoneMat, 3.6, 3.08, -5.6));
      const muniFlag = SP.makeBox(THREE, 1.45, 0.92, 0.06, tealTrimMat, 4.35, 5.42, -5.6);
      g.add(muniFlag);
      animList.push(function (t) {
        muniFlag.rotation.y = Math.sin(t * 3.2 + 1.1) * 0.14;
      });
    } else {
      g.add(SP.makeBox(THREE, bw, bh, bd, wallMat, 0, bh / 2 + 0.16, bz));
      g.add(SP.makeBox(THREE, bw + 0.3, 0.36, bd + 0.3, roofMat, 0, bh + 0.32, bz));

      const lobbyW = Math.min(bw * 0.55, 5.2);
      g.add(SP.makeBox(THREE, lobbyW, 2.6, 0.1, glass, 0, 1.46, bz - bd / 2 - 0.02));
      const lobbyLight = SP.mat(THREE, 0xfef3c7, { emissive: 0xfde68a, emissiveIntensity: 0.22 });
      g.add(SP.makeBox(THREE, lobbyW - 0.5, 2.2, 0.12, lobbyLight, 0, 1.35, bz - bd / 2 + 0.35));
      nightLights.push({ mat: lobbyLight, day: 0.22, night: 1.8 });

      const floors = Math.max(1, Math.floor((bh - 2.6) / 2.2));
      const winCols = Math.max(2, Math.floor(bw / 2.2));
      const winH = Math.max(1.6, bh - 3.0);
      const winY = 2.8 + winH / 2;
      const facadeMat = getBuildingWindowFacadeMat(THREE, winCols, floors, true);
      nightLights.push({ mat: facadeMat, day: 0.08, night: 1.45 });
      const frontWin = new THREE.Mesh(getPlaneGeo(THREE, bw - 0.6, winH), facadeMat);
      frontWin.position.set(0, winY, bz - bd / 2 - 0.05);
      frontWin.rotation.y = Math.PI;
      const backWin = new THREE.Mesh(getPlaneGeo(THREE, bw - 0.6, winH), facadeMat);
      backWin.position.set(0, winY, bz + bd / 2 + 0.05);
      g.add(frontWin, backWin);
      SP.addContactShadow(THREE, g, bw * 1.24, bd * 1.24, 0, bz);

      if (spec.columns) {
        const colN = 4;
        for (let i = 0; i < colN; i++) {
          const cx = -lobbyW / 2 + (i / (colN - 1)) * lobbyW;
          g.add(SP.makeCyl(THREE, 0.24, 0.28, 3.4, 10, SP.mat(THREE, 0xf8fafc), cx, 1.86, bz - bd / 2 - 1.1));
        }
        g.add(SP.makeBox(THREE, lobbyW + 0.8, 0.38, 1.5, accentMat, 0, 3.65, bz - bd / 2 - 0.75));
      }

      if (spec.helipad) {
        g.add(SP.makeCyl(THREE, 2.4, 2.4, 0.14, 16, SP.mat(THREE, 0x334155), 0, bh + 0.56, bz));
        const hSign = SP.makeSignMesh(THREE, 2.8, 2.8, "H", "#334155", "#facc15", {
          nightGlow: true, glowColor: "#facc15", w: 256, h: 256, fontSize: 160
        });
        hSign.position.set(0, bh + 0.65, bz);
        hSign.rotation.x = -Math.PI / 2;
        g.add(hSign);
      }

      if (spec.washBrushes) {
        [-2.2, 0, 2.2].forEach(function (bx, idx) {
          const brush = SP.makeCyl(THREE, 0.55, 0.55, 2.6, 10, SP.mat(THREE, idx === 1 ? 0x06b6d4 : 0x3b82f6), bx, 1.5, bz - bd / 2 - 1.4);
          g.add(brush);
          animList.push(function (t) { brush.rotation.y = t * 4.5 * (idx % 2 === 0 ? 1 : -1); });
        });
      }

      if (spec.pool) {
        g.add(SP.makeBox(THREE, 5.2, 0.22, 3.4, SP.mat(THREE, 0xe2e8f0), 0, 0.2, bz - bd / 2 - 2.6));
        const water = SP.mat(THREE, 0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.28, roughness: 0.1 });
        g.add(SP.makeBox(THREE, 4.7, 0.25, 2.9, water, 0, 0.22, bz - bd / 2 - 2.6));
        nightLights.push({ mat: water, day: 0.28, night: 1.5 });
      }

      if (spec.chimney) {
        g.add(SP.makeCyl(THREE, 0.45, 0.65, 5.2, 10, SP.mat(THREE, 0x7f1d1d), bw / 2 - 1.2, bh + 2.6, bz + bd / 2 - 1.2));
      }

      if (spec.pier) {
        g.add(SP.makeBox(THREE, pw, 0.12, 5.5, SP.mat(THREE, 0x0284c7, { roughness: 0.15 }), 0, 0.12, -pd / 2 + 2.75));
        g.add(SP.makeBox(THREE, 4.6, 0.28, 4.8, SP.mat(THREE, 0x92400e), 0, 0.34, -pd / 2 + 2.6));
        const boat = SP.makeBox(THREE, 1.2, 0.45, 2.6, SP.mat(THREE, 0xf8fafc), 4.2, 0.32, -pd / 2 + 2.2);
        g.add(boat);
        animList.push(function (t) { boat.rotation.z = Math.sin(t * 2.2) * 0.08; });
      }

      if (spec.barberPole) {
        const pole = SP.makeCyl(THREE, 0.16, 0.16, 1.4, 12, SP.mat(THREE, 0xef4444), -bw / 2 - 0.3, 2.4, bz - bd / 2 - 0.2);
        g.add(pole);
        animList.push(function (t) { pole.rotation.y = t * 3.5; });
      }
    }

    const finalSignText = opts.signText || spec.signText;
    if (finalSignText) {
      const signW = Math.min(bw * 0.92, 10.2);
      const signH = 1.32;
      const signY = spec.signY ? spec.signY * (opts.heightMult || 1.0) : (spec.arch ? 4.6 : bh + 1.02);
      const signZ = spec.signZ !== undefined ? spec.signZ : (bz - bd / 2 - 0.08);
      const sign = SP.makeSignMesh(THREE, signW, signH, finalSignText, opts.signBg || spec.signBg || "#0f172a", opts.signFg || spec.signFg || "#fde047", {
        nightGlow: true,
        glowColor: opts.signFg || spec.signFg || "#ffffff",
        borderColor: spec.signBorder || "#fbbf24",
        fontSize: 44,
        dayGlow: 0.32
      });
      sign.position.set(0, signY, signZ);
      sign.rotation.y = Math.PI;
      g.add(sign);

      // Çatı ve cephe tabelası için tek parça gerçek 3B alüminyum kasa + arka yüz (iki ayrı tabela görüntüsünü önler!)
      const signBackBox = SP.makeBox(THREE, signW + 0.16, signH + 0.14, 0.16, SP.mat(THREE, 0x0f172a, { roughness: 0.5, metalness: 0.4 }), 0, signY, signZ + 0.09);
      g.add(signBackBox);
      if (!spec.arch) {
        [-signW * 0.34, signW * 0.34].forEach(function (px) {
          g.add(SP.makeCyl(THREE, 0.07, 0.08, 0.52, 6, SP.mat(THREE, 0x94a3b8, { metalness: 0.6 }), px, signY - signH * 0.5 - 0.16, signZ + 0.09));
        });
      }
      if (!spec.arch || spec.arch === "ilce_belediye") {
        const backSign = sign.clone();
        backSign.position.set(0, signY, signZ + 0.18);
        backSign.rotation.y = 0;
        g.add(backSign);
      }
    }

    if (spec.flag || opts.flag) {
      SP.addFlag(THREE, g, -pw / 2 + 1.4, 0.16, -pd / 2 + 1.4, 6.2, true, animList);
    }
    if (spec.trees !== false && spec.arch !== "park" && !opts.noTrees) {
      SP.addTree(THREE, g, -pw / 2 + 1.4, pd / 2 - 1.5, 0.95);
      SP.addTree(THREE, g, pw / 2 - 1.4, pd / 2 - 1.5, 0.95);
    }
    if (spec.arch !== "park" && !opts.noLamp) {
      SP.addStreetLamp(THREE, g, pw / 2 - 1.2, -pd / 2 + 1.2, 4.6, nightLights);
    }

    SP.attachController(g, nightLights, animList, glowMeshes);

    // Kameraya (+Z yönüne) bakacak şekilde hizala (SP modelleri ön yüzü -Z olarak inşa eder; 180° çevrilince tabela ve giriş tam kameraya bakar!)
    if (opts.faceCamera !== false) {
      const wrapper = new THREE.Group();
      g.rotation.y = Math.PI;
      wrapper.add(g);
      if (opts.scale && opts.scale !== 1) wrapper.scale.setScalar(opts.scale);
      wrapper.userData = g.userData;
      return wrapper;
    }

    if (opts.scale && opts.scale !== 1) g.scale.setScalar(opts.scale);
    return g;
  };
})(typeof window !== "undefined" ? window : globalThis);
