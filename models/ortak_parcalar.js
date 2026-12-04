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
  const spMatCache = {};
  const facadeTexCache = {};
  let contactShadowMat = null;

  function tagCached(obj) {
    if (obj) obj.__cached = true;
    return obj;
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
        polygonOffsetFactor: -1
      })
    );
    return contactShadowMat;
  }

  SP.addContactShadow = function (THREE, parent, w, d, x, z) {
    const m = new THREE.Mesh(getPlaneGeo(THREE, w, d), getContactShadowMat(THREE));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x || 0, 0.03, z || 0);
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
    const fontSize = opts.fontSize || Math.round(h * (lines.length > 1 ? 0.32 : 0.46));
    ctx.font = "bold " + fontSize + "px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const centerX = opts.trStrip ? w * 0.56 : w * 0.5;
    lines.forEach(function (line, i) {
      const y = lines.length === 1 ? h * 0.53 : (h / (lines.length + 1)) * (i + 1);
      ctx.fillText(line, centerX, y, w * (opts.trStrip ? 0.80 : 0.92));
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

  SP.addWheel = function (THREE, parent, x, y, z, radius, width, rimColor, whitewall) {
    const g = new THREE.Group();
    const tireMat = SP.mat(THREE, 0x181c22, { roughness: 0.88, metalness: 0.05 });
    const rimMat = SP.mat(THREE, rimColor || 0xdbe2ea, { roughness: 0.18, metalness: 0.9 });
    const tire = new THREE.Mesh(getWheelGeo(THREE, radius, width, 12), tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = false;
    g.add(tire);
    const rim = new THREE.Mesh(getWheelGeo(THREE, radius * 0.62, width + 0.018, 10), rimMat);
    rim.rotation.z = Math.PI / 2;
    rim.castShadow = false;
    g.add(rim);
    g.position.set(x, y, z);
    parent.add(g);
    return g;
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

  SP.addHeadAndTailLights = function (THREE, parent, halfW, yF, zF, yB, zB, nightLights) {
    const hlMat = SP.mat(THREE, 0xfef9c3, { emissive: 0xfff7cc, emissiveIntensity: 0.45, roughness: 0.12 });
    const tlMat = SP.mat(THREE, 0x991b1b, { emissive: 0xef4444, emissiveIntensity: 0.4, roughness: 0.18 });
    [-1, 1].forEach(function (s) {
      parent.add(SP.makeBox(THREE, 0.34, 0.14, 0.08, hlMat, s * (halfW - 0.28), yF, zF));
      parent.add(SP.makeBox(THREE, 0.36, 0.13, 0.08, tlMat, s * (halfW - 0.28), yB, zB));
    });
    nightLights.push({ mat: hlMat, day: 0.45, night: 2.8 });
    nightLights.push({ mat: tlMat, day: 0.4, night: 2.2 });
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

  // --- 50 FARKLI ARAÇ TİPİNİ İNŞA EDEN MOTOR (Sıfır PointLight = Mobil 60 FPS!) ---
  SP.buildVehicle = function (THREE, spec, overrideColor) {
    const g = new THREE.Group();
    const nightLights = [];
    const animList = [];
    const glowMeshes = [];

    const mainCol = overrideColor !== undefined && overrideColor !== null ? overrideColor : spec.color;
    const bodyMat = SP.mat(THREE, mainCol, {
      unique: !!spec.allowRecolor,
      roughness: spec.roughness !== undefined ? Math.min(0.24, spec.roughness) : 0.19,
      metalness: spec.metalness !== undefined ? Math.max(0.5, spec.metalness) : 0.56
    });
    const secMat = SP.mat(THREE, spec.secondaryColor || 0x1e293b, { roughness: 0.45, metalness: 0.35 });
    const chromeMat = SP.mat(THREE, 0xe5e7eb, { roughness: 0.12, metalness: 0.94 });
    const glass = SP.glassMat(THREE, spec.glassTint || 0x0b192c);

    const W = spec.width || 1.95;
    const L = spec.length || 4.55;
    const H = spec.bodyH || 0.72;
    const wr = spec.wheelR || 0.36;
    const ww = spec.wheelW || 0.26;
    const baseY = wr + (spec.groundClearance || 0.06);
    SP.addContactShadow(THREE, g, W * 1.35, L * 1.15, 0, 0);

    if (spec.kind === "motorcycle") {
      g.add(SP.makeBox(THREE, 0.48, 0.42, 1.35, bodyMat, 0, 0.62, 0));
      g.add(SP.makeBox(THREE, 0.42, 0.22, 0.62, SP.mat(THREE, 0x1e293b), 0, 0.88, 0.08));
      g.add(SP.makeBox(THREE, 0.78, 0.06, 0.06, chromeMat, 0, 1.06, -0.52));
      g.add(SP.makeBox(THREE, 0.44, 0.36, 0.04, glass, 0, 1.18, -0.64));
      g.add(SP.makeBox(THREE, 0.58, 0.52, 0.56, SP.mat(THREE, spec.boxColor || 0xf97316), 0, 1.16, 0.62));
      const sign = SP.makeSignMesh(THREE, 0.52, 0.32, spec.sideText || "HIZLI\nKURYE", "#ea580c", "#ffffff", { nightGlow: true, fontSize: 38 });
      sign.position.set(0, 1.16, 0.91);
      g.add(sign);
      SP.addWheel(THREE, g, 0, 0.30, -0.72, 0.30, 0.14, 0xf8fafc);
      SP.addWheel(THREE, g, 0, 0.30, 0.68, 0.30, 0.16, 0xf8fafc);
      const hl = SP.mat(THREE, 0xfef9c3, { emissive: 0xfff7cc, emissiveIntensity: 0.4 });
      const tl = SP.mat(THREE, 0x991b1b, { emissive: 0xef4444, emissiveIntensity: 0.35 });
      g.add(SP.makeBox(THREE, 0.22, 0.16, 0.08, hl, 0, 0.92, -0.78));
      g.add(SP.makeBox(THREE, 0.20, 0.12, 0.08, tl, 0, 0.74, 0.92));
      nightLights.push({ mat: hl, day: 0.4, night: 2.8 }, { mat: tl, day: 0.35, night: 2.2 });
      SP.addPlate(THREE, g, spec.plate || "52 KR 0039", -0.82, 0.94, 0.58, 0.58);
      SP.attachController(g, nightLights, animList, glowMeshes);
      g.userData.bodyMat = spec.allowRecolor ? bodyMat : null;
      return g;
    }

    g.add(SP.makeBox(THREE, W - 0.12, 0.18, L - 0.2, SP.mat(THREE, 0x111827, { roughness: 0.8 }), 0, baseY + 0.08, 0));
    g.add(SP.makeBox(THREE, W + 0.04, 0.22, 0.22, secMat, 0, baseY + 0.16, -L / 2 + 0.06));
    g.add(SP.makeBox(THREE, W + 0.04, 0.22, 0.22, secMat, 0, baseY + 0.16, L / 2 - 0.06));

    const axles = spec.axles || [-L * 0.31, L * 0.31];
    axles.forEach(function (az) {
      SP.addWheel(THREE, g, -W / 2 + ww / 2 - 0.02, wr, az, wr, ww, spec.rimColor || 0xd1d5db, spec.whitewall);
      SP.addWheel(THREE, g, W / 2 - ww / 2 + 0.02, wr, az, wr, ww, spec.rimColor || 0xd1d5db, spec.whitewall);
    });

    g.add(SP.makeBox(THREE, W * 0.46, 0.24, 0.06, chromeMat, 0, baseY + H * 0.48, -L / 2 - 0.01));
    SP.addHeadAndTailLights(THREE, g, W / 2, baseY + H * 0.56, -L / 2 - 0.01, baseY + H * 0.58, L / 2 + 0.01, nightLights);
    SP.addPlate(THREE, g, spec.plate || "52 SP 0001", -L / 2 - 0.03, L / 2 + 0.03, baseY + 0.18, baseY + 0.22);

    // Mobil Dostu 60 FPS Gece Far Hüzmesi (PointLight yerine sıfır maliyetli ışık konisi!)
    const beamCone = new THREE.Mesh(
      new THREE.ConeGeometry(W * 0.72, 3.8, 8, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfef9c3, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide })
    );
    beamCone.rotation.x = Math.PI / 2;
    beamCone.position.set(0, 0.22, -L / 2 - 1.9);
    beamCone.visible = false;
    g.add(beamCone);
    glowMeshes.push(beamCone);

    const kind = spec.kind || "sedan";

    if (kind === "sedan" || kind === "coupe" || kind === "cabrio" || kind === "limo" || kind === "suv" || kind === "hatch" || kind === "retro" || kind === "supercar") {
      const cabW = W - 0.14;
      const cabH = spec.cabH || (kind === "suv" ? 0.84 : (kind === "supercar" ? 0.54 : 0.66));
      const cabL = spec.cabL || (kind === "limo" ? L * 0.64 : (kind === "suv" || kind === "hatch" ? L * 0.60 : L * 0.48));
      const cabZ = spec.cabZ !== undefined ? spec.cabZ : (kind === "suv" || kind === "hatch" ? 0.32 : 0.16);
      const cabY = baseY + H;

      g.add(SP.makeBox(THREE, W, H, L, bodyMat, 0, baseY + H / 2, 0));

      SP.addInterior(THREE, g, {
        floorY: baseY + 0.16,
        frontZ: cabZ - cabL * 0.22,
        rows: kind === "limo" ? 3 : (kind === "supercar" || kind === "coupe" || kind === "cabrio" ? 1 : 2),
        cols: 2,
        rowSpacing: 0.78,
        xSpan: W * 0.22,
        seatColor: spec.seatColor || 0x2d3138
      });

      const postX = cabW / 2 - 0.05;
      const postZf = cabZ - cabL / 2 + 0.06;
      const postZb = cabZ + cabL / 2 - 0.06;

      if (kind !== "cabrio") {
        [-1, 1].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.08, cabH, 0.08, bodyMat, sx * postX, cabY + cabH / 2, postZf));
          g.add(SP.makeBox(THREE, 0.08, cabH, 0.08, bodyMat, sx * postX, cabY + cabH / 2, postZb));
          g.add(SP.makeBox(THREE, 0.07, cabH, 0.07, bodyMat, sx * postX, cabY + cabH / 2, cabZ));
        });
        g.add(SP.makeBox(THREE, cabW, 0.08, cabL, bodyMat, 0, cabY + cabH, cabZ));
        g.add(SP.makeBox(THREE, cabW - 0.14, cabH - 0.06, 0.04, glass, 0, cabY + cabH / 2, postZf));
        g.add(SP.makeBox(THREE, cabW - 0.14, cabH - 0.06, 0.04, glass, 0, cabY + cabH / 2, postZb));
        [-1, 1].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.04, cabH - 0.08, cabL - 0.14, glass, sx * (cabW / 2 - 0.02), cabY + cabH / 2, cabZ));
        });
      } else {
        g.add(SP.makeBox(THREE, cabW, 0.07, 0.07, chromeMat, 0, cabY + cabH * 0.72, postZf));
        [-1, 1].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.07, cabH * 0.72, 0.07, chromeMat, sx * postX, cabY + cabH * 0.36, postZf));
        });
        g.add(SP.makeBox(THREE, cabW - 0.12, cabH * 0.66, 0.04, glass, 0, cabY + cabH * 0.36, postZf));
      }

      if (kind === "supercar" || spec.spoiler) {
        g.add(SP.makeBox(THREE, W - 0.08, 0.07, 0.32, secMat, 0, baseY + H + 0.34, L / 2 - 0.22));
        [-0.62, 0.62].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.08, 0.32, 0.18, secMat, sx, baseY + H + 0.16, L / 2 - 0.22));
        });
      }
      if (kind === "supercar") {
        g.add(SP.makeBox(THREE, 0.86, 0.22, 0.95, SP.mat(THREE, 0xdc2626, { metalness: 0.7 }), 0, baseY + H - 0.05, L * 0.26));
        g.add(SP.makeBox(THREE, 1.05, 0.05, 1.1, glass, 0, baseY + H + 0.08, L * 0.26));
      }
      if (spec.underGlow) {
        const ugMat = SP.mat(THREE, spec.underGlow, { emissive: spec.underGlow, emissiveIntensity: 0.35 });
        g.add(SP.makeBox(THREE, W - 0.2, 0.04, L - 0.4, ugMat, 0, 0.08, 0));
        nightLights.push({ mat: ugMat, day: 0.35, night: 2.5 });
      }
    } else if (kind === "van" || kind === "bus" || kind === "doublebus" || kind === "camper" || kind === "foodtruck") {
      const lowerH = spec.lowerH || 0.85;
      const winH = spec.winH || 0.86;
      const roofY = baseY + lowerH + winH;
      g.add(SP.makeBox(THREE, W, lowerH, L, bodyMat, 0, baseY + lowerH / 2, 0));
      g.add(SP.makeBox(THREE, W, 0.14, L, bodyMat, 0, roofY + 0.07, 0));

      const numPillars = Math.max(3, Math.round(L / 1.8));
      for (let i = 0; i <= numPillars; i++) {
        const pz = -L / 2 + 0.08 + (i / numPillars) * (L - 0.16);
        [-1, 1].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.1, winH, 0.1, bodyMat, sx * (W / 2 - 0.05), baseY + lowerH + winH / 2, pz));
        });
      }
      g.add(SP.makeBox(THREE, W - 0.16, winH, 0.05, glass, 0, baseY + lowerH + winH / 2, -L / 2 + 0.04));
      g.add(SP.makeBox(THREE, W - 0.16, winH, 0.05, glass, 0, baseY + lowerH + winH / 2, L / 2 - 0.04));
      [-1, 1].forEach(function (sx) {
        g.add(SP.makeBox(THREE, 0.04, winH - 0.04, L - 0.2, glass, sx * (W / 2 - 0.03), baseY + lowerH + winH / 2, 0));
      });

      const seatRows = kind === "bus" || kind === "doublebus" ? Math.min(8, Math.floor(L / 1.1)) : 3;
      SP.addInterior(THREE, g, {
        floorY: baseY + 0.2,
        frontZ: -L / 2 + 1.0,
        rows: seatRows,
        cols: 2,
        rowSpacing: (L - 1.8) / Math.max(1, seatRows),
        xSpan: W * 0.28,
        seatColor: spec.seatColor || 0x1d4ed8
      });

      const cabinLight = SP.mat(THREE, 0xfef3c7, { emissive: 0xfde68a, emissiveIntensity: 0.12 });
      g.add(SP.makeBox(THREE, W * 0.4, 0.05, L * 0.75, cabinLight, 0, roofY - 0.04, 0));
      nightLights.push({ mat: cabinLight, day: 0.12, night: 1.8 });

      if (kind === "doublebus") {
        const deckY = roofY + 0.14;
        [-1, 1].forEach(function (sx) {
          g.add(SP.makeBox(THREE, 0.08, 0.72, L - 0.2, bodyMat, sx * (W / 2 - 0.04), deckY + 0.36, 0));
        });
        g.add(SP.makeBox(THREE, W, 0.72, 0.08, bodyMat, 0, deckY + 0.36, L / 2 - 0.04));
        g.add(SP.makeBox(THREE, W, 0.55, 0.06, glass, 0, deckY + 0.28, -L / 2 + 0.06));
        SP.addInterior(THREE, g, { floorY: deckY, frontZ: -L / 2 + 1.1, rows: 5, cols: 2, rowSpacing: 1.1, xSpan: W * 0.28, seatColor: 0xf59e0b });
      }
      if (kind === "foodtruck") {
        const awning = SP.makeBox(THREE, 0.95, 0.08, 2.4, SP.mat(THREE, 0xef4444), W / 2 + 0.45, roofY - 0.1, 0.2);
        awning.rotation.z = -0.3;
        g.add(awning);
        g.add(SP.makeBox(THREE, 0.45, 0.08, 2.3, SP.mat(THREE, 0xfef3c7), W / 2 + 0.2, baseY + lowerH, 0.2));
      }
      if (kind === "camper") {
        g.add(SP.makeBox(THREE, 1.3, 0.06, 1.8, SP.mat(THREE, 0x1e3a8a, { metalness: 0.6 }), 0, roofY + 0.18, 0.2));
        SP.addWheel(THREE, g, -0.35, baseY + 0.7, L / 2 + 0.14, 0.28, 0.06, 0xe5e7eb);
        SP.addWheel(THREE, g, 0.35, baseY + 0.7, L / 2 + 0.14, 0.28, 0.06, 0xe5e7eb);
      }
      if (spec.ledText) {
        const led = SP.makeSignMesh(THREE, W * 0.74, 0.26, spec.ledText, "#09090b", "#fbbf24", {
          nightGlow: true, glowColor: "#fbbf24", fontSize: 38, dayGlow: 0.4
        });
        led.position.set(0, roofY - 0.05, -L / 2 - 0.02);
        led.rotation.y = Math.PI;
        g.add(led);
      }
    } else {
      const cabL = spec.cabL || 2.05;
      const cabH = spec.cabH || 1.65;
      const cabZ = -L / 2 + cabL / 2;
      const cabColor = spec.cabColor !== undefined ? spec.cabColor : mainCol;
      const cabMat = SP.mat(THREE, cabColor, { roughness: 0.32, metalness: 0.35 });

      g.add(SP.makeBox(THREE, W, 0.78, cabL, cabMat, 0, baseY + 0.39, cabZ));
      const winH = cabH - 0.78;
      g.add(SP.makeBox(THREE, W, 0.12, cabL, cabMat, 0, baseY + cabH, cabZ));
      [-1, 1].forEach(function (sx) {
        g.add(SP.makeBox(THREE, 0.09, winH, 0.09, cabMat, sx * (W / 2 - 0.05), baseY + 0.78 + winH / 2, cabZ - cabL / 2 + 0.06));
        g.add(SP.makeBox(THREE, 0.09, winH, 0.09, cabMat, sx * (W / 2 - 0.05), baseY + 0.78 + winH / 2, cabZ + cabL / 2 - 0.06));
        g.add(SP.makeBox(THREE, 0.04, winH - 0.06, cabL - 0.16, glass, sx * (W / 2 - 0.03), baseY + 0.78 + winH / 2, cabZ));
      });
      g.add(SP.makeBox(THREE, W - 0.16, winH - 0.04, 0.05, glass, 0, baseY + 0.78 + winH / 2, cabZ - cabL / 2 + 0.03));
      g.add(SP.makeBox(THREE, W - 0.14, winH, 0.1, cabMat, 0, baseY + 0.78 + winH / 2, cabZ + cabL / 2 - 0.05));

      SP.addInterior(THREE, g, { floorY: baseY + 0.25, frontZ: cabZ, rows: 1, cols: 2, xSpan: W * 0.24, seatColor: 0x334155 });

      const bedL = L - cabL - 0.18;
      const bedZ = cabZ + cabL / 2 + 0.12 + bedL / 2;
      const bedMat = SP.mat(THREE, spec.bedColor || spec.secondaryColor || 0x475569, { roughness: 0.45, metalness: 0.3 });

      if (kind === "tanker") {
        const tank = SP.makeCyl(THREE, W * 0.46, W * 0.46, bedL, 18, bedMat, 0, baseY + 1.05, bedZ);
        tank.rotation.x = Math.PI / 2;
        g.add(tank);
      } else if (kind === "mixer") {
        const drumGroup = new THREE.Group();
        const drum = SP.makeCyl(THREE, W * 0.36, W * 0.46, bedL * 0.92, 14, SP.mat(THREE, 0xf59e0b, { roughness: 0.4 }), 0, 0, 0);
        drum.rotation.x = Math.PI / 2;
        drumGroup.add(drum);
        const stripe = SP.makeCyl(THREE, W * 0.45, W * 0.45, 0.45, 14, SP.mat(THREE, 0x1e293b), 0, 0, 0);
        stripe.rotation.x = Math.PI / 2;
        drumGroup.add(stripe);
        drumGroup.position.set(0, baseY + 1.25, bedZ);
        drumGroup.rotation.x = -0.18;
        g.add(drumGroup);
        animList.push(function (t) { drumGroup.rotation.z = t * 1.8; });
      } else if (kind === "garbage") {
        g.add(SP.makeBox(THREE, W, 1.55, bedL * 0.78, bedMat, 0, baseY + 0.95, bedZ - bedL * 0.1));
        const hopper = SP.makeBox(THREE, W - 0.08, 1.25, bedL * 0.32, SP.mat(THREE, 0x15803d), 0, baseY + 0.85, bedZ + bedL * 0.36);
        hopper.rotation.x = 0.28;
        g.add(hopper);
      } else if (kind === "firetruck") {
        g.add(SP.makeBox(THREE, W, 1.45, bedL, bodyMat, 0, baseY + 0.92, bedZ));
        const ladder = SP.makeBox(THREE, 0.65, 0.22, bedL + 1.2, chromeMat, 0, baseY + 1.82, bedZ - 0.2);
        ladder.rotation.x = 0.14;
        g.add(ladder);
      } else if (kind === "crane") {
        g.add(SP.makeBox(THREE, W, 0.42, bedL, secMat, 0, baseY + 0.42, bedZ));
        const boom = SP.makeBox(THREE, 0.35, 0.35, bedL * 1.15, SP.mat(THREE, 0xfacc15), 0, baseY + 1.35, bedZ - 0.2);
        boom.rotation.x = 0.32;
        g.add(boom);
        g.add(SP.makeBox(THREE, 0.95, 0.85, 0.85, SP.mat(THREE, 0xf8fafc), 0, baseY + 2.15, bedZ - bedL * 0.45));
      } else if (kind === "tow") {
        const ramp = SP.makeBox(THREE, W, 0.18, bedL, secMat, 0, baseY + 0.38, bedZ);
        ramp.rotation.x = 0.08;
        g.add(ramp);
      } else if (kind === "dump") {
        g.add(SP.makeBox(THREE, W, 1.18, bedL, bedMat, 0, baseY + 0.82, bedZ));
        const sand = new THREE.Mesh(new THREE.ConeGeometry(W * 0.45, 0.65, 6), SP.mat(THREE, 0xd6b07c, { roughness: 0.95 }));
        sand.position.set(0, baseY + 1.52, bedZ);
        sand.scale.set(1, 0.7, bedL / W);
        g.add(sand);
      } else if (kind === "pickup" || kind === "flatbed") {
        g.add(SP.makeBox(THREE, W, 0.52, bedL, bedMat, 0, baseY + 0.44, bedZ));
        if (spec.cargoBoxes) {
          g.add(SP.makeBox(THREE, 0.75, 0.65, 0.75, SP.mat(THREE, 0xb45309), -0.35, baseY + 0.85, bedZ - 0.3));
          g.add(SP.makeBox(THREE, 0.72, 0.55, 0.72, SP.mat(THREE, 0xd97706), 0.36, baseY + 0.80, bedZ + 0.35));
        }
      } else if (kind === "sweeper") {
        g.add(SP.makeBox(THREE, W - 0.1, 1.25, bedL, bedMat, 0, baseY + 0.82, bedZ));
        [-0.78, 0.78].forEach(function (bx) {
          const brush = SP.makeCyl(THREE, 0.42, 0.42, 0.18, 10, SP.mat(THREE, 0xfacc15), bx, 0.14, -L / 2 - 0.25);
          g.add(brush);
          animList.push(function (t) { brush.rotation.y = t * 5 * (bx > 0 ? 1 : -1); });
        });
      } else if (kind === "snowplow") {
        g.add(SP.makeBox(THREE, W, 1.05, bedL, bedMat, 0, baseY + 0.75, bedZ));
        const blade = SP.makeBox(THREE, W + 0.65, 0.78, 0.16, SP.mat(THREE, 0xf97316, { metalness: 0.4 }), 0, 0.48, -L / 2 - 0.48);
        blade.rotation.y = 0.22;
        g.add(blade);
      } else {
        g.add(SP.makeBox(THREE, W + 0.04, spec.boxH || 1.85, bedL, bedMat, 0, baseY + (spec.boxH || 1.85) / 2 + 0.22, bedZ));
      }
    }

    if (spec.sideText) {
      const sw = Math.min(L * 0.58, 3.6);
      const sh = 0.58;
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
      taxiSignRef.position.set(0, baseY + H + (spec.cabH || 0.66) + 0.18, 0.12);
      taxiSignRef.rotation.y = Math.PI;
      g.add(taxiSignRef);
      const tSignB = taxiSignRef.clone();
      tSignB.rotation.y = 0;
      g.add(tSignB);
    }

    if (spec.lightbar) {
      const lbY = spec.lightbarY || (baseY + H + (spec.cabH || 0.66) + 0.06);
      const lbZ = spec.lightbarZ !== undefined ? spec.lightbarZ : 0.0;
      SP.addLightbar(THREE, g, lbY, lbZ, spec.lightbar[0], spec.lightbar[1], animList);
    }

    if (spec.flags) {
      [-1, 1].forEach(function (sx) {
        SP.addFlag(THREE, g, sx * (W / 2 - 0.12), baseY + H, -L / 2 + 0.42, 0.58, true, animList);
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
