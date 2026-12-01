// Şehir Patronu v32.0 — Tak-Çalıştır 3B Model Kayıt Sistemi (Gemini 3B Araç & Bina Yuvaları)
// Gemini ile ürettiğin `createAsset3D(THREE)` fonksiyonlarını buraya tek satırla ekleyebilirsin:
//   CustomModels3D.registerVehicle("taxi", function(THREE, color) { ... return group; });
//   CustomModels3D.registerBuilding("market", function(THREE, opts) { ... return group; });

window.CustomModels3D = (function () {
  const vehicleFactories = {};
  const buildingFactories = {};

  function registerVehicle(shapeKey, factoryFn) {
    if (!shapeKey || typeof factoryFn !== "function") return;
    vehicleFactories[shapeKey] = factoryFn;
  }

  function registerBuilding(buildingKey, factoryFn) {
    if (!buildingKey || typeof factoryFn !== "function") return;
    buildingFactories[buildingKey] = factoryFn;
  }

  function hasVehicle(shapeKey) {
    return typeof vehicleFactories[shapeKey] === "function";
  }

  function hasBuilding(buildingKey) {
    return typeof buildingFactories[buildingKey] === "function";
  }

  function buildVehicle(THREE, shapeKey, color) {
    const fn = vehicleFactories[shapeKey];
    if (!fn) return null;
    try {
      const grp = fn(THREE, color);
      if (grp && grp.isObject3D) return grp;
    } catch (err) {
      console.warn("[CustomModels3D] Araç modeli hatası:", shapeKey, err);
    }
    return null;
  }

  function buildBuilding(THREE, buildingKey, opts) {
    const fn = buildingFactories[buildingKey];
    if (!fn) return null;
    try {
      const grp = fn(THREE, opts || {});
      if (grp && grp.isObject3D) return grp;
    } catch (err) {
      console.warn("[CustomModels3D] Bina modeli hatası:", buildingKey, err);
    }
    return null;
  }

  // Yardımcı: Türkçe ışıklı plaka/hat tabelası dokusu üretir (Çevrimdışı %100 uyumlu)
  function makeSignTexture(THREE, text, bgHex, fgHex, w, h) {
    if (typeof document === "undefined") return null;
    const cv = document.createElement("canvas");
    cv.width = w || 256;
    cv.height = h || 64;
    const ctx = cv.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = bgHex || "#0f172a";
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = fgHex || "#fde047";
    ctx.lineWidth = 4;
    ctx.strokeRect(3, 3, cv.width - 6, cv.height - 6);
    ctx.fillStyle = fgHex || "#fde047";
    ctx.font = "900 28px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(text || "ŞEHİR PATRONU").slice(0, 18), cv.width / 2, cv.height / 2);
    const tex = new THREE.CanvasTexture(cv);
    tex.needsUpdate = true;
    return tex;
  }

  // =========================================================================
  // HAZIR DETAYLI 3B MODEL 1: 🚌 ŞEHİRLERARASI YOLCU OTOBÜSÜ ("coach")
  // (Ön yön -Z, zemin y=0, panoramik cam, bagaj kapakları, çift klima, LED hat tabelası)
  // =========================================================================
  registerVehicle("coach", function (THREE, color) {
    const g = new THREE.Group();
    const mainHex = color || "#f8fafc";
    const bodyMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(mainHex), metalness: 0.42, roughness: 0.22 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.25 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0b1324, metalness: 0.9, roughness: 0.08 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.5 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.88 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.18 });

    // Alt gövde ve bagaj bölümü
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.48, 1.15, 6.2), bodyMat);
    lowerBody.position.set(0, 0.96, 0);
    lowerBody.castShadow = true;
    g.add(lowerBody);

    // Altın/kehribar kuşak şeridi
    const belt = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.22, 6.22), stripeMat);
    belt.position.set(0, 1.42, 0);
    g.add(belt);

    // Panoramik yolcu cam kuşağı
    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.82, 5.96), glassMat);
    glassBand.position.set(0, 1.92, 0.02);
    g.add(glassBand);

    // Eğimli ön cam ve dijital hat tabelası (-Z ön yön)
    const frontSignTex = makeSignTexture(THREE, "EKSPRES TURİZM", "#090d16", "#fde047", 256, 56);
    const signMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: frontSignTex || null,
      emissive: 0xfacc15,
      emissiveIntensity: 0.55
    });
    const destBoard = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.28, 0.08), signMat);
    destBoard.position.set(0, 2.28, -3.02);
    g.add(destBoard);

    // Üst tavan ve 2 adet tavan kliması
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 6.05), bodyMat);
    roof.position.set(0, 2.42, 0);
    roof.castShadow = true;
    g.add(roof);

    [-1.1, 1.15].forEach((az) => {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.22, 1.25), darkMat);
      ac.position.set(0, 2.62, az);
      g.add(ac);
    });

    // Ön/arka tampon, beyaz LED farlar (-Z) ve kırmızı stoplar (+Z)
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.26, 6.32), darkMat);
    bumper.position.set(0, 0.46, 0);
    g.add(bumper);

    const headMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.8 });
    const tailMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.6 });
    [-0.88, 0.88].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.08), headMat);
      hl.position.set(lx, 0.74, -3.14);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.08), tailMat);
      tl.position.set(lx, 0.82, 3.14);
      g.add(hl, tl);
    });

    // Boynuz yan aynalar (-Z ön köşelerde)
    [-1.34, 1.34].forEach((mx) => {
      const mir = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.22), bodyMat);
      mir.position.set(mx, 1.88, -2.92);
      g.add(mir);
    });

    // 6 Tekerlekli (Çift arka dingilli) şehirlerarası otobüs yürüyen aksamı (y=0 tam temas)
    const whGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.3, 12);
    const rimGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.33, 10);
    const axlesZ = [-2.05, 1.35, 2.28];
    axlesZ.forEach((wz) => {
      [-1.24, 1.24].forEach((wx) => {
        const wh = new THREE.Mesh(whGeo, wheelMat);
        wh.rotation.z = Math.PI / 2;
        wh.position.set(wx, 0.44, wz);
        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(wx, 0.44, wz);
        g.add(wh, rim);
      });
    });

    g.userData = { color: mainHex, shape: "coach", bodyMat, roofMat: bodyMat };
    return g;
  });

  // =========================================================================
  // HAZIR DETAYLI 3B MODEL 2: 🚓 TRAFİK DENETİM / POLİS DEVRİYE ARACI ("police_car")
  // =========================================================================
  registerVehicle("police_car", function (THREE) {
    const g = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.45, roughness: 0.2 });
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.5, roughness: 0.22 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.88, roughness: 0.1 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.62, 3.85), whiteMat);
    chassis.position.set(0, 0.68, 0);
    chassis.castShadow = true;
    const blueDoor = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.32, 1.95), blueMat);
    blueDoor.position.set(0, 0.68, 0.05);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.5, 1.95), glassMat);
    cabin.position.set(0, 1.18, 0.1);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 1.65), whiteMat);
    roof.position.set(0, 1.46, 0.1);

    const sirenRed = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.16, 0.26),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.2 })
    );
    sirenRed.position.set(-0.28, 1.58, 0.08);
    const sirenBlue = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.16, 0.26),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 2.2 })
    );
    sirenBlue.position.set(0.28, 1.58, 0.08);

    const whGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 10);
    [[-1.0, -1.18], [1.0, -1.18], [-1.0, 1.18], [1.0, 1.18]].forEach(([wx, wz]) => {
      const wh = new THREE.Mesh(whGeo, darkMat);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, 0.38, wz);
      g.add(wh);
    });

    g.add(chassis, blueDoor, cabin, roof, sirenRed, sirenBlue);
    g.userData = { color: "#1d4ed8", shape: "police_car", bodyMat: blueMat };
    return g;
  });

  return {
    registerVehicle,
    registerBuilding,
    hasVehicle,
    hasBuilding,
    buildVehicle,
    buildBuilding,
    makeSignTexture
  };
})();
