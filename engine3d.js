// Son İstasyon v22.0 / Şehir Patronu v42.2 — TEK DEV AÇIK DÜNYA 3D MOTORU + SIFIR ÇARPIŞMA / SIFIR IŞINLANMA / SIFIR TİTREME

// v42.2 — Tüm modüllerin (bulvar, istasyon, 16 arazi, rakip, otobüs, taksi, tır, kamyon, kurye, ambulans) ortak trafik beyni!
window.TrafficDirector = (function () {
  const slots = new Map();
  let roundabouts = [];
  let lastPruneMs = 0;

  function setRoundabouts(list) {
    roundabouts = Array.isArray(list) ? list : [];
  }

  function prune(nowMs) {
    if (nowMs - lastPruneMs < 350) return;
    lastPruneMs = nowMs;
    slots.forEach((v, k) => {
      if (nowMs - v.ts > 600) slots.delete(k);
    });
  }

  function updateSlot(id, wx, wz, dirX, dirZ, len, speed, nowMs) {
    let rec = slots.get(id);
    if (!rec) {
      rec = { wx, wz, dirX, dirZ, len: len || 5.2, speed: speed || 0, ts: nowMs };
      slots.set(id, rec);
    } else {
      rec.wx = wx;
      rec.wz = wz;
      rec.dirX = dirX;
      rec.dirZ = dirZ;
      rec.len = len || 5.2;
      rec.speed = speed || 0;
      rec.ts = nowMs;
    }
  }

  function registerBlocker(id, wx, wz, dirX, dirZ, len, speed) {
    const nowMs = performance.now();
    prune(nowMs);
    updateSlot(id, wx, wz, dirX || 1, dirZ || 0, len || 5.4, speed || 0, nowMs);
  }

  function removeSlot(id) {
    slots.delete(id);
  }

  function isZoneClear(wx, wz, minRadius, excludeId) {
    const nowMs = performance.now();
    const r = minRadius || 12;
    const rSq = r * r;
    let clear = true;
    slots.forEach((o, ok) => {
      if (!clear || ok === excludeId || nowMs - o.ts > 500) return;
      const dx = o.wx - wx;
      const dz = o.wz - wz;
      if (dx * dx + dz * dz < rSq) clear = false;
    });
    return clear;
  }

  function safeSpeed(id, wx, wz, dirX, dirZ, len, desiredSpeed) {
    const nowMs = performance.now();
    prune(nowMs);
    const vLen = len || 5.4;
    let spd = desiredSpeed;

    slots.forEach((o, ok) => {
      if (ok === id || nowMs - o.ts > 450) return;
      const dx = o.wx - wx;
      const dz = o.wz - wz;
      const dSq = dx * dx + dz * dz;
      if (dSq > 576) return; // > 24m uzak araçları hızla atla

      const dot = dirX * o.dirX + dirZ * o.dirZ;
      const fwd = dx * dirX + dz * dirZ;
      const lat = Math.abs(-dx * dirZ + dz * dirX);

      if (dot > 0.62 && lat < 2.45) {
        // Aynı şeritteki öndeki araca güvenli tampon mesafesi (zaten çok yakınsa da arka araç durur, ön araç açılır!)
        const minGap = (vLen + o.len) * 0.5 + 3.4;
        const isAhead = fwd > 0.05 || (fwd > -o.len * 0.45 && (Math.abs(fwd) <= 0.05 ? ok < id : false));
        if (isAhead || (fwd >= -1.2 && fwd <= 0.05 && ok < id)) {
          if (fwd < minGap) {
            spd = 0;
          } else if (fwd < minGap + 11.5) {
            const ratio = (fwd - minGap) / 11.5;
            const cap = Math.max(0, o.speed * 0.92 + desiredSpeed * ratio * 0.58);
            if (cap < spd) spd = cap;
          }
        }
      } else if (Math.abs(dot) <= 0.62) {
        // 4 kollu kavşak, arazi çıkışı veya çapraz birleşmede çarpışma önleme (deadlock yapmaz!)
        const crossClear = (vLen + o.len) * 0.5 + 4.4;
        const latClear = o.len * 0.62 + 2.7;
        if (fwd > -1.0 && fwd < crossClear && lat < latClear) {
          // Hareketli çapraz araca veya (ikisi de durmuşsa) ID önceliğine yol ver
          const otherMoving = o.speed > 0.9;
          const otherCloser = Math.abs(dx * o.dirX + dz * o.dirZ) < fwd;
          if (otherMoving || otherCloser || ok < id) {
            spd = 0;
          }
        }
      }
    });

    // Dönel kavşak girişinde kavşak içi geçiş önceliği (iki dikey araç adanın içinde çarpışmaz!)
    if (spd > 0 && roundabouts.length > 0) {
      for (let ri = 0; ri < roundabouts.length; ri++) {
        const rb = roundabouts[ri];
        const rx = rb.cx - wx;
        const rz = rb.cz - wz;
        const dCenter = Math.hypot(rx, rz);
        const outerR = rb.outerR || (rb.r + 3.85);
        if (dCenter > outerR + 0.3 && dCenter < outerR + 7.5) {
          const toCenterDot = (rx * dirX + rz * dirZ) / Math.max(0.01, dCenter);
          if (toCenterDot > 0.48) {
            let yieldRb = false;
            slots.forEach((o, ok) => {
              if (yieldRb || ok === id || nowMs - o.ts > 450) return;
              const od = Math.hypot(o.wx - rb.cx, o.wz - rb.cz);
              if (od < outerR + 1.6) {
                const dot = dirX * o.dirX + dirZ * o.dirZ;
                // Aynı şeritten zaten önümüzde olan araç yukarıda ele alındı; dikey/dönen araca yol ver!
                if (dot < 0.72) {
                  const sep = Math.hypot(o.wx - wx, o.wz - wz);
                  if (sep < outerR + 6.5 && (o.speed > 0.6 || ok < id)) {
                    yieldRb = true;
                  }
                }
              }
            });
            if (yieldRb) {
              spd = 0;
              break;
            }
          }
        }
      }
    }

    updateSlot(id, wx, wz, dirX, dirZ, vLen, spd, nowMs);
    return spd;
  }

  function claimFreePos(id, prefCoord, fixedCoord, axis, dir, len, minBound, maxBound) {
    const nowMs = performance.now();
    const minSep = (len || 6.4) + 9.5;
    const span = Math.max(40, (maxBound || 248) - (minBound || -248));
    let cand = prefCoord;
    for (let tries = 0; tries < 24; tries++) {
      let blocked = false;
      slots.forEach((o, ok) => {
        if (blocked || ok === id || nowMs - o.ts > 1200) return;
        const wx = axis === "x" ? cand : fixedCoord;
        const wz = axis === "x" ? fixedCoord : cand;
        const oDist = axis === "x" ? Math.abs(o.wx - wx) : Math.abs(o.wz - wz);
        const oLat = axis === "x" ? Math.abs(o.wz - wz) : Math.abs(o.wx - wx);
        if (oDist < Math.max(minSep, (len + o.len) * 0.5 + 7.0) && oLat < 2.6) {
          blocked = true;
        }
      });
      if (!blocked) break;
      cand += (dir >= 0 ? -1 : 1) * minSep;
      if (minBound !== undefined && maxBound !== undefined) {
        if (cand < minBound) cand = maxBound - ((minBound - cand) % span);
        if (cand > maxBound) cand = minBound + ((cand - maxBound) % span);
      }
    }
    const wx = axis === "x" ? cand : fixedCoord;
    const wz = axis === "x" ? fixedCoord : cand;
    updateSlot(id, wx, wz, axis === "x" ? dir : 0, axis === "z" ? dir : 0, len || 6.0, 18, nowMs);
    return cand;
  }

  function safeWrapCoord(id, targetCoord, fixedCoord, axis, dir, len) {
    const nowMs = performance.now();
    let cand = targetCoord;
    const minSep = (len || 6.4) + 9.5;
    for (let tries = 0; tries < 8; tries++) {
      let blocked = false;
      slots.forEach((o, ok) => {
        if (blocked || ok === id || nowMs - o.ts > 500) return;
        const wx = axis === "x" ? cand : fixedCoord;
        const wz = axis === "x" ? fixedCoord : cand;
        const oDist = axis === "x" ? Math.abs(o.wx - wx) : Math.abs(o.wz - wz);
        const oLat = axis === "x" ? Math.abs(o.wz - wz) : Math.abs(o.wx - wx);
        if (oDist < Math.max(minSep, (len + o.len) * 0.5 + 6.5) && oLat < 2.6) {
          blocked = true;
        }
      });
      if (!blocked) break;
      // Hedef uç doluysa yönün gerisinde ekran dışına park et (ters yön wrap'ini asla tetiklemez!)
      cand -= dir * minSep;
    }
    const wx = axis === "x" ? cand : fixedCoord;
    const wz = axis === "x" ? fixedCoord : cand;
    updateSlot(id, wx, wz, axis === "x" ? dir : 0, axis === "z" ? dir : 0, len || 6.0, 16, nowMs);
    return cand;
  }

  function clearAll() { slots.clear(); }

  return { safeSpeed, safeWrapCoord, claimFreePos, registerBlocker, removeSlot, isZoneClear, setRoundabouts, clearAll };
})();

window.Engine3D = (function () {
  const WORLD_W = 480;
  const WORLD_H = 620;
  const SCALE = 0.1;

  // v28.0 BÜYÜKŞEHİR HARİTASI: 4 Bölge, 16 Arazi (Rakip Arsaları Dahil), Kuzey Malikane Tepesi & Güney Deniz Limanı!
  const LAND_IDS = [
    "mansion", "district_hall", "metro_hall",
    "station", "land2", "land3", "land4", "land5",
    "land6", "land7", "land8", "land9", "land10",
    "land11", "land12", "land13", "land14", "land15", "land16",
    "port"
  ];
  const LAND_LAYOUT = {
    mansion:       { ox:    0, oz: -104, title: "PATRON MALİKANESİ" },
    district_hall: { ox:  -50, oz:  -88, title: "MERKEZ İLÇE BELEDİYESİ" },
    metro_hall:    { ox:   48, oz: -100, title: "BÜYÜKŞEHİR BELEDİYESİ" },
    station:       { ox: -112, oz:  -36, title: "1. İSTASYON" },
    land2:   { ox:  -56, oz:  -36, title: "2. GRAND AVM" },
    land3:   { ox:    0, oz:  -36, title: "3. LUNAPARK" },
    land4:   { ox:   56, oz:  -36, title: "4. ARAZİ" },
    land5:   { ox:  112, oz:  -36, title: "5. ARAZİ" },
    land6:   { ox: -112, oz:   36, title: "6. ARAZİ" },
    land7:   { ox:  -56, oz:   36, title: "7. ARAZİ" },
    land8:   { ox:    0, oz:   36, title: "8. ARAZİ" },
    land9:   { ox:   56, oz:   36, title: "9. ARAZİ" },
    land10:  { ox:  112, oz:   36, title: "10. ARAZİ" },
    land11:  { ox:  168, oz:  -36, title: "11. DOĞU FİNANS" },
    land12:  { ox: -168, oz:  -36, title: "12. BATI LOJİSTİK" },
    land13:  { ox: -168, oz:   36, title: "13. BATI SAHİL" },
    land14:  { ox:  168, oz:   36, title: "14. DOĞU MARİNA" },
    land15:  { ox:  -96, oz: -104, title: "15. KUZEYBATI ZİRVE" },
    land16:  { ox:   96, oz: -104, title: "16. İMPARATORLUK ZİRVESİ" },
    port:    { ox:    0, oz:   98, title: "İHRACAT LİMANI" }
  };

  let THREE = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let canvasEl = null;
  let overlayCanvas = null;
  let overlayCtx = null;
  let ready = false;

  let hemiLight = null;
  let sunLight = null;
  let fillLight = null;
  let fog = null;

  // Gerçek SimCity / Açık Dünya Serbest 360° & İki Parmak Çoklu Dokunmatik Kamera + 11 İlçe Kuşbakışı!
  const ELEV_PRESETS = [
    { name: "İzometrik 3D", dist: 92, height: 74, radius: 118, pitch: 0.68, lookZ: 0.5 },
    { name: "Yakın Sokak 3D", dist: 62, height: 44, radius: 76, pitch: 0.61, lookZ: 2.0 },
    { name: "1. İlçe Görünümü", dist: 272, height: 214, radius: 346, pitch: 0.67, lookZ: -2.0 },
    { name: "🦅 11 İlçe Kuşbakışı", dist: 1080, height: 1040, radius: 1320, pitch: 1.16, lookZ: 0.0 }
  ];
  let elevIdx = 0;
  let yawIndex = 0; // 0..3 -> 4 İzometrik köşe (veya 360° serbest açı!)
  const YAW_ANGLES = [0.46, 2.35, -2.55, -0.46];
  let curYaw = YAW_ANGLES[0];
  let targetYaw = YAW_ANGLES[0];
  let curPitch = ELEV_PRESETS[0].pitch;
  let targetPitch = ELEV_PRESETS[0].pitch;
  let lastUserInputMs = 0;

  let camZoom = 1.0;
  let targetZoom = 1.0;
  let panX = LAND_LAYOUT.station.ox;
  let panZ = LAND_LAYOUT.station.oz;
  let targetPanX = LAND_LAYOUT.station.ox;
  let targetPanZ = LAND_LAYOUT.station.oz;
  const curCamPos = { x: LAND_LAYOUT.station.ox + 42, y: 74, z: LAND_LAYOUT.station.oz + 82 };
  const curLookAt = { x: LAND_LAYOUT.station.ox, y: 0, z: LAND_LAYOUT.station.oz + 0.5 };

  let raycaster = null;
  let groundPlane = null;
  let ndcVec = null;

  let worldBaseGroup = null;
  let staticLandGroup = null;
  let dynamicGroup = null;
  let weatherGroup = null;

  const landGroups = {};
  const landSigs = {};
  const landAnimRefs = {};
  const boulevardCars = [];

  let animRefs = {
    ferrisWheel: null,
    ferrisCabins: [],
    entryBarrier: null,
    exitBarrier: null,
    fuelFillMesh: null,
    fountainRings: [],
    hotelRoomMeshes: [],
    fireMesh: null,
    washRollers: [],
    windRotors: [],
    radarRotors: [],
    marketInteriorMat: null,
    restInteriorMat: null,
    motelRoomMats: [],
    sailFlags: [],
    samovarSteam: []
  };

  // v43.0 — Yaşayan Mahalle Konutları Grubu & Sıfır Tahsisli (InstancedMesh) 3B Oyun Hissi Efekt Havuzları!
  let neighborhoodV43Group = null;
  let lastV43HomesSig = "";
  const v43Citizens = [];
  let coinSparkInstMesh = null;
  let foamBubbleInstMesh = null;
  const COIN_SPARK_MAX = 48;
  const FOAM_BUBBLE_MAX = 36;
  const vfxCoinPool = [];
  const vfxFoamPool = [];
  let vfxCoinCursor = 0;
  let vfxFoamCursor = 0;
  let _vfxMat4 = null;
  let _vfxPos = null;
  let _vfxQuat = null;
  let _vfxScale = null;
  let _vfxEuler = null;
  let _vfxCol = null;
  let lastShadowSpan = 56;
  let streetLampBulbMat = null;
  let streetLampPoolMat = null;
  let livedInWinMat = null;
  let cityLampPoolInst = null;

  // v42.2 — Kararlı Kimlikli (UID) Sıfır Tahsisli Araç Havuzu (Sıfır Renk/Mesh Kayması & Sıfır Yanıp Sönme!)
  const vehiclePools = {};
  const vehicleByUid = new Map();
  const vehObjIds = new WeakMap();
  let nextVehObjId = 1;
  let vehRenderFrame = 0;
  function getObjUid(prefix, obj) {
    if (!obj || typeof obj !== "object") return prefix;
    let id = vehObjIds.get(obj);
    if (!id) {
      id = nextVehObjId++;
      vehObjIds.set(obj, id);
    }
    return prefix + "_" + id;
  }
  const humanCharPool = [];
  const dogCharPool = [];
  let starFieldMesh = null;
  let starFieldMat = null;
  let lastRadarMs = 0;
  let heliMesh = null;
  let cargoShipMesh = null;
  let cruiseShipMesh = null;
  let fishingBoatMeshes = [];
  let tramMesh = null;
  let tramTrackGroup = null;
  let monumentsGroup = null;
  let monumentSig = "";
  let rainStreakMeshes = [];
  let roadMaterials = [];
  let lastRoadWetState = false;
  let seaWaterMat = null;
  let riverWaterMat = null;
  let trafficRedMat = null;
  let trafficAmberMat = null;
  let trafficGreenMat = null;
  let hillHouseWinMat = null;
  let harborBeaconMats = [];
  const sailboatMeshes = [];
  const WORLD_ROUNDABOUTS = [];
  let lastTrafficStep = -1;
  let lastHillNightState = null;
  let weatherMeshes = [];
  let rimLight = null;
  let cloudMeshes = [];
  let fuelHoseMeshes = [];
  let smokeMeshes = [];
  let streetModeOn = false;
  let mainTerrainMat = null;
  let lastSeasonKey = "";
  let bayBridgeGroup = null;
  let cableCarGroup = null;
  let cableCabinA = null;
  let cableCabinB = null;
  let beachClubGroup = null;
  let nightMarketGroup = null;
  let billboardsGroup = null;
  let lastBillboardCount = -1;
  let livePlaneMesh = null;
  let bossNeonMesh = null;
  const cranePool = [];
  const tourBoatMeshes = [];
  let otogarGroup = null;
  let fishHarborGroup = null;
  let studentStreetGroup = null;
  let trafficRadarGroup = null;
  let plazaScreenGroup = null;
  let healthNetGroup = null;
  let provinceDistrictsGroup = null;
  const districtGroups = {};
  const districtSigs = {};
  const districtWindRotors = {};
  const districtUnlockHalos = {};
  const provinceCars = [];
  const worldSPControllers = [];
  let liveEventGroup = null;
  let currentEventKind = "";
  let campaignBusMesh = null;
  let interiorGroup = null;
  let activeInteriorRoom = null;
  const interiorTurntables = [];
  const savedExteriorCam = { yaw: 0.46, pitch: 0.68, zoom: 1.0, panX: -112, panZ: -36 };
  let pilotHeliMesh = null;
  let pilotBoatMesh = null;
  let fishShoalsGroup = null;
  const fishShoalMeshes = [];

  function registerSPController(rootGrp, modelObj) {
    if (!modelObj || !modelObj.userData || typeof modelObj.userData.update !== "function") return modelObj;
    if (rootGrp && rootGrp !== worldBaseGroup && rootGrp !== scene) {
      rootGrp.userData = rootGrp.userData || {};
      if (!rootGrp.userData.spControllers) rootGrp.userData.spControllers = [];
      rootGrp.userData.spControllers.push(modelObj);
    } else {
      worldSPControllers.push(modelObj);
    }
    return modelObj;
  }

  function placeSPBuilding(parentGrp, rootGrp, buildingKey, x, y, z, opts) {
    if (!window.CustomModels3D || !window.CustomModels3D.hasBuilding(buildingKey)) return null;
    const b = window.CustomModels3D.buildBuilding(THREE, buildingKey, opts || {});
    if (!b) return null;
    b.position.set(x, y, z);
    parentGrp.add(b);
    registerSPController(rootGrp || parentGrp, b);
    return b;
  }

  function placeParkedVehicle(parentGrp, rootGrp, shape, color, x, y, z, rotY) {
    const v = createVehicle3D(color, shape);
    if (!v) return null;
    v.position.set(x, y, z);
    if (rotY) v.rotation.y = rotY;
    parentGrp.add(v);
    registerSPController(rootGrp || parentGrp, v);
    return v;
  }

  function stepGroupSPControllers(grp, dt, nowSec, isNight) {
    if (!grp || !grp.visible || !grp.userData || !grp.userData.spControllers) return;
    const list = grp.userData.spControllers;
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      if (!m || !m.userData || typeof m.userData.update !== "function") continue;
      if (!m.userData.hasAnims && m.userData.isNight === isNight) continue;
      m.userData.update(dt, nowSec, isNight);
    }
  }

  // =========================================================================
  // PROSEDÜREL HD DOKU, GEOMETRİ ÖNBELLEĞİ, SIFIR SIZINTI & MOBİL PERFORMANS (v39.0)
  // =========================================================================
  const texCache = {};
  const matCache = {};
  const geoCache = {};
  const PERF_STORAGE_KEY = "sehir_patronu_perf_mode";
  const isTouchMobile =
    typeof window !== "undefined" &&
    ((typeof navigator !== "undefined" && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || "")) || window.innerWidth <= 520);
  let perfMode =
    (typeof localStorage !== "undefined" && localStorage.getItem(PERF_STORAGE_KEY)) ||
    (isTouchMobile ? "smooth" : "high");
  let shadowFrameTick = 0;

  // Sıfır tahsisli hesaplama nesneleri + 3B Atmosfer Kubbesi / IBL Çevre Haritası / Güneş & Ay
  let _tmpSkyCol = null;
  let _tmpUpVec = null;
  let _tmpP1 = null;
  let _tmpP2 = null;
  let _projVec = null;
  let skyDomeMesh = null;
  let skyDomeCanvas = null;
  let skyDomeTex = null;
  let lastSkyGradBucket = -1;
  let envDayTex = null;
  let envSunsetTex = null;
  let envNightTex = null;
  let activeEnvKey = "";
  let sunDiscMesh = null;
  let moonDiscMesh = null;
  let totemCanvasRef = null;
  let totemTexRef = null;
  let lastTotemSig = "";
  let sigTickCounter = 0;
  const textWidthCache = new Map();

  function buildProceduralEnvMap(pmrem, stops, sunSpot) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 0, 128);
    for (let i = 0; i < stops.length; i++) grad.addColorStop(stops[i][0], stops[i][1]);
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 128);
    if (sunSpot) {
      const sg = g.createRadialGradient(sunSpot.x, sunSpot.y, 2, sunSpot.x, sunSpot.y, sunSpot.r);
      sg.addColorStop(0, sunSpot.col0);
      sg.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = sg;
      g.fillRect(0, 0, 256, 128);
    }
    const eqTex = new THREE.CanvasTexture(c);
    eqTex.mapping = THREE.EquirectangularReflectionMapping;
    if (THREE.sRGBEncoding) eqTex.encoding = THREE.sRGBEncoding;
    const envRT = pmrem.fromEquirectangular(eqTex);
    eqTex.dispose();
    return markCached(envRT.texture);
  }

  function createLinearBumpTexture(kind, repeatX, repeatY, key) {
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#808080";
    g.fillRect(0, 0, 256, 256);
    if (kind === "water") {
      for (let i = 0; i < 420; i++) {
        const x = (i * 73) % 256;
        const y = (i * 41) % 256;
        const rx = 10 + (i % 14);
        const ry = 3 + (i % 5);
        g.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.15)";
        g.beginPath();
        g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      // Asfalt granülü & hafif şerit aşınma deseni
      for (let i = 0; i < 2400; i++) {
        const v = i % 2 === 0 ? 155 : 100;
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect((i * 53) % 256, (i * 97) % 256, i % 5 === 0 ? 3 : 2, 2);
      }
      g.fillStyle = "rgba(65,65,65,0.16)";
      g.fillRect(0, 56, 256, 38);
      g.fillRect(0, 162, 256, 38);
    }
    const tex = applyAniso(new THREE.CanvasTexture(c));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    texCache[key] = markCached(tex);
    return tex;
  }

  function getActiveDpr() {
    const raw = window.devicePixelRatio || 1;
    return perfMode === "smooth" ? Math.min(raw, 1.5) : Math.min(raw, 2.0);
  }

  function getOverlayDpr() {
    const raw = window.devicePixelRatio || 1;
    return perfMode === "smooth" ? Math.min(raw, 2.0) : Math.min(raw, 2.0);
  }

  function markCached(obj) {
    if (obj) obj.__cached = true;
    return obj;
  }

  function applyAniso(tex) {
    if (renderer && renderer.capabilities && renderer.capabilities.getMaxAnisotropy) {
      const cap = perfMode === "smooth" ? 4 : 8;
      tex.anisotropy = Math.min(cap, renderer.capabilities.getMaxAnisotropy() || 1);
    }
    return tex;
  }

  function updateSkyDomeGradient(nightVal, sunsetVal) {
    if (!skyDomeCanvas || !skyDomeTex) return;
    const bucket = Math.round(nightVal * 40) * 100 + Math.round(sunsetVal * 25);
    if (bucket === lastSkyGradBucket) return;
    lastSkyGradBucket = bucket;
    const g = skyDomeCanvas.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 0, 128);
    if (nightVal > 0.72) {
      grad.addColorStop(0.0, "#050914");
      grad.addColorStop(0.45, "#0d1a33");
      grad.addColorStop(0.76, "#182c4e");
      grad.addColorStop(1.0, "#101b30");
    } else if (sunsetVal > 0.22) {
      grad.addColorStop(0.0, "#1d3560");
      grad.addColorStop(0.36, "#5d4a7a");
      grad.addColorStop(0.62, "#e07a47");
      grad.addColorStop(0.82, "#f8b970");
      grad.addColorStop(1.0, "#3d4658");
    } else {
      grad.addColorStop(0.0, "#2463a8");
      grad.addColorStop(0.4, "#5998cf");
      grad.addColorStop(0.7, "#a9d2eb");
      grad.addColorStop(0.86, "#d7eaf5");
      grad.addColorStop(1.0, "#6889a8");
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, 16, 128);
    skyDomeTex.needsUpdate = true;
  }

  function createNoiseTexture(baseHex, speck1, speck2, repeatX, repeatY, key) {
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = i % 3 === 0 ? speck1 : speck2;
      const sz = i % 7 === 0 ? 3 : 2;
      g.fillRect((i * 53) % 256, (i * 97) % 256, sz, sz);
    }
    g.fillStyle = "rgba(255,255,255,0.025)";
    for (let y = 0; y < 256; y += 32) {
      g.fillRect(0, y, 256, 1);
    }
    const tex = applyAniso(new THREE.CanvasTexture(c));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    texCache[key] = markCached(tex);
    return tex;
  }

  function createPaverTexture(baseHex, seamHex, repeatX, repeatY, key) {
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = seamHex;
    g.lineWidth = 2;
    for (let r = 0; r < 4; r++) {
      const y = r * 32;
      g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke();
      const off = (r % 2) * 16;
      for (let x = off; x < 128; x += 32) {
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke();
      }
    }
    const tex = applyAniso(new THREE.CanvasTexture(c));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    texCache[key] = markCached(tex);
    return tex;
  }

  function createSignTexture(text, bgHex, textHex = "#ffffff", borderHex = "#fde047") {
    const key = `sign351_${text}_${bgHex}_${textHex}_${borderHex}`;
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 112;
    const g = c.getContext("2d");
    g.fillStyle = bgHex;
    g.fillRect(0, 0, 512, 112);
    g.strokeStyle = borderHex;
    g.lineWidth = 8;
    g.strokeRect(6, 6, 500, 100);
    g.fillStyle = textHex;
    let fSize = 46;
    while (fSize > 15) {
      g.font = `900 ${fSize}px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`;
      if (g.measureText(text).width <= 468) break;
      fSize -= 2;
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 256, 58, 468);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    texCache[key] = markCached(tex);
    return tex;
  }

  function createRoofTexture(baseHex, seamHex, key) {
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = baseHex;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = seamHex;
    g.lineWidth = 2;
    for (let x = 0; x <= 128; x += 32) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke();
    }
    for (let y = 0; y <= 128; y += 32) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke();
    }
    for (let i = 0; i < 240; i++) {
      g.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.06)";
      g.fillRect((i * 47) % 128, (i * 83) % 128, 3, 3);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    texCache[key] = markCached(tex);
    return tex;
  }

  function createTotemTexture(data) {
    const M23 = window.MechanicsV23;
    const pol = M23 && data ? M23.getFuelPolicy(data) : { key: "normal", benzin: "44.90", dizel: "43.20", lpg: "25.40", ev: "9.50" };
    const brandShort = M23 && data ? M23.getBrandShort(data) : "PATRON";
    const neon = M23 && data ? M23.getNeonTheme(data) : { key: "amber", hex: "#dc2626", dark: "#dc2626" };
    const sig = `${brandShort}_${pol.dizel}_${pol.benzin}_${neon.key}`;
    if (!totemCanvasRef) {
      totemCanvasRef = document.createElement("canvas");
      totemCanvasRef.width = 128;
      totemCanvasRef.height = 256;
      totemTexRef = markCached(new THREE.CanvasTexture(totemCanvasRef));
      if (THREE.sRGBEncoding) totemTexRef.encoding = THREE.sRGBEncoding;
    }
    if (sig === lastTotemSig) return totemTexRef;
    lastTotemSig = sig;
    const g = totemCanvasRef.getContext("2d");
    g.fillStyle = "#0f172a";
    g.fillRect(0, 0, 128, 256);
    g.fillStyle = neon.key === "amber" ? "#dc2626" : neon.dark;
    g.fillRect(6, 6, 116, 48);
    g.strokeStyle = neon.hex;
    g.lineWidth = 3;
    g.strokeRect(6, 6, 116, 48);
    g.fillStyle = "#fef08a";
    g.font = brandShort.length > 7 ? "900 13px sans-serif" : brandShort.length > 5 ? "900 15.5px sans-serif" : "900 19px sans-serif";
    g.textAlign = "center";
    g.fillText(`${brandShort} 7/24`, 64, 37, 108);
    const rows = [
      ["BENZİN", pol.benzin, "#4ade80"],
      ["DİZEL", pol.dizel, "#facc15"],
      ["OTOGAZ", pol.lpg, "#38bdf8"],
      ["EV kW", pol.ev, "#c084fc"]
    ];
    rows.forEach(([lbl, pr, col], idx) => {
      const y = 66 + idx * 45;
      g.fillStyle = "#1e293b";
      g.fillRect(8, y, 112, 36);
      g.fillStyle = "#cbd5e1";
      g.font = "800 13px sans-serif";
      g.textAlign = "left";
      g.fillText(lbl, 14, y + 23);
      g.fillStyle = col;
      g.font = "900 17px monospace";
      g.textAlign = "right";
      g.fillText(pr, 114, y + 24);
    });
    totemTexRef.needsUpdate = true;
    return totemTexRef;
  }

  function createWindowFacadeTexture(wallHex, winHex, litHex, cols = 4, rows = 2, hasDoor = false) {
    const key = `win21_${wallHex}_${winHex}_${litHex}_${cols}_${rows}_${hasDoor}`;
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = wallHex;
    g.fillRect(0, 0, 256, 128);
    // Yatay mimari sıva ve kat çizgileri
    g.fillStyle = "rgba(0,0,0,0.16)";
    g.fillRect(0, 114, 256, 14);
    g.fillStyle = "rgba(255,255,255,0.1)";
    for (let r = 0; r < rows; r++) {
      g.fillRect(0, (r * 128) / rows, 256, 4);
    }
    const padX = 10;
    const padY = 12;
    const cellW = 256 / cols;
    const cellH = 128 / rows;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const isDoorSlot = hasDoor && r === rows - 1 && col === Math.floor(cols / 2);
        const x0 = col * cellW + padX;
        const y0 = r * cellH + padY;
        const ww = cellW - padX * 2;
        const wh = cellH - padY * 2;
        if (isDoorSlot) {
          g.fillStyle = "#0f172a";
          g.fillRect(x0 - 2, y0 - 2, ww + 4, wh + 14);
          g.fillStyle = "#38bdf8";
          g.fillRect(x0 + 2, y0 + 2, ww - 4, wh + 8);
          g.fillStyle = "#e2e8f0";
          g.fillRect(x0 + ww / 2 - 1, y0 + 2, 2, wh + 8);
        } else {
          const isLit = (r + col) % 2 === 0;
          // Pencere kasası
          g.fillStyle = "rgba(15,23,42,0.75)";
          g.fillRect(x0 - 2, y0 - 2, ww + 4, wh + 4);
          g.fillStyle = isLit ? litHex : winHex;
          g.fillRect(x0, y0, ww, wh);
          // Cam diyagonal parlama + orta çıta
          g.fillStyle = "rgba(255,255,255,0.34)";
          g.fillRect(x0 + 3, y0 + 3, ww - 6, 4);
          g.fillStyle = "rgba(15,23,42,0.45)";
          g.fillRect(x0 + ww / 2 - 1, y0, 2, wh);
        }
      }
    }
    const tex = markCached(new THREE.CanvasTexture(c));
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function getMat(color, opts = {}) {
    const key = `${color}_${opts.rough ?? 0.65}_${opts.metal ?? 0.1}_${opts.emissive || ""}_${opts.emInt || 0}_${opts.op ?? 1}_${opts.texKey || ""}`;
    if (matCache[key]) return matCache[key];
    const cfg = {
      color,
      roughness: opts.rough !== undefined ? opts.rough : 0.65,
      metalness: opts.metal !== undefined ? opts.metal : 0.1
    };
    if (opts.map) cfg.map = opts.map;
    if (opts.emissive) {
      cfg.emissive = new THREE.Color(opts.emissive);
      cfg.emissiveIntensity = opts.emInt || 0.6;
    }
    if (opts.op !== undefined && opts.op < 1) {
      cfg.transparent = true;
      cfg.opacity = opts.op;
    }
    const m = markCached(new THREE.MeshStandardMaterial(cfg));
    matCache[key] = m;
    return m;
  }

  function to3DX(lx) { return (lx - WORLD_W / 2) * SCALE; }
  function to3DZ(ly) { return (ly - WORLD_H / 2) * SCALE; }
  function toLogicalX(wx) { return wx / SCALE + WORLD_W / 2; }
  function toLogicalY(wz) { return wz / SCALE + WORLD_H / 2; }

  function getBoxGeo(w, h, d) {
    const k = `b_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`;
    if (!geoCache[k]) geoCache[k] = markCached(new THREE.BoxGeometry(w, h, d));
    return geoCache[k];
  }

  function getCylGeo(rt, rb, h, seg) {
    const k = `c_${rt.toFixed(3)}_${rb.toFixed(3)}_${h.toFixed(3)}_${seg}`;
    if (!geoCache[k]) geoCache[k] = markCached(new THREE.CylinderGeometry(rt, rb, h, seg));
    return geoCache[k];
  }

  function box(w, h, d, color, opts = {}) {
    const mesh = new THREE.Mesh(getBoxGeo(w, h, d), getMat(color, opts));
    if (opts.shadow !== false) {
      // Küçük dekoratif trim/direk/çitler gölge geçişini şişirmesin — yalnızca ana kütleler gölge düşürür!
      mesh.castShadow = opts.shadow === true || (h >= 0.5 && Math.max(w, d) >= 1.35);
      mesh.receiveShadow = true;
    }
    return mesh;
  }

  function cyl(rt, rb, h, seg, color, opts = {}) {
    const mesh = new THREE.Mesh(getCylGeo(rt, rb, h, seg), getMat(color, opts));
    if (opts.shadow !== false) {
      mesh.castShadow = opts.shadow === true || (Math.max(rt, rb) >= 0.45 && h >= 1.6);
      mesh.receiveShadow = true;
    }
    return mesh;
  }

  // Gerçekçi Dokulu Mimari Çatı + Parapet + Işıklı Cam Çatı Penceresi + Klima + 3D Işıklı Tabela!
  function addDetailedRoof(parent, cx, topY, cz, w, d, roofCol, accentCol, signText = "", signBg = "#0f172a") {
    // Dokulu çatı tabanı (düz plastik görünmez!)
    const rTexKey = `roof_${roofCol}`;
    const rTex = createRoofTexture(roofCol, "rgba(255,255,255,0.07)", rTexKey);
    const roof = box(w + 0.24, 0.3, d + 0.24, "#ffffff", { map: rTex, texKey: rTexKey, rough: 0.74 });
    roof.position.set(cx, topY, cz);
    parent.add(roof);

    // 4 Kenarlı Mimari Parapet Duvarı + Köşe Sütun Kapakları
    const rimH = 0.42;
    const rimT = 0.26;
    const rN = box(w + 0.26, rimH, rimT, accentCol, { emissive: accentCol, emInt: 0.42, rough: 0.38 });
    rN.position.set(cx, topY + rimH / 2, cz - d / 2);
    const rS = box(w + 0.26, rimH, rimT, accentCol, { emissive: accentCol, emInt: 0.42, rough: 0.38 });
    rS.position.set(cx, topY + rimH / 2, cz + d / 2);
    const rW = box(rimT, rimH, d, accentCol, { emissive: accentCol, emInt: 0.42, rough: 0.38 });
    rW.position.set(cx - w / 2, topY + rimH / 2, cz);
    const rE = box(rimT, rimH, d, accentCol, { emissive: accentCol, emInt: 0.42, rough: 0.38 });
    rE.position.set(cx + w / 2, topY + rimH / 2, cz);
    parent.add(rN, rS, rW, rE);

    // Çatı HVAC / Klima Üniteleri + Cam Işıklık (Skylight)
    if (w >= 5 && d >= 4) {
      const ac1 = box(1.25, 0.56, 1.05, "#cbd5e1", { metal: 0.45, rough: 0.42 });
      ac1.position.set(cx - w * 0.28, topY + 0.42, cz + d * 0.18);
      const fan = cyl(0.34, 0.34, 0.1, 10, "#0f172a");
      fan.position.set(cx - w * 0.28, topY + 0.72, cz + d * 0.18);
      parent.add(ac1, fan);

      if (w >= 8 && d >= 6) {
        // Mimari Cam Çatı Penceresi (Skylight) + Havalandırma Borusu
        const skyFrame = box(w * 0.34, 0.24, d * 0.28, "#334155", { metal: 0.5 });
        skyFrame.position.set(cx + w * 0.15, topY + 0.26, cz + d * 0.08);
        const skyGlass = box(w * 0.3, 0.28, d * 0.24, "#7dd3fc", { emissive: "#38bdf8", emInt: 0.45, metal: 0.7, rough: 0.12 });
        skyGlass.position.set(cx + w * 0.15, topY + 0.3, cz + d * 0.08);
        const ventPipe = cyl(0.22, 0.22, 0.85, 8, "#94a3b8", { metal: 0.55 });
        ventPipe.position.set(cx - w * 0.1, topY + 0.55, cz + d * 0.26);
        parent.add(skyFrame, skyGlass, ventPipe);
      }
    }

    // Çatı Üstü Çift Yönlü Işıklı 3D Tabela + Metal Ayaklar!
    if (signText) {
      const tex = createSignTexture(signText, signBg, "#fef9c3", accentCol);
      const signMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: new THREE.Color("#ffffff"),
        emissiveMap: tex,
        emissiveIntensity: 0.62,
        roughness: 0.26
      });
      const sw = Math.min(w * 0.88, 6.8);
      const signBoard = new THREE.Mesh(new THREE.BoxGeometry(sw, 1.42, 0.3), signMat);
      signBoard.position.set(cx, topY + 1.05, cz - d / 2 + 0.26);
      signBoard.castShadow = true;
      const postL = cyl(0.08, 0.08, 0.5, 6, "#cbd5e1", { metal: 0.6 });
      postL.position.set(cx - sw * 0.32, topY + 0.3, cz - d / 2 + 0.26);
      const postR = cyl(0.08, 0.08, 0.5, 6, "#cbd5e1", { metal: 0.6 });
      postR.position.set(cx + sw * 0.32, topY + 0.3, cz - d / 2 + 0.26);
      parent.add(signBoard, postL, postR);
    }
  }

  // =========================================================================
  // BAŞLATMA (WEBGL + THREE.JS)
  // =========================================================================
  function init(threeCanvas, hudCanvas) {
    if (!window.THREE || !threeCanvas) return false;
    THREE = window.THREE;
    _tmpSkyCol = new THREE.Color();
    _tmpUpVec = new THREE.Vector3(0, 1, 0);
    _tmpP1 = new THREE.Vector3();
    _tmpP2 = new THREE.Vector3();
    _projVec = new THREE.Vector3();
    canvasEl = threeCanvas;
    overlayCanvas = hudCanvas;
    overlayCtx = hudCanvas ? hudCanvas.getContext("2d") : null;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        antialias: true,
        powerPreference: "high-performance",
        alpha: false
      });
    } catch (err) {
      console.warn("WebGL init fallback:", err);
      return false;
    }

    renderer.setPixelRatio(getActiveDpr());
    // v43.6 Mobil Akıcılık: Akıcı modda ağır gerçek-zamanlı gölge haritası kapalı (binalarda zaten gömülü temas gölgesi + IBL var = 3x daha yüksek FPS!)
    renderer.shadowMap.enabled = perfMode !== "smooth";
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = perfMode !== "smooth";
    if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
    if (THREE.ACESFilmicToneMapping) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.94;
    }

    scene = new THREE.Scene();
    scene.background = new THREE.Color("#7ba8cf");
    fog = new THREE.FogExp2("#a9cde8", 0.00048);
    scene.fog = fog;

    // v40.0 — PMREMGenerator İLE GERÇEKÇİ GÖKYÜZÜ/GÜNEŞ/GECE ÇEVRE YANSIMASI (IBL — 0 EK DRAW CALL!)
    if (THREE.PMREMGenerator) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      if (pmrem.compileEquirectangularShader) pmrem.compileEquirectangularShader();
      envDayTex = buildProceduralEnvMap(
        pmrem,
        [[0, "#1d5ca8"], [0.36, "#5a9bd4"], [0.54, "#cbe3f5"], [0.68, "#6f776a"], [1, "#3b3a34"]],
        { x: 168, y: 36, r: 34, col0: "rgba(255,250,224,0.95)" }
      );
      envSunsetTex = buildProceduralEnvMap(
        pmrem,
        [[0, "#192d57"], [0.32, "#614975"], [0.52, "#eb8347"], [0.64, "#f7b96b"], [1, "#352e2b"]],
        { x: 190, y: 56, r: 42, col0: "rgba(255,200,120,0.95)" }
      );
      envNightTex = buildProceduralEnvMap(
        pmrem,
        [[0, "#050914"], [0.42, "#0d1b36"], [0.56, "#273552"], [0.72, "#141926"], [1, "#090c14"]],
        { x: 128, y: 66, r: 65, col0: "rgba(251,191,36,0.22)" }
      );
      pmrem.dispose();
      scene.environment = envDayTex;
      activeEnvKey = "day";
    }

    // DAR FOV (28°) + GENİŞ İL HARİTASI GÖRÜŞ MESAFESİ (3200) = 11 İLÇE + KUZEY YAYLALAR + GÜNEY DENİZ NET!
    camera = new THREE.PerspectiveCamera(28, 1, 1.5, 3200);

    // v39.0 — 1 DRAW-CALL FOTO-GERÇEKÇİ ATMOSFERİK GÖKYÜZÜ KUBBESİ + CANLI 3B GÜNEŞ & AY!
    skyDomeCanvas = document.createElement("canvas");
    skyDomeCanvas.width = 16;
    skyDomeCanvas.height = 128;
    skyDomeTex = markCached(new THREE.CanvasTexture(skyDomeCanvas));
    if (THREE.sRGBEncoding) skyDomeTex.encoding = THREE.sRGBEncoding;
    const skyDomeMat = markCached(
      new THREE.MeshBasicMaterial({ map: skyDomeTex, side: THREE.BackSide, fog: false, depthWrite: false })
    );
    skyDomeMesh = new THREE.Mesh(markCached(new THREE.SphereGeometry(1380, 18, 12)), skyDomeMat);
    skyDomeMesh.renderOrder = -10;
    scene.add(skyDomeMesh);
    updateSkyDomeGradient(0, 0);

    sunDiscMesh = new THREE.Mesh(
      markCached(new THREE.SphereGeometry(18, 12, 10)),
      markCached(new THREE.MeshBasicMaterial({ color: 0xfff6cc, fog: false }))
    );
    scene.add(sunDiscMesh);

    moonDiscMesh = new THREE.Mesh(
      markCached(new THREE.SphereGeometry(12, 10, 8)),
      markCached(new THREE.MeshBasicMaterial({ color: 0xdbeafe, fog: false }))
    );
    moonDiscMesh.visible = false;
    scene.add(moonDiscMesh);

    // v40.0 — Gerçekçi Yüksek Kontrastlı Güneş + Sıcak Toprak Yansıması (IBL ile dengeli pozlama — beyaz çatılar patlamaz!)
    hemiLight = new THREE.HemisphereLight(0xb8d8ff, 0x4a4339, 0.44);
    scene.add(hemiLight);

    const smSz = perfMode === "smooth" ? 512 : 1024;
    sunLight = new THREE.DirectionalLight(0xfff3dc, 1.74);
    sunLight.position.set(LAND_LAYOUT.station.ox + 42, 68, LAND_LAYOUT.station.oz + 34);
    sunLight.castShadow = perfMode !== "smooth";
    sunLight.shadow.mapSize.width = smSz;
    sunLight.shadow.mapSize.height = smSz;
    sunLight.shadow.camera.near = 18;
    sunLight.shadow.camera.far = 220;
    const sc = 56;
    sunLight.shadow.camera.left = -sc;
    sunLight.shadow.camera.right = sc;
    sunLight.shadow.camera.top = sc;
    sunLight.shadow.camera.bottom = -sc;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.04;
    scene.add(sunLight);
    scene.add(sunLight.target);
    fillLight = null;
    rimLight = null;

    // v27.0 Gece Gökyüzü Yıldız Kubbesi (Tek Draw-Call — Yalnızca Akşam/Gece Belirir!)
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(180 * 3);
    for (let si = 0; si < 180; si++) {
      const th = (si * 2.39996) % (Math.PI * 2);
      const rad = 210 + (si % 7) * 32;
      starPositions[si * 3] = Math.cos(th) * rad;
      starPositions[si * 3 + 1] = 68 + (si % 11) * 12;
      starPositions[si * 3 + 2] = Math.sin(th) * rad;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starFieldMat = new THREE.PointsMaterial({
      color: 0xfef9c3,
      size: 2.2,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0
    });
    starFieldMesh = new THREE.Points(starGeo, starFieldMat);
    starFieldMesh.visible = false;
    scene.add(starFieldMesh);

    worldBaseGroup = new THREE.Group();
    staticLandGroup = new THREE.Group();
    dynamicGroup = new THREE.Group();
    weatherGroup = new THREE.Group();
    scene.add(worldBaseGroup);
    scene.add(staticLandGroup);
    scene.add(dynamicGroup);
    scene.add(weatherGroup);
    liveEventGroup = new THREE.Group();
    liveEventGroup.visible = false;
    scene.add(liveEventGroup);
    interiorGroup = new THREE.Group();
    interiorGroup.visible = false;
    scene.add(interiorGroup);
    fishShoalsGroup = new THREE.Group();
    scene.add(fishShoalsGroup);

    // v26.0 Gökyüzünde Yumuşak Süzülen 3D Bulut Kümeleri
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xdbeafe,
      emissiveIntensity: 0.25,
      roughness: 0.95,
      transparent: true,
      opacity: 0.62
    });
    for (let ci = 0; ci < 9; ci++) {
      const cg = new THREE.Group();
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(5.5, 10, 8), cloudMat);
      s1.scale.set(1.6, 0.55, 1.0);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(4.2, 10, 8), cloudMat);
      s2.position.set(-4.8, -0.4, 0.6);
      s2.scale.set(1.4, 0.5, 0.95);
      const s3 = new THREE.Mesh(new THREE.SphereGeometry(4.0, 10, 8), cloudMat);
      s3.position.set(4.9, -0.5, -0.5);
      s3.scale.set(1.35, 0.48, 0.9);
      cg.add(s1, s2, s3);
      cg.position.set(-220 + ci * 56, 134 + (ci % 3) * 12, ci % 2 === 0 ? -310 - (ci % 3) * 45 : 195 + (ci % 3) * 28);
      cg.userData = { speed: 1.4 + (ci % 3) * 0.55, mat: cloudMat };
      scene.add(cg);
      cloudMeshes.push(cg);
    }

    // v26.0 Canlı Yükselen Baca Dumanı / Buhar Parçacıkları (Restoran & Taş Fırın!)
    const smokeMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.36 });
    for (let si = 0; si < 8; si++) {
      const sm = new THREE.Mesh(new THREE.SphereGeometry(0.45, 7, 7), smokeMat.clone());
      sm.userData = { phase: si * 0.125, isOven: si < 4 };
      scene.add(sm);
      smokeMeshes.push(sm);
    }

    // 10 Arazi İçin Bağımsız Önbellekli Sahne Grupları (Yalnızca Değişen Arazi Yenilenir!)
    LAND_IDS.forEach((lid) => {
      const grp = new THREE.Group();
      const L = LAND_LAYOUT[lid];
      grp.position.set(L.ox, 0, L.oz);
      staticLandGroup.add(grp);
      landGroups[lid] = grp;
      landSigs[lid] = "";
    });

    // Tek 2×5 Şehir Bulvarı Zemin & Otoyol Ağı (1 Kez Kurulur!)
    buildUnifiedWorldBase();

    // İki Ana Bulvarda Ferah ve Eşit Aralıklı 12 Şehir Trafik Aracı (Otobüs/Taksi/Tır Filolarıyla Çakışmaz!)
    const bCols = ["#ef4444", "#38bdf8", "#f8fafc", "#facc15", "#22c55e", "#f97316", "#a855f7", "#cbd5e1"];
    const blvdShapes = [
      "sedan", "hatch", "suv", "sport", "cabrio", "ev",
      "retro", "pickup_4x4", "lux_suv", "classic_cabrio", "ev_suv", "supercar"
    ];
    boulevardCars.length = 0;
    const TDInit = window.TrafficDirector;
    if (TDInit) TDInit.setRoundabouts(WORLD_ROUNDABOUTS);
    for (let i = 0; i < 12; i++) {
      const laneIdx = i % 4; // 0: z=-63 +X, 1: z=-63 -X, 2: z=9 +X, 3: z=9 -X
      const row = laneIdx < 2 ? 0 : 1;
      const dir = laneIdx % 2 === 0 ? 1 : -1;
      const slotInLane = Math.floor(i / 4); // 0, 1, 2 -> şerit başına 3 araç, ~150m arayla!
      const wz = (row === 0 ? -63 : 9) + (dir > 0 ? 1.85 : -1.85);
      const prefWx = -195 + slotInLane * 145 + laneIdx * 28;
      const wx = TDInit ? TDInit.claimFreePos("blvd_" + i, prefWx, wz, "x", dir, 5.4, -242, 242) : prefWx;
      boulevardCars.push({
        uid: "blvd_" + i,
        wx,
        wz,
        dir,
        speed: 17.5 + (i % 3) * 2.2,
        color: bCols[i % bCols.length],
        shape: blvdShapes[i % blvdShapes.length]
      });
    }

    // Yalnızca Dış Çevre, Irmak Boyu & İlçeler Arası Otoyollarda Akan 18 Bölgesel Araç (Ana 2 Bulvarı Asla Tıkamaz!)
    provinceCars.length = 0;
    const pCorridors = [
      { axis: "x", fixed: 73.5, min: -375, max: 375 },
      { axis: "x", fixed: -172, min: -375, max: 375 },
      { axis: "x", fixed: -312, min: -375, max: 375 },
      { axis: "z", fixed: -196, min: -372, max: 66 },
      { axis: "z", fixed: 196,  min: -372, max: 66 },
      { axis: "z", fixed: -262, min: -372, max: 68 },
      { axis: "z", fixed: 262,  min: -372, max: 68 }
    ];
    const provShapes = [
      "coach", "truck", "container_truck", "fridge_truck", "flatbed", "mixer",
      "dump_truck", "airport_bus", "staff_bus", "vip_van", "camper", "pickup_4x4", "suv", "lux_suv"
    ];
    for (let pi = 0; pi < 18; pi++) {
      const cor = pCorridors[pi % pCorridors.length];
      const dir = pi % 2 === 0 ? 1 : -1;
      const laneOff = cor.fixed === 73.5 ? 1.35 : 1.75;
      const span = Math.max(80, cor.max - cor.min);
      const prefPos = cor.min + ((pi * 87) % span);
      // Türkiye sağ şerit kuralı: Doğu(+X)->+Z, Batı(-X)->-Z, Güney(+Z)->-X, Kuzey(-Z)->+X
      const rightOffset = cor.axis === "x" ? (dir > 0 ? laneOff : -laneOff) : (dir > 0 ? -laneOff : laneOff);
      const fixedC = cor.fixed + rightOffset;
      const pShape = provShapes[pi % provShapes.length];
      const pLen = pShape === "coach" || pShape === "truck" || pShape === "container_truck" ? 9.2 : 6.2;
      const pos = TDInit ? TDInit.claimFreePos("prov_" + pi, prefPos, fixedC, cor.axis, dir, pLen, cor.min, cor.max) : prefPos;
      provinceCars.push({
        uid: "prov_" + pi,
        axis: cor.axis,
        fixed: fixedC,
        min: cor.min,
        max: cor.max,
        pos,
        dir,
        speed: 18.5 + (pi % 3) * 2.5,
        color: bCols[(pi + 2) % bCols.length],
        shape: pShape
      });
    }

    raycaster = new THREE.Raycaster();
    groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    ndcVec = new THREE.Vector2();

    ready = true;
    handleResize();
    return true;
  }

  function handleResize() {
    if (!ready || !canvasEl) return;
    const parent = canvasEl.parentElement;
    const w = (parent && parent.clientWidth) || 440;
    const h = (parent && parent.clientHeight) || 580;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();

    if (overlayCanvas) {
      const dpr = getOverlayDpr();
      if (overlayCanvas.width !== Math.round(w * dpr) || overlayCanvas.height !== Math.round(h * dpr)) {
        overlayCanvas.width = Math.round(w * dpr);
        overlayCanvas.height = Math.round(h * dpr);
      }
    }
  }

  function setPerformanceMode(mode) {
    perfMode = mode === "high" ? "high" : "smooth";
    try { localStorage.setItem(PERF_STORAGE_KEY, perfMode); } catch (_) {}
    if (ready && renderer) {
      renderer.setPixelRatio(getActiveDpr());
      renderer.shadowMap.enabled = perfMode !== "smooth";
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = perfMode !== "smooth";
      if (sunLight) sunLight.castShadow = perfMode !== "smooth";
      handleResize();
    }
    return perfMode;
  }

  function getPerformanceMode() {
    return perfMode;
  }

  function getCameraState() {
    return {
      camZoom,
      streetModeOn,
      lookX: curLookAt.x,
      lookZ: curLookAt.z
    };
  }

  // =========================================================================
  // KAMERA KONTROLLERİ (SERBEST 360° DÖNDÜRME, İKİ PARMAK ZOOM, 1:1 KAYDIRMA)
  // =========================================================================
  function intersectGround(clientX, clientY, outVec) {
    if (!ready || !canvasEl) return false;
    const rect = canvasEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    ndcVec.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndcVec.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndcVec, camera);
    return !!raycaster.ray.intersectPlane(groundPlane, outVec);
  }

  function screenToWorldHit(clientX, clientY, gameData) {
    if (!ready || !canvasEl) return { landId: "station", x: 240, y: 310 };
    if (activeInteriorRoom) return { interior: activeInteriorRoom, landId: null, x: 240, y: 310 };
    // -2) Kuşbakışı İl Haritasında (elevIdx === 3) 2B ilçe tabelalarına (kilitli veya açık) doğrudan ekran koordinatıyla tıklamayı yakala!
    if (elevIdx === 3 && window.MetropolisV28 && Array.isArray(window.MetropolisV28.SURROUNDING_CITIES)) {
      const rect = canvasEl.getBoundingClientRect();
      const lx = clientX - rect.left;
      const ly = clientY - rect.top;
      const cities = window.MetropolisV28.SURROUNDING_CITIES;
      for (let ci = 0; ci < cities.length; ci++) {
        const c = cities[ci];
        const proj = worldPosToScreen(c.wx, 18, c.wz);
        if (proj && Math.abs(lx - proj.x) <= 74 && Math.abs(ly - proj.y) <= 22) {
          return {
            districtId: c.id,
            plotIdx: -1,
            landId: null,
            x: 240,
            y: 310,
            wx: c.wx,
            wz: c.wz
          };
        }
      }
    }
    const hit = new THREE.Vector3();
    if (intersectGround(clientX, clientY, hit)) {
      // -1) v43.0 Harita üstü etkileşimli noktalar (Semaver & Hava-Su, Kira Sandığı, Tesisat Arızası, Ring Durağı)
      if (elevIdx !== 3 && window.CityLifeV43 && window.CityLifeV43.getHitActionAtWorld && gameData) {
        const v43Act = window.CityLifeV43.getHitActionAtWorld(hit.x, hit.z, gameData);
        if (v43Act) {
          return {
            v43Action: v43Act,
            landId: null,
            x: 240,
            y: 310,
            wx: hit.x,
            wz: hit.z
          };
        }
      }
      // 0) Harita üstü canlı 3B şehir olayına dokunuldu mu? (Kaza, Yangın, Fırtına Teknesi, Şenlik)
      const activeEv = window.LivingCityV37 && window.LivingCityV37.getActiveMapEvent ? window.LivingCityV37.getActiveMapEvent() : null;
      if (activeEv && Math.hypot(hit.x - activeEv.wx, hit.z - activeEv.wz) <= 18.5) {
        return {
          liveEvent: true,
          landId: null,
          x: 240,
          y: 310,
          wx: hit.x,
          wz: hit.z
        };
      }

      // 1) Önce 10 Komşu İlçeden birinin sınırlarına dokunuldu mu kontrol et!
      if (window.MetropolisV28 && Array.isArray(window.MetropolisV28.SURROUNDING_CITIES)) {
        const cities = window.MetropolisV28.SURROUNDING_CITIES;
        const subPlots = window.MetropolisV28.SUBCITY_PLOTS || [];
        for (let ci = 0; ci < cities.length; ci++) {
          const c = cities[ci];
          if (Math.abs(hit.x - c.wx) <= 68 && hit.z >= c.wz - 56 && hit.z <= c.wz + 40) {
            // Kuzey meydandaki İlçe Belediye Binasına dokunuldu mu? (-56 .. -33)
            if (Math.abs(hit.x - c.wx) <= 16.5 && hit.z <= c.wz - 33) {
              return {
                districtId: c.id,
                plotIdx: -2,
                landId: null,
                x: 240,
                y: 310,
                wx: hit.x,
                wz: hit.z
              };
            }
            let bestPlotIdx = -1;
            let bestPDist = Infinity;
            for (let pi = 0; pi < subPlots.length; pi++) {
              const sp = subPlots[pi];
              const pd = Math.hypot(hit.x - (c.wx + sp.dx), hit.z - (c.wz + sp.dz));
              if (pd < bestPDist) {
                bestPDist = pd;
                bestPlotIdx = pi;
              }
            }
            return {
              districtId: c.id,
              plotIdx: bestPDist <= 26 ? bestPlotIdx : 0,
              landId: null,
              x: 240,
              y: 310,
              wx: hit.x,
              wz: hit.z
            };
          }
        }
      }

      // 2) Kuşbakışı İl Haritası modundayken 1. İlçenin üstüne dokunulursa kamerayı 1. İlçeye indir!
      if (elevIdx === 3 && Math.abs(hit.x) <= 215 && hit.z >= -138 && hit.z <= 118) {
        return {
          districtId: "main",
          plotIdx: -1,
          landId: "station",
          x: 240,
          y: 310,
          wx: hit.x,
          wz: hit.z
        };
      }

      let bestId = "station";
      let bestDist = Infinity;
      for (let i = 0; i < LAND_IDS.length; i++) {
        const lid = LAND_IDS[i];
        const L = LAND_LAYOUT[lid];
        const d = Math.hypot(hit.x - L.ox, hit.z - L.oz);
        if (d < bestDist) {
          bestDist = d;
          bestId = lid;
        }
      }
      const L = LAND_LAYOUT[bestId];
      return {
        landId: bestId,
        x: Math.max(0, Math.min(WORLD_W, toLogicalX(hit.x - L.ox))),
        y: Math.max(0, Math.min(WORLD_H, toLogicalY(hit.z - L.oz)))
      };
    }
    return { landId: getFocusedLand(), x: 240, y: 310 };
  }

  function screenToLogical(clientX, clientY) {
    const h = screenToWorldHit(clientX, clientY);
    return { x: h.x, y: h.y };
  }

  function worldPosToScreen(wx, heightY, wz, optW, optH) {
    if (!ready || !canvasEl || !_projVec) return { x: -100, y: -100, visible: false };
    _projVec.set(wx, heightY, wz).project(camera);
    const w = optW || canvasEl.clientWidth || 440;
    const h = optH || canvasEl.clientHeight || 580;
    return {
      x: (_projVec.x * 0.5 + 0.5) * w,
      y: (-_projVec.y * 0.5 + 0.5) * h,
      visible: _projVec.z < 1
    };
  }

  function worldToScreen(lx, heightY, ly, landId = "station") {
    const L = LAND_LAYOUT[landId] || LAND_LAYOUT.station;
    return worldPosToScreen(L.ox + to3DX(lx), heightY, L.oz + to3DZ(ly));
  }

  function zoomBy(delta) {
    lastUserInputMs = performance.now();
    targetZoom = Math.max(0.34, Math.min(2.9, targetZoom + delta));
  }

  function zoomByFactor(factor) {
    if (!Number.isFinite(factor) || factor <= 0) return;
    lastUserInputMs = performance.now();
    const clampedFactor = Math.max(0.75, Math.min(1.35, factor));
    targetZoom = Math.max(0.34, Math.min(2.9, targetZoom * clampedFactor));
  }

  function rotateBy(deltaRad) {
    if (!Number.isFinite(deltaRad)) return;
    lastUserInputMs = performance.now();
    targetYaw += deltaRad;
  }

  function tiltBy(deltaPitch) {
    if (!Number.isFinite(deltaPitch)) return;
    lastUserInputMs = performance.now();
    targetPitch = Math.max(0.38, Math.min(1.22, targetPitch + deltaPitch));
  }

  function panBy(dxPx, dyPx) {
    lastUserInputMs = performance.now();
    const f = 0.066 * camZoom * (ELEV_PRESETS[elevIdx].radius / 118);
    const cosY = Math.cos(curYaw);
    const sinY = Math.sin(curYaw);
    const worldDx = (-dxPx * cosY - dyPx * sinY) * f;
    const worldDz = (dxPx * sinY - dyPx * cosY) * f;
    targetPanX = Math.max(-390, Math.min(390, targetPanX + worldDx));
    targetPanZ = Math.max(-415, Math.min(118, targetPanZ + worldDz));
  }

  // Parmağın altındaki zemin noktasını 1:1 parmağa kilitleyen hassas kaydırma!
  function panByScreen(prevX, prevY, curX, curY) {
    lastUserInputMs = performance.now();
    const hPrev = new THREE.Vector3();
    const hCur = new THREE.Vector3();
    const maxStep = elevIdx === 3 ? 65 : 28;
    if (intersectGround(prevX, prevY, hPrev) && intersectGround(curX, curY, hCur)) {
      const worldDx = Math.max(-maxStep, Math.min(maxStep, hPrev.x - hCur.x));
      const worldDz = Math.max(-maxStep, Math.min(maxStep, hPrev.z - hCur.z));
      targetPanX = Math.max(-390, Math.min(390, targetPanX + worldDx));
      targetPanZ = Math.max(-415, Math.min(118, targetPanZ + worldDz));
    } else {
      panBy(curX - prevX, curY - prevY);
    }
  }

  function emitBirdseyeEvent() {
    try {
      window.dispatchEvent(new CustomEvent("provinceBirdseyeChanged", { detail: { active: elevIdx === 3 } }));
    } catch (_) {}
  }

  function isBirdseyeMode() {
    return elevIdx === 3;
  }

  function enterProvinceBirdseyeMode() {
    streetModeOn = false;
    const stBtn = document.getElementById("btnStreetView");
    if (stBtn) stBtn.classList.remove("street-on");
    elevIdx = 3;
    targetPitch = ELEV_PRESETS[3].pitch;
    targetYaw = 0;
    targetPanX = 0;
    targetPanZ = -155;
    targetZoom = 1.0;
    emitBirdseyeEvent();
    return ELEV_PRESETS[3].name;
  }

  function focusDistrict(wx, wz) {
    streetModeOn = false;
    const stBtn = document.getElementById("btnStreetView");
    if (stBtn) stBtn.classList.remove("street-on");
    elevIdx = 0;
    targetPitch = ELEV_PRESETS[0].pitch;
    targetYaw = YAW_ANGLES[yawIndex];
    if (wx === 0 && wz === 0) {
      targetPanX = LAND_LAYOUT.station.ox;
      targetPanZ = LAND_LAYOUT.station.oz;
      targetZoom = 1.0;
    } else {
      targetPanX = Math.max(-390, Math.min(390, wx));
      targetPanZ = Math.max(-415, Math.min(118, wz));
      targetZoom = 1.24;
    }
    emitBirdseyeEvent();
  }

  function focusWorldPoint(wx, wz) {
    streetModeOn = false;
    const stBtn = document.getElementById("btnStreetView");
    if (stBtn) stBtn.classList.remove("street-on");
    if (elevIdx === 2 || elevIdx === 3) {
      elevIdx = 0;
      targetPitch = ELEV_PRESETS[0].pitch;
      targetYaw = YAW_ANGLES[yawIndex];
      emitBirdseyeEvent();
    }
    targetPanX = Math.max(-390, Math.min(390, wx));
    targetPanZ = Math.max(-415, Math.min(118, wz));
    if (targetZoom > 1.3) targetZoom = 1.02;
  }

  function focusLand(landId, instant = false) {
    streetModeOn = false;
    const stBtn = document.getElementById("btnStreetView");
    if (stBtn) stBtn.classList.remove("street-on");
    const L = LAND_LAYOUT[landId] || LAND_LAYOUT.station;
    targetPanX = L.ox;
    targetPanZ = L.oz;
    if (elevIdx === 2 || elevIdx === 3) {
      elevIdx = 0;
      targetPitch = ELEV_PRESETS[0].pitch;
      targetYaw = YAW_ANGLES[yawIndex];
      emitBirdseyeEvent();
    }
    if (targetZoom > 1.35) targetZoom = 1.0;
    if (instant) {
      panX = L.ox;
      panZ = L.oz;
      curLookAt.x = L.ox;
      curLookAt.z = L.oz + ELEV_PRESETS[elevIdx].lookZ;
    }
  }

  function followWorldPos(wx, wz) {
    targetPanX = Math.max(-390, Math.min(390, wx));
    targetPanZ = Math.max(-415, Math.min(118, wz));
    if (elevIdx === 2 || elevIdx === 3) {
      elevIdx = 0;
      emitBirdseyeEvent();
    }
    if (targetZoom > 1.15) targetZoom = 0.88;
  }

  function getFocusedLand() {
    let bestId = "station";
    let bestDist = Infinity;
    for (let i = 0; i < LAND_IDS.length; i++) {
      const lid = LAND_IDS[i];
      const L = LAND_LAYOUT[lid];
      const d = Math.hypot(targetPanX - L.ox, targetPanZ - L.oz);
      if (d < bestDist) {
        bestDist = d;
        bestId = lid;
      }
    }
    return bestId;
  }

  function rotate90() {
    yawIndex = (yawIndex + 1) % YAW_ANGLES.length;
    targetYaw = YAW_ANGLES[yawIndex];
    const names = ["Güney-Doğu", "Kuzey-Doğu", "Kuzey-Batı", "Güney-Batı"];
    return names[yawIndex];
  }

  function resetCamera(landId) {
    targetPitch = ELEV_PRESETS[elevIdx].pitch;
    if (landId && LAND_LAYOUT[landId]) {
      focusLand(landId, false);
    } else {
      targetZoom = 1.0;
    }
  }

  function setStreetViewMode(on) {
    streetModeOn = !!on;
    if (streetModeOn) {
      if (elevIdx === 2) elevIdx = 0;
      targetZoom = 0.72;
    } else {
      targetPitch = ELEV_PRESETS[elevIdx].pitch;
      targetZoom = 1.0;
    }
    return streetModeOn;
  }

  // =========================================================================
  // 🚪 v37.0 — 3B İÇ MEKAN ODALARI & CANLI HARİTA OLAY SAHNELERİ (SIFIR PointLight!)
  // =========================================================================
  function createCoastalWindowTexture() {
    if (texCache.v37_coastal_win) return texCache.v37_coastal_win;
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d");
    const sky = g.createLinearGradient(0, 0, 0, 145);
    sky.addColorStop(0, "#38bdf8");
    sky.addColorStop(1, "#bae6fd");
    g.fillStyle = sky;
    g.fillRect(0, 0, 512, 145);
    // Güneş & Boztepe yamaç silüeti
    g.fillStyle = "#fde047";
    g.beginPath();
    g.arc(410, 52, 26, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#15803d";
    g.beginPath();
    g.moveTo(0, 145);
    g.quadraticCurveTo(110, 78, 250, 140);
    g.quadraticCurveTo(380, 88, 512, 138);
    g.lineTo(512, 145);
    g.closePath();
    g.fill();
    // Karadeniz turkuaz denizi
    const sea = g.createLinearGradient(0, 145, 0, 256);
    sea.addColorStop(0, "#0284c7");
    sea.addColorStop(1, "#0f172a");
    g.fillStyle = sea;
    g.fillRect(0, 145, 512, 111);
    g.fillStyle = "rgba(255,255,255,0.45)";
    for (let i = 0; i < 16; i++) {
      g.fillRect(28 + (i * 31) % 450, 158 + (i * 13) % 80, 26, 2);
    }
    const tex = markCached(new THREE.CanvasTexture(c));
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    texCache.v37_coastal_win = tex;
    return tex;
  }

  function buildInterior3DRoom(grp, roomKey, data) {
    clearGroup(grp);
    interiorTurntables.length = 0;
    const L37 = window.LivingCityV37;
    const v37 = L37 && data ? L37.ensureV37(data) : { interior: { mayorDesk: "walnut", mayorCarpet: "crimson", mansionStyle: "modern" } };
    const winTex = createCoastalWindowTexture();

    if (roomKey === "mayor_office") {
      const deskDef = (L37 && L37.INTERIOR_THEMES.mayorDesk.find((x) => x.key === v37.interior.mayorDesk)) || { deskCol: "#5c2d16", trimCol: "#d97706" };
      const carpDef = (L37 && L37.INTERIOR_THEMES.mayorCarpet.find((x) => x.key === v37.interior.mayorCarpet)) || { col: "#881337" };

      // Ahşap parke zemin & duvarlar
      const floor = new THREE.Mesh(getBoxGeo(26, 0.4, 20), getMat("#78350f", { rough: 0.45, metal: 0.12 }));
      floor.position.set(0, -0.2, 0);
      grp.add(floor);
      const carpetBorder = new THREE.Mesh(getBoxGeo(14.6, 0.06, 11.6), getMat("#facc15", { rough: 0.5 }));
      carpetBorder.position.set(0, 0.03, 0.5);
      grp.add(carpetBorder);
      const carpet = new THREE.Mesh(getBoxGeo(14.0, 0.08, 11.0), getMat(carpDef.col, { rough: 0.85 }));
      carpet.position.set(0, 0.05, 0.5);
      grp.add(carpet);

      const backWall = new THREE.Mesh(getBoxGeo(26, 9.5, 0.5), getMat("#f8fafc", { rough: 0.75 }));
      backWall.position.set(0, 4.75, -10);
      grp.add(backWall);
      const wainscot = new THREE.Mesh(getBoxGeo(25.8, 3.2, 0.6), getMat("#451a03", { rough: 0.55 }));
      wainscot.position.set(0, 1.6, -9.9);
      grp.add(wainscot);
      const leftWall = new THREE.Mesh(getBoxGeo(0.5, 9.5, 20), getMat("#f1f5f9", { rough: 0.78 }));
      leftWall.position.set(-13, 4.75, 0);
      grp.add(leftWall);
      const rightWall = new THREE.Mesh(getBoxGeo(0.5, 9.5, 20), getMat("#f1f5f9", { rough: 0.78 }));
      rightWall.position.set(13, 4.75, 0);
      grp.add(rightWall);

      // Panoramik Karadeniz & Boztepe Penceresi + Resmi Makam Tabelası
      const winFrame = new THREE.Mesh(getBoxGeo(11.6, 4.4, 0.25), getMat("#1e293b", { rough: 0.4 }));
      winFrame.position.set(0, 5.5, -9.7);
      grp.add(winFrame);
      const winPane = new THREE.Mesh(
        getBoxGeo(11.0, 3.9, 0.3),
        new THREE.MeshStandardMaterial({ map: winTex, emissive: 0x38bdf8, emissiveIntensity: 0.28, roughness: 0.25 })
      );
      winPane.position.set(0, 5.5, -9.66);
      grp.add(winPane);

      const plaqueTex = createSignTexture("🏛️ T.C. BELEDİYE BAŞKANLIĞI MAKAMI", "#1e293b", "#fde047", "#facc15");
      const plaque = new THREE.Mesh(
        getBoxGeo(7.6, 1.25, 0.18),
        new THREE.MeshStandardMaterial({ map: plaqueTex, emissive: 0xfacc15, emissiveIntensity: 0.18, roughness: 0.35 })
      );
      plaque.position.set(0, 8.35, -9.68);
      grp.add(plaque);

      // Türk Bayrağı (Sol) & Belediye Flaması (Sağ)
      [-4.8, 4.8].forEach((fx, idx) => {
        const pole = new THREE.Mesh(getCylGeo(0.08, 0.1, 6.2, 10), getMat("#facc15", { rough: 0.25, metal: 0.8 }));
        pole.position.set(fx, 3.1, -7.2);
        grp.add(pole);
        const flagCol = idx === 0 ? "#dc2626" : "#0284c7";
        const cloth = new THREE.Mesh(getBoxGeo(1.35, 2.2, 0.14), getMat(flagCol, { rough: 0.65, emissive: flagCol, emInt: 0.15 }));
        cloth.position.set(fx + (idx === 0 ? 0.55 : -0.55), 4.6, -7.2);
        grp.add(cloth);
      });

      // Özelleştirilebilir 3B Başkanlık Makam Masası & Deri Koltuk
      const deskTop = new THREE.Mesh(getBoxGeo(6.4, 0.36, 2.7), getMat(deskDef.deskCol, { rough: 0.3, metal: 0.18 }));
      deskTop.position.set(0, 1.75, -3.2);
      grp.add(deskTop);
      const deskFront = new THREE.Mesh(getBoxGeo(6.1, 1.65, 2.3), getMat(deskDef.deskCol, { rough: 0.4 }));
      deskFront.position.set(0, 0.85, -3.2);
      grp.add(deskFront);
      const deskTrim = new THREE.Mesh(getBoxGeo(6.25, 0.22, 2.42), getMat(deskDef.trimCol, { rough: 0.25, metal: 0.75, emissive: deskDef.trimCol, emInt: 0.22 }));
      deskTrim.position.set(0, 1.35, -3.2);
      grp.add(deskTrim);

      const chairBack = new THREE.Mesh(getBoxGeo(1.65, 2.6, 0.35), getMat("#1e293b", { rough: 0.5 }));
      chairBack.position.set(0, 2.1, -5.35);
      grp.add(chairBack);
      const chairSeat = new THREE.Mesh(getBoxGeo(1.65, 0.35, 1.5), getMat("#1e293b", { rough: 0.5 }));
      chairSeat.position.set(0, 1.0, -4.75);
      grp.add(chairSeat);

      // Misafir Koltukları & 3B Şehir Maketi Masası
      [-2.1, 2.1].forEach((gx) => {
        const gSeat = new THREE.Mesh(getBoxGeo(1.5, 0.9, 1.4), getMat("#334155", { rough: 0.6 }));
        gSeat.position.set(gx, 0.55, -0.4);
        grp.add(gSeat);
      });

      const modelTable = new THREE.Mesh(getBoxGeo(4.4, 1.1, 3.2), getMat("#e2e8f0", { rough: 0.35 }));
      modelTable.position.set(8.2, 0.55, 1.6);
      grp.add(modelTable);
      const miniSea = new THREE.Mesh(getBoxGeo(4.0, 0.08, 1.0), getMat("#0284c7", { emissive: "#0ea5e9", emInt: 0.35 }));
      miniSea.position.set(8.2, 1.14, 2.55);
      grp.add(miniSea);
      for (let bi = 0; bi < 6; bi++) {
        const mh = 0.55 + (bi % 3) * 0.45;
        const mb = new THREE.Mesh(getBoxGeo(0.45, mh, 0.45), getMat(bi % 2 === 0 ? "#38bdf8" : "#facc15", { rough: 0.3 }));
        mb.position.set(6.8 + bi * 0.56, 1.12 + mh / 2, 1.35);
        grp.add(mb);
      }

      // Sol Duvar Kitaplık
      const shelf = new THREE.Mesh(getBoxGeo(0.9, 5.6, 8.4), getMat("#451a03", { rough: 0.55 }));
      shelf.position.set(-12.2, 2.8, -1.0);
      grp.add(shelf);
    } else if (roomKey === "mansion_lounge") {
      const mDef = (L37 && L37.INTERIOR_THEMES.mansionStyle.find((x) => x.key === v37.interior.mansionStyle)) || { wallCol: "#e2e8f0", sofaCol: "#1e3a8a" };

      const floor = new THREE.Mesh(getBoxGeo(28, 0.4, 22), getMat("#f8fafc", { rough: 0.22, metal: 0.15 }));
      floor.position.set(0, -0.2, 0);
      grp.add(floor);
      const backWall = new THREE.Mesh(getBoxGeo(28, 9.5, 0.45), getMat(mDef.wallCol, { rough: 0.65 }));
      backWall.position.set(0, 4.75, -11);
      grp.add(backWall);
      const leftWall = new THREE.Mesh(getBoxGeo(0.45, 9.5, 22), getMat(mDef.wallCol, { rough: 0.65 }));
      leftWall.position.set(-14, 4.75, 0);
      grp.add(leftWall);
      const rightWall = new THREE.Mesh(getBoxGeo(0.45, 9.5, 22), getMat(mDef.wallCol, { rough: 0.65 }));
      rightWall.position.set(14, 4.75, 0);
      grp.add(rightWall);

      // Panoramik Boğaz/Karadeniz Cam Cephe & Sonsuzluk Havuzu Terası
      const glassView = new THREE.Mesh(
        getBoxGeo(18.5, 6.2, 0.28),
        new THREE.MeshStandardMaterial({ map: winTex, emissive: 0x38bdf8, emissiveIntensity: 0.34, roughness: 0.18 })
      );
      glassView.position.set(0, 4.4, -10.72);
      grp.add(glassView);

      const poolGlow = new THREE.Mesh(getBoxGeo(16, 0.12, 3.2), getMat("#06b6d4", { emissive: "#22d3ee", emInt: 0.55, rough: 0.15 }));
      poolGlow.position.set(0, 0.06, -8.4);
      grp.add(poolGlow);

      // L-Koltuk Takımı & Mermer Sehpa
      const sofaMain = new THREE.Mesh(getBoxGeo(8.2, 1.15, 2.4), getMat(mDef.sofaCol, { rough: 0.72 }));
      sofaMain.position.set(-0.5, 0.6, 1.8);
      grp.add(sofaMain);
      const sofaSide = new THREE.Mesh(getBoxGeo(2.4, 1.15, 5.4), getMat(mDef.sofaCol, { rough: 0.72 }));
      sofaSide.position.set(-3.4, 0.6, -0.6);
      grp.add(sofaSide);
      const table = new THREE.Mesh(getBoxGeo(3.8, 0.55, 2.1), getMat("#fde68a", { rough: 0.25, metal: 0.3 }));
      table.position.set(0.6, 0.3, -1.1);
      grp.add(table);

      // Modern Şömine (Sol) & 85" 4K OLED TV (Sağ)
      const hearth = new THREE.Mesh(getBoxGeo(1.2, 4.8, 4.6), getMat("#1e293b", { rough: 0.5 }));
      hearth.position.set(-13.2, 2.4, -1.0);
      grp.add(hearth);
      const flame = new THREE.Mesh(getBoxGeo(0.35, 1.2, 2.6), getMat("#f97316", { emissive: "#fb923c", emInt: 0.95 }));
      flame.position.set(-12.55, 1.4, -1.0);
      grp.add(flame);

      const tvScreen = new THREE.Mesh(getBoxGeo(0.25, 3.2, 5.8), getMat("#0ea5e9", { emissive: "#38bdf8", emInt: 0.55, rough: 0.2 }));
      tvScreen.position.set(13.6, 3.8, -0.5);
      grp.add(tvScreen);
    } else if (roomKey === "car_showroom") {
      const floor = new THREE.Mesh(getBoxGeo(34, 0.4, 24), getMat("#0f172a", { rough: 0.24, metal: 0.35 }));
      floor.position.set(0, -0.2, 0);
      grp.add(floor);
      const backWall = new THREE.Mesh(getBoxGeo(34, 9.5, 0.5), getMat("#1e293b", { rough: 0.5 }));
      backWall.position.set(0, 4.75, -12);
      grp.add(backWall);
      const signTex = createSignTexture("🏎️ PATRON 3B KOLEKSİYON OTO GALERİSİ", "#090d1a", "#fde047", "#38bdf8");
      const signBoard = new THREE.Mesh(
        getBoxGeo(14.5, 2.1, 0.25),
        new THREE.MeshStandardMaterial({ map: signTex, emissive: 0xfacc15, emissiveIntensity: 0.24, roughness: 0.3 })
      );
      signBoard.position.set(0, 6.8, -11.65);
      grp.add(signBoard);

      const empCars = (data && data.empire && data.empire.cars) || {};
      const v29 = data && data.empire && data.empire.v29;
      const bossCol = (v29 && v29.bossStyle && v29.bossStyle.carColor) || "#dc2626";
      const slots = [
        { key: "hatchback", shape: "hatch", col: "#38bdf8", x: -10.2, z: -2.8 },
        { key: "sedan_lux", shape: "sedan", col: "#f8fafc", x: -3.4, z: -2.8 },
        { key: "ev_suv", shape: "ev_suv", col: "#22c55e", x: 3.4, z: -2.8 },
        { key: "supercar", shape: "supercar", col: "#facc15", x: 10.2, z: -2.8 },
        { key: "_boss", shape: "supercar", col: bossCol, x: 0, z: 4.2 }
      ];

      slots.forEach((sl) => {
        const owned = sl.key === "_boss" ? true : !!empCars[sl.key];
        const ringCol = sl.key === "_boss" ? "#facc15" : owned ? "#22d3ee" : "#475569";
        const podRing = new THREE.Mesh(getCylGeo(2.85, 2.95, 0.18, 24), getMat(ringCol, { emissive: ringCol, emInt: owned ? 0.75 : 0.15 }));
        podRing.position.set(sl.x, 0.09, sl.z);
        grp.add(podRing);
        const podTop = new THREE.Mesh(getCylGeo(2.65, 2.65, 0.24, 24), getMat("#1e293b", { rough: 0.3, metal: 0.4 }));
        podTop.position.set(sl.x, 0.16, sl.z);
        grp.add(podTop);

        const pivot = new THREE.Group();
        pivot.position.set(sl.x, 0.28, sl.z);
        const carMesh = createVehicle3D(owned ? sl.col : "#475569", sl.shape);
        if (carMesh) {
          carMesh.scale.setScalar(sl.key === "_boss" ? 1.18 : 1.05);
          pivot.add(carMesh);
        }
        grp.add(pivot);
        interiorTurntables.push(pivot);
      });
    }
  }

  function setInteriorRoom(roomKey, data) {
    if (!ready || !interiorGroup) {
      activeInteriorRoom = roomKey || null;
      return activeInteriorRoom;
    }
    if (!roomKey) {
      activeInteriorRoom = null;
      clearGroup(interiorGroup);
      interiorGroup.visible = false;
      interiorTurntables.length = 0;
      if (worldBaseGroup) worldBaseGroup.visible = true;
      if (staticLandGroup) staticLandGroup.visible = true;
      if (dynamicGroup) dynamicGroup.visible = true;
      if (weatherGroup) weatherGroup.visible = true;
      if (provinceDistrictsGroup) provinceDistrictsGroup.visible = true;
      if (liveEventGroup) liveEventGroup.visible = !!currentEventKind;
      if (fishShoalsGroup) fishShoalsGroup.visible = true;
      targetYaw = savedExteriorCam.yaw;
      targetPitch = savedExteriorCam.pitch;
      targetZoom = savedExteriorCam.zoom;
      targetPanX = savedExteriorCam.panX;
      targetPanZ = savedExteriorCam.panZ;
      return null;
    }

    if (!activeInteriorRoom) {
      savedExteriorCam.yaw = targetYaw;
      savedExteriorCam.pitch = targetPitch;
      savedExteriorCam.zoom = targetZoom;
      savedExteriorCam.panX = targetPanX;
      savedExteriorCam.panZ = targetPanZ;
    }
    activeInteriorRoom = roomKey;
    if (worldBaseGroup) worldBaseGroup.visible = false;
    if (staticLandGroup) staticLandGroup.visible = false;
    if (dynamicGroup) dynamicGroup.visible = false;
    if (weatherGroup) weatherGroup.visible = false;
    if (provinceDistrictsGroup) provinceDistrictsGroup.visible = false;
    if (liveEventGroup) liveEventGroup.visible = false;
    if (campaignBusMesh) campaignBusMesh.visible = false;
    if (fishShoalsGroup) fishShoalsGroup.visible = false;
    if (pilotHeliMesh) pilotHeliMesh.visible = false;
    if (pilotBoatMesh) pilotBoatMesh.visible = false;

    buildInterior3DRoom(interiorGroup, roomKey, data);
    interiorGroup.visible = true;
    curYaw = targetYaw = 0;
    curPitch = targetPitch = 0.36;
    camZoom = targetZoom = 0.85;
    return activeInteriorRoom;
  }

  function buildLiveEvent3D(grp, kind) {
    clearGroup(grp);
    if (!kind) return;
    // Zemin ikaz halkası (PointLight KULLANILMAZ, emissive halka!)
    const ringCol = kind === "festival" ? "#facc15" : kind === "storm" ? "#38bdf8" : "#ef4444";
    const ring = new THREE.Mesh(getCylGeo(6.2, 6.5, 0.14, 24), getMat(ringCol, { emissive: ringCol, emInt: 0.85, op: 0.72 }));
    ring.position.set(0, 0.12, 0);
    grp.add(ring);

    if (kind === "crash") {
      const c1 = createVehicle3D("#ef4444", "sedan");
      if (c1) { c1.position.set(-1.6, 0.1, -0.4); c1.rotation.y = 0.65; grp.add(c1); }
      const c2 = createVehicle3D("#38bdf8", "suv");
      if (c2) { c2.position.set(1.7, 0.1, 0.6); c2.rotation.y = -0.85; grp.add(c2); }
      const beacon = new THREE.Mesh(getCylGeo(0.35, 0.55, 1.4, 10), getMat("#f97316", { emissive: "#ef4444", emInt: 1.1 }));
      beacon.position.set(0, 0.9, 2.2);
      beacon.name = "evPulse";
      grp.add(beacon);
    } else if (kind === "fire") {
      for (let fi = 0; fi < 4; fi++) {
        const cone = new THREE.Mesh(
          getCylGeo(0.12, 1.15 - fi * 0.15, 2.8 + fi * 0.5, 9),
          getMat(fi % 2 === 0 ? "#f97316" : "#fde047", { emissive: "#ef4444", emInt: 1.15 })
        );
        cone.position.set((fi - 1.5) * 0.9, 1.4, (fi % 2) * 0.7);
        cone.name = fi === 0 ? "evPulse" : "";
        grp.add(cone);
      }
    } else if (kind === "storm") {
      const hull = new THREE.Mesh(getBoxGeo(4.8, 1.1, 2.1), getMat("#f8fafc", { rough: 0.4 }));
      hull.position.set(0, 0.65, 0);
      hull.rotation.z = 0.22;
      hull.name = "evPulse";
      grp.add(hull);
      const cabin = new THREE.Mesh(getBoxGeo(1.8, 1.2, 1.5), getMat("#0284c7", { emissive: "#fde047", emInt: 0.45 }));
      cabin.position.set(-0.4, 1.55, 0);
      grp.add(cabin);
    } else if (kind === "festival") {
      [-2.6, 2.6].forEach((tx, idx) => {
        const tent = new THREE.Mesh(getCylGeo(0.2, 2.2, 2.4, 8), getMat(idx === 0 ? "#dc2626" : "#16a34a", { emissive: "#facc15", emInt: 0.25 }));
        tent.position.set(tx, 1.8, 0);
        grp.add(tent);
      });
      const stageTex = createSignTexture("🥜 FINDIK & YAYLA ŞENLİĞİ", "#78350f", "#fde047", "#22c55e");
      const banner = new THREE.Mesh(getBoxGeo(5.6, 1.3, 0.2), new THREE.MeshStandardMaterial({ map: stageTex, emissive: 0xfacc15, emissiveIntensity: 0.28 }));
      banner.position.set(0, 3.4, -1.8);
      banner.name = "evPulse";
      grp.add(banner);
    }
  }

  function cycleAngle() {
    streetModeOn = false;
    const stBtn = document.getElementById("btnStreetView");
    if (stBtn) stBtn.classList.remove("street-on");
    elevIdx = (elevIdx + 1) % ELEV_PRESETS.length;
    targetPitch = ELEV_PRESETS[elevIdx].pitch;
    if (elevIdx === 2) {
      targetPanX = 0;
      targetPanZ = 0;
      targetZoom = 1.08;
    } else if (elevIdx === 3) {
      targetYaw = 0;
      targetPanX = 0;
      targetPanZ = -155;
      targetZoom = 1.0;
    } else if (targetYaw === 0) {
      targetYaw = YAW_ANGLES[yawIndex];
    }
    emitBirdseyeEvent();
    return ELEV_PRESETS[elevIdx].name;
  }

  // =========================================================================
  // DOĞA, AĞAÇLAR, DOKULU OTOYOL & ÇEVRE
  // =========================================================================
  function createPineTree(x, z, scale = 1) {
    const g = new THREE.Group();
    const trunk = cyl(0.2, 0.3, 1.3, 6, "#78492a", { rough: 0.9 });
    trunk.position.y = 0.65;
    g.add(trunk);
    [
      [1.3, 2.0, 1.9, "#15803d"],
      [1.0, 1.7, 2.95, "#16a34a"],
      [0.65, 1.3, 3.8, "#22c55e"]
    ].forEach(([r, h, y, col]) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), getMat(col, { rough: 0.85 }));
      c.position.y = y;
      c.castShadow = true;
      g.add(c);
    });
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    return g;
  }

  function createPalmTree(x, z, scale = 1) {
    const g = new THREE.Group();
    const trunk = cyl(0.16, 0.32, 4.2, 7, "#85583a", { rough: 0.9 });
    trunk.position.y = 2.1;
    trunk.rotation.z = 0.05;
    g.add(trunk);
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI * 2) / 6;
      const leaf = box(0.55, 0.1, 2.1, "#22c55e", { rough: 0.72 });
      leaf.position.set(Math.sin(ang) * 0.95, 4.15, Math.cos(ang) * 0.95);
      leaf.rotation.y = ang;
      leaf.rotation.x = 0.3;
      g.add(leaf);
    }
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    return g;
  }

  function createBroadleafTree(x, z, scale = 1, tint = "#16a34a") {
    const g = new THREE.Group();
    const trunk = cyl(0.22, 0.34, 1.8, 6, "#78492a", { rough: 0.9 });
    trunk.position.y = 0.9;
    g.add(trunk);
    const spheres = [
      [0, 2.55, 0, 1.35, tint],
      [-0.65, 2.2, 0.45, 0.95, "#22c55e"],
      [0.65, 2.25, -0.35, 0.92, "#15803d"]
    ];
    spheres.forEach(([sx, sy, sz, r, col]) => {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), getMat(col, { rough: 0.82 }));
      m.position.set(sx, sy, sz);
      m.castShadow = true;
      g.add(m);
    });
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    return g;
  }

  function createFlowerBush(x, z, flowerCol = "#f43f5e") {
    const g = new THREE.Group();
    const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 1), getMat("#15803d", { rough: 0.86 }));
    bush.scale.set(1.25, 0.72, 1.25);
    bush.position.y = 0.36;
    bush.castShadow = true;
    g.add(bush);
    [[-0.35, 0.62, 0.2], [0.3, 0.66, -0.15], [0.05, 0.74, 0.22]].forEach(([fx, fy, fz]) => {
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 6, 6),
        getMat(flowerCol, { emissive: flowerCol, emInt: 0.3, shadow: false })
      );
      fl.position.set(fx, fy, fz);
      g.add(fl);
    });
    g.position.set(x, 0, z);
    return g;
  }

  function getStreetGlowTexture() {
    const key = "street_glow_radial_v431";
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d");
    if (typeof g.createRadialGradient === "function") {
      const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
      grad.addColorStop(0.0, "rgba(255, 247, 178, 0.96)");
      grad.addColorStop(0.32, "rgba(253, 216, 93, 0.54)");
      grad.addColorStop(0.68, "rgba(245, 158, 11, 0.18)");
      grad.addColorStop(1.0, "rgba(245, 158, 11, 0.0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 128, 128);
    } else {
      g.fillStyle = "rgba(253, 224, 71, 0.45)";
      g.fillRect(16, 16, 96, 96);
    }
    const tex = markCached(new THREE.CanvasTexture(c));
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function ensureStreetLampSharedMats() {
    if (streetLampBulbMat && streetLampPoolMat && livedInWinMat) return;
    streetLampBulbMat = markCached(new THREE.MeshStandardMaterial({
      color: new THREE.Color("#fef3c7"),
      emissive: new THREE.Color("#fbbf24"),
      emissiveIntensity: 1.65,
      roughness: 0.18,
      metalness: 0.05
    }));
    streetLampPoolMat = markCached(new THREE.MeshBasicMaterial({
      map: getStreetGlowTexture(),
      color: 0xfde68a,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending || 2,
      depthWrite: false
    }));
    livedInWinMat = markCached(new THREE.MeshStandardMaterial({
      color: new THREE.Color("#fef3c7"),
      emissive: new THREE.Color("#f59e0b"),
      emissiveIntensity: 0.48,
      roughness: 0.22
    }));
  }

  function createStreetLamp3D(lx, ly, rotY = 0) {
    ensureStreetLampSharedMats();
    const g = new THREE.Group();
    const base = cyl(0.24, 0.28, 0.4, 6, "#334155", { metal: 0.5, shadow: false });
    base.position.y = 0.2;
    const pole = cyl(0.09, 0.13, 4.5, 6, "#475569", { metal: 0.55, rough: 0.36, shadow: false });
    pole.position.y = 2.25;
    const arm = box(1.05, 0.12, 0.12, "#94a3b8", { metal: 0.55, shadow: false });
    arm.position.set(0.42, 4.45, 0);
    const hood = box(0.66, 0.15, 0.38, "#1e293b", { metal: 0.6, shadow: false });
    hood.position.set(0.84, 4.44, 0);
    const bulbGeo = geoCache.lampBulbSphere || (geoCache.lampBulbSphere = markCached(new THREE.SphereGeometry(0.27, 8, 8)));
    const bulb = new THREE.Mesh(bulbGeo, streetLampBulbMat);
    bulb.position.set(0.84, 4.28, 0);
    // Zeminde yumuşak altın-kehribar sokak ışığı halesi (0 PointLight!)
    const poolGeo = geoCache.lampPoolPlane7 || (geoCache.lampPoolPlane7 = markCached(new THREE.PlaneGeometry(7.2, 7.2)));
    const pool = new THREE.Mesh(poolGeo, streetLampPoolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0.8, 0.11, 0);
    g.add(base, pole, arm, hood, bulb, pool);
    g.position.set(to3DX(lx), 0, to3DZ(ly));
    g.rotation.y = rotY;
    return g;
  }

  // =========================================================================
  // 🌊🛣️🏔️ v35.1 — ZENGİNLEŞTİRİLMİŞ GERÇEKÇİ KARADENİZ SAHİL ŞEHRİ COĞRAFYASI!
  // (Melet & Elekçi Irmakları, Çağlayan Şelaleler, 16 Kemer/Yaya Köprüsü,
  //  Boztepe Cam Seyir Terası & TV Kulesi, Yason Burnu Deniz Feneri,
  //  2 Ahşap Seyir İskelesi, Sahil Kameriyeleri, Yelkenliler, 6 Çift Tüp Tünel,
  //  14 Dönel Kavşak (Araçlar Etrafından Döner!), 24 Trafik Lambası, Yaya Üst Geçitleri,
  //  Serenderli Fındık Bahçeleri, Yamaç Camileri ve 88 Kademeli Yamaç Evi!)
  // =========================================================================
  function createHighwaySignTexture(leftText, rightText) {
    const key = `hwy351_${leftText}_${rightText}`;
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = "#065f46";
    g.fillRect(0, 0, 512, 128);
    g.strokeStyle = "#f8fafc";
    g.lineWidth = 6;
    g.strokeRect(5, 5, 502, 118);
    g.beginPath();
    g.moveTo(256, 14);
    g.lineTo(256, 114);
    g.stroke();
    g.fillStyle = "#ffffff";
    g.font = "900 22px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(leftText, 128, 66, 232);
    g.fillStyle = "#fde047";
    g.fillText(rightText, 384, 66, 232);
    const tex = markCached(new THREE.CanvasTexture(c));
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function ensureUrbanSharedMaterials() {
    if (trafficRedMat) return;
    trafficRedMat = new THREE.MeshStandardMaterial({ color: "#ef4444", emissive: new THREE.Color("#ef4444"), emissiveIntensity: 1.8, roughness: 0.25 });
    trafficAmberMat = new THREE.MeshStandardMaterial({ color: "#451a03", emissive: new THREE.Color("#f59e0b"), emissiveIntensity: 0.1, roughness: 0.35 });
    trafficGreenMat = new THREE.MeshStandardMaterial({ color: "#14532d", emissive: new THREE.Color("#22c55e"), emissiveIntensity: 0.1, roughness: 0.35 });
    hillHouseWinMat = new THREE.MeshStandardMaterial({ color: "#93c5fd", emissive: new THREE.Color("#fde68a"), emissiveIntensity: 0.18, roughness: 0.22 });
  }

  // Yaya geçidi şeritleri her zaman araç akış yönüne paralel uzanır (uluslararası / TR standart zebra!)
  function createZebraCrosswalk3D(group, cx, cz, crossEastWestRoad, span = 5.4) {
    const zMat = getMat("#f8fafc", { rough: 0.55, shadow: false });
    const count = Math.max(4, Math.floor(span / 0.95));
    for (let i = 0; i < count; i++) {
      const off = -((count - 1) * 0.88) / 2 + i * 0.88;
      // Doğu-Batı yolunu dik kesen geçitte (crossEastWestRoad=true) yayalar Z boyunca yürür, beyaz barlar X yönünde uzundur
      const stripe = new THREE.Mesh(
        getBoxGeo(crossEastWestRoad ? 2.0 : 0.42, 0.035, crossEastWestRoad ? 0.42 : 2.0),
        zMat
      );
      stripe.position.set(crossEastWestRoad ? cx : cx + off, 0.095, crossEastWestRoad ? cz + off : cz);
      group.add(stripe);
    }
  }

  function createRoundabout3D(group, cx, cz, radius = 2.45, theme = "floral", registerWorld = false) {
    // v41.1 — Gerçekçi Geniş Dairesel Meydan Kavşağı (Araçlar Tam Asfalt Şerit Üzerinde Kavisle Döner, Asla Kaldırıma Çıkmaz!)
    const outerR = radius + 3.85; // ~6.30m dış asfalt yarıçapı (4.35m dairesel sürüş şeridi — sıfır taşma!)
    const laneR = radius + 1.9;   // ~4.35m araç merkez yörüngesi
    if (registerWorld) {
      WORLD_ROUNDABOUTS.push({ cx, cz, r: radius, laneR, outerR });
    }
    // 1) Dış granit bordür + geniş dairesel koyu asfalt kavşak meydanı (ana bulvar asfaltıyla birebir uyumlu ton!)
    const outerRim = cyl(outerR + 0.24, outerR + 0.3, 0.14, 32, "#64748b", { rough: 0.85, shadow: false });
    outerRim.position.set(cx, 0.015, cz);
    const apron = cyl(outerR, outerR, 0.16, 32, "#22262e", { rough: 0.9, shadow: false });
    apron.position.set(cx, 0.03, cz);
    // Dairesel kesik beyaz şerit kılavuzu (16 segment)
    const dashM = getMat("#e2e8f0", { rough: 0.55, shadow: false });
    for (let k = 0; k < 16; k++) {
      const ang = (k / 16) * Math.PI * 2;
      const dm = new THREE.Mesh(getBoxGeo(0.2, 0.03, 1.05), dashM);
      dm.position.set(cx + Math.cos(ang) * laneR, 0.118, cz + Math.sin(ang) * laneR);
      dm.rotation.y = -ang;
      group.add(dm);
    }
    // 4 Giriş Yaklaşımında Beyaz Yol Ver / Dur Çizgisi
    [
      [cx - outerR - 0.55, cz + 1.85, 0.32, 3.2],
      [cx + outerR + 0.55, cz - 1.85, 0.32, 3.2],
      [cx - 1.35, cz - outerR - 0.55, 2.3, 0.32],
      [cx + 1.35, cz + outerR + 0.55, 2.3, 0.32]
    ].forEach(([gx, gz, gw, gd]) => {
      const bar = new THREE.Mesh(getBoxGeo(gw, 0.03, gd), dashM);
      bar.position.set(gx, 0.105, gz);
      group.add(bar);
    });
    // 2) Gerçekçi Doğal Granit Ada Bordürü + Peyzaj Çimi (Oyuncak Kırmızı Silindir Kaldırıldı!)
    const stoneRing = cyl(radius + 0.34, radius + 0.42, 0.24, 24, "#94a3b8", { rough: 0.78, shadow: false });
    stoneRing.position.set(cx, 0.15, cz);
    const innerCurb = cyl(radius + 0.1, radius + 0.14, 0.28, 24, "#cbd5e1", { rough: 0.65, shadow: false });
    innerCurb.position.set(cx, 0.17, cz);
    const lawn = cyl(radius - 0.12, radius - 0.12, 0.32, 22, "#1e6b3a", { rough: 0.9, shadow: false });
    lawn.position.set(cx, 0.2, cz);
    group.add(outerRim, apron, stoneRing, innerCurb, lawn);

    if (theme === "clock") {
      // Cumhuriyet Meydanı Taş Saat Kulesi!
      const base = box(1.75, 1.3, 1.75, "#e2e8f0", { rough: 0.42 });
      base.position.set(cx, 0.9, cz);
      const shaft = box(1.25, 4.8, 1.25, "#fef3c7", { rough: 0.45 });
      shaft.position.set(cx, 3.9, cz);
      const belfry = box(1.52, 1.35, 1.52, "#9a3412", { rough: 0.5 });
      belfry.position.set(cx, 6.95, cz);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.28, 1.65, 4), getMat("#0f172a", { metal: 0.55, rough: 0.28 }));
      cap.rotation.y = Math.PI / 4;
      cap.position.set(cx, 8.45, cz);
      [
        [0, 0.8, 0],
        [0, -0.8, 0],
        [0.8, 0, Math.PI / 2],
        [-0.8, 0, Math.PI / 2]
      ].forEach(([ox, oz, ry]) => {
        const dial = cyl(0.46, 0.46, 0.12, 14, "#fef9c3", { emissive: "#fde047", emInt: 1.5, shadow: false });
        dial.rotation.x = Math.PI / 2;
        dial.rotation.z = ry;
        dial.position.set(cx + ox, 6.95, cz + oz);
        group.add(dial);
      });
      group.add(base, shaft, belfry, cap);
    } else if (theme === "hazelnut") {
      // Ordu / Fatsa Simgesi Altın Fındık Anıtı!
      const ped = cyl(1.05, 1.3, 1.15, 14, "#e2e8f0", { rough: 0.4, shadow: false });
      ped.position.set(cx, 0.82, cz);
      const husk = cyl(1.15, 0.85, 0.65, 12, "#16a34a", { emissive: "#15803d", emInt: 0.35, shadow: false });
      husk.position.set(cx, 1.55, cz);
      const nut = new THREE.Mesh(
        new THREE.SphereGeometry(1.02, 12, 10),
        getMat("#d97706", { emissive: "#f59e0b", emInt: 0.65, metal: 0.68, rough: 0.22, shadow: false })
      );
      nut.scale.set(0.95, 1.18, 0.95);
      nut.position.set(cx, 2.35, cz);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.55, 10), getMat("#fde047", { metal: 0.75, shadow: false }));
      tip.position.set(cx, 3.42, cz);
      group.add(ped, husk, nut, tip);
    } else if (theme === "anchor") {
      // Karadeniz Denizcilik & Liman Çapa Anıtı!
      const ped = cyl(0.95, 1.2, 1.1, 12, "#cbd5e1", { shadow: false });
      ped.position.set(cx, 0.8, cz);
      const shank = cyl(0.16, 0.18, 2.6, 8, "#f8fafc", { emissive: "#38bdf8", emInt: 0.45, metal: 0.75, shadow: false });
      shank.position.set(cx, 2.4, cz);
      const fluke = new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.16, 6, 14, Math.PI),
        getMat("#38bdf8", { emissive: "#0284c7", emInt: 0.75, metal: 0.7, shadow: false })
      );
      fluke.rotation.z = Math.PI;
      fluke.position.set(cx, 2.15, cz);
      const crossArm = box(1.3, 0.18, 0.18, "#fde047", { emissive: "#eab308", emInt: 0.7, shadow: false });
      crossArm.position.set(cx, 3.25, cz);
      group.add(ped, shank, fluke, crossArm);
    } else if (theme === "fountain") {
      const pool = cyl(1.85, 2.05, 0.52, 18, "#38bdf8", { emissive: "#0284c7", emInt: 0.85, shadow: false });
      pool.position.set(cx, 0.46, cz);
      const jet = cyl(0.26, 0.55, 2.2, 10, "#e0f2fe", { emissive: "#bae6fd", emInt: 1.15, op: 0.85, shadow: false });
      jet.position.set(cx, 1.58, cz);
      group.add(pool, jet);
    } else {
      const ped = cyl(0.85, 1.08, 1.1, 12, "#cbd5e1", { rough: 0.4, shadow: false });
      ped.position.set(cx, 0.8, cz);
      const orb = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.92, 1),
        getMat(theme === "sea" ? "#38bdf8" : "#facc15", {
          emissive: theme === "sea" ? "#0284c7" : "#eab308",
          emInt: 0.85,
          metal: 0.72,
          rough: 0.2,
          shadow: false
        })
      );
      orb.position.set(cx, 2.1, cz);
      group.add(ped, orb);
    }

    for (let a = 0; a < 4; a++) {
      const ang = (a * Math.PI) / 2 + Math.PI / 4;
      group.add(
        createFlowerBush(
          cx + Math.cos(ang) * (radius * 0.58),
          cz + Math.sin(ang) * (radius * 0.58),
          a % 2 === 0 ? "#facc15" : "#f43f5e"
        )
      );
    }
  }

  // v41.1 — Gerçekçi 4 Kollu Sinyalize Şehir Kavşağı (Temiz Asfalt Kutusu, Dur Çizgileri & Şerit Okları — Sıfır Kaldırım Kesilmesi!)
  function createSignalizedIntersection3D(group, cx, cz, roadW = 7.8, aveW = 5.4, withSignals = true) {
    const bw = aveW + 2.4;
    const bd = roadW + 1.4;
    const pad = new THREE.Mesh(getBoxGeo(bw, 0.17, bd), getMat("#22262e", { rough: 0.9, shadow: false }));
    pad.position.set(cx, 0.005, cz);
    pad.receiveShadow = true;
    group.add(pad);

    // 4 Yaklaşımda Beyaz Dur Çizgisi (Yaya Geçidinin Hemen Arkasında)
    const whiteMat = getMat("#e5e7eb", { rough: 0.52, shadow: false });
    const halfX = bw * 0.5;
    const halfZ = bd * 0.5;
    // Doğu-Batı dur çizgileri (sağ şerit yarım genişlik)
    const stopW = new THREE.Mesh(getBoxGeo(0.32, 0.03, roadW * 0.44), whiteMat);
    stopW.position.set(cx - halfX - 0.5, 0.095, cz + roadW * 0.24);
    const stopE = new THREE.Mesh(getBoxGeo(0.32, 0.03, roadW * 0.44), whiteMat);
    stopE.position.set(cx + halfX + 0.5, 0.095, cz - roadW * 0.24);
    // Kuzey-Güney dur çizgileri
    const stopN = new THREE.Mesh(getBoxGeo(aveW * 0.44, 0.03, 0.32), whiteMat);
    stopN.position.set(cx - aveW * 0.24, 0.095, cz - halfZ - 0.5);
    const stopS = new THREE.Mesh(getBoxGeo(aveW * 0.44, 0.03, 0.32), whiteMat);
    stopS.position.set(cx + aveW * 0.24, 0.095, cz + halfZ + 0.5);
    group.add(stopW, stopE, stopN, stopS);

    // İnce Şerit Yön Okları (Doğu-Batı yaklaşımlarda)
    [-1, 1].forEach((dir) => {
      const ax = cx - dir * (halfX + 4.4);
      const az = cz + dir * (roadW * 0.24);
      const shaft = new THREE.Mesh(getBoxGeo(1.7, 0.03, 0.22), whiteMat);
      shaft.position.set(ax, 0.095, az);
      const head = new THREE.Mesh(getBoxGeo(0.55, 0.03, 0.65), whiteMat);
      head.position.set(ax + dir * 0.85, 0.095, az);
      group.add(shaft, head);
    });

    if (withSignals) {
      createTrafficSignalPole3D(group, cx - halfX - 0.6, cz + halfZ + 0.6, Math.PI);
      createTrafficSignalPole3D(group, cx + halfX + 0.6, cz - halfZ - 0.6, 0);
    }
  }

  // v42.2 — Sürekli, Eksen Hizalı & Sıçramasız Dönel Kavşak Sürüş Fiziği (Asla Adanın İçine Girmez, Asla Işınlanmaz!)
  function deflectVehicleAroundRoundabouts(v) {
    if (v.skipRoundabout) return;
    const fx = Math.sin(v.angle);
    const fz = -Math.cos(v.angle);
    const rx = -fz;
    const rz = fx;
    const axisAlign = Math.max(Math.abs(fx), Math.abs(fz));
    // Dönüş halindeki (çapraz açılı) araçta yumuşak sönümleme: ani yan zıplamayı sıfırlar
    const alignFade = Math.max(0, Math.min(1, (axisAlign - 0.78) / 0.18));
    for (let ri = 0; ri < WORLD_ROUNDABOUTS.length; ri++) {
      const rb = WORLD_ROUNDABOUTS[ri];
      const laneR = rb.laneR || (rb.r + 1.9);
      const infLen = laneR + 6.2;
      const dx = v.wx - rb.cx;
      const dz = v.wz - rb.cz;
      if (Math.abs(dx) > infLen + 2 || Math.abs(dz) > infLen + 2) continue;

      const s = dx * fx + dz * fz;
      const t = dx * rx + dz * rz;
      if (Math.abs(s) < infLen && t > 0.25 && t < laneR && alignFade > 0.01) {
        const latRaw = Math.min(1, (t - 0.25) / 1.0);
        const latFade = latRaw * latRaw * (3 - 2 * latRaw);
        const need = (laneR - t) * latFade * alignFade;
        const q = (Math.PI * s) / infLen;
        const u = 0.5 * (1 + Math.cos(q));
        const duDs = -0.5 * (Math.PI / infLen) * Math.sin(q);

        v.wx += rx * need * u;
        v.wz += rz * need * u;

        const tx = fx + rx * (need * duDs);
        const tz = fz + rz * (need * duDs);
        v.angle = Math.atan2(tx, -tz);
      }

      // Son güvenlik kalkanı: dönen veya yan yoldan gelen hiçbir araç orta adanın içine giremez
      const ndx = v.wx - rb.cx;
      const ndz = v.wz - rb.cz;
      const distC = Math.hypot(ndx, ndz);
      const minClearR = rb.r + 1.25;
      if (distC > 0.01 && distC < minClearR) {
        const push = minClearR / distC;
        v.wx = rb.cx + ndx * push;
        v.wz = rb.cz + ndz * push;
      }
      break;
    }
  }

  function createTrafficSignalPole3D(group, x, z, rotY = 0) {
    ensureUrbanSharedMaterials();
    const g = new THREE.Group();
    const pole = cyl(0.09, 0.12, 4.5, 6, "#475569", { metal: 0.6, shadow: false });
    pole.position.y = 2.25;
    const arm = box(1.65, 0.1, 0.1, "#475569", { metal: 0.6, shadow: false });
    arm.position.set(0.78, 4.35, 0);
    const housing = box(0.38, 1.12, 0.34, "#0f172a", { rough: 0.5, shadow: false });
    housing.position.set(1.48, 4.15, 0);
    const rBulb = new THREE.Mesh(getBoxGeo(0.22, 0.22, 0.38), trafficRedMat);
    rBulb.position.set(1.48, 4.48, 0);
    const yBulb = new THREE.Mesh(getBoxGeo(0.22, 0.22, 0.38), trafficAmberMat);
    yBulb.position.set(1.48, 4.15, 0);
    const gBulb = new THREE.Mesh(getBoxGeo(0.22, 0.22, 0.38), trafficGreenMat);
    gBulb.position.set(1.48, 3.82, 0);
    g.add(pole, arm, housing, rBulb, yBulb, gBulb);
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    group.add(g);
  }

  function createDoubleBoulevardLamp3D(group, x, z, withMedianIsland = true) {
    ensureStreetLampSharedMats();
    const g = new THREE.Group();
    if (withMedianIsland) {
      const curb = box(4.6, 0.22, 0.72, "#cbd5e1", { rough: 0.7, shadow: false });
      curb.position.y = 0.08;
      const turf = box(4.1, 0.26, 0.48, "#15803d", { rough: 0.88, shadow: false });
      turf.position.y = 0.11;
      g.add(curb, turf);
    }
    const pole = cyl(0.1, 0.15, 5.6, 6, "#64748b", { metal: 0.65, shadow: false });
    pole.position.y = 2.8;
    const cross = box(0.14, 0.12, 2.3, "#94a3b8", { metal: 0.65, shadow: false });
    cross.position.y = 5.52;
    [-1.08, 1.08].forEach((oz) => {
      const head = new THREE.Mesh(getBoxGeo(0.46, 0.18, 0.58), streetLampBulbMat);
      head.position.set(0, 5.44, oz);
      g.add(head);
    });
    const poolGeo = geoCache.lampPoolPlane10 || (geoCache.lampPoolPlane10 = markCached(new THREE.PlaneGeometry(10.5, 9.4)));
    const pool = new THREE.Mesh(poolGeo, streetLampPoolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(0, 0.115, 0);
    g.add(pole, cross, pool);
    g.position.set(x, 0, z);
    group.add(g);
  }

  // v43.1 + v43.3 — BÜTÜN ŞEHİR CADDE, SOKAK, SAHİL KORDONU & MAHALLE LAMBA AĞI (Sadece 4 InstancedMesh Draw Call, 0 PointLight!)
  function buildCityStreetLampNetwork3D(group, extraSpecs = []) {
    if (!THREE || typeof THREE.InstancedMesh !== "function") return;
    ensureStreetLampSharedMats();
    const specs = []; // [wx, wz, rotY] -> kol +X yönüne uzanır, rotY ile yola doğru bakar!
    const addLamp = (wx, wz, rotY) => specs.push([wx, wz, rotY]);

    // 1) 8 Dikey Ana Bağlantı Caddesi (x = ±196, ±140, ±84, ±28): karşılıklı sıcak sokak lambaları
    [-196, -140, -84, -28, 28, 84, 140, 196].forEach((ax, ai) => {
      [-48, -28, -10, 26, 44, 62].forEach((lz, zi) => {
        const side = (ai + zi) % 2 === 0 ? -1 : 1;
        addLamp(ax + side * 3.15, lz, side < 0 ? 0 : Math.PI);
      });
    });

    // 2) Güney Sahil Kordonboyu & Liman Girişi (z = 76.2 yürüyüş kordonu boyunca)
    for (let sx = -222; sx <= 222; sx += 22) {
      if (Math.abs(sx) < 11 || [-140, -84, -28, 28, 84, 140].some((ax) => Math.abs(sx - ax) < 6)) continue;
      addLamp(sx, 76.2, Math.PI / 2); // Kuzeydeki sahil yoluna (-Z) doğru aydınlatır
    }
    addLamp(-7.8, 80.5, 0);
    addLamp(7.8, 80.5, Math.PI);

    // 3) Kuzey & Merkez Bulvar Kaldırım Kenarı Ek Aydınlatmaları
    [-214, -174, -128, -68, -42, 42, 68, 128, 174, 214].forEach((bx, bi) => {
      addLamp(bx, -67.35, -Math.PI / 2);
      if (bi % 2 === 0) addLamp(bx, 13.35, Math.PI / 2);
    });

    // 4) Kuzey Bahçelievler & Çamlık Mahalleleri, Ring Durakları & Sağlık/Kampüs Sokakları
    [-1, 1].forEach((s) => {
      const aveX = s < 0 ? -161.5 : 162.5;
      [-75, -88, -101].forEach((lz) => {
        addLamp(aveX + s * 2.9, lz, s < 0 ? 0 : Math.PI);
      });
      // Ring & Kampüs/Sağlık bağlantı caddesi (z = -94)
      [132, 148, 178].forEach((ox) => {
        addLamp(s * ox, -96.7, -Math.PI / 2);
      });
      // Bahçelievler & Çamlık konut sokakları (z = -108.5)
      [126, 136, 146, 156].forEach((ox) => {
        addLamp(s * ox, -105.7, Math.PI / 2);
      });
    });

    // 5) Malikane Yokuşu, İlçe & Büyükşehir Protokol Yolları, Zirve Yolları, Yan Tesisler & Irmak Boyu Bulvarları
    [-86, -74].forEach((hz) => {
      addLamp(-3.8, hz, 0);
      addLamp(3.8, hz, Math.PI);
      addLamp(-99.8, hz, 0);
      addLamp(99.8, hz, Math.PI);
    });
    addLamp(-53.4, -74, 0);
    addLamp(-46.6, -74, Math.PI);
    addLamp(44.0, -76, 0);
    addLamp(52.0, -76, Math.PI);
    // Doğu Cami/Çarşı & Batı Otogar/Emniyet/İtfaiye Sokakları
    [-36, 26, 48, 64].forEach((fz) => {
      addLamp(203.2, fz, 0);
      if (fz !== 64) addLamp(-203.2, fz, Math.PI);
    });
    // Batı & Doğu Irmak Kordon Bulvarları (x = ±262) sokak lambaları
    [44, -26, -88, -142, -205, -275, -344].forEach((vz) => {
      addLamp(-265.2, vz, 0);
      addLamp(265.2, vz, Math.PI);
    });
    for (let ei = 0; ei < extraSpecs.length; ei++) {
      specs.push(extraSpecs[ei]);
    }

    const count = specs.length;
    if (!count) return;
    const poleMat = getMat("#475569", { metal: 0.62, rough: 0.35, shadow: false });
    const armMat = getMat("#64748b", { metal: 0.65, rough: 0.32, shadow: false });
    const poleInst = new THREE.InstancedMesh(getCylGeo(0.09, 0.14, 4.9, 6), poleMat, count);
    const armInst = new THREE.InstancedMesh(getBoxGeo(1.18, 0.14, 0.24), armMat, count);
    const bulbGeo = geoCache.lampBulbSphere || (geoCache.lampBulbSphere = markCached(new THREE.SphereGeometry(0.28, 8, 8)));
    const bulbInst = new THREE.InstancedMesh(bulbGeo, streetLampBulbMat, count);
    const poolGeo = geoCache.lampPoolPlane84 || (geoCache.lampPoolPlane84 = markCached(new THREE.PlaneGeometry(8.6, 8.6)));
    cityLampPoolInst = new THREE.InstancedMesh(poolGeo, streetLampPoolMat, count);

    [poleInst, armInst, bulbInst, cityLampPoolInst].forEach((im) => {
      im.castShadow = false;
      im.receiveShadow = false;
      im.frustumCulled = false;
    });

    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const [wx, wz, ry] = specs[i];
      const cs = Math.cos(ry);
      const sn = Math.sin(ry);

      dummy.position.set(wx, 2.45, wz);
      dummy.rotation.set(0, ry, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poleInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(wx + cs * 0.52, 4.86, wz - sn * 0.52);
      dummy.rotation.set(0, ry, 0);
      dummy.updateMatrix();
      armInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(wx + cs * 0.96, 4.72, wz - sn * 0.96);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bulbInst.setMatrixAt(i, dummy.matrix);

      dummy.position.set(wx + cs * 1.15, 0.11, wz - sn * 1.15);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      cityLampPoolInst.setMatrixAt(i, dummy.matrix);
    }
    poleInst.instanceMatrix.needsUpdate = true;
    armInst.instanceMatrix.needsUpdate = true;
    bulbInst.instanceMatrix.needsUpdate = true;
    cityLampPoolInst.instanceMatrix.needsUpdate = true;
    group.add(poleInst, armInst, bulbInst, cityLampPoolInst);
  }

  // v43.3 — TÜM HARİTADAKİ BOŞ YEŞİL ALANLARI DOLDURAN TAM BAĞLANTILI MAHALLE SOKAKLARI, EVLER, APARTMANLAR & PARKLAR!
  // (80+ Mahalle Sokağı, Kaldırımlar, ~400 Bahçeli Ev & Balkonlu Apartman, ~1.600 Sıcak Gece Penceresi, Parklar & Ağaçlar
  //  -> Tamamı InstancedMesh ile birleştirildiği için yalnızca ~10 Draw Call harcar, 60 FPS akıcılığı korur!)
  function buildProvinceNeighborhoods3D(group, aveRoadMat, pushDash, extraLampSpecs) {
    if (!THREE || typeof THREE.InstancedMesh !== "function") return;
    ensureStreetLampSharedMats();

    const nbStreets = [];   // [cx, cz, w, d]
    const nbWalks = [];     // [cx, cz, w, d]
    const nbPlinths = [];   // [cx, cy, cz, sx, sy, sz]
    const nbBodies = [];    // [cx, cy, cz, sx, sy, sz, hex]
    const nbBalconies = []; // [cx, cy, cz, sx, sy, sz]
    const nbRoofs = [];     // [cx, cy, cz, r, h, hex]
    const nbWins = [];      // [cx, cy, cz, sx, sy, sz]
    const nbTrunks = [];    // [cx, cy, cz, s]
    const nbCrowns = [];    // [cx, cy, cz, sx, sy, sz, hex]
    const nbParks = [];     // [cx, cz, w, d]

    const addNbStreet = (cx, cz, w, d, isX, withSidewalk = true, withLamps = true) => {
      nbStreets.push([cx, cz, w, d]);
      const len = isX ? w : d;
      for (let t = -len / 2 + 5.0; t <= len / 2 - 5.0; t += 8.2) {
        const px = isX ? cx + t : cx;
        const pz = isX ? cz : cz + t;
        if (Math.abs(Math.abs(px) - 244) < 12) continue;
        pushDash(px, 0.056, pz, isX ? 2.4 : 0.19, isX ? 0.19 : 2.4);
      }
      if (withSidewalk) {
        if (isX) {
          nbWalks.push([cx, cz - d / 2 - 0.58, Math.max(4, w - 3.6), 0.95]);
          nbWalks.push([cx, cz + d / 2 + 0.58, Math.max(4, w - 3.6), 0.95]);
        } else {
          nbWalks.push([cx - w / 2 - 0.58, cz, 0.95, Math.max(4, d - 3.6)]);
          nbWalks.push([cx + w / 2 + 0.58, cz, 0.95, Math.max(4, d - 3.6)]);
        }
      }
      if (withLamps && len >= 22) {
        const step = 28;
        let li = 0;
        for (let t = -len / 2 + 9; t <= len / 2 - 9; t += step, li++) {
          const side = li % 2 === 0 ? -1 : 1;
          if (isX) {
            extraLampSpecs.push([cx + t, cz + side * (d / 2 + 0.65), side < 0 ? -Math.PI / 2 : Math.PI / 2]);
          } else {
            extraLampSpecs.push([cx + side * (w / 2 + 0.65), cz + t, side < 0 ? 0 : Math.PI]);
          }
        }
      }
    };

    // 1) İÇ VADİ BÖLGESİ A1 (z = -172 .. -238, Batı -196..-63 & Doğu +63..+196)
    [-1, 1].forEach((s) => {
      addNbStreet(s * 84, -205, 4.6, 66, false);
      addNbStreet(s * 168, -205, 4.6, 66, false);
      addNbStreet(s * 129.5, -223, 133, 4.4, true); // cz=-205 yamaç terasının tam önünden geçer!
      addNbStreet(s * 81.5, -187.5, 37, 4.4, true);
      addNbStreet(s * 167, -187.5, 58, 4.4, true);
    });

    // 2) İÇ VADİ BÖLGESİ A2 (z = -238 .. -312, Batı -196..-63 & Doğu +63..+196 — Büyük Orta Vadi Mahalleleri!)
    [-1, 1].forEach((s) => {
      addNbStreet(s * 84, -275, 4.6, 74, false);
      addNbStreet(s * 126, -275, 4.6, 74, false);
      addNbStreet(s * 166, -275, 4.6, 74, false);
      addNbStreet(s * 129.5, -257, 133, 4.5, true);
      addNbStreet(s * 129.5, -293, 133, 4.5, true);
    });

    // 3) İÇ VADİ BÖLGESİ A3 (z = -312 .. -376, Batı -196..-63 & Doğu +63..+196 — Kuzey Yayla Eteği Mahalleleri!)
    [-1, 1].forEach((s) => {
      addNbStreet(s * 86, -344, 4.6, 64, false);
      addNbStreet(s * 168, -344, 4.6, 64, false);
      addNbStreet(s * 129.5, -328, 133, 4.4, true);
      addNbStreet(s * 129.5, -360, 133, 4.4, true);
    });

    // 4) YAMAÇ PANORAMİK MAHALLELERİ (z = -126 .. -172: Tüm yamaç evi kümelerini otoyollara bağlar!)
    addNbStreet(-119, -132.5, 96, 4.4, true);
    addNbStreet(74, -132.5, 188, 4.4, true);
    addNbStreet(-165, -159.5, 62, 4.4, true);
    addNbStreet(0, -159.5, 192, 4.4, true);
    addNbStreet(165, -159.5, 62, 4.4, true);
    addNbStreet(-161.5, -140.2, 4.8, 63.5, false);
    addNbStreet(162.5, -140.2, 4.8, 63.5, false);
    [-82, -18, 24, 82].forEach((nx) => {
      addNbStreet(nx, -152.2, 4.4, 39.5, false);
    });

    // 5) IRMAKBOYU MAHALLELERİ (x = ±196 .. ±236, Melet & Elekçi Irmakları kıyısı boyunca!)
    [-1, 1].forEach((s) => {
      addNbStreet(s * 224.5, -142, 4.4, 60, false);
      addNbStreet(s * 224.5, -205, 4.4, 66, false);
      addNbStreet(s * 224.5, -275, 4.4, 74, false);
      addNbStreet(s * 224.5, -344, 4.4, 64, false);
      [-205, -255, -297, -344].forEach((cz) => {
        addNbStreet(s * 210.2, cz, 28.5, 4.2, true, false, false);
      });
    });
    // 1. İlçe Batı Ara Bölge Sokakları (Otogar ile Emniyet arasındaki boş koridor)
    addNbStreet(-222, 0, 4.4, 28, false);
    addNbStreet(-209, -12, 26, 4.2, true, false, false);

    // 6) DIŞ İLÇELER ARASI MAHALLELER (x = -390 .. -262 & x = +262 .. +390: 10 Komşu İlçenin Arasındaki Boş Vadiler!)
    [-1, 1].forEach((s) => {
      // 6A: Sahil/Tersane/Plaj kuzeyi ile z=-63 Bulvarı arası (z = -35 .. -63)
      addNbStreet(s * 325, -47, 126, 4.5, true);
      [292, 358, 388].forEach((ox) => addNbStreet(s * ox, -49, 4.4, 28, false));

      // 6B: Enerji/Ticaret kuzeyi ile Fındık/Sanayi güneyi arası (z = -172 .. -198)
      addNbStreet(s * 325, -190, 126, 4.5, true);
      [292, 360, 388].forEach((ox) => addNbStreet(s * ox, -185, 4.4, 26, false));

      // 6C: Fındık/Sanayi kuzeyi ile Kampüs/Yayla güneyi arası (z = -296 .. -335)
      addNbStreet(s * 325, -328, 126, 4.5, true);
      [292, 360, 388].forEach((ox) => addNbStreet(s * ox, -315, 4.4, 38, false));
    });

    // 7) MERKEZ TERMAL ETEĞİ & KUZEY DAĞ ETEĞİ KÖYLERİ (z = -326 & z = -394)
    addNbStreet(0, -326, 116, 4.4, true);
    addNbStreet(-42, -324, 4.4, 24, false);
    addNbStreet(42, -324, 4.4, 24, false);
    [-1, 1].forEach((s) => {
      addNbStreet(s * 134, -394, 124, 4.4, true);
      [86, 142, 196].forEach((ox) => addNbStreet(s * ox, -385, 4.4, 18, false));
    });

    // =====================================================================
    // GEOMETRİK ÇAKIŞMA KALKANI: Hiçbir ev/ağaç yola, tünele, ırmağa veya arsaya değmez!
    // =====================================================================
    const distCenters = [
      [332, -376], [-332, 22], [332, -238], [-332, -238], [0, -376],
      [-332, -376], [332, 22], [-332, -112], [332, -112], [0, -238]
    ];
    const tunnelBoxes = [
      [-196, -142, 25, 13], [196, -142, 25, 13],
      [-196, -278, 25, 13], [196, -278, 25, 13],
      [-118, -172, 13, 25], [118, -172, 13, 25]
    ];
    const hillBoxes = [
      [-222, -146, 15, 10], [-156, -146, 24, 11], [-98, -146, 23, 11], [0, -146, 23, 10],
      [48, -146, 20, 10], [98, -146, 23, 11], [156, -146, 24, 11], [222, -146, 15, 10],
      [-128, -205, 30, 11], [128, -205, 30, 11], [-128, -344, 28, 11], [128, -344, 28, 11],
      [-46, -136, 22, 18] // Boztepe Zirvesi
    ];
    const mainRoadZ = [73.5, 9, -63, -94, -108.5, -112, -172, -238, -312, -376];
    const mainRoadX = [-332, -262, -196, -161.5, -140, -84, -28, 0, 28, 84, 140, 162.5, 196, 262, 332];

    const isSafeForHome = (wx, wz, pad = 4.5) => {
      if (wz > 69.5 || wz < -412 || Math.abs(wx) > 398) return false;
      // Irmaklar
      if (Math.abs(Math.abs(wx) - 244) < 12.2 + pad * 0.6) return false;
      // 1. Merkez İlçe ana blok içi (parseller + Bahçelievler/Çamlık/Sağlık/Kampüs/Yan Tesisler)
      if (wz > -126 && wz < 72 && Math.abs(wx) < 200) return false;
      if (wz > -115 && wz < 70 && Math.abs(wx) >= 200 && Math.abs(wx) < 235) {
        // Yalnızca Batı z=-16..+15 boş şeridine izin ver; Cami/Çarşı/Otogar/Emniyet/İtfaiye/Akaryakıt korunsun
        if (!(wx < -200 && wz > -20 && wz < 16)) return false;
      }
      // 10 Komşu İlçe Tabanları + Kuzey Belediye Meydanları & Yamaç Terasları
      for (let i = 0; i < distCenters.length; i++) {
        const [dx, dz] = distCenters[i];
        if (Math.abs(wx - dx) < 65.5 + pad && wz > dz - 55 - pad && wz < dz + 37.5 + pad) return false;
      }
      // 6 Karadeniz Dağ Tüneli
      for (let i = 0; i < tunnelBoxes.length; i++) {
        const [tx, tz, hw, hd] = tunnelBoxes[i];
        if (Math.abs(wx - tx) < hw + pad && Math.abs(wz - tz) < hd + pad) return false;
      }
      // Mevcut Yamaç Ev Terasları & Boztepe
      for (let i = 0; i < hillBoxes.length; i++) {
        const [hx, hz, hw, hd] = hillBoxes[i];
        if (Math.abs(wx - hx) < hw + pad && Math.abs(wz - hz) < hd + pad) return false;
      }
      // Ana Yatay Bulvar ve Otoyollar
      for (let i = 0; i < mainRoadZ.length; i++) {
        const rz = mainRoadZ[i];
        if ((rz === -94 || rz === -108.5) && (Math.abs(wx) < 118 || Math.abs(wx) > 200)) continue;
        if (rz === -112 && Math.abs(wx) < 192) continue;
        if (rz === -238 && Math.abs(wx) > 62 && Math.abs(wx) < 64) continue;
        if (Math.abs(wz - rz) < 4.4 + pad) return false;
      }
      // Ana Dikey Caddeler ve Ekspres Yollar
      for (let i = 0; i < mainRoadX.length; i++) {
        const rx = mainRoadX[i];
        if ((Math.abs(rx) === 140 || Math.abs(rx) === 84 || Math.abs(rx) === 28) && wz < -66) continue;
        if (rx === 0 && wz > -170 && wz < -122) continue;
        if (rx === 0 && wz > -310 && wz < -240) continue;
        if (Math.abs(rx) === 332 && ((wz < -78 && wz > -170) || (wz < -204 && wz > -310) || wz < -342)) continue;
        if (Math.abs(wx - rx) < 3.8 + pad) return false;
      }
      // Yeni Mahalle Sokakları
      for (let i = 0; i < nbStreets.length; i++) {
        const [sx, sz, sw, sd] = nbStreets[i];
        if (Math.abs(wx - sx) < sw * 0.5 + pad && Math.abs(wz - sz) < sd * 0.5 + pad) return false;
      }
      return true;
    };

    const placedLots = [];
    const wallPalette = [0xfef3c7, 0xf8fafc, 0xffedd5, 0xe0f2fe, 0xfde68a, 0xdcfce7, 0xfee2e2, 0xe2e8f0];
    const roofPalette = [0x9a3412, 0xb45309, 0x7c2d12, 0x334155, 0x991b1b];
    const crownPalette = [0x166534, 0x15803d, 0x16a34a, 0x22c55e];

    const addHomeOrParkAt = (wx, wz, rotY, seed, preferTall = false) => {
      if (!isSafeForHome(wx, wz, 3.6)) return false;
      for (let i = 0; i < placedLots.length; i++) {
        if (Math.abs(wx - placedLots[i][0]) < 8.8 && Math.abs(wz - placedLots[i][1]) < 8.8) return false;
      }
      placedLots.push([wx, wz]);

      // Her 9 parselde 1 şık Mahalle Çocuk Parkı / Yeşil Halı Saha & Kameriye!
      if (seed % 9 === 4) {
        nbParks.push([wx, wz, 7.6, 6.4]);
        nbRoofs.push([wx, 2.35, wz, 1.55, 0.95, 0xdc2626]);
        nbPlinths.push([wx, 1.05, wz, 1.8, 1.7, 1.8]);
        [[-2.6, -2.0], [2.6, 2.0]].forEach(([ox, oz], ti) => {
          nbTrunks.push([wx + ox, 0.9, wz + oz, 1]);
          nbCrowns.push([wx + ox, 2.5, wz + oz, 1.35, 2.4, 1.35, crownPalette[(seed + ti) % crownPalette.length]]);
        });
        return true;
      }

      const floors = preferTall
        ? (seed % 3 === 0 ? 4 : seed % 2 === 0 ? 3 : 2)
        : (seed % 5 === 0 ? 4 : seed % 3 === 0 ? 3 : seed % 2 === 0 ? 2 : 1);
      const isAlongZ = Math.abs(Math.sin(rotY)) > 0.7;
      const bw = floors >= 3 ? 6.4 : 5.0;
      const bd = floors >= 3 ? 5.4 : 4.4;
      const sx = isAlongZ ? bd : bw;
      const sz = isAlongZ ? bw : bd;
      const bh = floors * 2.05;

      nbPlinths.push([wx, 0.19, wz, sx + 0.48, 0.38, sz + 0.48]);
      nbBodies.push([wx, 0.38 + bh * 0.5, wz, sx, bh, sz, wallPalette[seed % wallPalette.length]]);

      if (floors >= 2) {
        for (let f = 1; f < floors; f++) {
          nbBalconies.push([wx, 0.38 + f * 2.05, wz, sx + 0.34, 0.15, sz + 0.34]);
        }
      }

      const roofR = Math.max(sx, sz) * 0.76;
      const roofH = floors >= 3 ? 1.55 : 1.35;
      nbRoofs.push([wx, 0.38 + bh + roofH * 0.5, wz, roofR, roofH, roofPalette[seed % roofPalette.length]]);

      for (let f = 0; f < floors; f++) {
        const wy = 1.22 + f * 2.02;
        [-0.24, 0.24].forEach((frac) => {
          if (isAlongZ) {
            nbWins.push([wx + sx * 0.5 + 0.05, wy, wz + sz * frac, 0.12, 0.82, 0.78]);
            nbWins.push([wx - sx * 0.5 - 0.05, wy, wz + sz * frac, 0.12, 0.82, 0.78]);
          } else {
            nbWins.push([wx + sx * frac, wy, wz + sz * 0.5 + 0.05, 0.78, 0.82, 0.12]);
            nbWins.push([wx + sx * frac, wy, wz - sz * 0.5 - 0.05, 0.78, 0.82, 0.12]);
          }
        });
      }

      // Bahçe ağacı (yan bahçede)
      const tx = wx + (isAlongZ ? 0 : (seed % 2 === 0 ? sx * 0.62 + 1.1 : -sx * 0.62 - 1.1));
      const tz = wz + (isAlongZ ? (seed % 2 === 0 ? sz * 0.62 + 1.1 : -sz * 0.62 - 1.1) : 0);
      if (isSafeForHome(tx, tz, 1.6)) {
        nbTrunks.push([tx, 0.95, tz, 1]);
        nbCrowns.push([tx, 2.75, tz, 1.45, 2.85, 1.45, crownPalette[seed % crownPalette.length]]);
      }
      return true;
    };

    // Tüm yeni mahalle sokaklarının her iki cephesine düzenli ev, apartman ve park diz!
    let lotSeed = 1;
    for (let si = 0; si < nbStreets.length; si++) {
      const [cx, cz, w, d] = nbStreets[si];
      const isX = w >= d;
      const len = isX ? w : d;
      if (len < 24) continue;
      const preferTall = Math.abs(cz) < 305 && Math.abs(cx) < 340;
      const step = 11.8;
      for (let t = -len * 0.5 + 6.5; t <= len * 0.5 - 6.5; t += step) {
        [-1, 1].forEach((side) => {
          const offset = (isX ? d : w) * 0.5 + 4.95;
          const hx = isX ? cx + t : cx + side * offset;
          const hz = isX ? cz + side * offset : cz + t;
          const rotY = isX ? 0 : Math.PI * 0.5;
          addHomeOrParkAt(hx, hz, rotY, lotSeed++, preferTall);
        });
      }
    }

    // Ek olarak ana dış bulvarların (z=-63, z=73.5, z=-172, z=-312, z=-376) boş kalan dış cephelerine de ev/apartman diz!
    [
      [-63, -385, -270], [-63, 270, 385],
      [73.5, -385, -270], [73.5, 270, 385],
      [-172, -385, -270], [-172, 270, 385],
      [-238, -190, -70], [-238, 70, 190],
      [-312, -190, -70], [-312, 70, 190],
      [-376, -190, -70], [-376, 70, 190]
    ].forEach(([rz, x1, x2]) => {
      for (let hx = x1; hx <= x2; hx += 12.6) {
        [-1, 1].forEach((side) => {
          if (rz === 73.5 && side > 0) return; // Kumsala ev koyma!
          addHomeOrParkAt(hx, rz + side * 8.4, 0, lotSeed++, Math.abs(rz) < 260);
        });
      }
    });

    // =====================================================================
    // TEK SEFERDE TOPLU INSTANCEDMESH OLUŞTURMA (~10 DRAW CALL TOPLAM!)
    // =====================================================================
    const dummy = new THREE.Object3D();
    const tmpCol = new THREE.Color();

    if (nbStreets.length > 0) {
      const roadInst = new THREE.InstancedMesh(getBoxGeo(1, 0.14, 1), aveRoadMat, nbStreets.length);
      roadInst.receiveShadow = true;
      roadInst.castShadow = false;
      roadInst.frustumCulled = false;
      for (let i = 0; i < nbStreets.length; i++) {
        const [cx, cz, w, d] = nbStreets[i];
        dummy.position.set(cx, -0.028, cz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(w, 1, d);
        dummy.updateMatrix();
        roadInst.setMatrixAt(i, dummy.matrix);
      }
      roadInst.instanceMatrix.needsUpdate = true;
      group.add(roadInst);
    }

    if (nbWalks.length > 0) {
      const walkInst = new THREE.InstancedMesh(
        getBoxGeo(1, 0.14, 1),
        getMat("#cbd5e1", { rough: 0.78, shadow: false }),
        nbWalks.length
      );
      walkInst.castShadow = false;
      walkInst.receiveShadow = false;
      walkInst.frustumCulled = false;
      for (let i = 0; i < nbWalks.length; i++) {
        const [cx, cz, w, d] = nbWalks[i];
        dummy.position.set(cx, 0.035, cz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(w, 1, d);
        dummy.updateMatrix();
        walkInst.setMatrixAt(i, dummy.matrix);
      }
      walkInst.instanceMatrix.needsUpdate = true;
      group.add(walkInst);
    }

    if (nbParks.length > 0) {
      const parkInst = new THREE.InstancedMesh(
        getBoxGeo(1, 0.14, 1),
        getMat("#16a34a", { rough: 0.86, shadow: false }),
        nbParks.length
      );
      parkInst.frustumCulled = false;
      for (let i = 0; i < nbParks.length; i++) {
        const [cx, cz, w, d] = nbParks[i];
        dummy.position.set(cx, 0.06, cz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(w, 1, d);
        dummy.updateMatrix();
        parkInst.setMatrixAt(i, dummy.matrix);
      }
      parkInst.instanceMatrix.needsUpdate = true;
      group.add(parkInst);
    }

    if (nbPlinths.length > 0) {
      const plInst = new THREE.InstancedMesh(
        getBoxGeo(1, 1, 1),
        getMat("#475569", { rough: 0.82, shadow: false }),
        nbPlinths.length
      );
      plInst.frustumCulled = false;
      for (let i = 0; i < nbPlinths.length; i++) {
        const [cx, cy, cz, sx, sy, sz] = nbPlinths[i];
        dummy.position.set(cx, cy, cz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sx, sy, sz);
        dummy.updateMatrix();
        plInst.setMatrixAt(i, dummy.matrix);
      }
      plInst.instanceMatrix.needsUpdate = true;
      group.add(plInst);
    }

    if (nbBodies.length > 0) {
      const bodyMat = markCached(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.66, metalness: 0.04 }));
      const bodyInst = new THREE.InstancedMesh(getBoxGeo(1, 1, 1), bodyMat, nbBodies.length);
      bodyInst.castShadow = false;
      bodyInst.receiveShadow = true;
      bodyInst.frustumCulled = false;
      for (let i = 0; i < nbBodies.length; i++) {
        const [cx, cy, cz, sx, sy, sz, hex] = nbBodies[i];
        dummy.position.set(cx, cy, cz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sx, sy, sz);
        dummy.updateMatrix();
        bodyInst.setMatrixAt(i, dummy.matrix);
        if (bodyInst.setColorAt) bodyInst.setColorAt(i, tmpCol.setHex(hex));
      }
      bodyInst.instanceMatrix.needsUpdate = true;
      if (bodyInst.instanceColor) bodyInst.instanceColor.needsUpdate = true;
      group.add(bodyInst);
    }

    if (nbBalconies.length > 0) {
      const balInst = new THREE.InstancedMesh(
        getBoxGeo(1, 1, 1),
        getMat("#f1f5f9", { rough: 0.5, shadow: false }),
        nbBalconies.length
      );
      balInst.frustumCulled = false;
      for (let i = 0; i < nbBalconies.length; i++) {
        const [cx, cy, cz, sx, sy, sz] = nbBalconies[i];
        dummy.position.set(cx, cy, cz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sx, sy, sz);
        dummy.updateMatrix();
        balInst.setMatrixAt(i, dummy.matrix);
      }
      balInst.instanceMatrix.needsUpdate = true;
      group.add(balInst);
    }

    if (nbRoofs.length > 0) {
      const roofGeo = geoCache.nbPyrRoofGeo || (geoCache.nbPyrRoofGeo = markCached(new THREE.ConeGeometry(1, 1, 4)));
      const roofMat = markCached(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.05 }));
      const roofInst = new THREE.InstancedMesh(roofGeo, roofMat, nbRoofs.length);
      roofInst.frustumCulled = false;
      for (let i = 0; i < nbRoofs.length; i++) {
        const [cx, cy, cz, r, h, hex] = nbRoofs[i];
        dummy.position.set(cx, cy, cz);
        dummy.rotation.set(0, Math.PI * 0.25, 0);
        dummy.scale.set(r, h, r);
        dummy.updateMatrix();
        roofInst.setMatrixAt(i, dummy.matrix);
        if (roofInst.setColorAt) roofInst.setColorAt(i, tmpCol.setHex(hex));
      }
      roofInst.instanceMatrix.needsUpdate = true;
      if (roofInst.instanceColor) roofInst.instanceColor.needsUpdate = true;
      group.add(roofInst);
    }

    if (nbWins.length > 0) {
      const winInst = new THREE.InstancedMesh(getBoxGeo(1, 1, 1), livedInWinMat, nbWins.length);
      winInst.frustumCulled = false;
      for (let i = 0; i < nbWins.length; i++) {
        const [cx, cy, cz, sx, sy, sz] = nbWins[i];
        dummy.position.set(cx, cy, cz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(sx, sy, sz);
        dummy.updateMatrix();
        winInst.setMatrixAt(i, dummy.matrix);
      }
      winInst.instanceMatrix.needsUpdate = true;
      group.add(winInst);
    }

    if (nbTrunks.length > 0 && nbCrowns.length > 0) {
      const trInst = new THREE.InstancedMesh(
        getCylGeo(0.16, 0.24, 1.9, 6),
        getMat("#78350f", { rough: 0.9, shadow: false }),
        nbTrunks.length
      );
      const crGeo = geoCache.nbTreeCrownGeo || (geoCache.nbTreeCrownGeo = markCached(new THREE.ConeGeometry(1, 1, 7)));
      const crMat = markCached(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 }));
      const crInst = new THREE.InstancedMesh(crGeo, crMat, nbCrowns.length);
      trInst.frustumCulled = false;
      crInst.frustumCulled = false;
      for (let i = 0; i < nbTrunks.length; i++) {
        const [tx, ty, tz, s] = nbTrunks[i];
        dummy.position.set(tx, ty, tz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        trInst.setMatrixAt(i, dummy.matrix);
      }
      for (let i = 0; i < nbCrowns.length; i++) {
        const [cx, cy, cz, sx, sy, sz, hex] = nbCrowns[i];
        dummy.position.set(cx, cy, cz);
        dummy.rotation.set(0, (i % 5) * 0.4, 0);
        dummy.scale.set(sx, sy, sz);
        dummy.updateMatrix();
        crInst.setMatrixAt(i, dummy.matrix);
        if (crInst.setColorAt) crInst.setColorAt(i, tmpCol.setHex(hex));
      }
      trInst.instanceMatrix.needsUpdate = true;
      crInst.instanceMatrix.needsUpdate = true;
      if (crInst.instanceColor) crInst.instanceColor.needsUpdate = true;
      group.add(trInst, crInst);
    }
  }

  function createBusStopShelter3D(group, x, z, faceSouth = true) {
    const g = new THREE.Group();
    const bayPad = box(4.6, 0.16, 2.0, "#475569", { rough: 0.85, shadow: false });
    bayPad.position.y = -0.02;
    const roof = box(3.6, 0.16, 1.5, "#0f172a", { metal: 0.5, shadow: false });
    roof.position.y = 2.42;
    const backGlass = box(3.4, 2.05, 0.08, "#38bdf8", { emissive: "#0284c7", emInt: 0.35, op: 0.58, shadow: false });
    backGlass.position.set(0, 1.32, faceSouth ? -0.66 : 0.66);
    const bench = box(2.2, 0.14, 0.42, "#b45309", { rough: 0.7, shadow: false });
    bench.position.set(-0.25, 0.56, faceSouth ? -0.38 : 0.38);
    const dSign = box(0.52, 0.62, 0.12, "#0284c7", { emissive: "#38bdf8", emInt: 0.9, shadow: false });
    dSign.position.set(2.05, 2.3, 0);
    const dPole = cyl(0.06, 0.06, 2.55, 6, "#cbd5e1", { shadow: false });
    dPole.position.set(2.05, 1.28, 0);
    g.add(bayPad, roof, backGlass, bench, dSign, dPole);
    g.position.set(x, 0.1, z);
    group.add(g);
  }

  function createHighwayGantry3D(group, x, z, leftTxt, rightTxt, spanZ = true) {
    const g = new THREE.Group();
    const span = 9.2;
    const legA = cyl(0.17, 0.21, 6.4, 6, "#cbd5e1", { metal: 0.7, shadow: false });
    const legB = cyl(0.17, 0.21, 6.4, 6, "#cbd5e1", { metal: 0.7, shadow: false });
    legA.position.set(-span / 2, 3.2, 0);
    legB.position.set(span / 2, 3.2, 0);
    const beam = box(span + 0.4, 0.26, 0.26, "#94a3b8", { metal: 0.7, shadow: false });
    beam.position.y = 6.2;
    const sTex = createHighwaySignTexture(leftTxt, rightTxt);
    const sMat = new THREE.MeshStandardMaterial({
      map: sTex,
      emissive: new THREE.Color("#ffffff"),
      emissiveMap: sTex,
      emissiveIntensity: 0.54,
      roughness: 0.28
    });
    const board = new THREE.Mesh(getBoxGeo(8.2, 2.0, 0.24), sMat);
    board.position.y = 6.15;
    g.add(legA, legB, beam, board);
    g.position.set(x, 0, z);
    if (spanZ) g.rotation.y = Math.PI / 2;
    group.add(g);
  }

  function createPedestrianOverpass3D(group, cx, cz) {
    const g = new THREE.Group();
    [-5.1, 5.1].forEach((oz) => {
      const tower = box(1.3, 6.2, 1.3, "#e2e8f0", { rough: 0.45, shadow: false });
      tower.position.set(0, 3.1, oz);
      const liftGlass = box(1.05, 5.4, 0.18, "#38bdf8", { emissive: "#0284c7", emInt: 0.6, shadow: false });
      liftGlass.position.set(0.62, 3.0, oz);
      const stairs = box(2.8, 0.28, 1.1, "#94a3b8", { rough: 0.65, shadow: false });
      stairs.position.set(-1.6, 2.8, oz + (oz > 0 ? 0.8 : -0.8));
      stairs.rotation.z = 0.58;
      g.add(tower, liftGlass, stairs);
    });
    const deck = box(2.4, 0.35, 11.4, "#334155", { metal: 0.5, shadow: false });
    deck.position.set(0, 5.55, 0);
    const glassTunnel = box(2.2, 1.65, 9.6, "#7dd3fc", { emissive: "#0ea5e9", emInt: 0.45, op: 0.68, shadow: false });
    glassTunnel.position.set(0, 6.45, 0);
    const goldBand = box(2.55, 0.24, 11.5, "#facc15", { emissive: "#eab308", emInt: 0.9, shadow: false });
    goldBand.position.set(0, 5.42, 0);
    g.add(deck, glassTunnel, goldBand);
    g.position.set(cx, 0, cz);
    group.add(g);
  }

  function createCityWelcomeArch3D(group, cx, cz, alongX, labelText) {
    const g = new THREE.Group();
    const span = 9.6;
    [-span / 2, span / 2].forEach((ox) => {
      const col = box(0.95, 6.8, 0.95, "#e2e8f0", { rough: 0.42, shadow: false });
      col.position.set(ox, 3.4, 0);
      const trim = box(1.15, 0.5, 1.15, "#0284c7", { emissive: "#38bdf8", emInt: 0.7, shadow: false });
      trim.position.set(ox, 6.5, 0);
      g.add(col, trim);
    });
    const archTex = createSignTexture(labelText, "#0c4a6e", "#fef08a", "#38bdf8");
    const archMat = new THREE.MeshStandardMaterial({ map: archTex, emissive: new THREE.Color("#ffffff"), emissiveMap: archTex, emissiveIntensity: 0.58 });
    const header = new THREE.Mesh(getBoxGeo(span + 1.2, 1.45, 0.42), archMat);
    header.position.set(0, 6.95, 0);
    g.add(header);
    g.position.set(cx, 0, cz);
    if (alongX) g.rotation.y = Math.PI / 2;
    group.add(g);
  }

  function createHighwayTunnel3D(group, cx, cz, alongX = true, tunnelName = "KARADENİZ TÜNELİ") {
    // İçi %100 açık çift tüp dağ tüneli (Yan dağ etekleri tünel duvarının DIŞINDA kalır, yola asla taşmaz!)
    const g = new THREE.Group();
    const len = 18.5;
    [-14.6, 14.6].forEach((sideZ) => {
      const flank = box(len + 2.4, 4.8, 15.5, "#1f5a34", { rough: 0.94, shadow: false });
      flank.position.set(0, 2.2, sideZ);
      const slopeCap = new THREE.Mesh(
        new THREE.ConeGeometry(10.5, 4.2, 6),
        getMat("#1b5130", { rough: 0.95, shadow: false })
      );
      slopeCap.scale.set(0.95, 1.0, 0.85);
      slopeCap.position.set(0, 6.4, sideZ + (sideZ > 0 ? 1.5 : -1.5));
      g.add(flank, slopeCap);
    });
    const roofDeck = box(len, 2.1, 12.8, "#64748b", { rough: 0.78, shadow: false });
    roofDeck.position.set(0, 5.55, 0);
    const sideWallL = box(len, 4.7, 1.1, "#475569", { rough: 0.8, shadow: false });
    sideWallL.position.set(0, 2.35, -5.85);
    const sideWallR = box(len, 4.7, 1.1, "#475569", { rough: 0.8, shadow: false });
    sideWallR.position.set(0, 2.35, 5.85);
    const centerPier = box(len, 4.6, 0.5, "#64748b", { rough: 0.78, shadow: false });
    centerPier.position.set(0, 2.3, 0);
    // Üst yeşil dağ sırtı + çam ormanı
    const topRidge = box(len - 1.0, 2.4, 14.0, "#1f5a34", { rough: 0.95, shadow: false });
    topRidge.position.set(0, 7.6, 0);
    const topPeak = new THREE.Mesh(
      new THREE.ConeGeometry(9.2, 3.8, 6),
      getMat("#166534", { rough: 0.94, shadow: false })
    );
    topPeak.position.set(0, 10.4, 0);
    // Tünel içi sıcak sarı sodyum tavan lambaları (sol & sağ tüp!)
    [-2.6, 2.6].forEach((tz) => {
      const sodiumStrip = box(len - 1.0, 0.14, 0.85, "#fef08a", { emissive: "#f59e0b", emInt: 1.65, shadow: false });
      sodiumStrip.position.set(0, 4.38, tz);
      g.add(sodiumStrip);
    });
    const signTex = createSignTexture(tunnelName, "#065f46", "#fef08a", "#ffffff");
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, emissive: new THREE.Color("#ffffff"), emissiveMap: signTex, emissiveIntensity: 0.58 });
    [-len / 2 - 0.14, len / 2 + 0.14].forEach((px) => {
      const portalTrim = box(0.38, 1.2, 12.9, "#e2e8f0", { rough: 0.45, shadow: false });
      portalTrim.position.set(px, 5.25, 0);
      const sBrd = new THREE.Mesh(getBoxGeo(0.24, 1.22, 8.2), signMat);
      sBrd.position.set(px + (px > 0 ? 0.14 : -0.14), 5.38, 0);
      g.add(portalTrim, sBrd);
    });
    g.add(roofDeck, sideWallL, sideWallR, centerPier, topRidge, topPeak);
    g.add(createPineTree(-4.2, -11.5, 1.05), createPineTree(4.2, 11.5, 1.05), createPineTree(0, -13.5, 1.1));
    g.position.set(cx, 0, cz);
    if (!alongX) g.rotation.y = Math.PI / 2;
    group.add(g);
  }

  function createRiverBridge3D(group, cx, cz, spanW = 22.0, deckD = 7.8, archStyle = "steel") {
    // Asfalt dokusuyla birebir uyumlu, iki ucu yola sıfır oturan gerçek kemer köprü!
    const g = new THREE.Group();
    const deck = box(spanW, 0.28, deckD, "#2b2f36", { rough: 0.88, shadow: false });
    deck.position.y = 0.12;
    // Köprü üstü kesikli beyaz şerit çizgisi
    for (let dx = -spanW / 2 + 3.2; dx <= spanW / 2 - 3.2; dx += 5.4) {
      const dash = box(2.4, 0.04, 0.22, "#e5e7eb", { shadow: false });
      dash.position.set(dx, 0.28, 0);
      g.add(dash);
    }
    const walkN = box(spanW, 0.36, 0.85, "#cbd5e1", { rough: 0.65, shadow: false });
    walkN.position.set(0, 0.22, -deckD / 2 - 0.38);
    const walkS = box(spanW, 0.36, 0.85, "#cbd5e1", { rough: 0.65, shadow: false });
    walkS.position.set(0, 0.22, deckD / 2 + 0.38);
    const railMat = getMat("#e2e8f0", { metal: 0.55, rough: 0.35, shadow: false });
    const railN = new THREE.Mesh(getBoxGeo(spanW, 0.62, 0.16), railMat);
    railN.position.set(0, 0.68, -deckD / 2 - 0.68);
    const railS = new THREE.Mesh(getBoxGeo(spanW, 0.62, 0.16), railMat);
    railS.position.set(0, 0.68, deckD / 2 + 0.68);
    [-spanW * 0.28, spanW * 0.28].forEach((px) => {
      const pier = box(1.4, 1.2, deckD + 1.1, "#94a3b8", { rough: 0.75, shadow: false });
      pier.position.set(px, -0.32, 0);
      g.add(pier);
    });
    const archCol = archStyle === "stone" ? "#fef3c7" : "#f8fafc";
    const archEm = archStyle === "stone" ? "#fde047" : "#38bdf8";
    [-deckD / 2 - 0.68, deckD / 2 + 0.68].forEach((rz) => {
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(spanW * 0.36, 0.22, 6, 16, Math.PI),
        getMat(archCol, { emissive: archEm, emInt: 0.38, metal: 0.55, shadow: false })
      );
      arch.position.set(0, 0.38, rz);
      g.add(arch);
    });
    g.add(deck, walkN, walkS, railN, railS);
    g.position.set(cx, 0, cz);
    group.add(g);
  }

  function createPedestrianRiverBridge3D(group, cx, cz, spanW = 24.0) {
    // Kordonboyu yürüyüş ve bisiklet yolunu ırmak ağzı üzerinden geçiren ahşap kemer köprü!
    const g = new THREE.Group();
    const deck = box(spanW, 0.22, 2.8, "#92400e", { rough: 0.78, shadow: false });
    deck.position.y = 0.26;
    [-1.32, 1.32].forEach((rz) => {
      const rail = box(spanW, 0.58, 0.14, "#fef3c7", { rough: 0.55, shadow: false });
      rail.position.set(0, 0.64, rz);
      const arch = new THREE.Mesh(
        new THREE.TorusGeometry(spanW * 0.35, 0.16, 6, 16, Math.PI),
        getMat("#fde047", { emissive: "#f59e0b", emInt: 0.55, shadow: false })
      );
      arch.position.set(0, 0.42, rz);
      g.add(rail, arch);
    });
    g.add(deck);
    g.position.set(cx, 0, cz);
    group.add(g);
  }

  function createRiverWaterfall3D(group, cx, cz) {
    // Kuzey dağlarından ırmağın doğduğu çağlayan şelale & taş regülatör bendi!
    const g = new THREE.Group();
    const cliff = box(24, 9.5, 10, "#475569", { rough: 0.92, shadow: false });
    cliff.position.set(0, 4.5, -4);
    const chuteUpper = box(10.5, 5.2, 2.2, "#7dd3fc", { emissive: "#38bdf8", emInt: 0.85, op: 0.88, shadow: false });
    chuteUpper.position.set(0, 6.2, 0.6);
    chuteUpper.rotation.x = 0.22;
    const chuteLower = box(12.0, 4.4, 2.6, "#e0f2fe", { emissive: "#bae6fd", emInt: 1.05, op: 0.9, shadow: false });
    chuteLower.position.set(0, 2.4, 2.2);
    chuteLower.rotation.x = 0.28;
    const foamPool = cyl(8.2, 8.6, 0.26, 16, "#e0f2fe", { emissive: "#7dd3fc", emInt: 0.9, shadow: false });
    foamPool.position.set(0, 0.12, 5.2);
    g.add(cliff, chuteUpper, chuteLower, foamPool);
    g.add(createPineTree(-9.5, -2, 1.15), createPineTree(9.5, -2, 1.15));
    g.position.set(cx, 0, cz);
    group.add(g);
  }

  function createKaradenizHillHouse3D(group, x, baseY, z, floors = 2, wallHex = "#fef3c7", rotY = 0) {
    ensureUrbanSharedMaterials();
    const g = new THREE.Group();
    const w = floors >= 4 ? 7.0 : floors === 3 ? 6.0 : 4.8;
    const d = floors >= 4 ? 5.6 : floors === 3 ? 5.0 : 4.2;
    const h = floors * 1.92;
    // Taş istinat subasmanı — yamaçta havada asılı kalmayı %100 önler!
    const plinth = box(w + 0.4, baseY + 1.4, d + 0.4, "#64748b", { rough: 0.88, shadow: false });
    plinth.position.y = -(baseY + 1.4) / 2 + 0.05;
    const body = box(w, h, d, wallHex, { rough: 0.72, shadow: false });
    body.position.y = h / 2;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(w * 0.78, 1.65, 4),
      getMat("#9a3412", { rough: 0.68, shadow: false })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = h + 0.82;
    for (let f = 0; f < floors; f++) {
      const wy = 1.02 + f * 1.84;
      const winF = new THREE.Mesh(getBoxGeo(w * 0.62, 0.7, 0.12), hillHouseWinMat);
      winF.position.set(0, wy, d / 2 + 0.04);
      const winB = new THREE.Mesh(getBoxGeo(w * 0.56, 0.66, 0.12), hillHouseWinMat);
      winB.position.set(0, wy, -d / 2 - 0.04);
      g.add(winF, winB);
    }
    g.add(plinth, body, roof);
    g.position.set(x, baseY, z);
    if (rotY) g.rotation.y = rotY;
    group.add(g);
  }

  function createKaradenizSerender3D(group, x, baseY, z) {
    // Geleneksel Karadeniz direkli ahşap fındık/mısır ambarı (Serender / Nayla)!
    const g = new THREE.Group();
    const woodMat = getMat("#78350f", { rough: 0.82, shadow: false });
    const stoneMat = getMat("#cbd5e1", { rough: 0.7, shadow: false });
    [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(getCylGeo(0.14, 0.16, 1.6, 6), woodMat);
      leg.position.set(lx, 0.8, lz);
      const wheelStone = new THREE.Mesh(getCylGeo(0.36, 0.36, 0.12, 10), stoneMat);
      wheelStone.position.set(lx, 1.58, lz);
      g.add(leg, wheelStone);
    });
    const cabin = new THREE.Mesh(getBoxGeo(3.4, 2.0, 2.9), woodMat);
    cabin.position.y = 2.65;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.65, 1.25, 4), getMat("#9a3412", { rough: 0.68, shadow: false }));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 4.25;
    g.add(cabin, roof);
    g.position.set(x, baseY, z);
    group.add(g);
  }

  function createHillsideMinaretMosque3D(group, x, baseY, z) {
    // Karadeniz yamaç mahallesi taş camii ve ışıklı şerefeli minaresi!
    const g = new THREE.Group();
    const plinth = box(10.2, baseY + 1.5, 8.6, "#64748b", { rough: 0.88, shadow: false });
    plinth.position.y = -(baseY + 1.5) / 2 + 0.05;
    const hall = box(9.2, 4.6, 7.6, "#f8fafc", { rough: 0.48, shadow: false });
    hall.position.y = 2.3;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(3.3, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      getMat("#94a3b8", { metal: 0.55, rough: 0.3, shadow: false })
    );
    dome.position.y = 4.6;
    const minShaft = cyl(0.38, 0.48, 12.5, 10, "#f8fafc", { shadow: false });
    minShaft.position.set(5.1, 6.2, 3.2);
    const balcony = cyl(0.68, 0.62, 0.42, 12, "#34d399", { emissive: "#10b981", emInt: 1.35, shadow: false });
    balcony.position.set(5.1, 9.8, 3.2);
    const minCone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.6, 10), getMat("#0f172a", { metal: 0.6, shadow: false }));
    minCone.position.set(5.1, 13.7, 3.2);
    g.add(plinth, hall, dome, minShaft, balcony, minCone);
    g.position.set(x, baseY, z);
    group.add(g);
  }

  function createBoztepeSummit3D(group, cx, cz) {
    // Ordu Boztepe Zirvesi: Kayalık Teras + Uçurum Üstü Cam Seyir Terası + TV/Radyo Kulesi + Çay & Pide Köşkü!
    const g = new THREE.Group();
    const cliff = box(36, 7.2, 22, "#475569", { rough: 0.9, shadow: false });
    cliff.position.set(0, 3.5, 0);
    const lawn = box(35, 0.4, 21, "#15803d", { rough: 0.88, shadow: false });
    lawn.position.set(0, 7.2, 0);
    // Uçuruma doğru uzanan ışıklı Boztepe Cam Seyir Terası!
    const glassDeck = box(11.5, 0.32, 7.5, "#7dd3fc", { emissive: "#0ea5e9", emInt: 0.72, op: 0.82, shadow: false });
    glassDeck.position.set(0, 7.38, 13.2);
    const glassRail = box(11.7, 0.85, 0.16, "#bae6fd", { emissive: "#38bdf8", emInt: 0.85, shadow: false });
    glassRail.position.set(0, 7.9, 16.9);
    const strutL = box(0.45, 0.45, 7.2, "#cbd5e1", { metal: 0.65, shadow: false });
    strutL.position.set(-4.2, 5.8, 12.2);
    strutL.rotation.x = -0.38;
    const strutR = box(0.45, 0.45, 7.2, "#cbd5e1", { metal: 0.65, shadow: false });
    strutR.position.set(4.2, 5.8, 12.2);
    strutR.rotation.x = -0.38;
    // Kırmızı-Beyaz Boztepe TV & Radyo Verici Kulesi
    const tv1 = cyl(0.55, 1.35, 9.0, 8, "#dc2626", { metal: 0.5, shadow: false });
    tv1.position.set(-11.5, 11.8, -4.5);
    const tv2 = cyl(0.28, 0.55, 8.5, 8, "#f8fafc", { metal: 0.5, shadow: false });
    tv2.position.set(-11.5, 20.5, -4.5);
    const tv3 = cyl(0.1, 0.28, 6.5, 8, "#dc2626", { metal: 0.6, shadow: false });
    tv3.position.set(-11.5, 27.8, -4.5);
    const tvBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 8, 8),
      getMat("#ef4444", { emissive: "#ef4444", emInt: 2.1, shadow: false })
    );
    tvBeacon.position.set(-11.5, 31.3, -4.5);
    // Boztepe Çay & Pide Köşkü
    const cafe = box(10.5, 3.6, 6.8, "#fef3c7", { rough: 0.6, shadow: false });
    cafe.position.set(7.5, 9.1, -3.5);
    const cRoof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.2, 4), getMat("#9a3412", { rough: 0.65, shadow: false }));
    cRoof.rotation.y = Math.PI / 4;
    cRoof.position.set(7.5, 12.0, -3.5);
    const sTex = createSignTexture("⛰️ BOZTEPE SEYİR TERASI", "#0f172a", "#fde047", "#38bdf8");
    const sMat = new THREE.MeshStandardMaterial({ map: sTex, emissive: new THREE.Color("#ffffff"), emissiveMap: sTex, emissiveIntensity: 0.62 });
    const sBrd = new THREE.Mesh(getBoxGeo(9.6, 1.45, 0.28), sMat);
    sBrd.position.set(7.5, 11.4, 0.1);
    g.add(cliff, lawn, glassDeck, glassRail, strutL, strutR, tv1, tv2, tv3, tvBeacon, cafe, cRoof, sBrd);
    g.add(createPineTree(-14.5, 4.5, 1.1), createPineTree(15.0, 4.5, 1.1));
    for (let p = 0; p < 2; p++) {
      g.children[g.children.length - 1 - p].position.y = 7.3;
    }
    g.position.set(cx, 0, cz);
    group.add(g);
  }

  function createWoodenSeaPier3D(group, cx) {
    // Direkleri denize inen, beyaz korkuluklu ve ışıklı kameriyeli T-Planlı Karadeniz Ahşap Seyir İskelesi!
    const pierWood = getMat("#78350f", { rough: 0.82, shadow: false });
    const railMat = getMat("#f8fafc", { rough: 0.55, shadow: false });
    const pierDeck = new THREE.Mesh(getBoxGeo(4.4, 0.28, 23.0), pierWood);
    pierDeck.position.set(cx, 0.72, 93.0);
    const pierHead = new THREE.Mesh(getBoxGeo(11.6, 0.3, 5.4), pierWood);
    pierHead.position.set(cx, 0.74, 106.2);
    // İskele yürüyüş korkulukları ve başlık korkulukları
    [-2.08, 2.08].forEach((ox) => {
      const rWalk = new THREE.Mesh(getBoxGeo(0.14, 0.58, 22.2), railMat);
      rWalk.position.set(cx + ox, 1.12, 92.8);
      group.add(rWalk);
    });
    const rFront = new THREE.Mesh(getBoxGeo(11.6, 0.58, 0.14), railMat);
    rFront.position.set(cx, 1.14, 108.8);
    const rSideL = new THREE.Mesh(getBoxGeo(0.14, 0.58, 5.4), railMat);
    rSideL.position.set(cx - 5.72, 1.14, 106.2);
    const rSideR = new THREE.Mesh(getBoxGeo(0.14, 0.58, 5.4), railMat);
    rSideR.position.set(cx + 5.72, 1.14, 106.2);
    // Kameriye direkleri + çatı + sıcak fener
    [[-2.2, -1.8], [2.2, -1.8], [-2.2, 1.8], [2.2, 1.8]].forEach(([px, pz]) => {
      const post = cyl(0.12, 0.14, 2.4, 6, "#fef3c7", { shadow: false });
      post.position.set(cx + px, 2.05, 106.2 + pz);
      group.add(post);
    });
    const gazRoof = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.85, 6), getMat("#9a3412", { rough: 0.65, shadow: false }));
    gazRoof.position.set(cx, 4.05, 106.2);
    const gazGlow = cyl(0.42, 0.42, 0.38, 8, "#fef08a", { emissive: "#fde047", emInt: 1.55, shadow: false });
    gazGlow.position.set(cx, 3.05, 106.2);
    group.add(pierDeck, pierHead, rFront, rSideL, rSideR, gazRoof, gazGlow);
    // Denizin içine inen kalın ahşap kazık ayaklar!
    for (let pz = 83.5; pz <= 107.5; pz += 4.8) {
      [-1.75, 1.75].forEach((ox) => {
        const leg = cyl(0.18, 0.2, 1.65, 6, "#451a03", { shadow: false });
        leg.position.set(cx + ox, 0.02, pz);
        group.add(leg);
      });
    }
    [-4.8, 4.8].forEach((ox) => {
      const hLeg = cyl(0.18, 0.2, 1.65, 6, "#451a03", { shadow: false });
      hLeg.position.set(cx + ox, 0.02, 106.2);
      group.add(hLeg);
    });
  }

  function createRockyHeadlandLighthouse3D(group, cx, cz, withChurchChapel = false) {
    // Yason Burnu / Çaka Burnu Doğal Bazalt Kayalıkları ve Tarihi Beyaz Deniz Feneri!
    const rockMat = getMat("#334155", { rough: 0.94, shadow: false });
    [
      [0, 0, 8.5, 1.35], [-6.5, -2.5, 5.8, 1.1], [6.2, -1.8, 5.5, 1.1], [0, 5.5, 6.2, 0.95]
    ].forEach(([ox, oz, rad, hMul]) => {
      const r = new THREE.Mesh(new THREE.DodecahedronGeometry(rad, 0), rockMat);
      r.scale.set(1.2, 0.34 * hMul, 1.1);
      r.position.set(cx + ox, 0.45, cz + oz);
      group.add(r);
    });
    const lhTower = cyl(0.95, 1.45, 7.8, 10, "#f8fafc", { rough: 0.4, shadow: false });
    lhTower.position.set(cx, 4.6, cz + 3.2);
    const lhBand = cyl(1.12, 1.25, 1.8, 10, "#dc2626", { shadow: false });
    lhBand.position.set(cx, 5.2, cz + 3.2);
    const bMat = new THREE.MeshStandardMaterial({ color: "#fef08a", emissive: new THREE.Color("#fde047"), emissiveIntensity: 1.9 });
    harborBeaconMats.push(bMat);
    const lhLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.25, 10), bMat);
    lhLamp.position.set(cx, 9.0, cz + 3.2);
    const lhCap = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.1, 10), getMat("#dc2626", { shadow: false }));
    lhCap.position.set(cx, 10.1, cz + 3.2);
    group.add(lhTower, lhBand, lhLamp, lhCap);

    if (withChurchChapel) {
      // Tarihi taş Yason anıt yapısı
      const stHall = box(5.2, 3.2, 4.2, "#cbd5e1", { rough: 0.78, shadow: false });
      stHall.position.set(cx - 4.2, 2.4, cz - 1.5);
      const stDome = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.6, 6), getMat("#475569", { shadow: false }));
      stDome.position.set(cx - 4.2, 4.75, cz - 1.5);
      group.add(stHall, stDome);
    }
  }

  // =========================================================================
  // v41.0 — GERÇEKÇİ DENİZCİLİK & LİMAN GEOMETRİ / DOKU YARDIMCILARI (ÖNBELLEKLİ!)
  // =========================================================================
  function getShipHullGeo(w, h, len, bowRatio = 0.28, bowDir = 1) {
    const key = `hull_${w}_${h}_${len}_${bowRatio}_${bowDir}`;
    if (geoCache[key]) return geoCache[key];
    const hw = w * 0.5;
    const hl = len * 0.5;
    const bowStart = hl - len * bowRatio;
    const sternCurve = hl - len * 0.08;
    const shape = new THREE.Shape();
    // Shape XY -> rotateX(-PI/2) => X=x, Y=extrude(depth), Z=-y
    // bowDir=1 -> bow at +Z (y = -hl); bowDir=-1 -> bow at -Z (y = +hl)
    const s = -bowDir;
    shape.moveTo(0, s * hl);
    shape.quadraticCurveTo(hw * 0.96, s * (bowStart + (hl - bowStart) * 0.35), hw, s * bowStart);
    shape.lineTo(hw, -s * sternCurve);
    shape.quadraticCurveTo(hw * 0.88, -s * hl, hw * 0.58, -s * hl);
    shape.lineTo(-hw * 0.58, -s * hl);
    shape.quadraticCurveTo(-hw * 0.88, -s * hl, -hw, -s * sternCurve);
    shape.lineTo(-hw, s * bowStart);
    shape.quadraticCurveTo(-hw * 0.96, s * (bowStart + (hl - bowStart) * 0.35), 0, s * hl);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 6 });
    geo.rotateX(-Math.PI / 2);
    geoCache[key] = markCached(geo);
    return geo;
  }

  function createPierConcreteTexture() {
    const key = "pier_concrete_v41";
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#525d6b";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1600; i++) {
      const v = i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.12)";
      g.fillStyle = v;
      g.fillRect((i * 47) % 256, (i * 89) % 256, 3, 3);
    }
    // Beton dilatasyon derzleri
    g.strokeStyle = "rgba(15,23,42,0.28)";
    g.lineWidth = 2;
    for (let p = 0; p < 256; p += 64) {
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 256); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(256, p); g.stroke();
    }
    const tex = applyAniso(new THREE.CanvasTexture(c));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 3);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    texCache[key] = markCached(tex);
    return tex;
  }

  function createContainerBumpTexture() {
    const key = "container_rib_bump_v41";
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 64;
    const g = c.getContext("2d");
    g.fillStyle = "#808080";
    g.fillRect(0, 0, 128, 64);
    for (let x = 0; x < 128; x += 8) {
      g.fillStyle = "#b8b8b8";
      g.fillRect(x, 4, 3, 56);
      g.fillStyle = "#4c4c4c";
      g.fillRect(x + 3, 4, 3, 56);
    }
    const tex = applyAniso(new THREE.CanvasTexture(c));
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    texCache[key] = markCached(tex);
    return tex;
  }

  function createWakeTexture() {
    const key = "ship_wake_v41";
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 256;
    const g = c.getContext("2d");
    g.clearRect(0, 0, 128, 256);
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "rgba(240,249,255,0.68)");
    grad.addColorStop(0.45, "rgba(224,242,254,0.34)");
    grad.addColorStop(1, "rgba(224,242,254,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(48, 0);
    g.lineTo(80, 0);
    g.lineTo(122, 252);
    g.lineTo(6, 252);
    g.closePath();
    g.fill();
    // Köpük çizgileri
    g.strokeStyle = "rgba(255,255,255,0.52)";
    g.lineWidth = 3;
    g.beginPath(); g.moveTo(52, 6); g.lineTo(22, 220); g.stroke();
    g.beginPath(); g.moveTo(76, 6); g.lineTo(106, 220); g.stroke();
    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    texCache[key] = markCached(tex);
    return tex;
  }

  function createShipWakeMesh(w, l, bowDir = 1) {
    const wakeMatKey = "ship_wake_mat_v41";
    if (!matCache[wakeMatKey]) {
      matCache[wakeMatKey] = markCached(new THREE.MeshBasicMaterial({
        map: createWakeTexture(),
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      }));
    }
    const geoKey = `plane_wake_${w}_${l}`;
    if (!geoCache[geoKey]) {
      geoCache[geoKey] = markCached(new THREE.PlaneGeometry(w, l));
    }
    const m = new THREE.Mesh(geoCache[geoKey], matCache[wakeMatKey]);
    m.rotation.x = -Math.PI / 2;
    if (bowDir < 0) m.rotation.z = Math.PI;
    return m;
  }

  function createSailboat3D(sailHex = "#f8fafc", hullHex = "#0284c7") {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(getShipHullGeo(2.0, 0.72, 6.2, 0.36, 1), getMat(hullHex, { rough: 0.24, metal: 0.22, shadow: false }));
    hull.position.y = 0.04;
    const deck = new THREE.Mesh(getShipHullGeo(1.78, 0.16, 5.7, 0.36, 1), getMat("#f1f5f9", { rough: 0.45, shadow: false }));
    deck.position.y = 0.74;
    const cockpit = box(1.15, 0.22, 2.2, "#92400e", { rough: 0.72, shadow: false });
    cockpit.position.set(0, 0.88, -0.75);
    const cabin = box(1.1, 0.42, 1.5, "#f8fafc", { rough: 0.26, shadow: false });
    cabin.position.set(0, 1.05, 0.65);
    const mast = cyl(0.055, 0.075, 6.2, 6, "#cbd5e1", { metal: 0.75, rough: 0.25, shadow: false });
    mast.position.set(0, 3.85, 0.15);
    const boom = box(0.08, 0.08, 2.5, "#cbd5e1", { metal: 0.7, shadow: false });
    boom.position.set(0, 1.85, -1.05);
    const sailMat = getMat(sailHex, { rough: 0.55, shadow: false });
    const mainSailGeoKey = "sail_main_v41";
    if (!geoCache[mainSailGeoKey]) {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0);
      sh.lineTo(0, 4.9);
      sh.quadraticCurveTo(-1.35, 2.6, -2.35, 0.15);
      sh.closePath();
      const sGeo = new THREE.ShapeGeometry(sh);
      sGeo.rotateY(Math.PI / 2);
      geoCache[mainSailGeoKey] = markCached(sGeo);
    }
    const jibGeoKey = "sail_jib_v41";
    if (!geoCache[jibGeoKey]) {
      const jh = new THREE.Shape();
      jh.moveTo(0, 0);
      jh.lineTo(0, 3.8);
      jh.lineTo(1.75, 0.05);
      jh.closePath();
      const jGeo = new THREE.ShapeGeometry(jh);
      jGeo.rotateY(Math.PI / 2);
      geoCache[jibGeoKey] = markCached(jGeo);
    }
    const sailMatDS = getMat(sailHex, { rough: 0.55, shadow: false, texKey: "sail_ds_" + sailHex });
    sailMatDS.side = THREE.DoubleSide;
    const mainSail = new THREE.Mesh(geoCache[mainSailGeoKey], sailMatDS);
    mainSail.position.set(0, 1.88, 0.12);
    mainSail.rotation.y = 0.12;
    const jibSail = new THREE.Mesh(geoCache[jibGeoKey], sailMatDS);
    jibSail.position.set(0, 1.4, 0.26);
    jibSail.rotation.y = -0.08;
    const wake = createShipWakeMesh(1.8, 3.6, 1);
    wake.position.set(0, 0.04, -4.4);
    g.add(hull, deck, cockpit, cabin, mast, boom, mainSail, jibSail, wake);
    return g;
  }

  function buildRealisticKaradenizGeography(group) {
    ensureUrbanSharedMaterials();
    harborBeaconMats = [];
    WORLD_ROUNDABOUTS.length = 0;

    // 1) 🌊 MELET & ELEKÇİ IRMAKLARI: Kesintisiz Taş Rıhtımlı İki Canlı Irmak Vadisi + 2 Çağlayan Şelale + 16 Köprü + Sandallar!
    const rivTex = createNoiseTexture("#0284c7", "rgba(186,230,253,0.34)", "rgba(14,116,144,0.28)", 3, 46, "karadeniz_river_v351");
    riverWaterMat = new THREE.MeshStandardMaterial({
      map: rivTex,
      color: new THREE.Color("#06b6d4"),
      emissive: new THREE.Color("#0369a1"),
      emissiveIntensity: 0.32,
      roughness: 0.14,
      metalness: 0.42
    });
    const stoneBankMat = getMat("#64748b", { rough: 0.85, shadow: false });
    const promBankMat = getMat("#cbd5e1", { rough: 0.68, shadow: false });
    const bridgeZs = [78.0, 73.5, 9.0, -63.0, -112.0, -172.0, -238.0, -312.0, -376.0];

    [-244, 244].forEach((riverX, rIdx) => {
      // Kuzey dağ kaynağında çağlayan şelale!
      createRiverWaterfall3D(group, riverX, -442);

      // Kesintisiz ana nehir kanalı (-438 .. +52) + genişleyen deniz deltası (+52 .. +84) — sıfır kopukluk, sıfır z-fighting!
      const upperChannel = new THREE.Mesh(getBoxGeo(13.2, 0.1, 490), riverWaterMat);
      upperChannel.position.set(riverX, -0.05, -193);
      const deltaChannel = new THREE.Mesh(getBoxGeo(17.6, 0.1, 34), riverWaterMat);
      deltaChannel.position.set(riverX, -0.055, 68);
      group.add(upperChannel, deltaChannel);

      // Kırsal kesim taş tahkimat duvarları (-436 .. -80) + Kentsel yürüyüş kordonu rıhtımı (-80 .. +52) + Delta duvarları (+52 .. +81)
      [-1, 1].forEach((side) => {
        const ruralBank = new THREE.Mesh(getBoxGeo(1.15, 0.34, 356), stoneBankMat);
        ruralBank.position.set(riverX + side * 7.15, 0.06, -258);
        const urbanBank = new THREE.Mesh(getBoxGeo(1.5, 0.36, 132), promBankMat);
        urbanBank.position.set(riverX + side * 7.35, 0.08, -14);
        const deltaBank = new THREE.Mesh(getBoxGeo(1.3, 0.34, 29), promBankMat);
        deltaBank.position.set(riverX + side * 9.45, 0.07, 66.5);
        group.add(ruralBank, urbanBank, deltaBank);
      });

      // Irmak içi yeşil kum adacığı + kıyıya bağlı renkli balıkçı sandalları!
      const sandbar = cyl(2.2, 2.8, 0.22, 12, "#fde68a", { rough: 0.9, shadow: false });
      sandbar.scale.set(0.85, 1, 2.6);
      sandbar.position.set(riverX, 0.04, -26);
      group.add(sandbar);
      [
        [-5.2, 34, "#ef4444"], [5.2, 42, "#38bdf8"], [-5.2, -38, "#facc15"], [5.2, 58, "#22c55e"]
      ].forEach(([bx, bz, bCol], bi) => {
        const skiff = box(1.35, 0.42, 3.4, bCol, { rough: 0.55, shadow: false });
        skiff.position.set(riverX + bx, 0.06, bz);
        skiff.rotation.y = (bi % 2 === 0 ? 0.12 : -0.12) + rIdx * 0.05;
        group.add(skiff);
      });

      // Irmak boyu salkım söğüt & kızılağaç dizisi (köprü ağızlarını kapatmaz!)
      for (let tz = -416; tz <= 62; tz += 26) {
        if (bridgeZs.some((bz) => Math.abs(tz - bz) < 11)) continue;
        group.add(createBroadleafTree(riverX - 9.4, tz, 0.94, "#22c55e"));
        group.add(createBroadleafTree(riverX + 9.4, tz + 8, 0.9, "#16a34a"));
      }

      // Irmak üstü 8 karayolu kemer köprüsü + 1 Kordonboyu ahşap yaya köprüsü (Her iki ırmakta toplam 18 köprü!)
      [
        [73.5, 23.0, 5.8, "steel"],
        [9.0, 22.5, 8.0, "steel"],
        [-63.0, 22.0, 7.8, "steel"],
        [-112.0, 20.5, 6.6, "stone"],
        [-172.0, 20.5, 6.8, "steel"],
        [-238.0, 20.5, 6.8, "stone"],
        [-312.0, 20.0, 6.4, "stone"],
        [-376.0, 20.0, 6.6, "stone"]
      ].forEach(([bz, sw, dd, st]) => {
        createRiverBridge3D(group, riverX, bz, sw, dd, st);
      });
      createPedestrianRiverBridge3D(group, riverX, 78.0, 24.0);
    });

    // 2) 🛣️ v41.1 — 4 BÜYÜK MEYDAN DÖNEL KAVŞAĞI + 16 GERÇEK SİNYALİZE 4 KOLLU ŞEHİR KAVŞAĞI!
    // Geniş meydanlarda 4 anıtlı dönel kavşak (ışıkla çakışmaz, geniş dairesel asfalt şeritli):
    createRoundabout3D(group, -28, 9, 2.45, "clock", true);      // Cumhuriyet Saat Kulesi Meydanı
    createRoundabout3D(group, 28, 9, 2.45, "hazelnut", true);    // Altın Fındık Meydanı
    createRoundabout3D(group, -84, -63, 2.45, "fountain", true); // Merkez İlçe Belediyesi Meydanı
    createRoundabout3D(group, 84, -63, 2.45, "fountain", true);  // Büyükşehir Sarayı Meydanı

    // Diğer tüm ana kesişimlerde gerçekçi sinyalize 4 kollu şehir kavşakları (dur çizgili, yön oklu, ışıklı!):
    [
      [-196, 9, 7.8, 5.4, true],  [-140, 9, 7.8, 5.4, true],
      [-84, 9, 7.8, 5.4, true],   [84, 9, 7.8, 5.4, true],
      [140, 9, 7.8, 5.4, true],   [196, 9, 7.8, 5.4, true],
      [-196, -63, 7.8, 5.4, true],[-140, -63, 7.8, 5.4, true],
      [-28, -63, 7.8, 5.4, true], [28, -63, 7.8, 5.4, true],
      [140, -63, 7.8, 5.4, true], [196, -63, 7.8, 5.4, true],
      [-140, 73.5, 5.4, 5.4, true],[-84, 73.5, 5.4, 5.4, false],
      [-28, 73.5, 5.4, 5.4, true], [0, 73.5, 5.4, 7.2, false],
      [28, 73.5, 5.4, 5.4, false], [84, 73.5, 5.4, 5.4, false],
      [140, 73.5, 5.4, 5.4, true], [-196, 73.5, 5.4, 5.4, false],
      [196, 73.5, 5.4, 5.4, false],
      [-196, -112, 6.2, 6.2, false],[196, -112, 6.2, 6.2, false],
      [-196, -172, 6.4, 6.2, false],[196, -172, 6.4, 6.2, false],
      [0, -172, 6.4, 5.8, false],   [0, -312, 6.2, 5.8, false],
      [-196, -238, 6.4, 6.2, false],[196, -238, 6.4, 6.2, false],
      [-196, -312, 6.2, 6.2, false],[196, -312, 6.2, 6.2, false],
      // Irmak Kordon Bulvarları (x = ±262) & İlçe Giriş (x = ±332) Köprü Kavşakları — Sıfır Kopukluk!
      [-262, 73.5, 5.4, 5.8, false],[262, 73.5, 5.4, 5.8, false],
      [-262, 9, 7.8, 5.8, false],   [262, 9, 7.8, 5.8, false],
      [-262, -63, 7.8, 5.8, false], [262, -63, 7.8, 5.8, false],
      [-262, -112, 6.2, 5.8, false],[262, -112, 6.2, 5.8, false],
      [-262, -172, 6.4, 5.8, false],[262, -172, 6.4, 5.8, false],
      [-262, -238, 6.4, 5.8, false],[262, -238, 6.4, 5.8, false],
      [-262, -312, 6.2, 5.8, false],[262, -312, 6.2, 5.8, false],
      [-262, -376, 6.4, 5.8, false],[262, -376, 6.4, 5.8, false],
      [-332, 73.5, 5.4, 5.8, false],[332, 73.5, 5.4, 5.8, false],
      [-332, -63, 7.8, 5.8, false], [332, -63, 7.8, 5.8, false],
      [-332, -172, 6.4, 5.8, false],[332, -172, 6.4, 5.8, false],
      [-332, -312, 6.2, 5.8, false],[332, -312, 6.2, 5.8, false]
    ].forEach(([ix, iz, rw, aw, sig]) => {
      createSignalizedIntersection3D(group, ix, iz, rw, aw, sig);
    });

    // Ana kavşak yaklaşımlarına standart beyaz yaya geçitleri (Kavşak göbeklerinin tam dışında!)
    [-196, -140, -84, -28, 28, 84, 140, 196].forEach((ax) => {
      const isMainRB = ax === -28 || ax === 28;
      const offX = isMainRB ? 8.3 : 6.4;
      createZebraCrosswalk3D(group, ax - offX, 9, true, 5.6);
      createZebraCrosswalk3D(group, ax + offX, 9, true, 5.6);
      createZebraCrosswalk3D(group, ax, isMainRB ? 1.2 : 2.6, false, 4.2);
      createZebraCrosswalk3D(group, ax, isMainRB ? 16.8 : 15.4, false, 4.2);
      createZebraCrosswalk3D(group, ax, (ax === -84 || ax === 84) ? -55.2 : -56.6, false, 4.2);
      createZebraCrosswalk3D(group, ax, 68.0, false, 4.2);
    });
    // Liman gümrük girişine yaya geçidi
    createZebraCrosswalk3D(group, -9.5, 73.5, true, 4.4);
    createZebraCrosswalk3D(group, 9.5, 73.5, true, 4.4);

    // Bulvar kenarı temiz yaya kaldırımları (Parsel zeminlerine asla binmez: z=4.6, z=69.8!)
    const swMat = getMat("#cbd5e1", { rough: 0.78, shadow: false });
    [-168, -112, -56, 0, 56, 112, 168].forEach((bx) => {
      [
        [45, 0.15, 1.3, bx, 0.04, 4.55],
        [45, 0.15, 1.5, bx, 0.04, 69.8]
      ].forEach(([w, h, d, sx, sy, sz]) => {
        const sw = new THREE.Mesh(getBoxGeo(w, h, d), swMat);
        sw.position.set(sx, sy, sz);
        group.add(sw);
      });
    });

    // 3) 🛣️ ORTA REFÜJ ADALI LAMBALAR, 10 OTOBÜS DURAĞI, 2 YAYA ÜST GEÇİDİ & 8 YEŞİL TABELA!
    // (Trafik ışıkları artık yalnızca sinyalize 4 kollu kavşaklarda — dönel kavşaklarla çakışmaz!)

    // Kavşaklar arasındaki düz bulvar ortalarında gerçek bordürlü orta refüj adası + çift kollu sokak lambaları!
    [-168, -112, -56, 0, 56, 112, 168].forEach((mx) => {
      createDoubleBoulevardLamp3D(group, mx - 11, 9, true);
      createDoubleBoulevardLamp3D(group, mx + 11, 9, true);
      if (mx !== 0 && Math.abs(mx) !== 112) {
        createDoubleBoulevardLamp3D(group, mx, -63, true);
      }
    });

    // 10 Adet Cam Kabinli Belediye Otobüs Durağı (Bina girişlerini ve bariyerleri kapatmayan özel ceplerde!)
    [
      [-168, 4.2, true], [-98, 4.2, true], [-12, 4.2, true], [70, 4.2, true], [154, 4.2, true],
      [-112, -68.2, true], [112, -68.2, true],
      [-154, 69.6, true], [-42, 69.6, true], [126, 69.6, true]
    ].forEach(([sx, sz, fs]) => {
      createBusStopShelter3D(group, sx, sz, fs);
    });

    // 2 Adet Asansörlü & Cam Tüplü D-010 Yaya Üst Geçidi + 2 Şehir Hoş Geldiniz Takı!
    createPedestrianOverpass3D(group, -102, 9);
    createPedestrianOverpass3D(group, 102, 9);
    createCityWelcomeArch3D(group, -226, 9, true, "🌊 KARADENİZ'İN İNCİSİNE HOŞ GELDİNİZ");
    createCityWelcomeArch3D(group, 226, 9, true, "🌰 FINDIK & DENİZ ŞEHRİ MERKEZ");

    // 8 Adet Karayolları Başüstü Yeşil Yön Tabelası (Gantry — Ayaklar Yol Dışında, Parsellere Değmez!)
    createHighwayGantry3D(group, -182, -63, "⬆ ŞEHİR MERKEZİ", "⬅ OTOGAR • BATI VADİ", true);
    createHighwayGantry3D(group, 182, -63, "⬆ BÜYÜKŞEHİR • CAMİ", "➡ DOĞU VADİ • YAYLA", true);
    createHighwayGantry3D(group, -66, 9, "⬆ İSTASYON • AVM", "➡ CUMHURİYET MEYDANI", true);
    createHighwayGantry3D(group, 66, 9, "⬆ LİMAN • KORDONBOYU", "⬅ SAAT KULESİ • AVM", true);
    createHighwayGantry3D(group, -196, -118, "⬆ FINDIK • KAMPÜS", "⬇ OTOGAR • SAHİL", false);
    createHighwayGantry3D(group, 196, -118, "⬆ SANAYİ • YAYLA", "⬇ CAMİ • PLAJLAR", false);
    createHighwayGantry3D(group, -196, -210, "⬆ ÇAMBAŞI • TERMAL", "➡ YENİŞEHİR MERKEZ", false);
    createHighwayGantry3D(group, 196, -210, "⬆ YAYLA • DOĞA", "⬅ YENİŞEHİR • FİNANS", false);

    // 4) 🚇 6 ADET İÇİ AÇIK ÇİFT TÜP KARADENİZ DAĞ TÜNELİ (Araçlar İçinden Kesintisiz Geçer!)
    createHighwayTunnel3D(group, -196, -142, false, "ORDU BATI TÜNELİ");
    createHighwayTunnel3D(group, 196, -142, false, "BOZTEPE DOĞU TÜNELİ");
    createHighwayTunnel3D(group, -196, -278, false, "ÇAMBAŞI GEÇİDİ TÜNELİ");
    createHighwayTunnel3D(group, 196, -278, false, "MELET VADİ TÜNELİ");
    createHighwayTunnel3D(group, -118, -172, true, "NEFİSE AKÇELİK TÜNELİ");
    createHighwayTunnel3D(group, 118, -172, true, "KARADENİZ SAHİL TÜNELİ");

    // 5) ⛰️ BOZTEPE CAM SEYİR TERASI, TV KULESİ & ZİRVE KÖŞKÜ (Teleferik Üst İstasyonu Yanında!)
    createBoztepeSummit3D(group, -46, -138);

    // 6) 🏖️ KORDONBOYU YÜRÜYÜŞ/BİSİKLET PARKURU, ÇİFT MENDİREK, 2 AHŞAP İSKELE, YASON FENERİ & SAHİL KAMERİYELERİ!
    [
      [-336, -256], [-232, -9], [9, 232], [256, 336]
    ].forEach(([x1, x2]) => {
      const segW = x2 - x1;
      const cx = (x1 + x2) / 2;
      const walkSeg = box(segW, 0.06, 1.1, "#b91c1c", { rough: 0.78, shadow: false });
      walkSeg.position.set(cx, 0.17, 77.15);
      const bikeSeg = box(segW, 0.06, 0.95, "#0284c7", { rough: 0.72, shadow: false });
      bikeSeg.position.set(cx, 0.17, 78.25);
      group.add(walkSeg, bikeSeg);
    });

    // Kordonboyu sahil kumsalı ahşap kameriyeleri (pergola) ve sahil simit/mısır büfeleri (yoldan uzak kumsal şeridinde: z=80.4!)
    [-182, -128, -32, 32, 102, 162, 198, -206].forEach((kx, ki) => {
      const kRoof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.05, 6), getMat("#9a3412", { rough: 0.65, shadow: false }));
      kRoof.position.set(kx, 2.72, 80.4);
      const kTable = cyl(0.95, 0.95, 0.18, 6, "#78350f", { shadow: false });
      kTable.position.set(kx, 0.7, 80.4);
      const kPost = cyl(0.12, 0.14, 2.3, 6, "#b45309", { shadow: false });
      kPost.position.set(kx, 1.22, 80.4);
      group.add(kRoof, kTable, kPost);
      if (ki % 2 === 0) {
        const kiosk = box(2.5, 2.1, 1.7, ki % 4 === 0 ? "#dc2626" : "#0284c7", { rough: 0.5, shadow: false });
        kiosk.position.set(kx + 5.2, 1.15, 80.2);
        const awning = box(2.8, 0.22, 2.1, "#fef08a", { emissive: "#facc15", emInt: 0.45, shadow: false });
        awning.position.set(kx + 5.2, 2.3, 80.2);
        group.add(kiosk, awning);
      }
    });

    // Teknelere ve gemi rotasına çarpmayan koruyucu taş mendirekler + yanıp sönen liman fenerleri!
    const rockMat = getMat("#334155", { rough: 0.95, shadow: false });
    [
      { sx: -102, ex: -92, sz: 84, ez: 112, beaconCol: "#ef4444" },
      { sx: 54,   ex: 46,  sz: 84, ez: 112, beaconCol: "#22c55e" }
    ].forEach((bw) => {
      for (let s = 0; s <= 10; s++) {
        const t = s / 10;
        const rx = bw.sx + (bw.ex - bw.sx) * t;
        const rz = bw.sz + (bw.ez - bw.sz) * t;
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.0 - t * 0.3, 0), rockMat);
        rock.scale.set(1.3, 0.65, 1.2);
        rock.position.set(rx, 0.35, rz);
        group.add(rock);
      }
      const bPole = cyl(0.22, 0.32, 3.2, 8, "#f8fafc", { shadow: false });
      bPole.position.set(bw.ex, 1.9, bw.ez);
      const bMat = new THREE.MeshStandardMaterial({
        color: bw.beaconCol,
        emissive: new THREE.Color(bw.beaconCol),
        emissiveIntensity: 1.8
      });
      harborBeaconMats.push(bMat);
      const bLamp = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), bMat);
      bLamp.position.set(bw.ex, 3.65, bw.ez);
      group.add(bPole, bLamp);
    });

    // 2 Adet T-Planlı Ahşap Karadeniz Sahil Seyir İskelesi (-148 Batı Kordon & +122 Doğu Kordon)!
    createWoodenSeaPier3D(group, -148);
    createWoodenSeaPier3D(group, 122);

    // Yason Burnu & Çaka Burnu Doğal Kayalık Deniz Fenerleri!
    createRockyHeadlandLighthouse3D(group, -282, 88, true);
    createRockyHeadlandLighthouse3D(group, 282, 88, false);

    // Açık Denizde ve Liman Ufkunda Süzülen 8 Beyaz Yelkenli Tekne!
    sailboatMeshes.length = 0;
    const sailCols = ["#0284c7", "#dc2626", "#16a34a", "#eab308", "#7c3aed", "#0ea5e9", "#f97316", "#ec4899"];
    for (let si = 0; si < 8; si++) {
      const sb = createSailboat3D("#ffffff", sailCols[si]);
      sb.userData = {
        baseX: -245 + si * 70,
        baseZ: 126 + (si % 3) * 12,
        dir: si % 2 === 0 ? 1 : -1,
        speed: 4.8 + (si % 3) * 1.4,
        phase: si * 1.1
      };
      sb.position.set(sb.userData.baseX, 0.02, sb.userData.baseZ);
      group.add(sb);
      sailboatMeshes.push(sb);
    }

    // 7) 🏘️ 12 KADEMELİ YAMAÇ MAHALLESİ, 84 TAŞ SUBASMANLI EV/APARTMAN, SERENDERLER, YAMAÇ CAMİLERİ & FINDIK BAHÇELERİ!
    const hillClusters = [
      { cx: -222, cz: -146, w: 24, d: 15, h: 1.8, count: 3 },
      { cx: -156, cz: -146, w: 42, d: 16, h: 2.2, count: 5, mosque: true },
      { cx: -98,  cz: -146, w: 40, d: 16, h: 2.1, count: 5, serender: true },
      { cx: 0,    cz: -146, w: 40, d: 16, h: 2.4, count: 5 },
      { cx: 48,   cz: -146, w: 34, d: 15, h: 2.0, count: 4 },
      { cx: 98,   cz: -146, w: 40, d: 16, h: 2.1, count: 5, serender: true },
      { cx: 156,  cz: -146, w: 42, d: 16, h: 2.2, count: 5, mosque: true },
      { cx: 222,  cz: -146, w: 24, d: 15, h: 1.8, count: 3 },
      { cx: -128, cz: -205, w: 54, d: 17, h: 2.4, count: 6, serender: true },
      { cx: 128,  cz: -205, w: 54, d: 17, h: 2.4, count: 6, serender: true },
      { cx: -128, cz: -344, w: 50, d: 16, h: 2.6, count: 5, serender: true },
      { cx: 128,  cz: -344, w: 50, d: 16, h: 2.6, count: 5, serender: true }
    ];
    const housePalette = ["#fef3c7", "#f8fafc", "#fde68a", "#e2e8f0", "#ffedd5", "#fee2e2"];
    const terraceWallMat = getMat("#475569", { rough: 0.9, shadow: false });
    const terraceGrassMat = getMat("#215a35", { rough: 0.94, shadow: false });

    hillClusters.forEach((hc, cIdx) => {
      // Kademeli taş istinat duvarlı Karadeniz yamaç terası (keskin küre taşması yok!)
      const wall = new THREE.Mesh(getBoxGeo(hc.w, hc.h, hc.d), terraceWallMat);
      wall.position.set(hc.cx, hc.h / 2 - 0.1, hc.cz);
      const topGrass = new THREE.Mesh(getBoxGeo(hc.w - 0.6, 0.24, hc.d - 0.6), terraceGrassMat);
      topGrass.position.set(hc.cx, hc.h + 0.02, hc.cz);
      group.add(wall, topGrass);

      const cnt = hc.count || 5;
      for (let hi = 0; hi < cnt; hi++) {
        const frac = cnt === 1 ? 0 : hi / (cnt - 1) - 0.5;
        const hx = hc.cx + frac * (hc.w - 8.5);
        const hz = hc.cz + ((hi + cIdx) % 2 === 0 ? -2.8 : 2.8);
        const fl = ((hi + cIdx) % 3) + 2; // 2..4 katlı mahalle evleri ve apartmanlar
        createKaradenizHillHouse3D(
          group,
          hx,
          hc.h + 0.12,
          hz,
          fl,
          housePalette[(hi + cIdx) % housePalette.length],
          ((hi + cIdx) % 3 - 1) * 0.14
        );
        group.add(createBroadleafTree(hx + 2.8, hz - 2.6, 0.7, "#16a34a"));
      }
      if (hc.serender) {
        createKaradenizSerender3D(group, hc.cx - hc.w * 0.44, hc.h + 0.1, hc.cz + 3.2);
      }
      if (hc.mosque) {
        createHillsideMinaretMosque3D(group, hc.cx + (hc.cx < 0 ? -hc.w * 0.36 : hc.w * 0.36), hc.h + 0.12, hc.cz - 10.5);
      }
    });
  }

  // =========================================================================
  // TEK DEV 2×5 ŞEHİR BULVARI ZEMİNİ, OTOYOLLAR, BAĞLANTI CADDELERİ & PEYZAJ
  // =========================================================================
  function buildUnifiedWorldBase() {
    const group = worldBaseGroup;
    roadMaterials = [];
    // Doğal Gerçekçi Çayır & Toprak Zemin (Kıyı çizgisi z=+82'de biter, denizin altına taşmaz -> sıfır z-fighting!)
    const grassTex = createNoiseTexture("#3a5933", "rgba(180,205,130,0.06)", "rgba(25,38,18,0.1)", 96, 78, "world_grass_2x5");
    mainTerrainMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95, metalness: 0.02 });
    const terrain = new THREE.Mesh(new THREE.PlaneGeometry(1440, 1080), mainTerrainMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.set(0, -0.12, -458);
    terrain.receiveShadow = true;
    group.add(terrain);

    // İki Kesintisiz Ana Bulvar (Gerçekçi Granüllü Mat Kömür Asfalt & Tek InstancedMesh Şerit Çizgisi!)
    const roadTex = createNoiseTexture("#2b2f36", "rgba(255,255,255,0.06)", "rgba(0,0,0,0.24)", 56, 2, "world_blvd_asphalt");
    const roadBump = createLinearBumpTexture("asphalt", 56, 2, "blvd_asphalt_bump_v40");
    const mainRoadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      bumpMap: roadBump,
      bumpScale: 0.06,
      roughness: 0.88,
      metalness: 0.06
    });
    roadMaterials.push(mainRoadMat);
    const dashMat = getMat("#e5e7eb", { rough: 0.52, shadow: false });
    const curbMat = getMat("#9ca3af", { rough: 0.85, shadow: false });
    const roadDashSpecs = [];
    const pushDash = (px, py, pz, sx, sz) => {
      roadDashSpecs.push(px, py, pz, sx, sz);
    };
    // Kavşak ve tesis giriş aralıkları: bordürler ve sarı kenar çizgileri hiçbir kavşağı veya protokol/mahalle yolunu kesmez!
    const curbSegsMain = [
      [-257, -203], [-189, -147], [-133, -91], [-77, -36], [-20, 20],
      [36, 77], [91, 133], [147, 189], [203, 257]
    ];
    const curbSegsNorthSide = [
      [-327, -267], [-257, -203], [-189, -166], [-157, -130], [-118, -101], [-77, -54.5],
      [-45.5, -36], [-20, -4.5], [4.5, 20], [36, 43.5], [52.5, 77],
      [101, 158], [167, 189], [203, 257], [267, 327]
    ];
    const curbSegsNorthSouthSide = [
      [-327, -267], ...curbSegsMain, [267, 327]
    ];
    [-63, 9].forEach((rz) => {
      // rz=9 tam ±262 Irmak Kordon Bulvarına kenetlenir; rz=-63 ise ±391 dış mahalle çevre caddelerine kadar uzanır!
      const rSpan = rz === 9 ? 529.8 : 784.0;
      const road = new THREE.Mesh(getBoxGeo(rSpan, 0.18, 7.8), mainRoadMat);
      road.position.set(0, -0.02, rz);
      road.receiveShadow = true;
      group.add(road);

      const segsN = rz === -63 ? curbSegsNorthSide : curbSegsMain;
      const segsS = rz === -63 ? curbSegsNorthSouthSide : curbSegsMain;
      segsN.forEach(([x1, x2]) => {
        const segLen = x2 - x1;
        const cx = (x1 + x2) * 0.5;
        const curbN = new THREE.Mesh(getBoxGeo(segLen, 0.22, 0.32), curbMat);
        curbN.position.set(cx, 0.04, rz - 4.05);
        const e1 = box(segLen, 0.04, 0.14, "#eab308", { shadow: false });
        e1.position.set(cx, 0.08, rz - 3.5);
        group.add(curbN, e1);
      });
      segsS.forEach(([x1, x2]) => {
        const segLen = x2 - x1;
        const cx = (x1 + x2) * 0.5;
        const curbS = new THREE.Mesh(getBoxGeo(segLen, 0.22, 0.32), curbMat);
        curbS.position.set(cx, 0.04, rz + 4.05);
        const e2 = box(segLen, 0.04, 0.14, "#eab308", { shadow: false });
        e2.position.set(cx, 0.08, rz + 3.5);
        group.add(curbS, e2);
      });

      const dashLim = rz === 9 ? 252 : 382;
      for (let dx = -dashLim; dx <= dashLim; dx += 6.0) {
        if (Math.abs(Math.abs(dx) - 244) < 11) continue;
        if ([-388, -358, -332, -292, -262, -196, -161.5, -140, -96, -84, -50, -28, 0, 28, 48, 84, 96, 140, 162.5, 196, 262, 292, 332, 358, 388].some((ax) => Math.abs(dx - ax) < 7.5)) continue;
        pushDash(dx, 0.08, rz, 2.8, 0.24);
      }

      if (rz === -63) {
        [-144, -14, 14, 132].forEach((rx) => {
          const rail = box(16, 0.34, 0.18, "#cbd5e1", { metal: 0.72, rough: 0.28, shadow: false });
          rail.position.set(rx, 0.55, rz - 4.1);
          group.add(rail);
        });
      }
    });

    // Güney Sahil Kordon Yolu (Batı -392'den Doğu +392'ye kadar her iki ırmak köprüsünü ve sahil mahallelerini geçerek kesintisiz uzanır!)
    const southRoad = new THREE.Mesh(getBoxGeo(784, 0.16, 5.4), mainRoadMat);
    southRoad.position.set(0, -0.03, 73.5);
    southRoad.receiveShadow = true;
    group.add(southRoad);
    for (let sx = -382; sx <= 382; sx += 9.0) {
      if (Math.abs(Math.abs(sx) - 244) < 13 || Math.abs(Math.abs(sx) - 84) < 7 || Math.abs(sx) < 8) continue;
      pushDash(sx, 0.06, 73.5, 3.2, 0.22);
    }

    // 8 Dikey Bağlantı Caddesi (Doğal Mat Granüllü Asfalt — Kuzey Bulvar -63'ten Sahil Kordonu +73.5'a tam birleşir!)
    const aveTex = createNoiseTexture("#30343c", "rgba(255,255,255,0.05)", "rgba(0,0,0,0.22)", 2, 22, "world_ave_asphalt");
    const aveBump = createLinearBumpTexture("asphalt", 2, 22, "ave_asphalt_bump_v40");
    const aveRoadMat = new THREE.MeshStandardMaterial({
      map: aveTex,
      bumpMap: aveBump,
      bumpScale: 0.06,
      roughness: 0.88,
      metalness: 0.06
    });
    roadMaterials.push(aveRoadMat);
    [-196, -140, -84, -28, 28, 84, 140, 196].forEach((ax) => {
      const ave = new THREE.Mesh(getBoxGeo(5.4, 0.15, 140), aveRoadMat);
      ave.position.set(ax, -0.035, 5.25);
      ave.receiveShadow = true;
      group.add(ave);

      for (let dz = -52; dz <= 64; dz += 7.5) {
        if (Math.abs(dz - 9) < 8.5) continue;
        pushDash(ax, 0.06, dz, 0.22, 2.6);
      }
    });

    // Kuzey Malikane, 15-16. Zirve Arazileri, Taksi Terminali & Mahalle / Kampüs / Sağlık Tam Bağlantı Ağı!
    const addCityRoadSeg = (cx, cz, w, d, isX, withDashes = true) => {
      const seg = new THREE.Mesh(getBoxGeo(w, 0.15, d), aveRoadMat);
      seg.position.set(cx, -0.025, cz);
      seg.receiveShadow = true;
      group.add(seg);
      if (withDashes) {
        const len = isX ? w : d;
        for (let t = -len / 2 + 5.5; t <= len / 2 - 5.5; t += 8.5) {
          pushDash(isX ? cx + t : cx, 0.058, isX ? cz : cz + t, isX ? 2.6 : 0.2, isX ? 0.2 : 2.6);
        }
      }
    };

    // 1) Malikane Tepesi & 15-16. Zirve Arazileri Panoramik Yokuş Yolları + Düz Bulvar Kavşak Geçişi
    [-96, 0, 96].forEach((hx) => {
      const hillRoad = new THREE.Mesh(getBoxGeo(6.8, 0.22, 28.5), aveRoadMat);
      hillRoad.position.set(hx, hx === 0 ? 1.42 : 0.02, -77.2);
      if (hx === 0) hillRoad.rotation.x = 0.11;
      group.add(hillRoad);
      // Kuzey bulvara (-63) sıfır boşluklu düz asfalt kavşak ağzı
      addCityRoadSeg(hx, -65.2, 7.6, 5.2, false, false);
    });
    // İlçe Belediyesi (-50), Büyükşehir (+48) ve Taksi Terminali (-124) Bulvar Bağlantı Ağızları
    addCityRoadSeg(-50, -65.4, 6.2, 5.4, false, false);
    addCityRoadSeg(48, -65.4, 7.6, 5.4, false, false);
    addCityRoadSeg(-124, -66.6, 7.2, 5.6, false, false);

    // 2) Bahçelievler (Batı) & Çamlık (Doğu) Konut Mahalleleri, Ring Durakları, Sağlık & Kampüs Çevre Yolu!
    addCityRoadSeg(-161.5, -86.0, 5.0, 46.8, false, true); // Kuzey Bulvar (-63) -> Bahçelievler (-108.5)
    addCityRoadSeg(162.5, -86.0, 5.0, 46.8, false, true);  // Kuzey Bulvar (-63) -> Çamlık (-108.5)
    addCityRoadSeg(-159.0, -94.0, 74.5, 4.8, true, true);  // Batı Vadi Otoyolu (-196) -> Oto Sanayi, 112 Sağlık & Batı Ring Durağı
    addCityRoadSeg(159.0, -94.0, 74.5, 4.8, true, true);   // Doğu Vadi Otoyolu (+196) -> EV İstasyon, Öğrenci Yurdu & Doğu Ring Durağı

    // 3) Batı (Otogar, Emniyet, İtfaiye, Akaryakıt) & Doğu (Oto Galeri, Merkez Camii, Çarşı Esnafı) Asfalt Giriş Kolları!
    addCityRoadSeg(-209.0, -84.0, 26.5, 5.2, true, false); // Batı Yan Akaryakıt (-222, -84) -> x=-196
    addCityRoadSeg(-206.5, -33.5, 21.5, 16.5, true, false);// Şehir Otogarı (-216, -38) geniş otobüs giriş-çıkış meydanı -> x=-196
    addCityRoadSeg(-206.0, 27.0, 20.5, 5.6, true, false);  // Emniyet Müdürlüğü (-216, 26) -> x=-196
    addCityRoadSeg(-206.0, 49.0, 20.5, 5.6, true, false);  // İtfaiye Dairesi (-216, 48) -> x=-196
    addCityRoadSeg(-204.8, 38.0, 5.2, 26.5, false, false); // Emniyet — İtfaiye arası acil çıkış servis yolu

    addCityRoadSeg(206.5, -84.0, 21.5, 5.4, true, false);  // Patron Oto Galeri (+216, -84) -> x=+196
    addCityRoadSeg(205.5, -35.0, 19.5, 6.2, true, false);  // Merkez Camii (+216, -38) -> x=+196
    addCityRoadSeg(205.5, -12.0, 19.5, 4.8, true, false);  // Şehir Parkı (+216, -12) -> x=+196
    addCityRoadSeg(206.0, 26.0, 20.5, 5.4, true, false);   // Kapalı Çarşı (+216, 26) -> x=+196
    addCityRoadSeg(206.0, 46.0, 20.5, 5.0, true, false);   // Taş Fırın (+216, 46) -> x=+196
    addCityRoadSeg(206.0, 64.0, 20.5, 5.0, true, false);   // Kuyumcular (+216, 64) -> x=+196
    addCityRoadSeg(205.2, 45.0, 5.2, 43.0, false, true);   // Doğu Çarşı & Esnaf Servis Caddesi (z=+24..+66)

    // Güney Altın Kumsal + Sahil Kordonu + Foto-Gerçekçi Dalgalanan Yansımalı Karadeniz!
    [
      [-430, -255], [-233, -7.5], [7.5, 233], [255, 430]
    ].forEach(([x1, x2]) => {
      const pSeg = box(x2 - x1, 0.22, 2.8, "#e2e8f0", { rough: 0.65, shadow: false });
      pSeg.position.set((x1 + x2) / 2, 0.05, 77.6);
      group.add(pSeg);
    });
    [
      [-700, -254], [-234, 234], [254, 700]
    ].forEach(([x1, x2]) => {
      const bSeg = box(x2 - x1, 0.1, 6.2, "#fde68a", { rough: 0.92, shadow: false });
      bSeg.position.set((x1 + x2) / 2, 0.01, 81.4);
      group.add(bSeg);
    });

    const seaTex = createNoiseTexture("#0369a1", "rgba(186,230,253,0.18)", "rgba(2,56,94,0.34)", 52, 28, "world_sea_v40");
    const seaBump = createLinearBumpTexture("water", 42, 22, "sea_water_bump_v40");
    seaWaterMat = new THREE.MeshStandardMaterial({
      map: seaTex,
      bumpMap: seaBump,
      bumpScale: 0.28,
      color: new THREE.Color("#0474b0"),
      emissive: new THREE.Color("#022c4a"),
      emissiveIntensity: 0.08,
      roughness: 0.07,
      metalness: 0.34,
      envMapIntensity: 1.45
    });
    const seaMesh = new THREE.Mesh(new THREE.PlaneGeometry(1600, 560), seaWaterMat);
    seaMesh.rotation.x = -Math.PI / 2;
    seaMesh.position.set(0, -0.06, 362);
    group.add(seaMesh);

    // 🛣️ İLÇELER ARASI KESİNTİSİZ BÖLGESEL DUBLE OTOYOLLAR (11 İlçenin Tamamı & Tüm 16 Irmak Köprüsü Sıfır Kopuklukla Bağlı!)
    const buildInterDistrictRoad = (cx, cz, w, d, isX) => {
      const r = new THREE.Mesh(getBoxGeo(w, 0.14, d), mainRoadMat);
      r.position.set(cx, -0.035, cz);
      r.receiveShadow = true;
      group.add(r);
      const len = isX ? w : d;
      for (let t = -len / 2 + 7; t <= len / 2 - 7; t += 12) {
        const px = isX ? cx + t : cx;
        const pz = isX ? cz : cz + t;
        if (isX && (Math.abs(Math.abs(px) - 244) < 12 || Math.abs(Math.abs(px) - 262) < 6 || Math.abs(Math.abs(px) - 196) < 6)) continue;
        if (!isX && [73.5, 9, -63, -112, -172, -238, -312, -376].some((bz) => Math.abs(pz - bz) < 6.5)) continue;
        pushDash(px, 0.045, pz, isX ? 3.8 : 0.24, isX ? 0.24 : 3.8);
      }
    };
    // 1) Ana Kuzey-Güney Vadi Ekspres Otoyolları (x = ±196, z = -376 .. -63; 6 tünelden geçer)
    buildInterDistrictRoad(-196, -219.5, 6.2, 315, false);
    buildInterDistrictRoad(196, -219.5, 6.2, 315, false);
    // 2) Batı & Doğu Irmak Kordon Otoyolları (x = ±262, z = +73.5 Sahil Yolundan z = -376 Kuzey Zirve'ye KESİNTİSİZ uzanır — 16 köprünün tamamını bağlar!)
    buildInterDistrictRoad(-262, -151.4, 5.8, 455.2, false);
    buildInterDistrictRoad(262, -151.4, 5.8, 455.2, false);
    // 3) Sahil İlçeleri (city2 & city7: ±332, +22) Güney Giriş Takı + Irmak Kordon (z=22) Bağlantıları
    buildInterDistrictRoad(-332, 65.0, 5.8, 18, false);
    buildInterDistrictRoad(332, 65.0, 5.8, 18, false);
    buildInterDistrictRoad(-266.0, 22.0, 13.8, 6.2, true);
    buildInterDistrictRoad(266.0, 22.0, 13.8, 6.2, true);
    // 4) Enerji (city8: -332, -112) & Ticaret (city9: +332, -112) Köprü Bulvarı + Güney Giriş Takı (z=-63 -> -77) Bağlantıları!
    buildInterDistrictRoad(-233.5, -112, 79, 6.2, true);
    buildInterDistrictRoad(233.5, -112, 79, 6.2, true);
    buildInterDistrictRoad(-332, -70.0, 5.8, 16, false);
    buildInterDistrictRoad(332, -70.0, 5.8, 16, false);
    // 5) Orta Vadi & Tünel Ekspres Otoyolu (z = -172, tam ±391 dış mahallelere uzanır ve Fındık/Sanayi Güney Giriş Takına bağlanır!)
    buildInterDistrictRoad(0, -172, 784.0, 6.4, true);
    buildInterDistrictRoad(-332, -187.5, 5.8, 33, false);
    buildInterDistrictRoad(332, -187.5, 5.8, 33, false);
    // 6) Fındık (city4: -332, -238) — Yenişehir (city10: 0, -238) — Sanayi (city3: +332, -238) Düz Hat Otoyolu!
    buildInterDistrictRoad(-166.5, -238, 211, 6.4, true);
    buildInterDistrictRoad(166.5, -238, 211, 6.4, true);
    buildInterDistrictRoad(0, -187.5, 5.8, 33, false);
    // 7) Yayla Geçidi Otoyolu (z = -312, tam ±391 dış mahallelere uzanır ve Kampüs/Yayla + Termal Güney Giriş Takına bağlanır!)
    buildInterDistrictRoad(0, -312, 784.0, 6.2, true);
    buildInterDistrictRoad(-332, -326.5, 5.8, 31, false);
    buildInterDistrictRoad(332, -326.5, 5.8, 31, false);
    buildInterDistrictRoad(0, -326.5, 5.8, 31, false);
    // 8) Kampüs (city6: -332, -376) — Termal (city5: 0, -376) — Yayla (city1: +332, -376) Kuzey Zirve Otoyolu!
    buildInterDistrictRoad(-166.5, -376, 211, 6.4, true);
    buildInterDistrictRoad(166.5, -376, 211, 6.4, true);

    // v43.3 — Haritadaki Tüm Boş Yeşil Alanlara Bağlantılı Mahalle Sokakları, Evler, Apartmanlar & Parklar (~10 Draw Call!)
    const extraNbLampSpecs = [];
    buildProvinceNeighborhoods3D(group, aveRoadMat, pushDash, extraNbLampSpecs);

    // v43.1 + v43.3 — Tüm Şehir Caddeleri, Sahil Kordonu & Mahalle Sokak Lambaları (4 Draw Call, 0 PointLight!)
    buildCityStreetLampNetwork3D(group, extraNbLampSpecs);

    // v40.0 — Tüm ~560 yol şerit çizgisini TEK InstancedMesh'te birleştir (~560 draw call -> 1!)
    const dashCount = roadDashSpecs.length / 5;
    if (dashCount > 0 && THREE.InstancedMesh) {
      const dashInst = new THREE.InstancedMesh(getBoxGeo(1, 0.04, 1), dashMat, dashCount);
      dashInst.castShadow = false;
      dashInst.receiveShadow = false;
      const dObj = new THREE.Object3D();
      for (let di = 0; di < dashCount; di++) {
        const o = di * 5;
        dObj.position.set(roadDashSpecs[o], roadDashSpecs[o + 1], roadDashSpecs[o + 2]);
        dObj.scale.set(roadDashSpecs[o + 3], 1, roadDashSpecs[o + 4]);
        dObj.updateMatrix();
        dashInst.setMatrixAt(di, dObj.matrix);
      }
      dashInst.instanceMatrix.needsUpdate = true;
      group.add(dashInst);
    }

    // 🌊🛣️🚇 v35.1 GERÇEKÇİ KARADENİZ ŞEHİR COĞRAFYASI
    buildRealisticKaradenizGeography(group);

    // 🗺️ 10 KOMŞU İLÇE VE 80 ARSANIN 3B SAHNE GRUBU
    provinceDistrictsGroup = new THREE.Group();
    group.add(provinceDistrictsGroup);

    // 🚄 3D Hızlı Tramvay Ray Hattı & Merkez Cam İstasyon (Açılınca Görünür!)
    tramTrackGroup = new THREE.Group();
    const gravel = box(430, 0.12, 3.2, "#475569", { rough: 0.9, shadow: false });
    gravel.position.set(0, 0.04, -1.5);
    const rail1 = box(430, 0.08, 0.14, "#cbd5e1", { metal: 0.85, rough: 0.2, shadow: false });
    rail1.position.set(0, 0.12, -2.25);
    const rail2 = box(430, 0.08, 0.14, "#cbd5e1", { metal: 0.85, rough: 0.2, shadow: false });
    rail2.position.set(0, 0.12, -0.75);
    const stPlat = box(16, 0.32, 4.4, "#e2e8f0", { rough: 0.45 });
    stPlat.position.set(0, 0.18, -1.5);
    const stCanopy = box(14.5, 0.22, 4.0, "#38bdf8", { emissive: "#0284c7", emInt: 0.65, metal: 0.7, op: 0.85 });
    stCanopy.position.set(0, 3.1, -1.5);
    tramTrackGroup.add(gravel, rail1, rail2, stPlat, stCanopy);
    tramTrackGroup.visible = false;
    group.add(tramTrackGroup);

    // 🏫 Kalıcı Şehir Eserleri Grubu
    monumentsGroup = new THREE.Group();
    group.add(monumentsGroup);

    // Orta Refüj, Kuzey Orman & Güney Palmiyeli Sahil Kordonu (Palmiyeler bisiklet yolunun dışına z=75.6'ya alındı!)
    const altTints = ["#16a34a", "#15803d", "#65a30d", "#eab308"];
    const bushCols = ["#f43f5e", "#facc15", "#c084fc", "#fb923c"];
    for (let tx = -212; tx <= 212; tx += 15) {
      const idx = Math.abs(Math.round(tx));
      const clearNorthDriveway =
        Math.abs(tx) > 40 &&
        Math.abs(tx - -50) > 8 &&
        Math.abs(tx - 48) > 9 &&
        Math.abs(tx - -124) > 9 &&
        Math.abs(tx - -161.5) > 7 &&
        Math.abs(tx - 162.5) > 7 &&
        Math.abs(Math.abs(tx) - 96) > 24 &&
        Math.abs(Math.abs(tx) - 196) > 8;
      if (clearNorthDriveway) {
        group.add(idx % 3 === 0 ? createBroadleafTree(tx, -72.5, 1.15, altTints[idx % 4]) : createPineTree(tx, -72.5, 1.15));
      }
      if (Math.abs(tx) > 46 && Math.abs(Math.abs(tx) - 150) > 12 && Math.abs(Math.abs(tx) - 84) > 8) {
        group.add(createPalmTree(tx, 75.6, 0.94));
      }
      const nearAve = [-196, -140, -84, -28, 28, 84, 140, 196].some((ax) => Math.abs(tx - ax) < 6.0);
      if (!nearAve && Math.abs(tx) > 12) {
        group.add(createFlowerBush(tx, 2.2, bushCols[idx % 4]));
      }
    }

    // Kuzey Otoyol Kenarı Merkez Taksi & Dolmuş Terminali Platformu
    const taxiPad = box(10.5, 0.2, 7.5, "#334155", { rough: 0.8, shadow: false });
    taxiPad.position.set(-124, 0.08, -70);
    const taxiBooth = box(4.2, 2.5, 3.4, "#facc15", { rough: 0.45 });
    taxiBooth.position.set(-124, 1.35, -70.5);
    addDetailedRoof(group, -124, 2.68, -70.5, 4.4, 3.6, "#0f172a", "#fde047", "TAKSİ", "#ca8a04");
    group.add(taxiPad, taxiBooth);

    // =========================================================================
    // 🕌🏛️ v34.0 — 1. MERKEZ İLÇE KURULU MEYDAN, CAMİ, KAMU, ÇARŞI & SANAYİ DOKUSU!
    // =========================================================================
    placeSPBuilding(group, worldBaseGroup, "mosque",  216, 0, -38, { scale: 1.28 });
    placeParkedVehicle(group, worldBaseGroup, "cenaze", "#065f46", 205.5, 0.08, -30.5, Math.PI * 0.5);
    placeSPBuilding(group, worldBaseGroup, "park",    216, 0, -12, { scale: 1.08 });
    placeSPBuilding(group, worldBaseGroup, "bazaar",  216, 0,  26, { scale: 1.12 });
    placeParkedVehicle(group, worldBaseGroup, "zabita", "#1d4ed8", 205.0, 0.08, 26.5, -Math.PI * 0.5);
    placeSPBuilding(group, worldBaseGroup, "bakery",  216, 0,  46, { scale: 1.05 });
    placeSPBuilding(group, worldBaseGroup, "jewelry", 216, 0,  64, { scale: 1.05 });

    // Batı Kamu & Oto Sanayi Aksı (x = ±196 Vadi Ekspres Otoyollarına %100 Açık Mesafede!)
    placeSPBuilding(group, worldBaseGroup, "police_hq",        -216, 0,  26, { scale: 1.18 });
    placeParkedVehicle(group, worldBaseGroup, "police_car",    "#1d4ed8", -204.5, 0.08, 28.0, Math.PI * 0.5);
    placeSPBuilding(group, worldBaseGroup, "fire_station",     -216, 0,  48, { scale: 1.18 });
    placeParkedVehicle(group, worldBaseGroup, "fire",          "#dc2626", -204.5, 0.08, 50.0, Math.PI * 0.5);
    placeSPBuilding(group, worldBaseGroup, "fuel_station_sub", -222, 0, -84, { scale: 1.02 });
    placeSPBuilding(group, worldBaseGroup, "car_wash_bldg",    -176, 0, -84, { scale: 1.02 });
    placeSPBuilding(group, worldBaseGroup, "auto_repair",      -176, 0, -106, { scale: 1.02 });
    placeSPBuilding(group, worldBaseGroup, "ev_station",        174, 0, -84, { scale: 1.04 });
    placeSPBuilding(group, worldBaseGroup, "autofactory",       216, 0, -84, { scale: 1.08, noBasePad: false, signText: "PATRON OTO GALERİ" });

    // İl Sınırlarını Çevreleyen Kuzey Yayla Sıradağları & Ufuk Zirveleri (Hiçbir İlçeye Değmez!)
    [
      [-340, -478, 52, 22], [-170, -482, 58, 25], [0, -488, 64, 28], [170, -482, 58, 25], [340, -478, 52, 22],
      [-465, -320, 46, 18], [465, -320, 46, 18], [-465, -160, 44, 16], [465, -160, 44, 16], [-465, -20, 38, 13], [465, -20, 38, 13]
    ].forEach(([hx, hz, hr, hh]) => {
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(hr, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        getMat("#1b5130", { rough: 0.95, shadow: false })
      );
      hill.scale.set(1.35, hh / hr, 1.0);
      hill.position.set(hx, -0.25, hz);
      group.add(hill);
    });
  }

  // =========================================================================
  // 🗺️ v33.0 — 10 KOMŞU İLÇE, KİLİT TOTEMLERİ & 30 İLÇEYE ÖZEL 3B TESİS MİMARİSİ
  // =========================================================================
  function buildSingleSubPlot3D(parentGrp, cDef, pDef, pSt, windList) {
    const px = pDef.dx;
    const pz = pDef.dz;
    const pw = 24;
    const pd = 22;

    // 1) Arsa Henüz Satın Alınmamışsa: Satılık Arsa veya Rakip Patron Binası!
    if (!pSt.owned) {
      if (pSt.rivalOwner) {
        const rPad = box(pw, 0.22, pd, "#27272a", { rough: 0.85, shadow: false });
        rPad.position.set(px, 0.1, pz);
        const rBody = box(14.5, 8.2, 12.5, "#3f131b", { rough: 0.55 });
        rBody.position.set(px, 4.2, pz);
        const rCrown = box(15.2, 0.45, 13.2, "#ef4444", { emissive: "#dc2626", emInt: 0.9, shadow: false });
        rCrown.position.set(px, 8.45, pz);
        parentGrp.add(rPad, rBody, rCrown);
        addDetailedRoof(parentGrp, px, 8.75, pz, 14.5, 12.5, "#18181b", "#facc15", "RAKİP", "#7f1d1d");
      } else {
        const fPad = box(pw, 0.16, pd, "#2d5434", { rough: 0.92, shadow: false });
        fPad.position.set(px, 0.08, pz);
        const border = box(pw - 1.2, 0.12, pd - 1.2, "#fde047", { op: 0.26, shadow: false });
        border.position.set(px, 0.17, pz);
        const post = cyl(0.18, 0.22, 3.6, 6, "#f8fafc", { shadow: false });
        post.position.set(px, 1.8, pz);
        const board = box(6.8, 1.8, 0.35, "#16a34a", { emissive: "#15803d", emInt: 0.5, shadow: false });
        board.position.set(px, 3.4, pz);
        parentGrp.add(fPad, border, post, board);
      }
      return;
    }

    // 2) Arsa Satın Alınmış Ama Henüz Yapı Seçilmemişse: Hazır İnşaat Temeli!
    if (!pSt.builtKey) {
      const cPad = box(pw, 0.24, pd, "#475569", { rough: 0.82, shadow: false });
      cPad.position.set(px, 0.12, pz);
      const slab = box(16, 0.35, 14, "#94a3b8", { rough: 0.7, shadow: false });
      slab.position.set(px, 0.32, pz);
      const miniMast = box(0.7, 8.5, 0.7, "#facc15", { metal: 0.35, shadow: false });
      miniMast.position.set(px - 5.5, 4.4, pz - 4.5);
      const miniBoom = box(9.5, 0.5, 0.5, "#eab308", { shadow: false });
      miniBoom.position.set(px - 1.5, 8.6, pz - 4.5);
      parentGrp.add(cPad, slab, miniMast, miniBoom);
      return;
    }

    // 3) İlçeye Özel 3B Yapı İnşa Edilmiş! (9 Farklı Mimari Tarz + Sv.1..5 Yükseklik!)
    const bDef =
      window.MetropolisV28 && window.MetropolisV28.findDistrictBuildDef
        ? window.MetropolisV28.findDistrictBuildDef(cDef, pSt.builtKey)
        : { name: "TESİS", col: "#1e3a8a", acc: "#38bdf8", style: "tower" };
    const lvl = Math.max(1, Math.min(5, pSt.lvl || 1));
    const col = bDef.col || "#1e293b";
    const acc = bDef.acc || "#38bdf8";
    const style = bDef.style || "tower";

    const lotPad = box(pw, 0.22, pd, "#334155", { rough: 0.82, shadow: false });
    lotPad.position.set(px, 0.11, pz);
    parentGrp.add(lotPad);

    // v34.0 — Komşu İlçelerdeki 30 Özel Yapının Özel 3B Modellerle Eşleştirilmesi!
    const DISTRICT_SP_MAP = {
      yayla_bungalov:  "villa",
      alabalik_tesis:  "cafe_restaurant",
      cam_mandira:     "bakery",
      yat_tersane:     "auto_repair",
      balik_soguk:     "fish_restaurant",
      marina_otel:     "hotel",
      celik_dokum:     "factory",
      oto_yansanayi:   "auto_repair",
      gumruk_antrepo:  "factory",
      findik_entegre:  "factory",
      meyve_cay:       "supermarket",
      tarim_silo:      "factory",
      kaplica_otel:    "hotel",
      kaynak_su:       "factory",
      dag_kayak:       "villa",
      yazilim_kule:    "plaza",
      ozel_kampus:     "university",
      espor_arena:     "convention",
      sahil_tatilkoyu: "villa",
      dev_aquapark:    "aquapark",
      yazlik_villa:    "villa",
      ruzgar_tarlasi:  "powerplant",
      gunes_santrali:  "powerplant",
      dolum_terminali: "fuel_station_sub",
      finans_merkezi:  "banktower",
      fuar_kongre:     "convention",
      toptanci_sitesi: "bazaar",
      ikiz_gokdelen:   "mixedtower",
      hizli_tren_gari: "otogar",
      sehir_hastanesi: "hospital",
      istasyon_avm:    "fuel_station_sub",
      grand_otel:      "hotel",
      fabrika_liman:   "factory",
      karma_kule:      "mixedtower"
    };
    const mappedSPKey = DISTRICT_SP_MAP[pSt.builtKey];
    if (mappedSPKey && window.CustomModels3D && window.CustomModels3D.hasBuilding(mappedSPKey)) {
      const spPlaced = placeSPBuilding(parentGrp, parentGrp, mappedSPKey, px, 0.22, pz, {
        scale: 1.05,
        heightMult: 1 + (lvl - 1) * 0.14,
        noBasePad: true,
        noTrees: true,
        noLamp: true,
        signText: (bDef.name || "TESİS").toUpperCase()
      });
      if (spPlaced) return;
    }

    if (style === "resort") {
      // Yayla Bungalov Köyü / Sahil Tatil Köyü / Yazlık Villa / Dağ Tesisi
      const pool = box(9.5, 0.18, 6.2, "#38bdf8", { emissive: "#0284c7", emInt: 0.65, shadow: false });
      pool.position.set(px, 0.24, pz + 3.8);
      parentGrp.add(pool);
      const cabinCount = Math.min(4, 2 + Math.floor(lvl / 2));
      const offsets = [[-6.2, -4.2], [6.2, -4.2], [-6.2, 3.6], [6.2, 3.6]];
      for (let ci = 0; ci < cabinCount; ci++) {
        const [ox, oz] = offsets[ci];
        if (ci >= 2 && Math.abs(ox) < 4) continue;
        const cabH = 2.6 + lvl * 0.35;
        const cab = box(5.8, cabH, 5.4, col, { rough: 0.68 });
        cab.position.set(px + ox, cabH / 2 + 0.2, pz + oz);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(4.6, 2.4, 4), getMat(acc, { rough: 0.55 }));
        roof.rotation.y = Math.PI / 4;
        roof.position.set(px + ox, cabH + 1.35, pz + oz);
        parentGrp.add(cab, roof);
      }
      parentGrp.add(cDef.wz > -50 ? createPalmTree(px, pz - 6.5, 0.9) : createPineTree(px, pz - 6.5, 0.95));
    } else if (style === "silo") {
      // Çam Mandıra / Tahıl Siloları / Dolum Terminali
      const hall = box(10.5, 4.2 + lvl * 0.5, 11.5, col, { rough: 0.62 });
      hall.position.set(px - 4.5, (4.2 + lvl * 0.5) / 2 + 0.2, pz);
      parentGrp.add(hall);
      const siloH = 6.5 + lvl * 1.35;
      const coords = [[4.2, -4.2], [4.2, 4.2], [8.6, -4.2], [8.6, 4.2]];
      for (let si = 0; si < Math.min(4, 2 + Math.floor(lvl / 2)); si++) {
        const [sx, sz] = coords[si];
        const sMesh = cyl(2.1, 2.1, siloH, 12, "#cbd5e1", { metal: 0.6, rough: 0.28 });
        sMesh.position.set(px + sx, siloH / 2 + 0.2, pz + sz);
        const sCap = new THREE.Mesh(new THREE.ConeGeometry(2.25, 1.4, 12), getMat(acc, { metal: 0.45 }));
        sCap.position.set(px + sx, siloH + 0.85, pz + sz);
        parentGrp.add(sMesh, sCap);
      }
    } else if (style === "hangar") {
      // Yat Tersanesi / Otomotiv Yan Sanayi / Toptancı / Hızlı Tren Garı
      const hH = 4.6 + lvl * 0.75;
      const baseB = box(18.5, hH, 14.2, col, { rough: 0.52, metal: 0.25 });
      baseB.position.set(px, hH / 2 + 0.2, pz);
      const arch = cyl(7.2, 7.2, 18.6, 14, acc, { metal: 0.45, rough: 0.32 });
      arch.rotation.z = Math.PI / 2;
      arch.scale.set(0.38, 1, 1);
      arch.position.set(px, hH + 0.25, pz);
      const glassDoor = box(12.5, hH * 0.72, 0.35, "#bae6fd", { emissive: "#38bdf8", emInt: 0.55, shadow: false });
      glassDoor.position.set(px, hH * 0.38 + 0.2, pz + 7.15);
      parentGrp.add(baseB, arch, glassDoor);
    } else if (style === "factory") {
      // Fındık Entegre / Çelik Döküm / Balık Şoklama / Kaynak Suyu Fabrikası
      const fH = 5.0 + lvl * 0.8;
      const plant = box(16.5, fH, 13.5, col, { rough: 0.65 });
      plant.position.set(px - 1.5, fH / 2 + 0.2, pz);
      const stripe = box(16.9, 0.45, 13.9, acc, { emissive: acc, emInt: 0.75, shadow: false });
      stripe.position.set(px - 1.5, fH + 0.2, pz);
      const chH = fH + 4.8 + lvl * 0.7;
      const ch1 = cyl(0.85, 1.15, chH, 10, "#64748b", { rough: 0.7 });
      ch1.position.set(px + 6.8, chH / 2 + 0.2, pz - 3.6);
      const ch2 = cyl(0.85, 1.15, chH * 0.88, 10, "#64748b", { rough: 0.7 });
      ch2.position.set(px + 6.8, (chH * 0.88) / 2 + 0.2, pz + 3.6);
      const ring = cyl(0.92, 0.96, 0.9, 10, acc, { emissive: acc, emInt: 0.9, shadow: false });
      ring.position.set(px + 6.8, chH - 0.8, pz - 3.6);
      parentGrp.add(plant, stripe, ch1, ch2, ring);
    } else if (style === "dome") {
      // Kampüs / E-Spor Arenası / Fuar & Kongre Sarayı
      const podH = 3.4 + lvl * 0.45;
      const podium = box(18.2, podH, 15.2, col, { rough: 0.5 });
      podium.position.set(px, podH / 2 + 0.2, pz);
      const domeR = 6.8 + lvl * 0.35;
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(domeR, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        getMat(acc, { emissive: acc, emInt: 0.38, metal: 0.45, rough: 0.25 })
      );
      dome.position.set(px, podH + 0.15, pz);
      parentGrp.add(podium, dome);
    } else if (style === "wind") {
      // Dev Rüzgar Türbini Tarlası & Trafo
      const sub = box(7.5, 3.2, 6.5, col, { rough: 0.55 });
      sub.position.set(px, 1.8, pz + 5.2);
      parentGrp.add(sub);
      [-5.6, 5.6].forEach((tx) => {
        const mastH = 11.5 + lvl * 1.4;
        const mast = cyl(0.32, 0.62, mastH, 8, "#f8fafc", { metal: 0.35, rough: 0.3 });
        mast.position.set(px + tx, mastH / 2 + 0.2, pz - 2.2);
        const hub = new THREE.Group();
        hub.position.set(px + tx, mastH + 0.2, pz - 1.6);
        for (let bi = 0; bi < 3; bi++) {
          const bGrp = new THREE.Group();
          bGrp.rotation.z = (bi * Math.PI * 2) / 3;
          const blade = box(0.42, 5.4, 0.14, "#ffffff", { emissive: acc, emInt: 0.25, shadow: false });
          blade.position.y = 2.7;
          bGrp.add(blade);
          hub.add(bGrp);
        }
        parentGrp.add(mast, hub);
        if (windList) windList.push(hub);
      });
    } else if (style === "twin") {
      // İkiz Gökdelenler / Finans Kulesi
      const tH = 8.8 + lvl * 2.9;
      const winTex = createWindowFacadeTexture(col, "#0f172a", "#fde68a", 4, 4 + lvl, true);
      const tMat = new THREE.MeshStandardMaterial({
        map: winTex,
        emissive: new THREE.Color("#fde047"),
        emissiveMap: winTex,
        emissiveIntensity: 0.38,
        roughness: 0.28,
        metalness: 0.45
      });
      [-4.8, 4.8].forEach((tx) => {
        const tw = new THREE.Mesh(getBoxGeo(7.4, tH, 9.6), tMat);
        tw.position.set(px + tx, tH / 2 + 0.2, pz);
        tw.castShadow = true;
        const cr = box(7.8, 0.48, 10.0, acc, { emissive: acc, emInt: 1.0, shadow: false });
        cr.position.set(px + tx, tH + 0.35, pz);
        parentGrp.add(tw, cr);
      });
      const skyBridge = box(5.2, 1.5, 4.2, "#bae6fd", { emissive: acc, emInt: 0.65, shadow: false });
      skyBridge.position.set(px, tH * 0.62, pz);
      parentGrp.add(skyBridge);
    } else if (style === "low") {
      // Alabalık Restoran / Aquapark / Güneş Santrali / İlçe İstasyon & Çarşı
      const lH = 3.8 + lvl * 0.65;
      const mainB = box(16.8, lH, 11.2, col, { rough: 0.55 });
      mainB.position.set(px, lH / 2 + 0.2, pz - 1.8);
      const canopy = box(17.8, 0.45, 5.2, acc, { emissive: acc, emInt: 0.75, shadow: false });
      canopy.position.set(px, 3.2, pz + 5.2);
      parentGrp.add(mainB, canopy);
    } else {
      // "tower" — Marina Otel / Kaplıca Otel / Teknokent Kulesi / Şehir Hastanesi
      const twH = 7.4 + lvl * 2.6;
      const winTex = createWindowFacadeTexture(col, "#1e293b", "#fef08a", 5, 3 + lvl, true);
      const fMat = new THREE.MeshStandardMaterial({
        map: winTex,
        emissive: new THREE.Color("#fde047"),
        emissiveMap: winTex,
        emissiveIntensity: 0.34,
        roughness: 0.32,
        metalness: 0.35
      });
      const tower = new THREE.Mesh(getBoxGeo(13.2, twH, 11.8), fMat);
      tower.position.set(px, twH / 2 + 0.2, pz);
      tower.castShadow = true;
      const crown = box(13.8, 0.5, 12.4, acc, { emissive: acc, emInt: 0.95, shadow: false });
      crown.position.set(px, twH + 0.35, pz);
      parentGrp.add(tower, crown);
    }
  }

  function rebuildSingleDistrict3D(cDef, st, canUnlockNow) {
    if (!provinceDistrictsGroup) return;
    let dGrp = districtGroups[cDef.id];
    if (!dGrp) {
      dGrp = new THREE.Group();
      dGrp.position.set(cDef.wx, 0, cDef.wz);
      provinceDistrictsGroup.add(dGrp);
      districtGroups[cDef.id] = dGrp;
    }
    clearGroup(dGrp);
    districtWindRotors[cDef.id] = [];
    districtUnlockHalos[cDef.id] = null;

    const unlocked = !!(st && st.unlocked);
    const padColor = unlocked ? cDef.padCol || "#1e293b" : "#111827";
    const basePad = box(126, 0.24, 70, padColor, { rough: 0.92, shadow: false });
    basePad.position.set(0, 0.02, 0);
    dGrp.add(basePad);

    // İlçe Çerçeve Bordürü (Güney Giriş Takı ve Otoyol Girişlerinde Açık Kapılı!)
    const rimCol = unlocked ? "#38bdf8" : canUnlockNow ? "#facc15" : "#475569";
    const rimEm = canUnlockNow && !unlocked ? 1.1 : 0.3;
    const rimNL = box(59.6, 0.35, 0.9, rimCol, { emissive: rimCol, emInt: rimEm, shadow: false });
    rimNL.position.set(-33.7, 0.2, -35);
    const rimNR = box(59.6, 0.35, 0.9, rimCol, { emissive: rimCol, emInt: rimEm, shadow: false });
    rimNR.position.set(33.7, 0.2, -35);
    const rimSL = box(59.6, 0.35, 0.9, rimCol, { emissive: rimCol, emInt: rimEm, shadow: false });
    rimSL.position.set(-33.7, 0.2, 35);
    const rimSR = box(59.6, 0.35, 0.9, rimCol, { emissive: rimCol, emInt: rimEm, shadow: false });
    rimSR.position.set(33.7, 0.2, 35);
    dGrp.add(rimNL, rimNR, rimSL, rimSR);

    // İlçe İçi Tam Bağlı Ada Çevre Sokakları + Ana Bulvar + Güney Giriş Takı Caddesi (Çayıra Çıkan Kör Uç Yok!)
    const dRoadHex = unlocked ? "#27272a" : "#1e293b";
    const inRoad = box(126.4, 0.16, 6.4, dRoadHex, { rough: 0.9, shadow: false });
    inRoad.position.set(0, 0.14, 0);
    // Kuzey/Güney/Doğu/Batı Ada Çevre Sokakları -> cx=-30 ve cx=+30 sokaklarını kendi içinde tam halka olarak kapatır!
    const ringN = box(122.4, 0.15, 4.2, dRoadHex, { rough: 0.9, shadow: false });
    ringN.position.set(0, 0.135, -31.2);
    const ringS = box(122.4, 0.15, 4.2, dRoadHex, { rough: 0.9, shadow: false });
    ringS.position.set(0, 0.135, 31.2);
    const ringW = box(4.2, 0.15, 66.6, dRoadHex, { rough: 0.9, shadow: false });
    ringW.position.set(-59.2, 0.135, 0);
    const ringE = box(4.2, 0.15, 66.6, dRoadHex, { rough: 0.9, shadow: false });
    ringE.position.set(59.2, 0.135, 0);
    dGrp.add(inRoad, ringN, ringS, ringW, ringE);

    [[-34.5, 44], [34.5, 44]].forEach(([wx, ww]) => {
      const inWalkN = box(ww, 0.2, 1.15, unlocked ? "#cbd5e1" : "#334155", { rough: 0.78, shadow: false });
      inWalkN.position.set(wx, 0.15, -3.8);
      const inWalkS = box(ww, 0.2, 1.15, unlocked ? "#cbd5e1" : "#334155", { rough: 0.78, shadow: false });
      inWalkS.position.set(wx, 0.15, 3.8);
      dGrp.add(inWalkN, inWalkS);
    });
    [-30, 30].forEach((cx) => {
      const cross = box(4.6, 0.15, 62.6, dRoadHex, { rough: 0.9, shadow: false });
      cross.position.set(cx, 0.138, 0);
      dGrp.add(cross);
    });
    // Merkez protokol & giriş bulvarı: Kuzey Belediye Meydanından (-35) Güney İlçe Giriş Takı otoyoluna (+35.4) kesintisiz bağlanır!
    const centerBlvd = box(5.4, 0.155, 70.8, dRoadHex, { rough: 0.9, shadow: false });
    centerBlvd.position.set(0, 0.14, 0.2);
    dGrp.add(centerBlvd);

    // İlçe içi beyaz şerit çizgileri
    const dDashMat = getMat(unlocked ? "#e2e8f0" : "#64748b", { rough: 0.55, shadow: false });
    [-46, -15, 15, 46].forEach((dx) => {
      const dm = new THREE.Mesh(getBoxGeo(3.2, 0.03, 0.22), dDashMat);
      dm.position.set(dx, 0.23, 0);
      const dmN = new THREE.Mesh(getBoxGeo(2.8, 0.03, 0.18), dDashMat);
      dmN.position.set(dx, 0.22, -31.2);
      const dmS = new THREE.Mesh(getBoxGeo(2.8, 0.03, 0.18), dDashMat);
      dmS.position.set(dx, 0.22, 31.2);
      dGrp.add(dm, dmN, dmS);
    });
    [-18, 18].forEach((dz) => {
      [-30, 0, 30].forEach((cx) => {
        const vd = new THREE.Mesh(getBoxGeo(0.2, 0.03, 2.8), dDashMat);
        vd.position.set(cx, 0.225, dz);
        dGrp.add(vd);
      });
    });
    if (unlocked) {
      createRoundabout3D(dGrp, 0, 0, 2.55, cDef.wz > -40 ? "anchor" : "hazelnut", false);
      createZebraCrosswalk3D(dGrp, -8.2, 0, true, 4.6);
      createZebraCrosswalk3D(dGrp, 8.2, 0, true, 4.6);
      [-44, -18, 18, 44].forEach((lx) => {
        createDoubleBoulevardLamp3D(dGrp, lx, -4.1, false);
      });
    }

    // Doğal Coğrafi Etek: Sahil ilçelerine kumsal & küçük iskele, iç/yayla ilçelerine ilçe tabanına taşmayan taş teraslı yamaç mahallesi!
    if (cDef.wz > -40) {
      const coveSand = box(124, 0.12, 9.5, unlocked ? "#fde68a" : "#475569", { rough: 0.92, shadow: false });
      coveSand.position.set(0, 0.02, 40.2);
      dGrp.add(coveSand);
    } else {
      [-39, 39].forEach((hx, hIdx) => {
        const tWall = box(36, 1.6, 12, unlocked ? "#475569" : "#1e293b", { rough: 0.9, shadow: false });
        tWall.position.set(hx, 0.72, -43.5);
        const tTop = box(35.4, 0.2, 11.4, unlocked ? "#1f5a34" : "#1e293b", { rough: 0.94, shadow: false });
        tTop.position.set(hx, 1.56, -43.5);
        dGrp.add(tWall, tTop);
        if (unlocked) {
          createKaradenizHillHouse3D(dGrp, hx - 8.5, 1.66, -43.5, 2, hIdx === 0 ? "#fef3c7" : "#f8fafc", 0);
          createKaradenizHillHouse3D(dGrp, hx + 4.5, 1.66, -43.8, 3, "#ffedd5", 0);
          createKaradenizSerender3D(dGrp, hx + 13.5, 1.66, -43.2);
        }
      });
    }

    // İlçe Giriş Takı / Meydan Anıtı
    const archL = box(1.4, 6.8, 1.4, unlocked ? "#e2e8f0" : "#475569", { shadow: false });
    archL.position.set(-5.2, 3.5, 33.5);
    const archR = box(1.4, 6.8, 1.4, unlocked ? "#e2e8f0" : "#475569", { shadow: false });
    archR.position.set(5.2, 3.5, 33.5);
    const archTop = box(12.6, 1.5, 1.8, unlocked ? "#0284c7" : canUnlockNow ? "#ca8a04" : "#334155", {
      emissive: unlocked ? "#0ea5e9" : canUnlockNow ? "#facc15" : "#0f172a",
      emInt: unlocked || canUnlockNow ? 0.75 : 0.15,
      shadow: false
    });
    archTop.position.set(0, 7.1, 33.5);
    dGrp.add(archL, archR, archTop);

    // 🏛️ İLÇE BELEDİYE BİNASI MEYDANI (Her 10 Komşu İlçede Kuzey Bulvar Başında Halihazırda Kurulu!)
    const hallProtocol = !!(st && st.hallProtocol);
    const hallPlaza = box(28.5, 0.24, 17.5, unlocked ? "#cbd5e1" : "#1e293b", { rough: 0.65, shadow: false });
    hallPlaza.position.set(0, 0.08, -44.2);
    const hallRimCol = !unlocked ? "#475569" : hallProtocol ? "#facc15" : "#38bdf8";
    const hallRim = box(29.3, 0.3, 18.3, hallRimCol, {
      emissive: hallRimCol,
      emInt: !unlocked ? 0.15 : hallProtocol ? 0.9 : 0.4,
      shadow: false
    });
    hallRim.position.set(0, 0.04, -44.2);
    const hallDrive = box(5.4, 0.16, 8.5, unlocked ? "#27272a" : "#1e293b", { rough: 0.9, shadow: false });
    hallDrive.position.set(0, 0.14, -34.5);
    dGrp.add(hallRim, hallPlaza, hallDrive);

    const shortDistUpper = cDef.name.replace(" İlçesi", "").toUpperCase();
    if (!unlocked) {
      // Kilitli ilçede bile İlçe Belediye Binası silüeti kurulu durur!
      const silHall = box(15.5, 6.6, 8.2, "#1e293b", { op: 0.84, rough: 0.88, shadow: false });
      silHall.position.set(0, 3.45, -45.8);
      const silClock = box(3.2, 2.8, 2.8, "#334155", { op: 0.86, shadow: false });
      silClock.position.set(0, 8.1, -45.2);
      dGrp.add(silHall, silClock);
    } else {
      placeSPBuilding(dGrp, dGrp, "ilce_belediye", 0, 0.22, -46.2, {
        scale: 1.18,
        noBasePad: true,
        noTrees: true,
        signText: `T.C. ${shortDistUpper} BELEDİYESİ`
      });
      placeParkedVehicle(dGrp, dGrp, "official_sedan", "#0f172a", 8.0, 0.22, -39.2, Math.PI * 0.5);
      placeParkedVehicle(dGrp, dGrp, "zabita", "#1d4ed8", -8.0, 0.22, -39.2, -Math.PI * 0.5);
    }

    const subPlots = (window.MetropolisV28 && window.MetropolisV28.SUBCITY_PLOTS) || [];

    // 🔒 KİLİTLİ İLÇE GÖRÜNÜMÜ: Koyu Silüet Yapılar + Dev 3B Kilit / Kilit Açma Totemi!
    if (!unlocked) {
      subPlots.forEach((sp, idx) => {
        const shH = 4.2 + (idx % 3) * 2.1;
        const sil = box(15, shH, 13, "#1e293b", { op: 0.72, rough: 0.9, shadow: false });
        sil.position.set(sp.dx, shH / 2 + 0.2, sp.dz);
        dGrp.add(sil);
      });

      const totemGrp = new THREE.Group();
      totemGrp.position.set(0, 0.3, 0);
      if (canUnlockNow) {
        const ped = cyl(6.5, 7.5, 1.6, 16, "#ca8a04", { emissive: "#facc15", emInt: 0.7, shadow: false });
        ped.position.y = 0.8;
        const beam = cyl(3.4, 4.2, 16.5, 14, "#fde047", { emissive: "#facc15", emInt: 1.25, op: 0.78, shadow: false });
        beam.position.y = 9.0;
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(9.2, 0.75, 8, 24),
          getMat("#fef08a", { emissive: "#facc15", emInt: 1.35, shadow: false })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 2.4;
        totemGrp.add(ped, beam, ring);
        districtUnlockHalos[cDef.id] = totemGrp;
      } else {
        const lockBody = box(9.6, 8.2, 4.6, "#334155", { metal: 0.55, rough: 0.4, shadow: false });
        lockBody.position.y = 5.2;
        const keyHole = box(2.2, 3.2, 4.9, "#ef4444", { emissive: "#dc2626", emInt: 0.85, shadow: false });
        keyHole.position.y = 5.0;
        const shackle = new THREE.Mesh(
          new THREE.TorusGeometry(3.4, 0.85, 8, 16, Math.PI),
          getMat("#94a3b8", { metal: 0.75, rough: 0.25, shadow: false })
        );
        shackle.position.y = 9.3;
        totemGrp.add(lockBody, keyHole, shackle);
      }
      dGrp.add(totemGrp);
      return;
    }

    // 🔓 AÇIK İLÇE: 8 Harita Arsasının Tamamını Gerçek 3B Yapılarıyla Çiz!
    subPlots.forEach((sp, idx) => {
      const pSt = (st.plots && st.plots[idx]) || { owned: false, builtKey: null, lvl: 1 };
      buildSingleSubPlot3D(dGrp, cDef, sp, pSt, districtWindRotors[cDef.id]);
    });

    // Köşe Peyzaj Ağaçları
    [[-58, -30], [58, -30], [-58, 30], [58, 30]].forEach(([tx, tz]) => {
      dGrp.add(cDef.wz > -50 ? createPalmTree(tx, tz, 1.0) : createPineTree(tx, tz, 1.05));
    });
  }

  // =========================================================================
  // v29.0 — 3D SARI KULE VİNÇ, KÖRFEZ KÖPRÜSÜ, TELEFERİK, PLAJ, KARAVAN & UÇAK
  // =========================================================================
  function createTowerCrane3D() {
    const g = new THREE.Group();
    const base = box(3.2, 0.7, 3.2, "#334155", { rough: 0.7 });
    base.position.y = 0.35;
    const mast = box(0.95, 22, 0.95, "#facc15", { metal: 0.35, rough: 0.4 });
    mast.position.y = 11.2;
    g.add(base, mast);

    const jibPivot = new THREE.Group();
    jibPivot.position.y = 22.2;
    const jib = box(18.5, 0.7, 0.75, "#eab308", { metal: 0.4 });
    jib.position.x = 4.5;
    const counter = box(2.4, 1.3, 1.4, "#475569", { rough: 0.6 });
    counter.position.x = -4.2;
    const cab = box(1.3, 1.5, 1.2, "#0284c7", { emissive: "#38bdf8", emInt: 0.45 });
    cab.position.set(1.2, -0.8, 0.6);
    const cable = cyl(0.06, 0.06, 8.5, 6, "#cbd5e1", { shadow: false });
    cable.position.set(11.5, -4.4, 0);
    const loadBlock = box(1.8, 0.9, 1.2, "#ef4444");
    loadBlock.position.set(11.5, -8.8, 0);
    jibPivot.add(jib, counter, cab, cable, loadBlock);
    g.add(jibPivot);
    g.userData.jibPivot = jibPivot;
    return g;
  }

  function createAirplane3D() {
    const g = new THREE.Group();
    const fuse = cyl(0.95, 0.85, 13.5, 12, "#f8fafc", { rough: 0.25, metal: 0.25 });
    fuse.rotation.z = Math.PI / 2;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.6, 12), getMat("#e0f2fe", { emissive: "#38bdf8", emInt: 0.35 }));
    nose.rotation.z = -Math.PI / 2;
    nose.position.x = 8.0;
    const wings = box(3.2, 0.22, 14.5, "#0284c7", { metal: 0.35 });
    wings.position.set(0.4, -0.1, 0);
    const tail = box(2.2, 3.2, 0.28, "#dc2626");
    tail.position.set(-5.8, 1.6, 0);
    g.add(fuse, nose, wings, tail);
    return g;
  }

  function ensureBayBridge3D() {
    if (bayBridgeGroup) return;
    bayBridgeGroup = new THREE.Group();
    const bx = -112;
    const deck = box(10.5, 0.9, 92, "#334155", { rough: 0.6 });
    deck.position.set(bx, 6.2, 118);
    bayBridgeGroup.add(deck);

    // İki Kırmızı-Çelik Dev Asma Köprü Kulesi + Çelik Halatlar + Gişe
    [94, 142].forEach((tz) => {
      [-4.6, 4.6].forEach((ox) => {
        const leg = box(1.2, 22, 1.2, "#dc2626", { metal: 0.45 });
        leg.position.set(bx + ox, 11, tz);
        bayBridgeGroup.add(leg);
      });
      const cross = box(10.6, 1.1, 1.1, "#dc2626", { metal: 0.45 });
      cross.position.set(bx, 19.5, tz);
      const topLamp = box(1.4, 0.8, 1.4, "#fef08a", { emissive: "#fde047", emInt: 1.5, shadow: false });
      topLamp.position.set(bx, 22.3, tz);
      bayBridgeGroup.add(cross, topLamp);
    });
    [-4.6, 4.6].forEach((ox) => {
      const mainCable = cyl(0.12, 0.12, 88, 8, "#e2e8f0", { metal: 0.6, shadow: false });
      mainCable.rotation.x = Math.PI / 2;
      mainCable.position.set(bx + ox, 14.5, 118);
      bayBridgeGroup.add(mainCable);
    });
    const tollCanopy = box(12.2, 0.7, 3.4, "#0284c7", { emissive: "#38bdf8", emInt: 0.5 });
    tollCanopy.position.set(bx, 9.6, 76);
    bayBridgeGroup.add(tollCanopy);
    bayBridgeGroup.visible = false;
    scene.add(bayBridgeGroup);
  }

  function ensureCableCar3D() {
    if (cableCarGroup) return;
    cableCarGroup = new THREE.Group();
    // Sahil İstasyonu (-78, 70) -> Kuzey Malikane Tepesi (-46, -96)
    const p1 = new THREE.Vector3(-78, 7.5, 70);
    const p2 = new THREE.Vector3(-46, 18.5, -96);
    const dist = p1.distanceTo(p2);
    const wire = new THREE.Mesh(getCylGeo(0.08, 0.08, 1, 6), getMat("#94a3b8", { metal: 0.7, shadow: false }));
    wire.position.copy(p1).add(p2).multiplyScalar(0.5);
    wire.scale.set(1, dist, 1);
    wire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize());
    cableCarGroup.add(wire);

    // Direkler
    [0, 0.35, 0.7, 1].forEach((t) => {
      const px = p1.x + (p2.x - p1.x) * t;
      const pz = p1.z + (p2.z - p1.z) * t;
      const py = p1.y + (p2.y - p1.y) * t;
      const pylon = cyl(0.32, 0.48, py, 6, "#cbd5e1", { metal: 0.6 });
      pylon.position.set(px, py / 2, pz);
      cableCarGroup.add(pylon);
    });

    const makeCabin = (col) => {
      const cg = new THREE.Group();
      const hanger = cyl(0.07, 0.07, 1.8, 6, "#64748b", { shadow: false });
      hanger.position.y = -0.9;
      const body = box(2.2, 2.0, 2.8, col, { emissive: "#bae6fd", emInt: 0.35 });
      body.position.y = -2.4;
      cg.add(hanger, body);
      return cg;
    };
    cableCabinA = makeCabin("#ef4444");
    cableCabinB = makeCabin("#0284c7");
    cableCarGroup.add(cableCabinA, cableCabinB);
    cableCarGroup.userData = { p1, p2 };
    cableCarGroup.visible = false;
    scene.add(cableCarGroup);
  }

  function ensureBeachClub3D() {
    if (beachClubGroup) return;
    beachClubGroup = new THREE.Group();
    const deck = box(26, 0.3, 9, "#fde68a", { rough: 0.85 });
    deck.position.set(78, 0.16, 83);
    const cafe = box(9.5, 3.4, 5.2, "#92400e", { rough: 0.7 });
    cafe.position.set(69, 1.85, 81);
    addDetailedRoof(beachClubGroup, 69, 3.65, 81, 9.8, 5.5, "#78350f", "#facc15", "SAHİL ÇAY BAHÇESİ", "#0f172a");
    beachClubGroup.add(deck, cafe);
    const umbCols = ["#ef4444", "#38bdf8", "#facc15", "#22c55e", "#f43f5e", "#a855f7"];
    for (let i = 0; i < 6; i++) {
      const ux = 76 + i * 2.5;
      const uz = 84.5 + (i % 2) * 1.8;
      const pole = cyl(0.06, 0.06, 2.1, 6, "#f8fafc");
      pole.position.set(ux, 1.1, uz);
      const top = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.65, 8), getMat(umbCols[i]));
      top.position.set(ux, 2.2, uz);
      beachClubGroup.add(pole, top);
    }
    beachClubGroup.visible = false;
    scene.add(beachClubGroup);
  }

  function ensureNightMarket3D() {
    if (nightMarketGroup) return;
    nightMarketGroup = new THREE.Group();
    const cols = ["#f43f5e", "#f59e0b", "#22c55e", "#8b5cf6"];
    for (let i = 0; i < 4; i++) {
      const x = -38 + i * 24;
      const tent = box(4.6, 2.6, 3.2, cols[i], { emissive: cols[i], emInt: 0.4 });
      tent.position.set(x, 1.4, 15.8);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.4, 4), getMat("#fef08a", { emissive: "#fde047", emInt: 0.5 }));
      roof.rotation.y = Math.PI / 4;
      roof.position.set(x, 3.3, 15.8);
      nightMarketGroup.add(tent, roof);
    }
    nightMarketGroup.visible = false;
    scene.add(nightMarketGroup);
  }

  function rebuildBillboards3D(count) {
    if (!billboardsGroup) {
      billboardsGroup = new THREE.Group();
      scene.add(billboardsGroup);
    }
    clearGroup(billboardsGroup);
    for (let i = 0; i < count; i++) {
      const bx = -148 + i * 42;
      const bz = i % 2 === 0 ? -68.2 : 15.2;
      const pole = cyl(0.18, 0.22, 5.4, 6, "#475569", { metal: 0.6 });
      pole.position.set(bx, 2.7, bz);
      const panel = box(5.8, 2.6, 0.35, "#0284c7", { emissive: "#38bdf8", emInt: 0.7 });
      panel.position.set(bx, 5.8, bz);
      billboardsGroup.add(pole, panel);
    }
  }

  // v32.0 + v34.0 — 🚌 OTOGAR, ⚓ BALIKÇI BARINAĞI, 🎓 YURT & KAFE SOKAĞI, 🚓 RADAR, 🎪 DEV EKRAN & 🏥 NÖBETÇİ SAĞLIK
  function ensureOtogar3D() {
    if (otogarGroup) return;
    otogarGroup = new THREE.Group();
    if (!placeSPBuilding(otogarGroup, otogarGroup, "otogar", -216, 0, -38, { scale: 1.38 })) {
      const pad = box(22, 0.22, 30, "#334155", { rough: 0.85, shadow: false });
      pad.position.set(-216, 0.1, -38);
      const mainHall = box(14, 5.2, 10, "#e2e8f0", { rough: 0.35 });
      mainHall.position.set(-219, 2.7, -44);
      addDetailedRoof(otogarGroup, -219, 5.45, -44, 14.4, 10.4, "#0f172a", "#facc15", "ŞEHİR OTOGARI", "#f59e0b");
      otogarGroup.add(pad, mainHall);
    }
    placeParkedVehicle(otogarGroup, otogarGroup, "coach", "#f8fafc", -204, 0.08, -28, Math.PI * 0.5);
    otogarGroup.visible = false;
    scene.add(otogarGroup);
  }

  function ensureFishHarbor3D() {
    if (fishHarborGroup) return;
    fishHarborGroup = new THREE.Group();
    if (!placeSPBuilding(fishHarborGroup, fishHarborGroup, "fish_restaurant", -64, 0.06, 82.0, { scale: 1.22, signText: "SAHİL BALIK & MEZAT" })) {
      const pier = box(22, 0.45, 8.5, "#78350f", { rough: 0.8 });
      pier.position.set(-64, 0.25, 84);
      const mezatHall = box(12, 3.6, 5.4, "#1e3a8a", { rough: 0.45 });
      mezatHall.position.set(-64, 2.05, 82.2);
      addDetailedRoof(fishHarborGroup, -64, 3.95, 82.2, 12.4, 5.8, "#0f172a", "#38bdf8", "BALIK MEZATI", "#0284c7");
      fishHarborGroup.add(pier, mezatHall);
    }
    fishHarborGroup.visible = false;
    scene.add(fishHarborGroup);
  }

  function ensureStudentStreet3D() {
    if (studentStreetGroup) return;
    studentStreetGroup = new THREE.Group();
    const pad = box(28, 0.2, 18, "#334155", { shadow: false });
    pad.position.set(144, 0.08, -83);
    studentStreetGroup.add(pad);
    const hasCustom =
      placeSPBuilding(studentStreetGroup, studentStreetGroup, "apartment", 136.5, 0.16, -84.5, {
        scale: 1.02,
        noBasePad: true,
        noTrees: true,
        signText: "ÖĞRENCİ YURDU"
      }) &&
      placeSPBuilding(studentStreetGroup, studentStreetGroup, "cafe_restaurant", 151.5, 0.16, -82.5, {
        scale: 0.92,
        noBasePad: true,
        noTrees: true,
        signText: "KAMPÜS KAFE"
      });
    if (!hasCustom) {
      const dormA = box(9.5, 11.5, 7.5, "#f8fafc", { rough: 0.38 });
      dormA.position.set(137, 5.85, -84);
      addDetailedRoof(studentStreetGroup, 137, 11.75, -84, 9.9, 7.9, "#1e293b", "#38bdf8", "ÖĞRENCİ YURDU", "#0284c7");
      studentStreetGroup.add(dormA);
    }
    studentStreetGroup.visible = false;
    scene.add(studentStreetGroup);
  }

  function ensureTrafficRadar3D() {
    if (trafficRadarGroup) return;
    trafficRadarGroup = new THREE.Group();
    const gantry = cyl(0.18, 0.22, 4.8, 8, "#cbd5e1", { metal: 0.7 });
    gantry.position.set(28, 2.4, -67.2);
    const camBox = box(1.8, 0.9, 0.7, "#0f172a", { emissive: "#ef4444", emInt: 1.1 });
    camBox.position.set(28, 4.85, -67.2);
    trafficRadarGroup.add(gantry, camBox);
    for (let c = 0; c < 3; c++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 8), getMat("#f97316", { emissive: "#ea580c", emInt: 0.6 }));
      cone.position.set(25 + c * 2.2, 0.38, -66.2);
      trafficRadarGroup.add(cone);
    }
    trafficRadarGroup.visible = false;
    scene.add(trafficRadarGroup);
  }

  function ensurePlazaScreen3D() {
    if (plazaScreenGroup) return;
    plazaScreenGroup = new THREE.Group();
    const stage = box(11, 0.7, 5.5, "#1e1b4b", { emissive: "#6d28d9", emInt: 0.45 });
    stage.position.set(-28, 0.38, -4.5);
    const screenFrame = box(9.6, 5.4, 0.45, "#090d16");
    screenFrame.position.set(-28, 3.8, -5.8);
    const ledPitch = box(8.9, 4.7, 0.52, "#22c55e", { emissive: "#4ade80", emInt: 1.15 });
    ledPitch.position.set(-28, 3.8, -5.8);
    plazaScreenGroup.add(stage, screenFrame, ledPitch);
    plazaScreenGroup.visible = false;
    scene.add(plazaScreenGroup);
  }

  function ensureHealthNet3D() {
    if (healthNetGroup) return;
    healthNetGroup = new THREE.Group();
    const pad = box(26, 0.18, 16, "#334155", { shadow: false });
    pad.position.set(-142, 0.08, -83);
    healthNetGroup.add(pad);
    const hasCustom =
      placeSPBuilding(healthNetGroup, healthNetGroup, "hospital", -148.5, 0.15, -84.5, {
        scale: 0.88,
        floors: 3,
        noBasePad: true,
        noTrees: true,
        signText: "112 ACİL MERKEZİ"
      }) &&
      placeSPBuilding(healthNetGroup, healthNetGroup, "pharmacy", -134.5, 0.15, -82.5, {
        scale: 0.96,
        noBasePad: true,
        noTrees: true,
        signText: "NÖBETÇİ ŞİFA ECZANESİ"
      });
    if (!hasCustom) {
      const clinic = box(13, 5.4, 8.5, "#f8fafc", { rough: 0.32 });
      clinic.position.set(-142, 2.8, -83);
      addDetailedRoof(healthNetGroup, -142, 5.65, -83, 13.4, 8.9, "#991b1b", "#f87171", "112 ACİL & ECZANE", "#dc2626");
      healthNetGroup.add(clinic);
    }
    healthNetGroup.visible = false;
    scene.add(healthNetGroup);
  }

  // Her Parsel İçin Komşuyla Çakışmayan Temiz Zemin Pedi + Bordür + Köşe Peyzajı!
  function addCommonEnvironment(group, theme = "station") {
    const padTexKey = `pad_${theme}`;
    const padTex =
      theme === "vip"
        ? createNoiseTexture("#dce3ec", "rgba(255,255,255,0.35)", "rgba(100,116,139,0.14)", 10, 12, padTexKey)
        : theme === "mall"
        ? createNoiseTexture("#57657a", "rgba(255,255,255,0.12)", "rgba(15,23,42,0.16)", 10, 12, padTexKey)
        : theme === "resort"
        ? createNoiseTexture("#28804a", "rgba(134,239,172,0.18)", "rgba(6,78,59,0.16)", 10, 12, padTexKey)
        : createNoiseTexture("#2b313a", "rgba(255,255,255,0.06)", "rgba(0,0,0,0.22)", 12, 14, padTexKey);

    const pad = box(44.4, 0.16, 52.8, "#ffffff", { map: padTex, texKey: padTexKey, rough: 0.9, shadow: false });
    pad.position.set(0, -0.02, 3.9);
    pad.receiveShadow = true;
    group.add(pad);

    // Kaldırım Bordürleri
    const curbCol = theme === "vip" ? "#f8fafc" : "#cbd5e1";
    [
      [45.0, 0.24, 0.55, 0, 0.08, 30.2],
      [0.55, 0.24, 53.2, -22.4, 0.08, 3.9],
      [0.55, 0.24, 53.2, 22.4, 0.08, 3.9]
    ].forEach(([w, h, d, x, y, z]) => {
      const m = box(w, h, d, curbCol, { rough: 0.72, shadow: false });
      m.position.set(x, y, z);
      group.add(m);
    });

    // Parsel Yan Kenar Şık Ağaç & Çiçek Çalıları (Bağlantı caddesine taşmaz!)
    const treeFn = theme === "vip" ? createPalmTree : createPineTree;
    const bushCols = ["#f43f5e", "#facc15", "#c084fc", "#fb923c"];
    [-16, 4, 24].forEach((tz, i) => {
      group.add(treeFn(-23.8, tz, 0.86));
      group.add(treeFn(23.8, tz, 0.86));
      group.add(createFlowerBush(-23.6, tz + 3.2, bushCols[i % 4]));
      group.add(createFlowerBush(23.6, tz + 3.2, bushCols[(i + 2) % 4]));
    });
  }

  // Henüz Alınmamış Komşu Arsalar İçin Şık 3D "SATILIK ARSA" Görünümü!
  function buildForSalePlot(group, title, accentCol = "#f59e0b") {
    const grassPlot = box(42.0, 0.14, 49.0, "#1f6f3f", { rough: 0.9, shadow: false });
    grassPlot.position.set(0, 0.04, 3.9);
    group.add(grassPlot);
    // 4 Kenar Ahşap/Sarı Çit
    [[42.4, 0.65, 0.25, 0, 0.4, -20.5], [42.4, 0.65, 0.25, 0, 0.4, 28.4], [0.25, 0.65, 49.0, -21.1, 0.4, 3.9], [0.25, 0.65, 49.0, 21.1, 0.4, 3.9]].forEach(([w, h, d, x, y, z]) => {
      const f = box(w, h, d, "#b45309", { rough: 0.8 });
      f.position.set(x, y, z);
      group.add(f);
    });
    // Ortada Dev 3D "SATILIK ARSA" Tabelası
    const p1 = cyl(0.18, 0.22, 4.2, 6, "#64748b", { metal: 0.5 });
    p1.position.set(-4.2, 2.1, 2);
    const p2 = cyl(0.18, 0.22, 4.2, 6, "#64748b", { metal: 0.5 });
    p2.position.set(4.2, 2.1, 2);
    const tex = createSignTexture(title || "SATILIK ARSA", "#0f172a", "#fef08a", accentCol);
    const sMat = new THREE.MeshStandardMaterial({ map: tex, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.6 });
    const board = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.8, 0.4), sMat);
    board.position.set(0, 4.4, 2);
    board.castShadow = true;
    group.add(p1, p2, board);
  }

  // =========================================================================
  // 1. ARAZİ — DETAYLI 3D İSTASYON DİORAMASI (BOŞLUKLU, TABELALI, GERÇEKÇİ!)
  // =========================================================================
  // Tek Çizim Çağrısında (1 Draw-Call) 1024x1024 İstasyon Ön Saha Asfalt, Şerit, Yön Oku ve VIP/EV/LPG Şablon Dokusu!
  function createStationForecourtTex() {
    const key = "station_forecourt_v43";
    if (texCache[key]) return texCache[key];
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext("2d");
    // Koyu kömür otoyol asfaltı + mikro agrega dokusu
    ctx.fillStyle = "#222b38";
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 4200; i++) {
      const gx = (i * 173) % 1024;
      const gy = (i * 293) % 1024;
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.045)" : "rgba(9,13,24,0.16)";
      ctx.fillRect(gx, gy, 2, 2);
    }
    // Pompa adaları altı açık gri derzli beton saha plakaları
    ctx.fillStyle = "rgba(203, 213, 225, 0.16)";
    ctx.fillRect(150, 130, 740, 165);
    ctx.fillRect(80, 395, 800, 170);

    // Gerçekçi lastik izi aşınma şeritleri (Giriş -> Koridorlar -> Çıkış)
    ctx.strokeStyle = "rgba(9, 13, 22, 0.32)";
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(156, 40);
    ctx.lineTo(156, 610);
    ctx.lineTo(895, 610);
    ctx.lineTo(895, 40);
    ctx.stroke();

    // Kesikli beyaz sürüş koridor çizgileri
    ctx.strokeStyle = "rgba(248, 250, 252, 0.62)";
    ctx.lineWidth = 5;
    ctx.setLineDash([28, 22]);
    [305, 585, 860].forEach((ly) => {
      ctx.beginPath();
      ctx.moveTo(120, ly);
      ctx.lineTo(920, ly);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Sarı giriş/çıkış kılavuz çizgileri ve yön okları
    ctx.fillStyle = "#facc15";
    ctx.fillRect(128, 24, 8, 135);
    ctx.fillRect(888, 24, 8, 135);

    const drawArrow = (ax, ay, rot, col) => {
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(rot);
      ctx.fillStyle = col || "rgba(248,250,252,0.78)";
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(-8, -14);
      ctx.lineTo(-8, -5);
      ctx.lineTo(-24, -5);
      ctx.lineTo(-24, 5);
      ctx.lineTo(-8, 5);
      ctx.lineTo(-8, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawArrow(166, 95, Math.PI / 2, "#fde047");
    drawArrow(858, 95, -Math.PI / 2, "#fde047");
    [330, 560, 760].forEach((ax) => {
      drawArrow(ax, 305, 0, "rgba(248,250,252,0.68)");
      drawArrow(ax, 585, 0, "rgba(248,250,252,0.68)");
    });

    // VIP, LPG, EV ve KANTAR zemin şablon yazıları
    ctx.font = "900 24px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(250, 204, 21, 0.78)";
    ctx.fillText("★ VIP", 805, 248);
    ctx.fillText("★ VIP", 780, 515);
    ctx.fillStyle = "rgba(56, 189, 248, 0.8)";
    ctx.fillText("LPG", 155, 515);
    ctx.fillStyle = "rgba(34, 211, 238, 0.82)";
    ctx.fillText("⚡ EV", 132, 765);
    ctx.fillStyle = "rgba(250, 204, 21, 0.82)";
    ctx.fillText("⚖️ TONAJ", 865, 765);

    // Yaya geçidi (Zebra) çizgileri
    ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
    [205, 512, 815].forEach((zx) => {
      for (let s = -48; s <= 48; s += 24) {
        ctx.fillRect(zx + s - 7, 888, 14, 48);
      }
    });

    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    tex.__cached = true;
    texCache[key] = tex;
    return tex;
  }

  function buildStationScene(group, data, stMeta) {
    addCommonEnvironment(group, "station");

    const M23 = window.MechanicsV23;
    const brandFull = M23 ? M23.ensureV23(data).brandName : "ŞEHİR PATRONU";
    const brandShort = M23 ? M23.getBrandShort(data) : "SON";
    const neonObj = M23 ? M23.getNeonTheme(data) : { hex: "#facc15", glow: "#fde047", dark: "#991b1b" };

    // 1. Tek Çizim Çağrılı (1 Draw-Call) Gerçekçi Asfalt Ön Saha + Kaldırım Bordürleri!
    const fcTex = createStationForecourtTex();
    const forecourtApron = box(41.8, 0.09, 39.2, "#ffffff", { map: fcTex, texKey: "station_forecourt_v43", rough: 0.72, metal: 0.08, shadow: false });
    forecourtApron.position.set(0, 0.055, to3DZ(268));
    forecourtApron.receiveShadow = true;
    group.add(forecourtApron);

    const walkStrip = box(40.2, 0.14, 1.25, "#dbe4ee", { rough: 0.72, shadow: false });
    walkStrip.position.set(0, 0.09, to3DZ(468));
    group.add(walkStrip);

    // Giriş ve Çıkışta Rüzgarla Salınan Modern Yelken (Plaj/İstasyon) Bayraklar!
    [
      [to3DX(74), to3DZ(90), neonObj.hex],
      [to3DX(430), to3DZ(90), "#22c55e"]
    ].forEach(([fx, fz, fCol], fi) => {
      const pole = cyl(0.05, 0.07, 3.6, 6, "#e2e8f0", { metal: 0.6, shadow: false });
      pole.position.set(fx, 1.8, fz);
      const pivot = new THREE.Group();
      pivot.position.set(fx, 2.35, fz);
      const cloth = box(0.75, 2.05, 0.05, fCol, { emissive: fCol, emInt: 0.38, rough: 0.45, shadow: false });
      cloth.position.set(0.38, 0, 0);
      pivot.add(cloth);
      pivot.userData.phase = fi * 1.7;
      animRefs.sailFlags.push(pivot);
      group.add(pole, pivot);
    });

    // 2. Otoyol Girişi Işıklı Mimari Fiyat Totemi (Taş Kaide + Alüminyum Gövde + Canlı LED!)
    const totemGroup = new THREE.Group();
    const tPlinth = box(2.2, 0.52, 1.35, "#1e293b", { rough: 0.5, metal: 0.3 });
    tPlinth.position.y = 0.26;
    const tTrim = box(2.32, 0.1, 1.46, neonObj.hex, { emissive: neonObj.hex, emInt: 0.75, shadow: false });
    tTrim.position.y = 0.54;
    const tTex = createTotemTexture(data);
    const tMat = new THREE.MeshStandardMaterial({
      map: tTex,
      emissive: new THREE.Color("#ffffff"),
      emissiveMap: tTex,
      emissiveIntensity: 0.72,
      roughness: 0.2
    });
    const tSide = getMat("#0f172a", { metal: 0.65, rough: 0.28 });
    const tPylon = new THREE.Mesh(new THREE.BoxGeometry(2.55, 5.6, 0.64), [tSide, tSide, tSide, tSide, tMat, tMat]);
    tPylon.position.y = 3.35;
    tPylon.castShadow = true;
    totemGroup.add(tPlinth, tTrim, tPylon);
    totemGroup.position.set(to3DX(54), 0, to3DZ(92));
    totemGroup.rotation.y = 0.32;
    group.add(totemGroup);

    if (data.billboardInstalled) {
      const bGroup = new THREE.Group();
      [-3.1, 3.1].forEach((bx) => {
        const leg = cyl(0.18, 0.22, 4.6, 8, "#475569", { metal: 0.6 });
        leg.position.set(bx, 2.3, 0);
        bGroup.add(leg);
      });
      const bTex = createSignTexture(`★ ${brandFull} ★`, neonObj.dark || "#991b1b", "#fef9c3", neonObj.hex);
      const bMat = new THREE.MeshStandardMaterial({ map: bTex, emissive: new THREE.Color("#ffffff"), emissiveMap: bTex, emissiveIntensity: 0.64 });
      const board = new THREE.Mesh(new THREE.BoxGeometry(8.6, 2.15, 0.45), bMat);
      board.position.set(0, 5.05, 0);
      board.castShadow = true;
      bGroup.add(board);
      bGroup.position.set(to3DX(255), 0, to3DZ(76));
      group.add(bGroup);
    }

    group.add(createStreetLamp3D(126, 92));
    group.add(createStreetLamp3D(384, 92));
    group.add(createStreetLamp3D(34, 468));
    group.add(createStreetLamp3D(446, 468));

    // 3. 3D Endüstriyel Yakıt Silosu + Seviye Göstergesi
    const tankX = to3DX(stMeta.TANK_POS.x);
    const tankZ = to3DZ(stMeta.TANK_POS.y);
    const tankBase = box(4.1, 0.32, 5.8, "#1e293b");
    tankBase.position.set(tankX, 0.16, tankZ);
    group.add(tankBase);
    [[-1.85, -2.65], [1.85, -2.65], [-1.85, 2.65], [1.85, 2.65]].forEach(([bx, bz]) => {
      const bol = cyl(0.13, 0.14, 0.92, 8, "#facc15", { rough: 0.35, shadow: false });
      bol.position.set(tankX + bx, 0.5, tankZ + bz);
      group.add(bol);
    });
    const silo = cyl(1.26, 1.26, 5.0, 16, "#f1f5f9", { metal: 0.58, rough: 0.24 });
    silo.position.set(tankX, 2.7, tankZ);
    const band = cyl(1.3, 1.3, 0.85, 16, neonObj.dark || "#dc2626", { rough: 0.35 });
    band.position.set(tankX, 3.6, tankZ);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.26, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), getMat("#cbd5e1", { metal: 0.58 }));
    cap.position.set(tankX, 5.2, tankZ);
    const gauge = box(0.42, 3.8, 0.42, "#22c55e", { emissive: "#4ade80", emInt: 0.95, shadow: false });
    gauge.position.set(tankX + 1.34, 2.5, tankZ);
    animRefs.fuelFillMesh = gauge;
    group.add(silo, band, cap, gauge);

    // 3B HAVA-SU KULESİ & KARADENİZ SEMAVER İKRAM ADASI (v43.4 — Sağ Ön Saha x=420, y=228 — Tankla Çakışmaz!)
    const v43St = (data.empire && data.empire.v43) || {};
    const samX = to3DX(420);
    const samZ = to3DZ(228);
    if (v43St.samovarUnlocked) {
      const sPad = box(3.5, 0.24, 3.8, "#cbd5e1", { rough: 0.62 });
      sPad.position.set(samX, 0.13, samZ);
      const sCurb = box(3.66, 0.1, 3.96, "#10b981", { emissive: "#059669", emInt: 0.45, shadow: false });
      sCurb.position.set(samX, 0.26, samZ);
      // Dijital Yeşil HAVA-SU Kulesi
      const airTower = box(0.68, 2.05, 0.52, "#059669", { metal: 0.35, rough: 0.28 });
      airTower.position.set(samX - 0.95, 1.24, samZ - 0.85);
      const airLcd = box(0.48, 0.42, 0.56, "#dcfce7", { emissive: "#34d399", emInt: 0.95, shadow: false });
      airLcd.position.set(samX - 0.95, 1.72, samZ - 0.85);
      // Bakır Karadeniz Semaveri & Ahşap İkram Tezgâhı + Tente
      const teaCounter = box(1.55, 0.96, 0.92, "#78350f", { rough: 0.72 });
      teaCounter.position.set(samX + 0.65, 0.7, samZ + 0.45);
      const copperUrn = cyl(0.32, 0.26, 0.82, 12, "#d97706", { metal: 0.78, rough: 0.2, emissive: "#b45309", emInt: 0.28 });
      copperUrn.position.set(samX + 0.65, 1.56, samZ + 0.45);
      const chimney = cyl(0.08, 0.1, 0.46, 8, "#fbbf24", { metal: 0.8, rough: 0.2, shadow: false });
      chimney.position.set(samX + 0.65, 2.15, samZ + 0.45);
      const teaAwning = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.58, 8), getMat("#dc2626", { rough: 0.5 }));
      teaAwning.position.set(samX + 0.65, 2.75, samZ + 0.45);
      teaAwning.castShadow = true;
      group.add(sPad, sCurb, airTower, airLcd, teaCounter, copperUrn, chimney, teaAwning);
      for (let si = 0; si < 3; si++) {
        const stPuff = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 7, 7),
          getMat("#f8fafc", { op: 0.42, shadow: false })
        );
        stPuff.position.set(samX + 0.65, 2.4 + si * 0.45, samZ + 0.45);
        stPuff.userData = { baseX: samX + 0.65, baseZ: samZ + 0.45, phase: si * 0.33 };
        animRefs.samovarSteam.push(stPuff);
        group.add(stPuff);
      }
    } else {
      const lockedSam = box(3.2, 0.12, 3.4, "#1e293b", { op: 0.58, shadow: false });
      lockedSam.position.set(samX, 0.08, samZ);
      group.add(lockedSam);
    }

    // 4. BÜTÜNLEŞİK MİMARİ OTOYOL KANOPİSİ (Kuzey P1..P5 Kanopisi + Güney LPG & P6..P9 Kanopisi + Cam Saçak!)
    const buildUnifiedCanopyWing = (minX, maxX, rowZ, wingTitle, hasVipEnd) => {
      const cx = (minX + maxX) * 0.5;
      const cw = maxX - minX + 5.8;
      const cd = 5.4;
      const roofY = 4.32;

      // İnci beyazı kompozit üst gövde + koyu antrasit iç çerçeve + 360° neon şerit
      const deck = box(cw, 0.46, cd, "#f1f5f9", { metal: 0.38, rough: 0.26 });
      deck.position.set(cx, roofY, rowZ + 0.35);
      const darkBand = box(cw + 0.14, 0.24, cd + 0.14, "#0f172a", { metal: 0.55, rough: 0.3, shadow: false });
      darkBand.position.set(cx, roofY + 0.12, rowZ + 0.35);
      const ledBand = box(cw + 0.22, 0.14, cd + 0.22, neonObj.hex, {
        emissive: neonObj.glow || neonObj.hex,
        emInt: 1.15,
        rough: 0.2,
        shadow: false
      });
      ledBand.position.set(cx, roofY - 0.19, rowZ + 0.35);

      // Kanopi ön/arka ışıklı marka alınlık tabelası
      const cSignTex = createSignTexture(wingTitle, neonObj.dark || "#0f172a", "#fef9c3", hasVipEnd ? "#fde047" : neonObj.hex);
      const cSignMat = new THREE.MeshStandardMaterial({
        map: cSignTex,
        emissive: new THREE.Color("#ffffff"),
        emissiveMap: cSignTex,
        emissiveIntensity: 0.68,
        roughness: 0.24
      });
      const fasciaSign = new THREE.Mesh(new THREE.BoxGeometry(Math.min(cw * 0.52, 12.5), 0.76, 0.24), cSignMat);
      fasciaSign.position.set(cx, roofY + 0.54, rowZ + 0.35 + cd * 0.5);
      group.add(deck, darkBand, ledBand, fasciaSign);
    };

    buildUnifiedCanopyWing(to3DX(144), to3DX(368), to3DZ(142), `★ ${brandFull} ★`, data.pumpsUnlocked >= 5);
    buildUnifiedCanopyWing(to3DX(data.lpgUnlocked ? 96 : 158), to3DX(356), to3DZ(262), `${brandShort} EXPRESS • AKARYAKIT`, data.pumpsUnlocked >= 9);

    // Kanopileri Market Meydanına Bağlayan Yarı Saydam Çelik-Cam Yaya Saçağı
    const walkCanopy = box(2.2, 0.12, 21.5, "#bae6fd", { metal: 0.65, rough: 0.14, op: 0.42, shadow: false });
    walkCanopy.position.set(to3DX(122), 3.75, to3DZ(318));
    group.add(walkCanopy);

    // 9 Pompa Adası: Taşıyıcı V-Kolonlar + Dijital Çok Tabancalı Pompalar + Gömme Tavan LED'leri
    stMeta.PUMPS.forEach((p, idx) => {
      const px = to3DX(p.x);
      const pz = to3DZ(p.y);
      const unlocked = idx < data.pumpsUnlocked;
      const isVip = !!p.isVip;

      // Kanopi taşıyıcı mimari kolon (yalnızca ada merkezine basar, sürüş şeritlerini kapatmaz!)
      if (idx % 2 === 0 || idx === 4 || idx === 8) {
        const plinth = box(0.62, 0.72, 0.62, "#1e293b", { rough: 0.55, shadow: false });
        plinth.position.set(px - 1.65, 0.36, pz);
        const col = cyl(0.2, 0.24, 3.85, 8, "#e2e8f0", { metal: 0.55, rough: 0.25 });
        col.position.set(px - 1.65, 2.35, pz);
        group.add(plinth, col);
      }

      if (!unlocked) {
        const slot = box(3.8, 0.14, 1.15, "#1e293b", { op: 0.65, shadow: false });
        slot.position.set(px, 0.09, pz);
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.58, 8), getMat("#f97316", { rough: 0.45, shadow: false }));
        cone.position.set(px, 0.38, pz);
        group.add(slot, cone);
        return;
      }

      const island = box(4.3, 0.26, 1.28, "#e2e8f0", { rough: 0.55 });
      island.position.set(px, 0.15, pz);
      const islandRim = box(4.38, 0.08, 1.34, isVip ? "#facc15" : "#ef4444", { shadow: false });
      islandRim.position.set(px, 0.25, pz);
      const bL = cyl(0.1, 0.12, 0.78, 8, "#facc15", { rough: 0.32, shadow: false });
      bL.position.set(px - 1.98, 0.46, pz);
      const bR = cyl(0.1, 0.12, 0.78, 8, "#facc15", { rough: 0.32, shadow: false });
      bR.position.set(px + 1.98, 0.46, pz);

      const pumpBody = box(1.28, 1.82, 0.76, isVip ? "#d97706" : "#dc2626", { metal: 0.32, rough: 0.26 });
      pumpBody.position.set(px, 1.14, pz);
      const pumpArch = box(1.42, 0.28, 0.84, "#f8fafc", { metal: 0.45, rough: 0.22, shadow: false });
      pumpArch.position.set(px, 2.12, pz);
      const screen = box(0.88, 0.5, 0.82, "#e0f2fe", { emissive: "#38bdf8", emInt: 0.9, shadow: false });
      screen.position.set(px, 1.52, pz);
      const nozzleG = box(0.12, 0.42, 0.8, "#22c55e", { shadow: false });
      nozzleG.position.set(px - 0.52, 1.05, pz);
      const nozzleY = box(0.12, 0.42, 0.8, "#facc15", { shadow: false });
      nozzleY.position.set(px + 0.52, 1.05, pz);
      const trashBin = cyl(0.2, 0.18, 0.62, 8, "#334155", { shadow: false });
      trashBin.position.set(px + 1.35, 0.44, pz);

      // Gömme tavan LED paneli + zemin yumuşak ışık halesi (PointLight kullanmadan!)
      const ceilLed = box(3.2, 0.06, 1.8, "#fefce8", { emissive: "#fef08a", emInt: 1.05, shadow: false });
      ceilLed.position.set(px, 4.06, pz + 0.35);
      const underGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4, 3.2),
        getMat("#fef9c3", { emissive: "#fde047", emInt: 0.5, op: 0.13, shadow: false })
      );
      underGlow.rotation.x = -Math.PI / 2;
      underGlow.position.set(px, 0.095, pz + 0.8);
      group.add(island, islandRim, bL, bR, pumpBody, pumpArch, screen, nozzleG, nozzleY, trashBin, ceilLed, underGlow);
    });

    // 5. 🔵 3D LPG Adası & Basınçlı Beyaz Tank
    if (data.lpgUnlocked) {
      const lx = to3DX(stMeta.LPG_POS.x);
      const lz = to3DZ(stMeta.LPG_POS.y);
      const tx = to3DX(stMeta.LPG_POS.tankX);
      const tz = to3DZ(stMeta.LPG_POS.tankY);

      const lpgTank = cyl(0.92, 0.92, 4.0, 14, "#f8fafc", { metal: 0.42, rough: 0.2 });
      lpgTank.rotation.x = Math.PI / 2;
      lpgTank.position.set(tx, 1.15, tz);
      const lpgBand = cyl(0.96, 0.96, 1.1, 14, "#0284c7", { emissive: "#0284c7", emInt: 0.42, shadow: false });
      lpgBand.rotation.x = Math.PI / 2;
      lpgBand.position.set(tx, 1.15, tz);
      const lpgIsland = box(3.8, 0.24, 1.2, "#e2e8f0", { rough: 0.55 });
      lpgIsland.position.set(lx, 0.14, lz);
      const lpgDisp = box(1.1, 1.72, 0.74, "#0284c7", { metal: 0.35, rough: 0.26 });
      lpgDisp.position.set(lx, 1.08, lz);
      const lpgCol = cyl(0.18, 0.22, 3.85, 8, "#e2e8f0", { metal: 0.55 });
      lpgCol.position.set(lx - 1.5, 2.35, lz);
      group.add(lpgTank, lpgBand, lpgIsland, lpgDisp, lpgCol);
    }

    // 6. 🚌 Otobüs Peronu & 🥖 Sıcak Taş Fırın
    if (data.busBakeryUnlocked) {
      const b = stMeta.BUS_BAY_POS;
      const bx = to3DX(b.x + b.w - 32);
      const bz = to3DZ(b.y + b.h / 2);
      const shelter = box(7.4, 2.55, 2.2, "#0f172a", { metal: 0.5, rough: 0.32 });
      shelter.position.set(to3DX(b.x + 62), 1.32, bz);
      const shelterGlass = box(6.8, 1.85, 2.28, "#7dd3fc", { op: 0.36, rough: 0.12, shadow: false });
      shelterGlass.position.set(to3DX(b.x + 62), 1.22, bz);
      const oven = box(4.8, 2.35, 2.75, "#7c2d12", { rough: 0.82 });
      oven.position.set(bx, 1.18, bz);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(1.28, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), getMat("#b45309", { rough: 0.75 }));
      dome.position.set(bx - 0.9, 2.35, bz);
      const fire = new THREE.Mesh(
        new THREE.SphereGeometry(0.46, 8, 8),
        getMat("#f97316", { emissive: "#fb923c", emInt: 1.85, shadow: false })
      );
      fire.position.set(bx - 0.9, 0.72, bz + 1.28);
      animRefs.fireMesh = fire;
      group.add(shelter, shelterGlass, oven, dome, fire);
    }

    // 7. Band 3 — Modern Çatı Işıklıklı Sürüş Tüneli Servis Arkadı (EV • Yıkama • Tamir • Çekici • Kantar)
    const addServiceBay3D = (b, unlocked, wallCol, roofCol, accentCol, label, type) => {
      const cx = to3DX(b.x + b.w / 2);
      const cz = to3DZ(b.y + b.h / 2);
      const bw = b.w * SCALE - 0.95;
      const bd = b.h * SCALE - 0.95;
      if (!unlocked) {
        const plot = box(bw, 0.14, bd, "#1e293b", { op: 0.52, shadow: false });
        plot.position.set(cx, 0.08, cz);
        group.add(plot);
        return;
      }
      const floor = box(bw + 0.32, 0.16, bd + 0.32, "#1e293b", { rough: 0.78, shadow: false });
      floor.position.set(cx, 0.08, cz);
      group.add(floor);

      const bayH = 2.95;
      // Yan cephe çelik-cam tünel duvarları + sarı-siyah giriş portal çerçevesi
      const lw = box(0.36, bayH, bd, "#1e293b", { metal: 0.45, rough: 0.42 });
      lw.position.set(cx - bw / 2 + 0.18, bayH / 2 + 0.1, cz);
      const rw = box(0.36, bayH, bd, "#1e293b", { metal: 0.45, rough: 0.42 });
      rw.position.set(cx + bw / 2 - 0.18, bayH / 2 + 0.1, cz);
      const glassBandL = box(0.42, 1.15, bd * 0.68, type === "wash" ? "#38bdf8" : "#93c5fd", {
        op: type === "wash" ? 0.44 : 0.32,
        rough: 0.12,
        shadow: false
      });
      glassBandL.position.set(cx - bw / 2 + 0.18, 1.65, cz);
      const portalTop = box(bw + 0.12, 0.24, 0.32, accentCol, { emissive: accentCol, emInt: 0.65, shadow: false });
      portalTop.position.set(cx, bayH + 0.02, cz - bd / 2 + 0.16);
      group.add(lw, rw, glassBandL, portalTop);

      addDetailedRoof(group, cx, bayH + 0.22, cz, bw, bd, "#0f172a", accentCol, label, wallCol);

      if (type === "ev") {
        const ch = box(0.72, 2.15, 0.68, "#f8fafc", { emissive: "#22d3ee", emInt: 0.85 });
        ch.position.set(cx - bw / 2 + 0.92, 1.15, cz);
        const evArch = box(bw - 1.1, 0.18, 0.45, "#22d3ee", { emissive: "#06b6d4", emInt: 0.95, shadow: false });
        evArch.position.set(cx, 2.45, cz);
        const evPad = box(bw - 1.4, 0.05, bd - 1.4, "#10b981", { emissive: "#059669", emInt: 0.42, shadow: false });
        evPad.position.set(cx, 0.18, cz);
        group.add(ch, evArch, evPad);
      } else if (type === "wash") {
        [-bw * 0.25, bw * 0.25].forEach((ox) => {
          const roller = cyl(0.56, 0.56, 2.25, 12, "#38bdf8", { emissive: "#0ea5e9", emInt: 0.5, rough: 0.5 });
          roller.position.set(cx + ox, 1.32, cz);
          const core = cyl(0.16, 0.16, 2.5, 6, "#e2e8f0", { metal: 0.6, shadow: false });
          core.position.set(cx + ox, 1.32, cz);
          group.add(roller, core);
          animRefs.washRollers.push(roller);
        });
      } else if (type === "garage") {
        [-bw * 0.28, bw * 0.28].forEach((ox) => {
          const lift = box(0.3, 2.35, 0.3, "#facc15", { metal: 0.5 });
          lift.position.set(cx + ox, 1.22, cz);
          group.add(lift);
        });
        const chest = box(0.92, 1.0, 0.58, "#dc2626", { metal: 0.4 });
        chest.position.set(cx - bw * 0.26, 0.58, cz + bd * 0.32);
        group.add(chest);
      } else if (type === "scale") {
        const plate = box(bw - 1.1, 0.24, bd - 1.2, "#eab308", { metal: 0.55, rough: 0.38 });
        plate.position.set(cx, 0.18, cz);
        const kiosk = box(0.65, 1.75, 0.65, "#0f172a", { emissive: "#fde047", emInt: 0.45 });
        kiosk.position.set(cx + bw * 0.3, 1.0, cz);
        group.add(plate, kiosk);
      }
    };

    addServiceBay3D(stMeta.EV_POS, data.evUnlocked, "#0c4a6e", "#0f172a", "#22d3ee", "⚡ EV ŞARJ", "ev");
    addServiceBay3D(stMeta.WASH_POS, data.carWashUnlocked, "#0369a1", "#0f172a", "#38bdf8", "🚿 OTO YIKAMA", "wash");
    addServiceBay3D(stMeta.GARAGE_POS, data.garageUnlocked, "#4c1d95", "#0f172a", "#c084fc", "🔧 TAMİRHANE", "garage");
    addServiceBay3D(stMeta.TOW_POS, data.towUnlocked, "#92400e", "#0f172a", "#f59e0b", "🚜 7/24 ÇEKİCİ", "tow");
    addServiceBay3D(stMeta.SCALE_POS, data.scaleUnlocked, "#78350f", "#0f172a", "#facc15", "⚖️ TIR KANTARI", "scale");

    // 8. Band 4 — Yaya Meydanı, Süpermarket, Restoran & 2 Katlı Traverten-Ahşap Butik Motel!
    const patioTex = createPaverTexture("#64748b", "rgba(15,23,42,0.34)", 16, 4, "station_front_patio_v43");
    const patioFloor = box(40.8, 0.12, 12.2, "#ffffff", { map: patioTex, texKey: "station_front_patio_v43", rough: 0.76, shadow: false });
    patioFloor.position.set(0, 0.075, to3DZ(526));
    patioFloor.receiveShadow = true;
    group.add(patioFloor);

    const buildFrontBuilding = (b, unlocked, wallHex, roofCol, neonCol, title, kind) => {
      const cx = to3DX(b.x + b.w / 2);
      const cz = to3DZ(b.y + b.h / 2);
      const bw = b.w * SCALE - 1.35;
      const bd = b.h * SCALE - 1.35;
      if (!unlocked) {
        const plot = box(bw, 0.14, bd, "#1e293b", { op: 0.52, shadow: false });
        plot.position.set(cx, 0.08, cz);
        group.add(plot);
        return;
      }

      if (kind === "motel") {
        // 2 Katlı Sıcak Traverten & Sedir Ahşap Panjurlu Butik Otel!
        const bh = 5.4;
        const plinth = box(bw + 0.35, 0.42, bd + 0.35, "#334155", { rough: 0.7 });
        plinth.position.set(cx, 0.24, cz);
        const lowerBody = box(bw, 2.45, bd, "#e7e5e4", { rough: 0.58 });
        lowerBody.position.set(cx, 1.65, cz);
        const upperBody = box(bw + 0.18, 2.55, bd + 0.12, "#f5f5f4", { rough: 0.52 });
        upperBody.position.set(cx, 4.12, cz);
        // Ahşap dikey güneş kırıcı paneller (Louver)
        const frontZ = cz - bd / 2;
        [-bw * 0.44, bw * 0.44].forEach((lx) => {
          const woodPanel = box(0.85, bh - 0.3, 0.24, "#92400e", { rough: 0.65 });
          woodPanel.position.set(cx + lx, bh / 2 + 0.25, frontZ - 0.06);
          group.add(woodPanel);
        });
        // Cam Resepsiyon Girişi & Saçak
        const lobbyGlass = box(bw * 0.58, 2.05, 0.2, "#bae6fd", { emissive: "#fde68a", emInt: 0.42, metal: 0.5, rough: 0.14 });
        lobbyGlass.position.set(cx, 1.32, frontZ - 0.08);
        const lobbyCanopy = box(bw * 0.66, 0.18, 1.35, "#0f172a", { metal: 0.55, rough: 0.28 });
        lobbyCanopy.position.set(cx, 2.48, frontZ - 0.58);
        const canopyTrim = box(bw * 0.68, 0.08, 1.4, "#f59e0b", { emissive: "#fbbf24", emInt: 0.85, shadow: false });
        canopyTrim.position.set(cx, 2.42, frontZ - 0.58);
        group.add(plinth, lowerBody, upperBody, lobbyGlass, lobbyCanopy, canopyTrim);

        // 2. Kat 4 Balkonlu Misafir Odası (Doluluğa Göre Sıcak Altın Işık Yanar!)
        for (let ri = 0; ri < 4; ri++) {
          const rMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color("#1e293b"),
            emissive: new THREE.Color("#0284c7"),
            emissiveIntensity: 0.25,
            roughness: 0.2,
            metalness: 0.45
          });
          const rx = cx - bw * 0.3 + ri * (bw * 0.2);
          const winMesh = new THREE.Mesh(getBoxGeo(bw * 0.14, 1.22, 0.22), rMat);
          winMesh.position.set(rx, 3.92, frontZ - 0.1);
          const balSlab = box(bw * 0.17, 0.12, 0.62, "#d6d3d1");
          balSlab.position.set(rx, 3.24, frontZ - 0.32);
          const balRail = box(bw * 0.17, 0.42, 0.06, "#1e293b", { metal: 0.6, shadow: false });
          balRail.position.set(rx, 3.5, frontZ - 0.6);
          group.add(winMesh, balSlab, balRail);
          animRefs.motelRoomMats.push(rMat);
        }
        addDetailedRoof(group, cx, bh + 0.32, cz, bw + 0.2, bd + 0.2, "#7c2d12", "#fbbf24", `🏨 ${brandShort} BUTİK OTEL`, "#451a03");
        group.add(createFlowerBush(cx - bw * 0.36, frontZ - 0.68, "#fbbf24"), createFlowerBush(cx + bw * 0.36, frontZ - 0.68, "#f43f5e"));
        return;
      }

      const bh = 3.65;
      const winTex = createWindowFacadeTexture(wallHex, "#1e293b", "#fde68a", 4, 1, true);
      const sideMat = getMat(wallHex, { rough: 0.64 });
      const frontMat = new THREE.MeshStandardMaterial({
        map: winTex,
        emissive: new THREE.Color("#fde047"),
        emissiveMap: winTex,
        emissiveIntensity: 0.28,
        roughness: 0.35
      });
      const body = new THREE.Mesh(getBoxGeo(bw, bh, bd), [sideMat, sideMat, sideMat, sideMat, frontMat, frontMat]);
      body.position.set(cx, bh / 2 + 0.1, cz);
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      const frontZ = cz - bd / 2;
      const intMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#bae6fd"),
        emissive: new THREE.Color("#fde68a"),
        emissiveIntensity: 0.35,
        roughness: 0.15,
        metalness: 0.45
      });
      const showcase = new THREE.Mesh(getBoxGeo(bw * 0.72, 1.95, 0.22), intMat);
      showcase.position.set(cx, 1.25, frontZ - 0.08);
      group.add(showcase);
      if (kind === "market") animRefs.marketInteriorMat = intMat;
      if (kind === "restaurant") animRefs.restInteriorMat = intMat;
      addDetailedRoof(group, cx, bh + 0.22, cz, bw, bd, roofCol, neonCol, title, wallHex);
    };

    const mCx = to3DX(stMeta.MARKET_POS.x + stMeta.MARKET_POS.w / 2);
    const mCz = to3DZ(stMeta.MARKET_POS.y + stMeta.MARKET_POS.h / 2);
    if (placeSPBuilding(group, group, "supermarket", mCx, 0.08, mCz, { scale: 0.78, signText: `${brandShort} MARKET` })) {
      if (data.solarInstalled) {
        for (let sx = -2.4; sx <= 2.4; sx += 2.4) {
          const panel = box(1.9, 0.12, 2.8, "#0284c7", { metal: 0.78, rough: 0.16, emissive: "#0369a1", emInt: 0.35 });
          panel.position.set(mCx + sx, 4.35, mCz + 0.4);
          panel.rotation.x = 0.22;
          group.add(panel);
        }
      }
    } else {
      buildFrontBuilding(stMeta.MARKET_POS, true, "#57321d", "#293548", neonObj.hex, `${brandShort} MARKET`, "market");
    }

    const rCx = to3DX(stMeta.RESTAURANT_POS.x + stMeta.RESTAURANT_POS.w / 2);
    const rCz = to3DZ(stMeta.RESTAURANT_POS.y + stMeta.RESTAURANT_POS.h / 2);
    if (data.restaurantUnlocked && window.CustomModels3D && window.CustomModels3D.hasBuilding("cafe_restaurant")) {
      placeSPBuilding(group, group, "cafe_restaurant", rCx, 0.08, rCz, { scale: 0.86, signText: `${brandShort} RESTORAN` });
    } else {
      buildFrontBuilding(stMeta.RESTAURANT_POS, data.restaurantUnlocked, "#6c2310", "#3b1c14", "#fb923c", "RESTORAN", "restaurant");
    }
    buildFrontBuilding(stMeta.MOTEL_POS, data.motelUnlocked, "#e7e5e4", "#7c2d12", "#fbbf24", "MİNİ MOTEL", "motel");

    // 9. İstasyon Ön Saha & Yaya Meydanı Sıcak Akşam Sokak Lambaları (0 PointLight, Paylaşımlı Işık Halesi!)
    group.add(
      createStreetLamp3D(46, 128, 0),
      createStreetLamp3D(434, 128, Math.PI),
      createStreetLamp3D(46, 488, 0),
      createStreetLamp3D(434, 488, Math.PI)
    );
  }

  // =========================================================================
  // v43.0 + v43.1 — 3B YAŞAYAN MAHALLE SOKAKLARI, KONUTLAR, RİNG DURAĞI & OYUN HİSSİ VFX!
  // =========================================================================
  function createLivedInHome3D(wx, wz, floors, wallCol, roofCol) {
    ensureStreetLampSharedMats();
    const g = new THREE.Group();
    const w = floors >= 3 ? 6.4 : 4.8;
    const d = floors >= 3 ? 5.6 : 4.4;
    const h = floors * 2.15;
    const base = box(w + 0.4, 0.35, d + 0.4, "#475569", { rough: 0.75, shadow: false });
    base.position.y = 0.18;
    const body = box(w, h, d, wallCol, { rough: 0.62 });
    body.position.y = 0.35 + h / 2;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(Math.max(w, d) * 0.76, 1.45, 4),
      getMat(roofCol || "#9a3412", { rough: 0.72 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 0.35 + h + 0.72;
    roof.castShadow = true;
    g.add(base, body, roof);
    const winGeo = getBoxGeo(0.78, 0.86, 0.14);
    for (let f = 0; f < floors; f++) {
      const wy = 1.25 + f * 2.1;
      [-w * 0.24, w * 0.24].forEach((ox) => {
        const winF = new THREE.Mesh(winGeo, livedInWinMat);
        winF.position.set(ox, wy, d / 2 + 0.04);
        const winB = new THREE.Mesh(winGeo, livedInWinMat);
        winB.position.set(ox, wy, -d / 2 - 0.04);
        g.add(winF, winB);
      });
    }
    g.position.set(wx, 0, wz);
    return g;
  }

  function createNeighborhoodStop3D(wx, wz, unlocked) {
    const g = new THREE.Group();
    const pad = box(5.4, 0.16, 2.6, "#cbd5e1", { rough: 0.68, shadow: false });
    pad.position.y = 0.08;
    g.add(pad);
    if (unlocked) {
      const backGlass = box(4.4, 2.2, 0.14, "#38bdf8", { op: 0.38, rough: 0.12, shadow: false });
      backGlass.position.set(0, 1.2, -0.85);
      const roof = box(4.8, 0.18, 2.1, "#0f172a", { metal: 0.55, rough: 0.3 });
      roof.position.set(0, 2.35, -0.15);
      const trim = box(4.9, 0.08, 2.18, "#06b6d4", { emissive: "#22d3ee", emInt: 0.9, shadow: false });
      trim.position.set(0, 2.28, -0.15);
      const bench = box(2.8, 0.35, 0.52, "#92400e", { shadow: false });
      bench.position.set(0, 0.42, -0.55);
      g.add(backGlass, roof, trim, bench);
    }
    g.position.set(wx, 0, wz);
    return g;
  }

  function rebuildNeighborhoodV43(homes, ringUnlocked) {
    if (!neighborhoodV43Group) {
      neighborhoodV43Group = new THREE.Group();
      scene.add(neighborhoodV43Group);
    }
    clearGroup(neighborhoodV43Group);

    // Bahçelievler (-143, -108.5) ve Çamlık (+143.5, -108.5) konut sokakları -> x=±162 dikey mahalle caddesine tam kenetlenir!
    const dashM = getMat("#e5e7eb", { rough: 0.55, shadow: false });
    [-143, 143.5].forEach((cx, ci) => {
      const street = box(44, 0.12, 4.8, "#2b2f36", { rough: 0.86, shadow: false });
      street.position.set(cx, 0.04, -108.5);
      const walk = box(41.0, 0.14, 1.25, "#cbd5e1", { rough: 0.75, shadow: false });
      walk.position.set(ci === 0 ? cx + 2.2 : cx - 2.2, 0.07, -105.5);
      neighborhoodV43Group.add(street, walk);
      for (let dx = -16; dx <= 16; dx += 8) {
        const dm = new THREE.Mesh(getBoxGeo(2.6, 0.03, 0.2), dashM);
        dm.position.set(cx + dx, 0.11, -108.5);
        neighborhoodV43Group.add(dm);
      }
      // Başlangıç 3 yerleşik mahalle evi + bahçe ağaçları
      const baseCx = ci === 0 ? -141 : 141;
      neighborhoodV43Group.add(createLivedInHome3D(baseCx - 11.5, -115.2, 1, ci === 0 ? "#fef3c7" : "#f1f5f9", "#9a3412"));
      neighborhoodV43Group.add(createLivedInHome3D(baseCx, -115.6, 2, "#e2e8f0", "#7c2d12"));
      neighborhoodV43Group.add(createLivedInHome3D(baseCx + 11.5, -115.2, 1, "#fde68a", "#b45309"));
      neighborhoodV43Group.add(createPineTree(baseCx - 16.5, -114, 0.85), createPineTree(baseCx + 16.5, -114, 0.85));
    });

    // Ring Durakları
    neighborhoodV43Group.add(createNeighborhoodStop3D(-136, -96.5, ringUnlocked));
    neighborhoodV43Group.add(createNeighborhoodStop3D(136, -96.5, ringUnlocked));

    // Oyuncunun satın aldığı ek ev, apartman, çocuk parkı ve sahil rezidansları!
    const h = homes || {};
    const walls = ["#fef3c7", "#e0f2fe", "#f1f5f9", "#ffedd5", "#dcfce7"];
    for (let i = 0; i < (h.starterCottage || 0); i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const slot = Math.floor(i / 2);
      neighborhoodV43Group.add(createLivedInHome3D(side * (126 + slot * 7.5), -101.4, 1, walls[i % walls.length], "#b45309"));
    }
    for (let i = 0; i < (h.twinFamily || 0); i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const slot = Math.floor(i / 2);
      neighborhoodV43Group.add(createLivedInHome3D(side * (125 + slot * 8.2), -122.8, 2, walls[(i + 2) % walls.length], "#9a3412"));
    }
    for (let i = 0; i < (h.mahalleApt || 0); i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const slot = Math.floor(i / 2);
      neighborhoodV43Group.add(createLivedInHome3D(side * (162 + slot * 9.5), -114.5, 4, "#e2e8f0", "#7c2d12"));
    }
    for (let i = 0; i < (h.kidsPark || 0); i++) {
      const px = (i % 2 === 0 ? -1 : 1) * (152 + Math.floor(i / 2) * 8);
      const pz = -101.5;
      const grass = box(5.4, 0.12, 4.4, "#16a34a", { rough: 0.88, shadow: false });
      grass.position.set(px, 0.07, pz);
      const slide = box(0.9, 1.4, 1.8, "#facc15", { rough: 0.4, shadow: false });
      slide.position.set(px - 1.1, 0.78, pz);
      const gazebo = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.8, 6), getMat("#dc2626", { rough: 0.55 }));
      gazebo.position.set(px + 1.2, 2.0, pz);
      neighborhoodV43Group.add(grass, slide, gazebo, createFlowerBush(px, pz + 1.6, "#f43f5e"));
    }
    for (let i = 0; i < (h.kordonApt || 0); i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const slot = Math.floor(i / 2);
      neighborhoodV43Group.add(createLivedInHome3D(side * (176 + slot * 11), 62.5, 4, "#f8fafc", "#0369a1"));
    }
  }

  function ensureVfxPools3D() {
    if (coinSparkInstMesh || !THREE || typeof THREE.InstancedMesh !== "function") return;
    _vfxMat4 = new THREE.Matrix4();
    _vfxPos = new THREE.Vector3();
    _vfxQuat = new THREE.Quaternion();
    _vfxScale = new THREE.Vector3();
    _vfxEuler = new THREE.Euler();
    _vfxCol = new THREE.Color();

    const coinGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.1, 10);
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.55,
      metalness: 0.75,
      roughness: 0.2
    });
    coinSparkInstMesh = new THREE.InstancedMesh(coinGeo, coinMat, COIN_SPARK_MAX);
    coinSparkInstMesh.frustumCulled = false;
    scene.add(coinSparkInstMesh);

    const foamGeo = new THREE.SphereGeometry(0.32, 7, 6);
    const foamMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0xbae6fd,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      transparent: true,
      opacity: 0.78
    });
    foamBubbleInstMesh = new THREE.InstancedMesh(foamGeo, foamMat, FOAM_BUBBLE_MAX);
    foamBubbleInstMesh.frustumCulled = false;
    scene.add(foamBubbleInstMesh);

    _vfxScale.set(0, 0, 0);
    _vfxMat4.compose(_vfxPos, _vfxQuat, _vfxScale);
    for (let i = 0; i < COIN_SPARK_MAX; i++) {
      vfxCoinPool.push({ life: 0, maxLife: 1, x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, rot: 0, hex: 0xfacc15 });
      coinSparkInstMesh.setMatrixAt(i, _vfxMat4);
      if (coinSparkInstMesh.setColorAt) coinSparkInstMesh.setColorAt(i, _vfxCol.setHex(0xfacc15));
    }
    for (let i = 0; i < FOAM_BUBBLE_MAX; i++) {
      vfxFoamPool.push({ life: 0, maxLife: 1, x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, s: 1 });
      foamBubbleInstMesh.setMatrixAt(i, _vfxMat4);
    }
    coinSparkInstMesh.instanceMatrix.needsUpdate = true;
    foamBubbleInstMesh.instanceMatrix.needsUpdate = true;
  }

  function spawnCoinOrSparkBurst3D(ev) {
    if (!coinSparkInstMesh) return;
    const isSpark = ev.kind === "sparks";
    const cnt = Math.min(12, ev.count || 7);
    for (let i = 0; i < cnt; i++) {
      const slot = vfxCoinPool[vfxCoinCursor];
      vfxCoinCursor = (vfxCoinCursor + 1) % COIN_SPARK_MAX;
      const ang = (i / cnt) * Math.PI * 2 + Math.random() * 0.5;
      const spd = 1.6 + Math.random() * 2.2;
      slot.life = 0.85 + Math.random() * 0.35;
      slot.maxLife = slot.life;
      slot.x = ev.wx + (Math.random() - 0.5) * 0.8;
      slot.y = (ev.wy || 1.6) + Math.random() * 0.4;
      slot.z = ev.wz + (Math.random() - 0.5) * 0.8;
      slot.vx = Math.cos(ang) * spd;
      slot.vy = 5.4 + Math.random() * 2.6;
      slot.vz = Math.sin(ang) * spd;
      slot.rot = Math.random() * 6.28;
      slot.hex = isSpark ? (i % 2 === 0 ? 0x38bdf8 : 0xfde047) : 0xfacc15;
    }
  }

  function stepVfxPools3D(dt, washingWorldPos, isBirdseye) {
    ensureVfxPools3D();
    if (!coinSparkInstMesh || !foamBubbleInstMesh) return;

    if (window.CityLifeV43 && window.CityLifeV43.drainVfxEvents) {
      const pending = window.CityLifeV43.drainVfxEvents();
      for (let pi = 0; pi < pending.length; pi++) spawnCoinOrSparkBurst3D(pending[pi]);
    }

    if (washingWorldPos && !isBirdseye && Math.random() < 0.65) {
      const fs = vfxFoamPool[vfxFoamCursor];
      vfxFoamCursor = (vfxFoamCursor + 1) % FOAM_BUBBLE_MAX;
      fs.life = 0.75;
      fs.maxLife = 0.75;
      fs.x = washingWorldPos.wx + (Math.random() - 0.5) * 2.6;
      fs.y = 0.6 + Math.random() * 1.4;
      fs.z = washingWorldPos.wz + (Math.random() - 0.5) * 3.4;
      fs.vx = (Math.random() - 0.5) * 0.8;
      fs.vy = 1.4 + Math.random() * 1.1;
      fs.vz = (Math.random() - 0.5) * 0.8;
      fs.s = 0.65 + Math.random() * 0.65;
    }

    let anyCoin = false;
    for (let i = 0; i < COIN_SPARK_MAX; i++) {
      const p = vfxCoinPool[i];
      if (p.life > 0) {
        anyCoin = true;
        p.life -= dt;
        p.vy -= 12.5 * dt;
        p.x += p.vx * dt;
        p.y = Math.max(0.25, p.y + p.vy * dt);
        p.z += p.vz * dt;
        p.rot += 9.5 * dt;
        const sc = isBirdseye ? 0 : Math.min(1, p.life / 0.25);
        _vfxPos.set(p.x, p.y, p.z);
        _vfxEuler.set(Math.PI / 2, p.rot, 0.35);
        _vfxQuat.setFromEuler(_vfxEuler);
        _vfxScale.set(sc, sc, sc);
        _vfxMat4.compose(_vfxPos, _vfxQuat, _vfxScale);
        coinSparkInstMesh.setMatrixAt(i, _vfxMat4);
        if (coinSparkInstMesh.setColorAt) {
          coinSparkInstMesh.setColorAt(i, _vfxCol.setHex(p.hex));
        }
      } else if (p.y > -20) {
        anyCoin = true;
        p.y = -50;
        _vfxScale.set(0, 0, 0);
        _vfxMat4.compose(_vfxPos, _vfxQuat, _vfxScale);
        coinSparkInstMesh.setMatrixAt(i, _vfxMat4);
      }
    }
    if (anyCoin) {
      coinSparkInstMesh.instanceMatrix.needsUpdate = true;
      if (coinSparkInstMesh.instanceColor) coinSparkInstMesh.instanceColor.needsUpdate = true;
    }

    let anyFoam = false;
    for (let i = 0; i < FOAM_BUBBLE_MAX; i++) {
      const f = vfxFoamPool[i];
      if (f.life > 0) {
        anyFoam = true;
        f.life -= dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.z += f.vz * dt;
        const sc = isBirdseye ? 0 : f.s * Math.sin((f.life / f.maxLife) * Math.PI);
        _vfxPos.set(f.x, f.y, f.z);
        _vfxQuat.identity();
        _vfxScale.set(sc, sc, sc);
        _vfxMat4.compose(_vfxPos, _vfxQuat, _vfxScale);
        foamBubbleInstMesh.setMatrixAt(i, _vfxMat4);
      } else if (f.y > -20) {
        anyFoam = true;
        f.y = -50;
        _vfxScale.set(0, 0, 0);
        _vfxMat4.compose(_vfxPos, _vfxQuat, _vfxScale);
        foamBubbleInstMesh.setMatrixAt(i, _vfxMat4);
      }
    }
    if (anyFoam) foamBubbleInstMesh.instanceMatrix.needsUpdate = true;
  }

  // =========================================================================
  // 2. ARAZİ — DETAYLI 3D OTOPARK, FİSKİYE, CAM KUBBELİ AVM & GÖKDELEN PLAZA
  // =========================================================================
  function buildLand2Scene(group, data) {
    addCommonEnvironment(group, "mall");
    const emp = data.empire;
    if (!emp.land2Owned) {
      buildForSalePlot(group, "2. ARAZİ • SATILIK", "#38bdf8");
      return;
    }

    if (emp.parkingUnlocked) {
      const pTex = createNoiseTexture("#263042", "rgba(255,255,255,0.08)", "rgba(0,0,0,0.18)", 12, 6, "park_asphalt");
      const pFloor = box(38.4, 0.14, 16.8, "#ffffff", { map: pTex, texKey: "park_asphalt", rough: 0.86, shadow: false });
      pFloor.position.set(0, 0.12, to3DZ(196));
      pFloor.receiveShadow = true;
      group.add(pFloor);

      const lineMat = getMat("#f8fafc", { shadow: false });
      for (let col = 0; col <= 10; col++) {
        const lx = to3DX(64 + col * 34);
        const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 3.5), lineMat);
        l1.position.set(lx, 0.2, to3DZ(147));
        const l2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 3.5), lineMat);
        l2.position.set(lx, 0.2, to3DZ(239));
        group.add(l1, l2);
      }

      const makeGate = (gx, gz, col) => {
        const booth = box(2.3, 2.3, 1.9, "#1e293b");
        booth.position.set(gx, 1.15, gz);
        const roof = box(2.7, 0.32, 2.3, col, { emissive: col, emInt: 0.6 });
        roof.position.set(gx, 2.45, gz);
        group.add(booth, roof);
        const pivot = new THREE.Group();
        pivot.position.set(gx + 1.25, 1.05, gz + 0.5);
        const arm = box(3.3, 0.2, 0.2, "#ef4444");
        arm.position.set(1.65, 0, 0);
        pivot.add(arm);
        group.add(pivot);
        return pivot;
      };
      animRefs.entryBarrier = makeGate(to3DX(74), to3DZ(98), "#22c55e");
      animRefs.exitBarrier = makeGate(to3DX(378), to3DZ(98), "#f59e0b");
    } else {
      const pPlot = box(38.4, 0.12, 16.8, "#1e293b", { op: 0.55 });
      pPlot.position.set(0, 0.08, to3DZ(196));
      group.add(pPlot);
    }

    // Mermer Süs Havuzu & Fıskiye
    const fz = to3DZ(303);
    const basin = cyl(3.4, 3.7, 0.72, 20, "#f1f5f9", { rough: 0.35 });
    basin.position.set(0, 0.38, fz);
    const water = cyl(3.0, 3.0, 0.64, 20, "#38bdf8", { emissive: "#0ea5e9", emInt: 0.6, rough: 0.1 });
    water.position.set(0, 0.48, fz);
    const jet = cyl(0.24, 0.52, 2.1, 10, "#e0f2fe", { emissive: "#bae6fd", emInt: 0.9, op: 0.85 });
    jet.position.set(0, 1.65, fz);
    animRefs.fountainRings = [jet];
    group.add(basin, water, jet);

    // Meydan çiçek saksıları
    [[-6.8, fz], [6.8, fz], [-11, fz - 3], [11, fz - 3]].forEach(([px, pz], i) => {
      group.add(createFlowerBush(px, pz, i % 2 === 0 ? "#facc15" : "#f43f5e"));
    });

    group.add(createStreetLamp3D(64, 294));
    group.add(createStreetLamp3D(416, 294));

    // 3D OTOYOL GRAND AVM (v34.0 — bina_04 Şehir AVM Cam Kubbeli Özel 3B Model!)
    const M23 = window.MechanicsV23;
    const bShort2 = M23 ? M23.getBrandShort(data) : "OTOYOL";
    if (emp.mallUnlocked) {
      const mx = to3DX(174);
      const mz = to3DZ(456);
      if (!placeSPBuilding(group, group, "mall", mx, 0.08, mz, { scale: 1.52, noTrees: true, signText: `${bShort2} GRAND AVM` })) {
        const mw = 23.0;
        const md = 24.0;
        const mallBase = box(mw, 5.8, md, "#1e293b");
        mallBase.position.set(mx, 2.95, mz);
        group.add(mallBase);
      }
    } else {
      const mPlot = box(22.4, 0.14, 23.4, "#1e293b", { op: 0.55 });
      mPlot.position.set(to3DX(174), 0.08, to3DZ(456));
      group.add(mPlot);
    }

    const logLvl = emp.sideLevels.logistics || 0;
    if (logLvl > 0) {
      const lx = to3DX(370);
      const lz = to3DZ(388);
      if (!placeSPBuilding(group, group, "logistics_hub", lx, 0.08, lz, {
        scale: 0.72,
        heightMult: 0.85 + logLvl * 0.12,
        signText: "LOJİSTİK ÜSSÜ"
      })) {
        const lh = 3.0 + logLvl * 0.5;
        const wh = box(10.8, lh, 10.8, "#065f46", { rough: 0.65 });
        wh.position.set(lx, lh / 2 + 0.1, lz);
        group.add(wh);
      }
    } else {
      const lPlot = box(10.6, 0.14, 10.6, "#1e293b", { op: 0.55 });
      lPlot.position.set(to3DX(370), 0.08, to3DZ(388));
      group.add(lPlot);
    }

    const offLvl = emp.sideLevels.office || 0;
    if (offLvl > 0) {
      const ox = to3DX(370);
      const oz = to3DZ(524);
      if (!placeSPBuilding(group, group, "plaza", ox, 0.08, oz, {
        scale: 0.9,
        floors: 3 + offLvl * 2,
        noTrees: true,
        signText: `${bShort2} PLAZA`
      })) {
        const oh = 5.5 + offLvl * 2.0;
        const tower = box(10.4, oh, 10.4, "#0f172a");
        tower.position.set(ox, oh / 2 + 0.1, oz);
        group.add(tower);
      }
    } else {
      const oPlot = box(10.2, 0.14, 10.2, "#1e293b", { op: 0.55 });
      oPlot.position.set(to3DX(370), 0.08, to3DZ(524));
      group.add(oPlot);
    }
  }

  // =========================================================================
  // 3. ARAZİ — 3D GO-KART, DÖNEN DÖNME DOLAP, RAFİNERİ & TERMAL BUNGALOVLAR
  // =========================================================================
  function buildLand3Scene(group, data) {
    addCommonEnvironment(group, "resort");
    const l3 = data.empire.land3;
    if (!l3 || !l3.owned) {
      buildForSalePlot(group, "3. ARAZİ • SATILIK", "#a855f7");
      return;
    }

    if (l3.themeUnlocked) {
      const trackOuter = cyl(6.6, 6.6, 0.22, 24, "#1e293b", { shadow: false });
      trackOuter.scale.set(1.15, 1, 0.82);
      trackOuter.position.set(to3DX(122), 0.16, to3DZ(194));
      const trackInner = cyl(4.0, 4.0, 0.28, 20, "#22c55e", { shadow: false });
      trackInner.scale.set(1.15, 1, 0.82);
      trackInner.position.set(to3DX(122), 0.18, to3DZ(194));
      // Kırmızı-beyaz Go-Kart yarış bordürleri
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        const kb = box(0.9, 0.22, 0.35, i % 2 === 0 ? "#ef4444" : "#f8fafc", { shadow: false });
        kb.position.set(to3DX(122) + Math.cos(a) * 7.6, 0.2, to3DZ(194) + Math.sin(a) * 5.4);
        kb.rotation.y = -a + Math.PI / 2;
        group.add(kb);
      }
      group.add(trackOuter, trackInner);

      const wx = to3DX(218);
      const wz = to3DZ(252);
      if (!placeSPBuilding(group, group, "lunapark", wx, 0.08, wz, {
        scale: 1.02,
        noBasePad: true,
        noTrees: true,
        signText: "ŞEHİR LUNAPARKI"
      })) {
        const wr = 5.4;
        const legL = cyl(0.22, 0.32, 8.2, 6, "#e2e8f0", { metal: 0.6 });
        legL.position.set(wx - 1.8, 4.0, wz);
        legL.rotation.z = -0.22;
        const legR = cyl(0.22, 0.32, 8.2, 6, "#e2e8f0", { metal: 0.6 });
        legR.position.set(wx + 1.8, 4.0, wz);
        legR.rotation.z = 0.22;
        group.add(legL, legR);

        const wheelHub = new THREE.Group();
        wheelHub.position.set(wx, 7.6, wz);
        const rim = new THREE.Mesh(
          new THREE.TorusGeometry(wr, 0.22, 8, 28),
          getMat("#fde047", { emissive: "#facc15", emInt: 1.0, metal: 0.4 })
        );
        wheelHub.add(rim);
        animRefs.ferrisCabins = [];
        animRefs.ferrisWheel = wheelHub;
        group.add(wheelHub);
      }
    } else {
      const thPlot = box(16.5, 0.14, 14.5, "#1e293b", { op: 0.55 });
      thPlot.position.set(to3DX(150), 0.08, to3DZ(210));
      group.add(thPlot);
    }

    const fx = to3DX(346);
    const fz = to3DZ(219);
    const flPad = box(16.2, 0.16, 22.4, "#334155", { shadow: false });
    flPad.position.set(fx, 0.1, fz);
    group.add(flPad);

    if (l3.refineryUnlocked) {
      [fx - 3.5, fx + 3.5].forEach((sx) => {
        const tank = cyl(2.3, 2.3, 5.0, 18, "#e2e8f0", { metal: 0.65, rough: 0.24 });
        tank.position.set(sx, 2.7, to3DZ(164));
        group.add(tank);
      });
      const pipe = cyl(0.3, 0.3, 7.0, 8, "#facc15", { metal: 0.5 });
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(fx, 4.3, to3DZ(164));
      const stack = cyl(0.45, 0.65, 8.2, 10, "#94a3b8", { metal: 0.5 });
      stack.position.set(fx, 4.2, to3DZ(142));
      group.add(pipe, stack);
    }

    if (l3.resortUnlocked) {
      const rz = to3DZ(469);
      const deck = box(14.0, 0.26, 16.4, "#a16207", { rough: 0.78 });
      deck.position.set(0, 0.16, rz);
      const pool = box(10.8, 0.3, 13.8, "#38bdf8", { emissive: "#0284c7", emInt: 0.6, rough: 0.1 });
      pool.position.set(0, 0.2, rz);
      group.add(deck, pool);

      [[-6.2, rz - 4], [6.2, rz - 4], [-6.2, rz + 4], [6.2, rz + 4]].forEach(([ux, uz], idx) => {
        const pole = cyl(0.08, 0.08, 2.4, 6, "#f8fafc");
        pole.position.set(ux, 1.2, uz);
        const top = new THREE.Mesh(
          new THREE.ConeGeometry(1.5, 0.65, 8),
          getMat(idx % 2 === 0 ? "#f43f5e" : "#facc15", { rough: 0.6 })
        );
        top.position.set(ux, 2.5, uz);
        top.castShadow = true;
        group.add(pole, top);
      });

      ["b1", "b2", "b3", "b4", "b5", "b6"].forEach((bk, idx) => {
        const st = l3.bungalows && l3.bungalows[bk];
        if (!st || !st.owned) return;
        const isLeft = idx < 3;
        const row = idx % 3;
        const bx = isLeft ? to3DX(106) : to3DX(374);
        const bz = to3DZ(404 + row * 56);
        const base = box(6.6, 0.38, 4.3, "#78350f");
        base.position.set(bx, 0.24, bz);
        const roof = new THREE.Mesh(
          new THREE.CylinderGeometry(2.4, 2.4, 6.0, 3),
          getMat("#92400e", { rough: 0.76 })
        );
        roof.rotation.z = Math.PI / 2;
        roof.position.set(bx, 1.85, bz);
        roof.castShadow = true;
        const glass = box(0.28, 2.0, 2.9, st.rented ? "#fde047" : "#334155", {
          emissive: st.rented ? "#facc15" : "#000000",
          emInt: st.rented ? 0.95 : 0
        });
        glass.position.set(bx + (isLeft ? 3.05 : -3.05), 1.4, bz);
        group.add(base, roof, glass);
      });
    } else {
      const rsPlot = box(34.0, 0.14, 16.5, "#1e293b", { op: 0.55 });
      rsPlot.position.set(0, 0.08, to3DZ(469));
      group.add(rsPlot);
    }
  }

  // =========================================================================
  // 4.–10. ARAZİLER — 6 İKONİK ÇOK KATLI 3D MEGA PROJE
  // =========================================================================
  function buildExtraLandScene(group, data, landId) {
    addCommonEnvironment(group, "vip");
    const st = data.empire.extraLands && data.empire.extraLands[landId];
    animRefs.hotelRoomMeshes = [];

    if (!st || !st.owned) {
      const lDef = window.ExtraLandsSystem ? window.ExtraLandsSystem.getLandDef(landId) : null;
      // v39.0 — 6. ARAZİ (İSTASYONUN TAM KARŞISI): İLK GÜNDEN CANLI ÇALIŞAN 3B RAKİP BENZİNLİK (KAYA PETROL!)
      if (landId === "land6") {
        const fcTex = createNoiseTexture("#2c313b", "rgba(255,255,255,0.06)", "rgba(0,0,0,0.2)", 10, 8, "rival_forecourt");
        const rPad = box(34, 0.16, 26, "#ffffff", { map: fcTex, texKey: "rival_forecourt", rough: 0.9, shadow: false });
        rPad.position.set(0, 0.1, to3DZ(310));
        const canTop = box(20, 0.65, 9.2, "#1e293b", { rough: 0.45 });
        canTop.position.set(0, 5.1, to3DZ(275));
        const canBand = box(20.3, 0.42, 9.5, "#dc2626", { emissive: "#b91c1c", emInt: 0.45 });
        canBand.position.set(0, 4.7, to3DZ(275));
        [-7.6, 7.6].forEach((px) => {
          [-2.8, 2.8].forEach((pz) => {
            const col = cyl(0.32, 0.36, 4.8, 8, "#cbd5e1", { metal: 0.4 });
            col.position.set(px, 2.4, to3DZ(275) + pz);
            group.add(col);
          });
        });
        [-4.2, 4.2].forEach((ix) => {
          const isl = box(1.9, 0.25, 4.2, "#94a3b8", { shadow: false });
          isl.position.set(ix, 0.22, to3DZ(275));
          const pmp = box(0.9, 1.85, 0.95, "#dc2626", { rough: 0.35 });
          pmp.position.set(ix, 1.2, to3DZ(275));
          group.add(isl, pmp);
        });
        const rTex = createWindowFacadeTexture("#1e293b", "#334155", "#fca5a5", 4, 2, true);
        const rShopMat = new THREE.MeshStandardMaterial({ map: rTex, roughness: 0.5 });
        const rShop = new THREE.Mesh(getBoxGeo(16.5, 4.3, 7.2), rShopMat);
        rShop.position.set(0, 2.25, to3DZ(435));
        rShop.castShadow = true;
        rShop.receiveShadow = true;
        group.add(rPad, canTop, canBand, rShop);
        addDetailedRoof(group, 0, 5.45, to3DZ(275), 20.2, 9.4, "#0f172a", "#ef4444", "⚔️ KAYA PETROL", "#991b1b");
        addDetailedRoof(group, 0, 4.45, to3DZ(435), 16.8, 7.5, "#1e293b", "#f97316", "RAKİP MARKET", "#7c2d12");
        return;
      }
      if (lDef && lDef.rivalBoss) {
        // ⚔️ RAKİP PATRONUN İŞLETTİĞİ 3D TESİS (Satın Alıp Devralana Kadar Rakip Bayrağıyla Durur!)
        const rCol = lDef.rivalColor || "#dc2626";
        const rPad = box(28, 0.2, 22, "#1e293b", { shadow: false });
        rPad.position.set(0, 0.12, to3DZ(370));
        const rTex = createWindowFacadeTexture("#18181b", "#3f3f46", "#fca5a5", 4, 3);
        const rMat = new THREE.MeshStandardMaterial({ map: rTex, emissive: new THREE.Color(rCol), emissiveIntensity: 0.22, roughness: 0.35 });
        const rTower = new THREE.Mesh(getBoxGeo(21, 8.8, 15.5), rMat);
        rTower.position.set(0, 4.5, to3DZ(385));
        rTower.castShadow = true;
        group.add(rPad, rTower);
        addDetailedRoof(group, 0, 9.05, to3DZ(385), 21.4, 15.9, "#090d1a", rCol, lDef.rivalBuildTitle || "RAKİP TESİS", rCol);
        return;
      }
      const lNum = landId.replace("land", "");
      buildForSalePlot(group, `${lNum}. ARAZİ • SATILIK`, "#facc15");
      return;
    }

    const fcTex = createNoiseTexture("#2b3547", "rgba(255,255,255,0.08)", "rgba(0,0,0,0.16)", 10, 4, "vip_drive");
    const forecourt = box(35, 0.14, 12.5, "#ffffff", { map: fcTex, texKey: "vip_drive", rough: 0.82, shadow: false });
    forecourt.position.set(0, 0.1, to3DZ(175));
    const carpet = box(6.6, 0.18, 6.2, "#dc2626", { emissive: "#991b1b", emInt: 0.35 });
    carpet.position.set(0, 0.14, to3DZ(222));
    // Lüks Mermer Giriş Saçağı (Porte-Cochère) & Sütunlar!
    const pcRoof = box(8.6, 0.42, 4.4, "#f8fafc", { rough: 0.35 });
    pcRoof.position.set(0, 3.4, to3DZ(240));
    const pcTrim = box(8.8, 0.18, 4.6, "#facc15", { emissive: "#eab308", emInt: 0.65 });
    pcTrim.position.set(0, 3.16, to3DZ(240));
    [-3.6, 3.6].forEach((px) => {
      const col = cyl(0.32, 0.38, 3.3, 10, "#f8fafc", { rough: 0.3 });
      col.position.set(px, 1.65, to3DZ(226));
      group.add(col);
    });
    group.add(forecourt, carpet, pcRoof, pcTrim);

    group.add(createStreetLamp3D(76, 128));
    group.add(createStreetLamp3D(404, 128));

    if (!st.projectKey) {
      const site = box(28, 0.36, 22, "#475569");
      site.position.set(0, 0.22, to3DZ(416));
      group.add(site);
      return;
    }

    const floors = st.floorsLvl || 1;
    const cx = 0;
    const cz = to3DZ(420);
    const totalH = 4.2 + floors * 3.0;

    // v34.0 — 4..16. Arazilerdeki Mega Projeler İçin Özel 3B Modeller (bina_05, 07, 08, 11, 14, 19, 24, 25, 28, 32)!
    const M23P = window.MechanicsV23;
    const bShortP = M23P ? M23P.getBrandShort(data) : "PATRON";
    const EXTRA_SP_PROJECTS = {
      stadium:     { key: "stadium",     scale: 1.45, signText: `${bShortP} ŞEHİR STADYUMU` },
      convention:  { key: "convention",  scale: 1.52, signText: `${bShortP} KONGRE & SİNEMA` },
      aquapark:    { key: "aquapark",    scale: 1.52, signText: `${bShortP} SU & SPOR KOMPLEKSİ` },
      university:  { key: "university",  scale: 1.52, signText: `${bShortP} ÜNİVERSİTESİ` },
      powerplant:  { key: "powerplant",  scale: 1.52, signText: `${bShortP} YEŞİL ENERJİ` },
      banktower:   { key: "banktower",   scale: 1.55, floors: 4 + floors, signText: `${bShortP} BANK GENEL MÜD.` },
      hotel:       { key: "hotel",       scale: 1.52, floors: 3 + floors, signText: `GRAND ${bShortP} OTEL` },
      hospital:    { key: "hospital",    scale: 1.52, floors: 3 + floors, signText: `${bShortP} ŞEHİR HASTANESİ` },
      autofactory: { key: "autofactory", scale: 1.55, signText: `${bShortP} OTOMOTİV ÜSSÜ` },
      techpark:    { key: "plaza",       scale: 1.45, floors: 4 + floors, signText: `${bShortP} TEKNOKENT` }
    };
    const spCfg = EXTRA_SP_PROJECTS[st.projectKey];
    if (spCfg && window.CustomModels3D && window.CustomModels3D.hasBuilding(spCfg.key)) {
      const placed = placeSPBuilding(group, group, spCfg.key, cx, 0.08, cz, {
        scale: spCfg.scale,
        floors: spCfg.floors,
        heightMult: spCfg.floors ? 1.0 : 1 + (floors - 1) * 0.14,
        noBasePad: true,
        noTrees: true,
        signText: spCfg.signText
      });
      if (placed) {
        if (st.vipUpgrade) {
          const vipPool = box(8.6, 0.35, 5.2, "#38bdf8", { emissive: "#0ea5e9", emInt: 0.78, rough: 0.1 });
          vipPool.position.set(-12.5, 0.28, to3DZ(252));
          group.add(vipPool);
        }
        if (st.heliUpgrade) {
          const pad = cyl(3.8, 4.0, 0.3, 20, "#1e293b");
          pad.position.set(12.5, 0.25, to3DZ(252));
          const ring = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.18, 8, 24), getMat("#facc15", { emissive: "#fde047", emInt: 1.0 }));
          ring.rotation.x = Math.PI / 2;
          ring.position.set(12.5, 0.44, to3DZ(252));
          group.add(pad, ring);
        }
        return;
      }
    }

    if (st.projectKey === "stadium") {
      const pitch = box(24, 0.25, 16, "#16a34a", { rough: 0.85, shadow: false });
      pitch.position.set(cx, 0.22, cz);
      const midLine = box(0.25, 0.28, 15.6, "#ffffff", { shadow: false });
      midLine.position.set(cx, 0.23, cz);
      group.add(pitch, midLine);
      const standH = 2.8 + floors * 1.1;
      [
        [32, standH, 4.2, cx, standH / 2, cz - 10.2],
        [32, standH, 4.2, cx, standH / 2, cz + 10.2],
        [4.2, standH, 24.4, cx - 14.2, standH / 2, cz],
        [4.2, standH, 24.4, cx + 14.2, standH / 2, cz]
      ].forEach(([w, h, d, x, y, z]) => {
        const stand = box(w, h, d, "#065f46", { rough: 0.65 });
        stand.position.set(x, y, z);
        const rim = box(w + 0.3, 0.45, d + 0.3, "#4ade80", { emissive: "#22c55e", emInt: 0.7 });
        rim.position.set(x, h + 0.2, z);
        group.add(stand, rim);
      });
      [[-15.5, -11.5], [15.5, -11.5], [-15.5, 11.5], [15.5, 11.5]].forEach(([px, pz]) => {
        const pylon = cyl(0.3, 0.45, standH + 7, 8, "#cbd5e1", { metal: 0.6 });
        pylon.position.set(cx + px, (standH + 7) / 2, cz + pz);
        const lampHead = box(2.4, 1.2, 0.9, "#fef9c3", { emissive: "#fef08a", emInt: 1.5 });
        lampHead.position.set(cx + px, standH + 7.2, cz + pz);
        group.add(pylon, lampHead);
      });
    } else if (st.projectKey === "convention") {
      const body = box(30, totalH * 0.72, 22, "#4c1d95", { rough: 0.52 });
      body.position.set(cx, totalH * 0.36 + 0.1, cz);
      const cornice = box(31.2, 0.68, 23.2, "#facc15", { emissive: "#eab308", emInt: 0.45, metal: 0.5 });
      cornice.position.set(cx, totalH * 0.72 + 0.35, cz);
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(8.2, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        getMat("#f59e0b", { metal: 0.75, rough: 0.22, emissive: "#ca8a04", emInt: 0.35 })
      );
      dome.position.set(cx, totalH * 0.72 + 0.5, cz);
      dome.castShadow = true;
      group.add(body, cornice, dome);
      for (let i = 0; i < 6; i++) {
        const col = cyl(0.45, 0.52, totalH * 0.7, 10, "#f8fafc", { rough: 0.3 });
        col.position.set(cx - 11.5 + i * 4.6, totalH * 0.35 + 0.1, cz - 11.6);
        group.add(col);
      }
    } else if (st.projectKey === "agrifarm") {
      // 🌾 ORGANİK ÇİFTLİK: Cam Seralar, Kırmızı Çiftlik Ambarı, Tahıl Silosu & Dönen Yel Değirmeni!
      [-9.5, -1.5].forEach((gx) => {
        const ghBase = box(6.6, 1.4, 15.5, "#f1f5f9");
        ghBase.position.set(gx, 0.8, cz + 1.5);
        const ghGlass = new THREE.Mesh(
          new THREE.CylinderGeometry(3.3, 3.3, 15.2, 12, 1, false, 0, Math.PI),
          getMat("#86efac", { emissive: "#22c55e", emInt: 0.35, op: 0.82, rough: 0.15 })
        );
        ghGlass.rotation.z = Math.PI / 2;
        ghGlass.rotation.y = Math.PI / 2;
        ghGlass.position.set(gx, 1.5, cz + 1.5);
        group.add(ghBase, ghGlass);
      });
      // Kırmızı Çiftlik Ambarı + Tahıl Silosu
      const barn = box(10.5, 4.6 + floors * 0.5, 11.5, "#991b1b", { rough: 0.72 });
      barn.position.set(9.2, (4.6 + floors * 0.5) / 2 + 0.1, cz - 2.0);
      addDetailedRoof(group, 9.2, 4.8 + floors * 0.5, cz - 2.0, 10.8, 11.8, "#450a0a", "#84cc16", "ORGANİK ÇİFTLİK", "#7f1d1d");
      const silo = cyl(2.2, 2.2, 8.5 + floors * 0.8, 16, "#cbd5e1", { metal: 0.65, rough: 0.25 });
      silo.position.set(14.5, (8.5 + floors * 0.8) / 2, cz + 6.5);
      const siloCap = new THREE.Mesh(new THREE.SphereGeometry(2.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), getMat("#94a3b8", { metal: 0.65 }));
      siloCap.position.set(14.5, 8.5 + floors * 0.8, cz + 6.5);
      group.add(barn, silo, siloCap);
      // Dönen Rüzgar Değirmeni
      const wmTower = cyl(0.45, 1.1, 8.8, 8, "#f8fafc");
      wmTower.position.set(6.8, 4.4, cz + 7.2);
      const wmRotor = new THREE.Group();
      wmRotor.position.set(6.8, 8.6, cz + 6.5);
      for (let b = 0; b < 4; b++) {
        const bl = box(0.55, 5.6, 0.12, "#fde047", { emissive: "#eab308", emInt: 0.35 });
        bl.rotation.z = (b * Math.PI) / 2;
        wmRotor.add(bl);
      }
      animRefs.windRotors.push(wmRotor);
      group.add(wmTower, wmRotor);
    } else if (st.projectKey === "aquapark") {
      // 🎢 DEV AQUAPARK: Turkuaz Dalga Havuzu, Güneşlenme Terası & 3 Renkli Su Kaydırağı Kulesi!
      const deck = box(32, 0.32, 21, "#fde68a", { rough: 0.8 });
      deck.position.set(cx, 0.2, cz);
      const wavePool = box(21, 0.42, 15.5, "#22d3ee", { emissive: "#0284c7", emInt: 0.72, rough: 0.08 });
      wavePool.position.set(cx - 3.8, 0.28, cz);
      group.add(deck, wavePool);

      const towerH = 6.5 + floors * 2.1;
      const slideTower = box(5.8, towerH, 5.8, "#0284c7", { rough: 0.4 });
      slideTower.position.set(10.8, towerH / 2 + 0.1, cz - 3.5);
      addDetailedRoof(group, 10.8, towerH + 0.2, cz - 3.5, 6.2, 6.2, "#0c4a6e", "#fde047", "AQUAPARK", "#0369a1");
      group.add(slideTower);

      // 3 Renkli Kıvrımlı Su Kaydırağı Tüpü (Havuza İner!)
      [
        { col: "#ef4444", dz: -4.2, hMul: 0.92 },
        { col: "#facc15", dz: 0.0,  hMul: 0.75 },
        { col: "#ec4899", dz: 4.2,  hMul: 0.58 }
      ].forEach((sl) => {
        const chute = cyl(0.75, 0.75, 15.5, 12, sl.col, { emissive: sl.col, emInt: 0.35, rough: 0.22 });
        chute.position.set(3.5, towerH * sl.hMul * 0.52, cz + sl.dz);
        chute.rotation.z = 1.05;
        group.add(chute);
      });
    } else if (st.projectKey === "filmstudio") {
      // 🎬 FİLM & DİZİ STÜDYOSU: İki Dev Çekim Hangarı, Yeşil Perde Sahnesi & Projektörler!
      const hH = 5.4 + floors * 1.1;
      [-8.2, 8.2].forEach((hx, idx) => {
        const hangar = box(13.5, hH, 16.5, "#27272a", { rough: 0.55 });
        hangar.position.set(hx, hH / 2 + 0.1, cz + 2.0);
        addDetailedRoof(group, hx, hH + 0.2, cz + 2.0, 13.8, 16.8, "#18181b", "#f43f5e", idx === 0 ? "STÜDYO A" : "STÜDYO B", "#9f1239");
        group.add(hangar);
      });
      // Açık Hava Yeşil Perde (Greenbox) Çekim Sahnesi
      const greenStage = box(11.5, 3.8, 0.45, "#22c55e", { emissive: "#16a34a", emInt: 0.85 });
      greenStage.position.set(0, 2.0, cz - 8.2);
      const greenFloor = box(11.5, 0.22, 5.4, "#22c55e", { emissive: "#16a34a", emInt: 0.55 });
      greenFloor.position.set(0, 0.22, cz - 5.6);
      group.add(greenStage, greenFloor);
    } else if (st.projectKey === "university") {
      // 🎓 ÖZEL ÜNİVERSİTE: Kırmızı Tuğla Fakülte Kanatları, Kubbeli Kütüphane & Saat Kulesi!
      const uH = 4.6 + floors * 1.4;
      const mainWing = box(28, uH, 8.5, "#7c2d12", { rough: 0.62 });
      mainWing.position.set(cx, uH / 2 + 0.1, cz + 5.5);
      const leftWing = box(7.5, uH * 0.88, 12.5, "#9a3412", { rough: 0.62 });
      leftWing.position.set(-10.2, (uH * 0.88) / 2 + 0.1, cz - 3.5);
      const rightWing = box(7.5, uH * 0.88, 12.5, "#9a3412", { rough: 0.62 });
      rightWing.position.set(10.2, (uH * 0.88) / 2 + 0.1, cz - 3.5);
      addDetailedRoof(group, cx, uH + 0.2, cz + 5.5, 28.4, 8.8, "#1e293b", "#fbbf24", "ÜNİVERSİTE", "#7c2d12");
      // Saat Kulesi + Işıklı Saat Kadranı
      const clockH = uH + 6.5;
      const clockTower = box(4.4, clockH, 4.4, "#b45309", { rough: 0.5 });
      clockTower.position.set(cx, clockH / 2 + 0.1, cz + 4.5);
      const clockFace = cyl(1.35, 1.35, 0.35, 16, "#fef9c3", { emissive: "#fde047", emInt: 1.3 });
      clockFace.rotation.x = Math.PI / 2;
      clockFace.position.set(cx, clockH - 1.8, cz + 2.2);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(3.2, 3.8, 4), getMat("#0f172a", { metal: 0.5 }));
      spire.rotation.y = Math.PI / 4;
      spire.position.set(cx, clockH + 1.9, cz + 4.5);
      group.add(mainWing, leftWing, rightWing, clockTower, clockFace, spire);
    } else if (st.projectKey === "powerplant") {
      // ⚡ RÜZGAR & GÜNEŞ ENERJİ SANTRALİ: Dönen 3 Kanatlı Dev Rüzgar Türbinleri & Güneş Tarlası!
      const ctrl = box(11.5, 3.8, 7.5, "#0f172a", { metal: 0.4 });
      ctrl.position.set(-9.5, 2.0, cz + 5.5);
      addDetailedRoof(group, -9.5, 4.0, cz + 5.5, 11.8, 7.8, "#1e293b", "#38bdf8", "ENERJİ SANTRALİ", "#0284c7");
      group.add(ctrl);

      // Mavi Güneş Paneli Sıraları
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          const sp = box(5.8, 0.18, 3.6, "#0284c7", { emissive: "#0369a1", emInt: 0.55, metal: 0.8, rough: 0.15 });
          sp.position.set(-10.5 + c * 7.0, 1.15, cz - 6.5 + r * 5.2);
          sp.rotation.x = 0.36;
          group.add(sp);
        }
      }

      // Dönen Dev Beyaz Rüzgar Türbinleri (Seviyeye Göre 2..4 Adet!)
      const turbCount = Math.min(4, 1 + floors);
      [-11, -3.5, 4.5, 12.5].slice(0, turbCount).forEach((tx, idx) => {
        const tH = 11.5 + (idx % 2) * 2.0;
        const mast = cyl(0.28, 0.65, tH, 10, "#f8fafc", { rough: 0.3 });
        mast.position.set(tx, tH / 2, cz + 6.5);
        const nacelle = box(1.1, 1.1, 2.4, "#f1f5f9");
        nacelle.position.set(tx, tH, cz + 6.5);
        const rotor = new THREE.Group();
        rotor.position.set(tx, tH, cz + 5.2);
        for (let b = 0; b < 3; b++) {
          const holder = new THREE.Group();
          holder.rotation.z = (b * Math.PI * 2) / 3;
          const blade = box(0.42, 5.4, 0.12, "#ffffff", { rough: 0.25 });
          blade.position.y = 2.7;
          holder.add(blade);
          rotor.add(holder);
        }
        animRefs.windRotors.push(rotor);
        group.add(mast, nacelle, rotor);
      });
    } else if (st.projectKey === "twintowers") {
      // 🏙️ İKİZ KULELER LÜKS REZİDANS: Cam Gökyüzü Köprülü Çift Gökdelen!
      const tH = 7.5 + floors * 3.4;
      const M23 = window.MechanicsV23;
      const bShortT = M23 ? M23.getBrandShort(data) : "PLATİN";
      const twTex = createWindowFacadeTexture("#0f172a", "#0284c7", "#bae6fd", 3, floors + 1);
      const twMat = new THREE.MeshStandardMaterial({ map: twTex, emissive: new THREE.Color("#38bdf8"), emissiveMap: twTex, emissiveIntensity: 0.35, metalness: 0.7, roughness: 0.18 });
      [-8.6, 8.6].forEach((tx, idx) => {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(11.6, tH, 14.5), twMat);
        tower.position.set(tx, tH / 2 + 0.1, cz);
        tower.castShadow = true;
        group.add(tower);
        addDetailedRoof(group, tx, tH + 0.2, cz, 11.8, 14.8, "#0f172a", "#38bdf8", idx === 0 ? `${bShortT} KULE A` : "KULE B", "#0369a1");
      });
      // Gökyüzü Köprüsü (Skybridge)
      const bridgeY = tH * 0.68;
      const skyBridge = box(7.2, 2.4, 5.6, "#7dd3fc", { emissive: "#0284c7", emInt: 0.75, metal: 0.8, rough: 0.12 });
      skyBridge.position.set(0, bridgeY, cz);
      group.add(skyBridge);
    } else if (st.projectKey === "airport") {
      // ✈️ ÖZEL HAVALİMANI & VIP JET TERMİNALİ: Pist, Radar Kulesi ve 3D Beyaz Yolcu Jeti!
      const termH = 4.5 + floors * 0.9;
      const term = box(24, termH, 8.8, "#0c4a6e", { metal: 0.55, rough: 0.25 });
      term.position.set(-2.5, termH / 2 + 0.1, cz - 5.5);
      addDetailedRoof(group, -2.5, termH + 0.2, cz - 5.5, 24.4, 9.2, "#0f172a", "#38bdf8", "VIP HAVALİMANI", "#0284c7");
      group.add(term);

      // Hava Trafik Kontrol Kulesi + Dönen Radar
      const atcH = 11.5 + floors * 1.4;
      const atcShaft = cyl(1.2, 1.8, atcH, 10, "#e2e8f0");
      atcShaft.position.set(12.8, atcH / 2, cz - 5.5);
      const atcCab = cyl(2.6, 2.0, 2.4, 12, "#38bdf8", { emissive: "#0284c7", emInt: 0.65, metal: 0.8 });
      atcCab.position.set(12.8, atcH + 1.0, cz - 5.5);
      const radarPivot = new THREE.Group();
      radarPivot.position.set(12.8, atcH + 2.6, cz - 5.5);
      radarPivot.add(box(3.4, 0.55, 0.35, "#fde047", { emissive: "#facc15", emInt: 0.8 }));
      animRefs.radarRotors.push(radarPivot);
      group.add(atcShaft, atcCab, radarPivot);

      // Pist / Apron Asfaltı + Yeşil Pist Işıkları + 3D Beyaz Yolcu Jeti!
      const runway = box(36, 0.18, 10.5, "#1e293b", { shadow: false });
      runway.position.set(0, 0.18, cz + 5.8);
      group.add(runway);
      for (let rx = -15; rx <= 15; rx += 6) {
        const dash = box(2.6, 0.05, 0.35, "#f8fafc", { shadow: false });
        dash.position.set(rx, 0.29, cz + 5.8);
        const lgt = box(0.35, 0.25, 0.35, "#4ade80", { emissive: "#22c55e", emInt: 1.5, shadow: false });
        lgt.position.set(rx, 0.32, cz + 10.6);
        group.add(dash, lgt);
      }
      // 3D Beyaz VIP Jet Uçağı
      const jet = new THREE.Group();
      const fuselage = cyl(1.15, 1.15, 16.5, 14, "#f8fafc", { rough: 0.2, metal: 0.3 });
      fuselage.rotation.z = Math.PI / 2;
      fuselage.position.y = 1.65;
      const nose = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.2, 14), getMat("#f8fafc", { rough: 0.2 }));
      nose.rotation.z = -Math.PI / 2;
      nose.position.set(9.8, 1.65, 0);
      const wings = box(3.2, 0.18, 14.8, "#cbd5e1", { metal: 0.55 });
      wings.position.set(0.5, 1.5, 0);
      const tailFin = box(2.4, 3.4, 0.22, "#0284c7", { emissive: "#0369a1", emInt: 0.4 });
      tailFin.position.set(-7.2, 3.2, 0);
      jet.add(fuselage, nose, wings, tailFin);
      jet.position.set(-1.5, 0.2, cz + 5.8);
      group.add(jet);
    } else if (st.projectKey === "banktower") {
      // 🏦 FİNANS KULESİ & ÖZEL BANKA: Altın Taçlı Siyah Gökdelen!
      const bH = 8.0 + floors * 3.5;
      const M23 = window.MechanicsV23;
      const bShortB = M23 ? M23.getBrandShort(data) : "HOLDİNG";
      const bkTex = createWindowFacadeTexture("#1c1917", "#422006", "#fde047", 4, floors + 1);
      const bkMat = new THREE.MeshStandardMaterial({ map: bkTex, emissive: new THREE.Color("#facc15"), emissiveMap: bkTex, emissiveIntensity: 0.32, metalness: 0.72, roughness: 0.2 });
      const tower = new THREE.Mesh(new THREE.BoxGeometry(24, bH, 18), bkMat);
      tower.position.set(cx, bH / 2 + 0.1, cz);
      tower.castShadow = true;
      group.add(tower);
      addDetailedRoof(group, cx, bH + 0.2, cz, 24.4, 18.4, "#090d1a", "#facc15", `${bShortB} BANK`, "#78350f");
      // Altın Piramit Taç & Yeşil Borsa Kayar Şeridi
      const ticker = box(24.6, 0.75, 18.6, "#22c55e", { emissive: "#16a34a", emInt: 1.1 });
      ticker.position.set(cx, 3.8, cz);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(8.5, 5.2, 4), getMat("#facc15", { emissive: "#ca8a04", emInt: 0.55, metal: 0.85, rough: 0.18 }));
      crown.rotation.y = Math.PI / 4;
      crown.position.set(cx, bH + 3.0, cz);
      group.add(ticker, crown);
    } else if (st.projectKey === "mixedtower") {
      // 🏗️ KAT KAT ÖZEL KARMA GÖKDELEN (#9 — Zemin, Orta, Üst ve Çatı Katları Oyuncunun Seçimine Göre Şekillenir!)
      const mc = st.mixedConfig || { ground: "avm", mid: "hotel", top: "penthouse", roof: "helipad" };
      const gCols = { avm: "#9a3412", market: "#166534", gallery: "#991b1b" };
      const mCols = { hotel: "#b45309", office: "#0369a1", clinic: "#0f766e" };
      const tCols = { penthouse: "#4338ca", finance: "#ca8a04", tech: "#6d28d9" };
      const M23 = window.MechanicsV23;
      const bShortM = M23 ? M23.getBrandShort(data) : "KARMA";

      const h1 = 3.8;
      const h2 = 3.2 + floors * 1.45;
      const h3 = 3.0 + floors * 1.45;
      const pod = box(28, h1, 20, gCols[mc.ground] || "#9a3412", { rough: 0.38 });
      pod.position.set(cx, h1 / 2 + 0.1, cz);
      const band1 = box(28.5, 0.35, 20.5, "#fde047", { emissive: "#facc15", emInt: 0.9, shadow: false });
      band1.position.set(cx, h1 + 0.2, cz);

      const midTex = createWindowFacadeTexture(mCols[mc.mid] || "#0369a1", "#0f172a", "#bae6fd", 4, Math.max(2, floors));
      const midMat = new THREE.MeshStandardMaterial({ map: midTex, roughness: 0.28, metalness: 0.55 });
      const midBox = new THREE.Mesh(getBoxGeo(22.5, h2, 15.8), midMat);
      midBox.position.set(cx, h1 + h2 / 2 + 0.2, cz);
      midBox.castShadow = true;

      const topTex = createWindowFacadeTexture(tCols[mc.top] || "#4338ca", "#090d1a", "#fef08a", 3, Math.max(2, floors));
      const topMat = new THREE.MeshStandardMaterial({ map: topTex, emissive: new THREE.Color("#38bdf8"), emissiveIntensity: 0.24, roughness: 0.2, metalness: 0.7 });
      const topBox = new THREE.Mesh(getBoxGeo(17.5, h3, 12.6), topMat);
      topBox.position.set(cx, h1 + h2 + h3 / 2 + 0.25, cz);
      topBox.castShadow = true;

      const topY = h1 + h2 + h3 + 0.35;
      addDetailedRoof(group, cx, topY, cz, 17.8, 12.9, "#090d1a", "#38bdf8", `${bShortM} KARMA`, "#1e3a8a");
      group.add(pod, band1, midBox, topBox);

      if (mc.roof === "skypool") {
        const sp = box(12.2, 0.48, 7.6, "#22d3ee", { emissive: "#0284c7", emInt: 0.85, rough: 0.1 });
        sp.position.set(cx, topY + 0.45, cz);
        group.add(sp);
      } else if (mc.roof === "skyrest") {
        const domeR = cyl(5.2, 5.6, 2.2, 16, "#f43f5e", { emissive: "#e11d48", emInt: 0.65, metal: 0.6 });
        domeR.position.set(cx, topY + 1.3, cz);
        group.add(domeR);
      } else {
        const pad = cyl(4.5, 4.8, 0.38, 20, "#1e293b");
        pad.position.set(cx, topY + 0.4, cz);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.2, 8, 24), getMat("#facc15", { emissive: "#fde047", emInt: 1.0 }));
        ring.rotation.x = Math.PI / 2;
        ring.position.set(cx, topY + 0.62, cz);
        group.add(pad, ring);
      }
    } else {
      const M23 = window.MechanicsV23;
      const bShortX = M23 ? M23.getBrandShort(data) : "GRAND";
      const neonX = M23 ? M23.getNeonTheme(data).hex : "#facc15";
      const palette = {
        hotel: { body: "#7c2d12", trim: neonX, glass: "#38bdf8", title: `${bShortX} OTEL` },
        hospital: { body: "#e2e8f0", trim: "#38bdf8", glass: "#0ea5e9", title: "ÖZEL HASTANE" },
        autofactory: { body: "#334155", trim: "#f97316", glass: "#7dd3fc", title: "OTO FABRİKA" },
        techpark: { body: "#1e1b4b", trim: "#818cf8", glass: "#38bdf8", title: "TEKNOKENT" }
      }[st.projectKey] || { body: "#334155", trim: neonX, glass: "#38bdf8", title: "TESİS" };

      const bw = 30;
      const bd = 21;
      const sideTex = createWindowFacadeTexture(palette.body, "#0f172a", "#38bdf8", 4, floors);
      const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.45, metalness: 0.25 });
      const bodyMat = getMat(palette.body, { metal: 0.25, rough: 0.42 });
      const mainBody = new THREE.Mesh(new THREE.BoxGeometry(bw, totalH, bd), [sideMat, sideMat, bodyMat, bodyMat, bodyMat, bodyMat]);
      mainBody.position.set(cx, totalH / 2 + 0.1, cz);
      mainBody.castShadow = true;
      mainBody.receiveShadow = true;
      group.add(mainBody);

      addDetailedRoof(group, cx, totalH + 0.22, cz, bw, bd, "#0f172a", palette.trim, palette.title, palette.body);

      // 4 Köşe Dikey Mimari LED Şeritleri (Gece & Gündüz Prestijli Gökdelen Hissi!)
      [[-bw / 2 - 0.08, -bd / 2 - 0.08], [bw / 2 + 0.08, -bd / 2 - 0.08], [-bw / 2 - 0.08, bd / 2 + 0.08], [bw / 2 + 0.08, bd / 2 + 0.08]].forEach(([kx, kz]) => {
        const strip = box(0.28, totalH, 0.28, palette.trim, { emissive: palette.trim, emInt: 0.85, shadow: false });
        strip.position.set(cx + kx, totalH / 2 + 0.1, cz + kz);
        group.add(strip);
      });

      // Ön VE Arka Cephelerde Canlı Dolu/Hazır Pencereleri (Hangi açıdan bakarsan bak parlar!)
      for (let f = 0; f < floors; f++) {
        const wy = 2.6 + f * 2.95;
        for (let c = 0; c < 6; c++) {
          const wx = cx - 11.8 + c * 4.72;
          const winMat = new THREE.MeshStandardMaterial({
            color: palette.glass,
            emissive: new THREE.Color("#0284c7"),
            emissiveIntensity: 0.4,
            roughness: 0.18,
            metalness: 0.65
          });
          const wFront = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.7, 0.22), winMat);
          wFront.position.set(wx, wy, cz - bd / 2 - 0.08);
          const wBack = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.7, 0.22), winMat);
          wBack.position.set(wx, wy, cz + bd / 2 + 0.08);
          group.add(wFront, wBack);
          animRefs.hotelRoomMeshes.push(winMat);
        }
      }

      if (st.projectKey === "hospital") {
        const h1 = box(4.0, 1.15, 0.35, "#ef4444", { emissive: "#ef4444", emInt: 1.2 });
        const h2 = box(1.15, 4.0, 0.35, "#ef4444", { emissive: "#ef4444", emInt: 1.2 });
        h1.position.set(cx, totalH + 2.8, cz - bd / 2 + 0.6);
        h2.position.set(cx, totalH + 2.8, cz - bd / 2 + 0.6);
        group.add(h1, h2);
      }
      if (st.projectKey === "techpark") {
        const spire = cyl(0.15, 0.58, 8.2, 8, "#818cf8", { emissive: "#6366f1", emInt: 0.9, metal: 0.7 });
        spire.position.set(cx, totalH + 4.6, cz);
        group.add(spire);
      }
      if (st.vipUpgrade) {
        const deck = box(13.0, 0.42, 9.2, "#f8fafc", { rough: 0.4 });
        deck.position.set(cx - 6.6, totalH + 0.55, cz + 1.2);
        const pool = box(11.4, 0.48, 7.4, "#38bdf8", { emissive: "#0ea5e9", emInt: 0.78, rough: 0.1 });
        pool.position.set(cx - 6.6, totalH + 0.6, cz + 1.2);
        group.add(deck, pool);
      }
      if (st.heliUpgrade) {
        const hx = cx + 8.4;
        const hz = cz + 1.2;
        const pad = cyl(4.4, 4.7, 0.42, 22, "#1e293b");
        pad.position.set(hx, totalH + 0.6, hz);
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(3.3, 0.22, 8, 26),
          getMat("#facc15", { emissive: "#fde047", emInt: 1.0 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(hx, totalH + 0.85, hz);
        group.add(pad, ring);
      }
    }
  }

  // =========================================================================
  // 3D ARAÇLAR (BOYANMIŞ TAVANLI, JANTLI, FARLI), KARAKTERLER & HELİKOPTER
  // =========================================================================
  function createVehicle3D(color, shape) {
    // v32.0: Önce Gemini / Özel 3B Model Yuvasını kontrol et (Tak-Çalıştır!)
    if (window.CustomModels3D && window.CustomModels3D.hasVehicle(shape)) {
      const customVeh = window.CustomModels3D.buildVehicle(THREE, shape, color);
      if (customVeh) return customVeh;
    }
    const g = new THREE.Group();
    if (shape === "moto") {
      // 🛵 3D Motokurye & Sarı Paket Çantası (Sıfır Tahsisli Havuzda!)
      const scooter = box(0.72, 0.55, 1.85, "#ef4444", { metal: 0.4, rough: 0.25 });
      scooter.position.y = 0.48;
      const rider = box(0.58, 0.82, 0.52, "#1e293b", { shadow: false });
      rider.position.set(0, 1.05, -0.08);
      const helmet = new THREE.Mesh(getCylGeo(0.24, 0.24, 0.34, 8), getMat("#facc15", { rough: 0.25, shadow: false }));
      helmet.position.set(0, 1.62, -0.08);
      const packBox = box(0.76, 0.68, 0.72, "#fde047", { emissive: "#eab308", emInt: 0.55, shadow: false });
      packBox.position.set(0, 1.02, 0.58);
      const whMat = getMat("#090d16", { rough: 0.9, shadow: false });
      [-0.64, 0.64].forEach((wz) => {
        const mw = new THREE.Mesh(getCylGeo(0.28, 0.28, 0.18, 8), whMat);
        mw.rotation.z = Math.PI / 2;
        mw.position.set(0, 0.28, wz);
        g.add(mw);
      });
      g.add(scooter, rider, helmet, packBox);
      g.userData = { color: "#ef4444", shape: "moto" };
      return g;
    }
    const isArmored = shape === "armored";
    const isBus = shape === "bus";
    const isTaxi = shape === "taxi";
    const isEmerg = shape === "ambulance" || shape === "fire";
    const isTruck = shape === "truck" || shape === "tanker" || shape === "tow" || isBus || isEmerg || isArmored;
    const isSport = shape === "sport" || shape === "ev";
    const w = isTruck ? 2.38 : 1.94;
    const l = isBus ? 5.8 : isTruck ? 4.7 : isSport ? 3.8 : 3.5;
    const h = isBus ? 2.25 : isTruck ? 1.82 : isSport ? 0.94 : 1.12;

    // Havuzda Yeniden Kullanılabilir Metalik Araç Gövde Materyali (0 Yeniden Yaratma!)
    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color || "#ef4444"),
      metalness: 0.52,
      roughness: 0.18
    });
    const body = new THREE.Mesh(getBoxGeo(w, h * 0.56, l), bodyMat);
    body.position.y = 0.42 + h * 0.28;
    body.castShadow = true;
    body.receiveShadow = true;
    const bumper = box(w + 0.08, 0.22, l + 0.12, "#1e293b", { metal: 0.35, rough: 0.45, shadow: false });
    bumper.position.y = 0.44;
    g.add(body, bumper);

    let roofMat = null;
    let policeBar = null;
    let taxiSign = null;

    if (shape === "ambulance") {
      const boxBody = box(w * 0.96, 1.38, l * 0.64, "#f8fafc", { rough: 0.25 });
      boxBody.position.set(0, 1.42, 0.62);
      const stripe = box(w * 0.99, 0.28, l * 0.65, "#ef4444", { emissive: "#dc2626", emInt: 0.45, shadow: false });
      stripe.position.set(0, 1.25, 0.62);
      const cab = box(w * 0.92, 1.15, l * 0.3, "#f8fafc", { rough: 0.25 });
      cab.position.set(0, 1.22, -1.4);
      const ws = box(w * 0.84, 0.52, 0.14, "#0f172a", { metal: 0.85, rough: 0.12, shadow: false });
      ws.position.set(0, 1.42, -2.1);
      const barL = box(0.65, 0.24, 0.34, "#ef4444", { emissive: "#ef4444", emInt: 2.2, shadow: false });
      barL.position.set(-0.48, 2.2, -0.5);
      const barR = box(0.65, 0.24, 0.34, "#38bdf8", { emissive: "#0284c7", emInt: 2.2, shadow: false });
      barR.position.set(0.48, 2.2, -0.5);
      g.add(boxBody, stripe, cab, ws, barL, barR);
    } else if (shape === "fire") {
      const tankBox = box(w * 0.96, 1.32, l * 0.62, "#dc2626", { metal: 0.35, rough: 0.25 });
      tankBox.position.set(0, 1.38, 0.62);
      const ladder = box(0.75, 0.18, l * 0.78, "#e2e8f0", { metal: 0.75, shadow: false });
      ladder.position.set(0, 2.15, 0.25);
      const cab = box(w * 0.94, 1.26, l * 0.32, "#b91c1c", { metal: 0.35, rough: 0.25 });
      cab.position.set(0, 1.28, -1.42);
      const ws = box(w * 0.84, 0.52, 0.14, "#bae6fd", { emissive: "#0ea5e9", emInt: 0.3, metal: 0.85, shadow: false });
      ws.position.set(0, 1.48, -2.14);
      const barL = box(0.68, 0.24, 0.34, "#ef4444", { emissive: "#ef4444", emInt: 2.2, shadow: false });
      barL.position.set(-0.48, 2.02, -1.4);
      const barR = box(0.68, 0.24, 0.34, "#facc15", { emissive: "#eab308", emInt: 2.2, shadow: false });
      barR.position.set(0.48, 2.02, -1.4);
      g.add(tankBox, ladder, cab, ws, barL, barR);
    } else if (isArmored) {
      const vaultBox = box(w * 0.98, 1.48, l * 0.68, "#0f172a", { metal: 0.78, rough: 0.22 });
      vaultBox.position.set(0, 1.44, 0.5);
      const goldBand = box(w * 1.01, 0.26, l * 0.7, "#facc15", { emissive: "#eab308", emInt: 0.75, shadow: false });
      goldBand.position.set(0, 1.44, 0.5);
      const cab = box(w * 0.94, 1.32, l * 0.3, "#1e293b", { metal: 0.7, rough: 0.25 });
      cab.position.set(0, 1.3, -1.48);
      g.add(vaultBox, goldBand, cab);
    } else if (shape === "tanker") {
      const tank = cyl(0.94, 0.94, 3.2, 14, "#f8fafc", { metal: 0.65, rough: 0.18 });
      tank.rotation.x = Math.PI / 2;
      tank.position.set(0, 1.44, 0.52);
      const tStripe = cyl(0.96, 0.96, 0.7, 14, "#ea580c", { emissive: "#c2410c", emInt: 0.3, shadow: false });
      tStripe.rotation.x = Math.PI / 2;
      tStripe.position.set(0, 1.44, 0.52);
      const cab = box(2.18, 1.48, 1.3, "#ea580c", { metal: 0.4, rough: 0.25 });
      cab.position.set(0, 1.24, -1.58);
      const ws = box(1.92, 0.58, 0.12, "#bae6fd", { emissive: "#0ea5e9", emInt: 0.35, metal: 0.85, rough: 0.1, shadow: false });
      ws.position.set(0, 1.45, -2.22);
      g.add(tank, tStripe, cab, ws);
    } else if (shape === "tow") {
      const cab = box(2.14, 1.3, 1.4, "#f59e0b", { metal: 0.38, rough: 0.24 });
      cab.position.set(0, 1.18, -1.48);
      const ws = box(1.9, 0.52, 1.1, "#0f172a", { metal: 0.85, rough: 0.12, shadow: false });
      ws.position.set(0, 1.4, -1.56);
      const bed = box(2.26, 0.22, 2.8, "#475569", { metal: 0.55 });
      bed.position.set(0, 0.88, 0.78);
      const beacon = box(1.1, 0.24, 0.32, "#fde047", { emissive: "#f59e0b", emInt: 1.8, shadow: false });
      beacon.position.set(0, 1.95, -1.48);
      g.add(cab, ws, bed, beacon);
    } else if (isBus) {
      const glassBand = box(w + 0.04, 0.72, l * 0.9, "#0f172a", { metal: 0.88, rough: 0.12, shadow: false });
      glassBand.position.set(0, 1.55, 0);
      const roofCap = box(w * 0.96, 0.24, l * 0.96, "#f8fafc", { rough: 0.3 });
      roofCap.position.set(0, 2.04, 0);
      const acPod = box(1.2, 0.24, 1.8, "#cbd5e1", { metal: 0.4, shadow: false });
      acPod.position.set(0, 2.22, 0.2);
      g.add(glassBand, roofCap, acPod);
    } else {
      // Gerçekçi 3 Parçalı Binek / SUV / Spor / Taksi / Kamyon: Cam Kabin + Yan Aynalar + Tavan!
      const cabLen = isTruck ? l * 0.36 : l * 0.52;
      const cabZ = isTruck ? -l * 0.28 : 0.12;
      const cabinGlass = box(w * 0.84, h * 0.44, cabLen, "#0f172a", { metal: 0.88, rough: 0.09, shadow: false });
      cabinGlass.position.set(0, 0.42 + h * 0.56 + h * 0.18, cabZ);
      roofMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color || "#ef4444"),
        metalness: 0.5,
        roughness: 0.18
      });
      const roofCap = new THREE.Mesh(getBoxGeo(w * 0.8, 0.12, cabLen * 0.84), roofMat);
      roofCap.position.set(0, 0.42 + h * 0.56 + h * 0.4, cabZ);
      roofCap.castShadow = true;

      // Yan Aynalar
      const mirL = new THREE.Mesh(getBoxGeo(0.18, 0.12, 0.22), bodyMat);
      mirL.position.set(-w / 2 - 0.08, 0.42 + h * 0.58, cabZ - cabLen * 0.34);
      const mirR = new THREE.Mesh(getBoxGeo(0.18, 0.12, 0.22), bodyMat);
      mirR.position.set(w / 2 + 0.08, 0.42 + h * 0.58, cabZ - cabLen * 0.34);
      g.add(cabinGlass, roofCap, mirL, mirR);

      if (isSport) {
        const spoiler = box(w * 0.92, 0.12, 0.36, "#0f172a", { metal: 0.6, shadow: false });
        spoiler.position.set(0, 0.42 + h * 0.68, l * 0.42);
        g.add(spoiler);
      }

      // Kamyon Kasası Detayı
      if (shape === "truck") {
        const cargoBox = box(w * 0.96, 1.32, l * 0.58, "#e2e8f0", { rough: 0.38 });
        cargoBox.position.set(0, 1.38, l * 0.19);
        g.add(cargoBox);
      }

      // Polis Devriyesi Tepe Lambası (Görünürlüğü Anında Açılıp Kapatılabilir!)
      policeBar = new THREE.Group();
      const barL = box(0.45, 0.18, 0.26, "#ef4444", { emissive: "#ef4444", emInt: 2.0, shadow: false });
      barL.position.set(-0.26, 0.42 + h * 0.56 + h * 0.52, cabZ);
      const barR = box(0.45, 0.18, 0.26, "#38bdf8", { emissive: "#0284c7", emInt: 2.0, shadow: false });
      barR.position.set(0.26, 0.42 + h * 0.56 + h * 0.52, cabZ);
      policeBar.add(barL, barR);
      policeBar.visible = color === "#1e3a8a";
      g.add(policeBar);

      // Işıklı Sarı "TAKSİ" Tepe Tabelası!
      if (isTaxi || !isTruck) {
        taxiSign = box(0.68, 0.22, 0.28, "#fef08a", { emissive: "#facc15", emInt: 1.55, shadow: false });
        taxiSign.position.set(0, 0.42 + h * 0.56 + h * 0.52, cabZ - 0.05);
        taxiSign.visible = isTaxi;
        g.add(taxiSign);
      }
    }

    // Krom Jantlı 4 Tekerlek (Önbellekli Geometri!)
    const wheelMat = getMat("#090d16", { rough: 0.88, shadow: false });
    const rimMat = getMat("#e2e8f0", { metal: 0.85, rough: 0.2, shadow: false });
    const whGeo = getCylGeo(0.4, 0.4, 0.28, 10);
    const rimGeo = getCylGeo(0.22, 0.22, 0.31, 8);
    [[-w / 2 - 0.04, -l * 0.31], [w / 2 + 0.04, -l * 0.31], [-w / 2 - 0.04, l * 0.31], [w / 2 + 0.04, l * 0.31]].forEach(([wx, wz]) => {
      const wh = new THREE.Mesh(whGeo, wheelMat);
      wh.rotation.z = Math.PI / 2;
      wh.position.set(wx, 0.4, wz);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx, 0.4, wz);
      g.add(wh, rim);
    });

    // Ön Krom Panjur + Parlak LED Farlar + Kesintisiz LED Arka Stop Şeridi
    const grille = box(w * 0.44, 0.22, 0.08, "#cbd5e1", { metal: 0.8, rough: 0.2, shadow: false });
    grille.position.set(0, 0.68, -l / 2 - 0.03);
    const tailStrip = box(w * 0.76, 0.11, 0.09, "#ef4444", { emissive: "#dc2626", emInt: 1.45, shadow: false });
    tailStrip.position.set(0, 0.72, l / 2 + 0.04);
    g.add(grille, tailStrip);

    const hlMat = getMat("#fef9c3", { emissive: "#fef08a", emInt: 1.75, shadow: false });
    const tlMat = getMat("#ef4444", { emissive: "#dc2626", emInt: 1.55, shadow: false });
    [-w * 0.34, w * 0.34].forEach((fx) => {
      const hl = new THREE.Mesh(getBoxGeo(0.38, 0.22, 0.12), hlMat);
      hl.position.set(fx, 0.72, -l / 2 - 0.04);
      const tl = new THREE.Mesh(getBoxGeo(0.38, 0.2, 0.12), tlMat);
      tl.position.set(fx, 0.72, l / 2 + 0.04);
      g.add(hl, tl);
    });

    // Yumuşak Zemin Temas Gölgesi
    const shKey = `csh_${w.toFixed(2)}_${l.toFixed(2)}`;
    if (!geoCache[shKey]) geoCache[shKey] = new THREE.PlaneGeometry(w + 0.55, l + 0.6);
    const contactSh = new THREE.Mesh(
      geoCache[shKey],
      getMat("#050811", { op: 0.34, shadow: false })
    );
    contactSh.rotation.x = -Math.PI / 2;
    contactSh.position.y = 0.03;
    g.add(contactSh);

    // Gece/Akşam Far Işık Hüzmesi
    const beamKey = `beam_${w.toFixed(2)}`;
    if (!geoCache[beamKey]) geoCache[beamKey] = new THREE.ConeGeometry(w * 0.78, 4.2, 8, 1, true);
    if (!matCache.headlightBeamMat) {
      matCache.headlightBeamMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.24,
        depthWrite: false
      });
    }
    const beam = new THREE.Mesh(geoCache[beamKey], matCache.headlightBeamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.scale.set(1.0, 1.0, 0.14);
    beam.position.set(0, 0.14, -l / 2 - 2.05);
    beam.visible = false;
    g.add(beam);

    g.userData = { color, shape, bodyMat, roofMat, headlightBeam: beam, policeBar, taxiSign };
    return g;
  }

  function createCharacter3D(shirtCol, hatCol, isDog = false) {
    const g = new THREE.Group();
    if (isDog) {
      const body = box(0.72, 0.5, 1.22, "#d97706", { rough: 0.75 });
      body.position.y = 0.48;
      const collar = box(0.58, 0.14, 0.16, "#dc2626", { emissive: "#b91c1c", emInt: 0.3, shadow: false });
      collar.position.set(0, 0.64, -0.52);
      const head = box(0.52, 0.48, 0.54, "#b45309");
      head.position.set(0, 0.8, -0.72);
      const snout = box(0.28, 0.22, 0.24, "#1e293b", { shadow: false });
      snout.position.set(0, 0.7, -1.04);
      const earL = box(0.14, 0.24, 0.14, "#78350f", { shadow: false });
      earL.position.set(-0.2, 1.08, -0.68);
      const earR = box(0.14, 0.24, 0.14, "#78350f", { shadow: false });
      earR.position.set(0.2, 1.08, -0.68);
      const tail = box(0.14, 0.42, 0.14, "#f59e0b", { shadow: false });
      tail.position.set(0, 0.82, 0.65);
      tail.rotation.x = 0.45;
      [[-0.22, -0.4], [0.22, -0.4], [-0.22, 0.4], [0.22, 0.4]].forEach(([px, pz]) => {
        const paw = box(0.16, 0.34, 0.16, "#92400e", { shadow: false });
        paw.position.set(px, 0.17, pz);
        g.add(paw);
      });
      g.add(body, collar, head, snout, earL, earR, tail);
      g.userData = { isDog: true, tail };
      return g;
    }
    const legL = box(0.22, 0.62, 0.22, "#1e293b", { shadow: false });
    legL.position.set(-0.17, 0.34, 0);
    const legR = box(0.22, 0.62, 0.22, "#1e293b", { shadow: false });
    legR.position.set(0.17, 0.34, 0);

    const shirtMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(shirtCol || "#38bdf8"), roughness: 0.6 });
    const hatMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(hatCol || "#1e293b"), roughness: 0.55 });

    const torso = new THREE.Mesh(getBoxGeo(0.68, 0.78, 0.42), shirtMat);
    torso.position.y = 1.04;
    torso.castShadow = true;
    const armL = new THREE.Mesh(getBoxGeo(0.18, 0.64, 0.18), shirtMat);
    armL.position.set(-0.46, 1.02, 0);
    const armR = new THREE.Mesh(getBoxGeo(0.18, 0.64, 0.18), shirtMat);
    armR.position.set(0.46, 1.02, 0);
    if (!geoCache.charHead) geoCache.charHead = new THREE.SphereGeometry(0.34, 8, 8);
    const head = new THREE.Mesh(geoCache.charHead, getMat("#fad2b4", { rough: 0.68, shadow: false }));
    head.position.y = 1.7;
    const cap = new THREE.Mesh(getCylGeo(0.36, 0.38, 0.16, 8), hatMat);
    cap.position.y = 1.96;
    const visor = new THREE.Mesh(getBoxGeo(0.42, 0.06, 0.24), hatMat);
    visor.position.set(0, 1.9, -0.26);
    g.add(legL, legR, torso, armL, armR, head, cap, visor);
    g.userData = { isDog: false, shirtCol: shirtCol || "#38bdf8", hatCol: hatCol || "#1e293b", shirtMat, hatMat, legL, legR, armL, armR };
    return g;
  }

  function createHelicopter3D() {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 10), getMat("#0f172a", { metal: 0.6, rough: 0.25 }));
    hull.scale.set(0.85, 0.72, 1.75);
    hull.castShadow = true;
    const glass = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), getMat("#38bdf8", { emissive: "#0284c7", emInt: 0.5, metal: 0.8, rough: 0.1 }));
    glass.position.set(0, 0.15, -0.85);
    glass.scale.set(0.82, 0.65, 1.0);
    const tail = box(0.32, 0.38, 3.6, "#1e293b", { metal: 0.5 });
    tail.position.set(0, 0.15, 2.8);
    const fin = box(0.16, 1.3, 0.75, "#facc15", { emissive: "#eab308", emInt: 0.5 });
    fin.position.set(0, 0.55, 4.4);
    const rotorPivot = new THREE.Group();
    rotorPivot.position.set(0, 1.25, 0);
    rotorPivot.add(box(7.2, 0.08, 0.32, "#f1f5f9"), box(0.32, 0.08, 7.2, "#f1f5f9"));
    g.add(hull, glass, tail, fin, rotorPivot);
    g.userData.rotorPivot = rotorPivot;
    return g;
  }

  function createCargoShip3D() {
    const g = new THREE.Group();
    // v41.0 — 30m Gerçekçi Sivri Pruvalı Okyanus Konteyner Gemisi (Tek InstancedMesh Konteyner Yığını + Köpüklü Dümen Suyu!)
    const lowerHull = new THREE.Mesh(
      getShipHullGeo(7.2, 1.65, 29.0, 0.24, 1),
      getMat("#8f1d1d", { rough: 0.44, metal: 0.18 })
    );
    lowerHull.position.y = 0.02;
    const upperHull = new THREE.Mesh(
      getShipHullGeo(7.6, 1.9, 30.2, 0.25, 1),
      getMat("#162338", { metal: 0.42, rough: 0.32 })
    );
    upperHull.position.y = 1.62;
    upperHull.castShadow = true;
    upperHull.receiveShadow = true;
    const gunwale = new THREE.Mesh(
      getShipHullGeo(7.72, 0.26, 30.4, 0.25, 1),
      getMat("#e2e8f0", { rough: 0.35, shadow: false })
    );
    gunwale.position.y = 3.45;
    const deck = new THREE.Mesh(
      getShipHullGeo(7.1, 0.22, 28.8, 0.24, 1),
      getMat("#3b4758", { rough: 0.82, shadow: false })
    );
    deck.position.y = 3.5;
    // Pruva dalga kıran & çapa direği
    const bowBreakwater = box(4.6, 0.75, 0.55, "#e2e8f0", { rough: 0.4, shadow: false });
    bowBreakwater.position.set(0, 4.0, 10.6);
    const bowMast = cyl(0.08, 0.11, 2.8, 6, "#f1f5f9", { shadow: false });
    bowMast.position.set(0, 4.9, 12.6);
    g.add(lowerHull, upperHull, gunwale, deck, bowBreakwater, bowMast);

    // Kıç Köprüüstü Kulesi (3 Kademeli Beyaz Üst Yapı + Yan Köprü Kanatları + Yansımalı Koyu Cam + Radar & Filikalar!)
    const bridgeBase = box(6.2, 2.6, 4.8, "#f1f5f9", { rough: 0.26 });
    bridgeBase.position.set(0, 4.9, -10.2);
    const bridgeMid = box(5.4, 1.9, 3.8, "#f8fafc", { rough: 0.24 });
    bridgeMid.position.set(0, 7.1, -10.0);
    const bridgeWings = box(8.4, 0.92, 1.6, "#f8fafc", { rough: 0.24 });
    bridgeWings.position.set(0, 8.35, -9.2);
    const bridgeGlass = box(8.55, 0.58, 1.72, "#0b192c", { metal: 0.9, rough: 0.06, shadow: false });
    bridgeGlass.position.set(0, 8.42, -9.15);
    const bridgePortWin = box(6.3, 0.42, 4.4, "#0b192c", { metal: 0.88, rough: 0.08, shadow: false });
    bridgePortWin.position.set(0, 5.2, -10.2);
    // Baca (Sarı + Lacivert Şerit + Siyah Egzoz)
    const funnelBody = box(1.65, 2.6, 2.35, "#f59e0b", { rough: 0.34 });
    funnelBody.position.set(0, 8.9, -11.9);
    const funnelTop = box(1.7, 0.65, 2.4, "#0f172a", { rough: 0.45, shadow: false });
    funnelTop.position.set(0, 10.45, -11.9);
    // Radar Direği + Sancak(Yeşil) / İskele(Kırmızı) Seyir Fenerleri
    const radarMast = cyl(0.09, 0.14, 3.2, 6, "#cbd5e1", { metal: 0.7, shadow: false });
    radarMast.position.set(0, 10.2, -9.4);
    const radarBar = box(2.4, 0.12, 0.18, "#e2e8f0", { shadow: false });
    radarBar.position.set(0, 11.1, -9.4);
    const navGreen = box(0.28, 0.28, 0.28, "#22c55e", { emissive: "#22c55e", emInt: 1.4, shadow: false });
    navGreen.position.set(4.25, 8.5, -9.1);
    const navRed = box(0.28, 0.28, 0.28, "#ef4444", { emissive: "#ef4444", emInt: 1.4, shadow: false });
    navRed.position.set(-4.25, 8.5, -9.1);
    // İki Yan Turuncu Can Filikası
    [-3.35, 3.35].forEach((lx) => {
      const boat = box(0.68, 0.56, 2.1, "#f97316", { rough: 0.32, shadow: false });
      boat.position.set(lx, 4.65, -10.3);
      g.add(boat);
    });
    g.add(bridgeBase, bridgeMid, bridgeWings, bridgeGlass, bridgePortWin, funnelBody, funnelTop, radarMast, radarBar, navGreen, navRed);

    // Güverte Üstü Nervürlü Renkli Konteyner İstifleri (Tek InstancedMesh = 1 Draw Call!)
    const contMatKey = "cargo_cont_inst_v41";
    if (!matCache[contMatKey]) {
      matCache[contMatKey] = markCached(new THREE.MeshStandardMaterial({
        color: 0xffffff,
        bumpMap: createContainerBumpTexture(),
        bumpScale: 0.08,
        roughness: 0.44,
        metalness: 0.34
      }));
    }
    const cHex = [0xb91c1c, 0x1d4ed8, 0x15803d, 0xc2410c, 0x0f766e, 0x475569, 0xb45309];
    const contSpecs = [];
    for (let bz = -5.2; bz <= 8.2; bz += 4.35) {
      const maxLv = bz > 4.5 ? 2 : 3;
      for (let bx = -1.95; bx <= 1.95; bx += 1.95) {
        for (let lv = 0; lv < maxLv; lv++) {
          contSpecs.push([bx, 4.42 + lv * 1.48, bz]);
        }
      }
    }
    if (THREE.InstancedMesh) {
      const inst = new THREE.InstancedMesh(getBoxGeo(1.78, 1.42, 4.05), matCache[contMatKey], contSpecs.length);
      inst.castShadow = true;
      inst.receiveShadow = true;
      const dObj = new THREE.Object3D();
      const tmpC = new THREE.Color();
      for (let i = 0; i < contSpecs.length; i++) {
        const s = contSpecs[i];
        dObj.position.set(s[0], s[1], s[2]);
        dObj.updateMatrix();
        inst.setMatrixAt(i, dObj.matrix);
        tmpC.setHex(cHex[(i * 3 + 1) % cHex.length]);
        inst.setColorAt(i, tmpC);
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      g.add(inst);
    }

    // Kıç Köpüklü Dümen Suyu
    const wake = createShipWakeMesh(7.4, 14.5, 1);
    wake.position.set(0, 0.06, -21.8);
    g.add(wake);

    g.rotation.y = Math.PI / 2; // Batı -> Doğu yönünde yüzer
    return g;
  }

  function createCruiseShip3D() {
    const g = new THREE.Group();
    // v41.0 — 36m Lüks Akdeniz/Karadeniz Kruvaziyer Gemisi (Sivri Pruva, Panoramik Balkon Camları, Çift Havuz & İkiz Baca!)
    const lowerHull = new THREE.Mesh(
      getShipHullGeo(8.0, 1.3, 35.0, 0.27, 1),
      getMat("#172554", { rough: 0.34, metal: 0.28 })
    );
    lowerHull.position.y = 0.02;
    const upperHull = new THREE.Mesh(
      getShipHullGeo(8.3, 2.0, 36.2, 0.28, 1),
      getMat("#f1f5f9", { rough: 0.2, metal: 0.24 })
    );
    upperHull.position.y = 1.28;
    upperHull.castShadow = true;
    const goldStripe = new THREE.Mesh(
      getShipHullGeo(8.42, 0.28, 36.3, 0.28, 1),
      getMat("#d97706", { metal: 0.65, rough: 0.26, shadow: false })
    );
    goldStripe.position.y = 1.38;
    g.add(lowerHull, upperHull, goldStripe);

    // 4 Kademeli Teraslı Balkon Güverteleri (Yansımalı Koyu Cam + Sıcak Kabin Işığı!)
    for (let d = 0; d < 4; d++) {
      const len = 29.5 - d * 3.4;
      const w = 7.4 - d * 0.42;
      const zOff = -1.2 - d * 0.55;
      const deck = new THREE.Mesh(
        getShipHullGeo(w, 1.28, len, 0.26, 1),
        getMat("#f8fafc", { rough: 0.22, metal: 0.18 })
      );
      deck.position.set(0, 3.25 + d * 1.34, zOff);
      const winBand = new THREE.Mesh(
        getShipHullGeo(w + 0.14, 0.56, len - 0.5, 0.26, 1),
        getMat("#0b192c", { emissive: "#f59e0b", emInt: 0.28, metal: 0.88, rough: 0.07, shadow: false })
      );
      winBand.position.set(0, 3.6 + d * 1.34, zOff);
      g.add(deck, winBand);
    }

    // Üst Güverte Tik Zemin + 2 Turkuaz Havuz + Beyaz Güneşlikler + İkiz Mavi-Altın Baca
    const teakDeck = box(5.4, 0.14, 15.5, "#92400e", { rough: 0.72, shadow: false });
    teakDeck.position.set(0, 8.68, -2.5);
    const pool1 = box(3.0, 0.18, 4.4, "#06b6d4", { emissive: "#0ea5e9", emInt: 0.55, rough: 0.1, shadow: false });
    pool1.position.set(0, 8.78, 1.4);
    const pool2 = box(2.4, 0.18, 3.0, "#22d3ee", { emissive: "#38bdf8", emInt: 0.5, rough: 0.1, shadow: false });
    pool2.position.set(0, 8.78, -5.8);
    // Kaptan Köşkü Camı
    const helm = box(6.6, 0.9, 2.2, "#0b192c", { metal: 0.9, rough: 0.06, shadow: false });
    helm.position.set(0, 7.65, 8.6);
    // İkiz İmzalı Baca
    [-1.4, 1.4].forEach((fx) => {
      const fBody = box(1.25, 2.8, 3.2, "#0369a1", { metal: 0.35, rough: 0.28 });
      fBody.position.set(fx, 10.0, -7.8);
      fBody.rotation.x = -0.18;
      const fCap = box(1.35, 0.45, 3.4, "#f59e0b", { metal: 0.5, rough: 0.28, shadow: false });
      fCap.position.set(fx, 11.4, -8.1);
      g.add(fBody, fCap);
    });
    const wake = createShipWakeMesh(8.2, 17.5, 1);
    wake.position.set(0, 0.06, -26.2);
    g.add(teakDeck, pool1, pool2, helm, wake);
    g.rotation.y = Math.PI / 2;
    return g;
  }

  function createFishingBoat3D() {
    const g = new THREE.Group();
    // v41.0 — Gerçekçi Karadeniz Balıkçı Takası / Trol Teknesi
    const lowerHull = new THREE.Mesh(
      getShipHullGeo(2.8, 0.52, 7.6, 0.32, 1),
      getMat("#991b1b", { rough: 0.46, shadow: false })
    );
    lowerHull.position.y = 0.02;
    const upperHull = new THREE.Mesh(
      getShipHullGeo(3.0, 0.62, 8.0, 0.32, 1),
      getMat("#1e3a8a", { rough: 0.34, metal: 0.22 })
    );
    upperHull.position.y = 0.52;
    const trim = new THREE.Mesh(
      getShipHullGeo(3.08, 0.14, 8.1, 0.32, 1),
      getMat("#f8fafc", { rough: 0.3, shadow: false })
    );
    trim.position.y = 1.12;
    const deck = new THREE.Mesh(
      getShipHullGeo(2.65, 0.12, 7.2, 0.3, 1),
      getMat("#92400e", { rough: 0.78, shadow: false })
    );
    deck.position.y = 1.14;
    const cab = box(1.95, 1.45, 2.3, "#f8fafc", { rough: 0.28 });
    cab.position.set(0, 1.92, 0.45);
    const cabGlass = box(2.04, 0.58, 1.6, "#0b192c", { metal: 0.9, rough: 0.06, shadow: false });
    cabGlass.position.set(0, 2.15, 0.85);
    const cabRoof = box(2.15, 0.14, 2.55, "#0284c7", { rough: 0.35, shadow: false });
    cabRoof.position.set(0, 2.7, 0.45);
    // Kıç Trol Vinç Kemeri & Ağ Tamburu
    const gantryL = cyl(0.06, 0.07, 2.2, 6, "#f59e0b", { shadow: false });
    gantryL.position.set(-0.95, 2.2, -2.5);
    const gantryR = cyl(0.06, 0.07, 2.2, 6, "#f59e0b", { shadow: false });
    gantryR.position.set(0.95, 2.2, -2.5);
    const gantryTop = box(2.1, 0.14, 0.16, "#f59e0b", { shadow: false });
    gantryTop.position.set(0, 3.25, -2.5);
    const netDrum = cyl(0.38, 0.38, 1.5, 8, "#334155", { rough: 0.8, shadow: false });
    netDrum.rotation.z = Math.PI / 2;
    netDrum.position.set(0, 1.6, -1.7);
    const wake = createShipWakeMesh(2.4, 4.8, 1);
    wake.position.set(0, 0.04, -6.2);
    g.add(lowerHull, upperHull, trim, deck, cab, cabGlass, cabRoof, gantryL, gantryR, gantryTop, netDrum, wake);
    g.rotation.y = 0.35;
    return g;
  }

  function createTram3D() {
    const g = new THREE.Group();
    [-7.2, 0, 7.2].forEach((cx, idx) => {
      const car = box(6.5, 2.35, 2.3, "#f8fafc", { metal: 0.45, rough: 0.2 });
      car.position.set(cx, 1.45, 0);
      const cyanBand = box(6.58, 0.42, 2.36, "#0284c7", { emissive: "#38bdf8", emInt: 0.85, shadow: false });
      cyanBand.position.set(cx, 0.85, 0);
      const win = box(5.8, 0.82, 2.38, "#bae6fd", { emissive: "#fef08a", emInt: 0.65, shadow: false });
      win.position.set(cx, 1.68, 0);
      g.add(car, cyanBand, win);
      if (idx === 1) {
        const panto = box(1.2, 0.55, 0.8, "#facc15", { metal: 0.7, shadow: false });
        panto.position.set(cx, 2.85, 0);
        g.add(panto);
      }
    });
    return g;
  }

  function rebuildMonuments3D(monuments, brandShort) {
    if (!monumentsGroup) return;
    clearGroup(monumentsGroup);
    if (monuments.school) {
      if (!placeSPBuilding(monumentsGroup, monumentsGroup, "school", -150, 0.08, 65.5, {
        scale: 1.02,
        noBasePad: true,
        noTrees: true,
        signText: `${brandShort} LİSESİ`
      })) {
        const sc = box(13, 4.4, 7.5, "#9a3412", { rough: 0.55 });
        sc.position.set(-150, 2.25, 65.5);
        addDetailedRoof(monumentsGroup, -150, 4.55, 65.5, 13.4, 7.8, "#1e293b", "#facc15", `${brandShort} LİSESİ`, "#7c2d12");
        monumentsGroup.add(sc);
      }
    }
    if (monuments.park) {
      if (!placeSPBuilding(monumentsGroup, monumentsGroup, "park", 150, 0.06, 65.5, {
        scale: 0.98,
        noBasePad: true,
        signText: `${brandShort} ŞEHİR PARKI`
      })) {
        const pk = box(15, 0.28, 8.5, "#15803d", { rough: 0.85 });
        pk.position.set(150, 0.16, 65.5);
        monumentsGroup.add(pk);
      }
    }
    if (monuments.bridge) {
      const p1 = cyl(0.35, 0.4, 5.6, 8, "#f8fafc");
      p1.position.set(-56, 2.8, 3.8);
      const p2 = cyl(0.35, 0.4, 5.6, 8, "#f8fafc");
      p2.position.set(-56, 2.8, 14.2);
      const span = box(2.8, 1.2, 11.6, "#facc15", { emissive: "#eab308", emInt: 0.65, metal: 0.65 });
      span.position.set(-56, 5.6, 9.0);
      monumentsGroup.add(p1, p2, span);
    }
    if (monuments.foundation) {
      if (!placeSPBuilding(monumentsGroup, monumentsGroup, "convention", 56, 0.08, -73.5, {
        scale: 0.96,
        noBasePad: true,
        noTrees: true,
        signText: `${brandShort} KÜLTÜR VAKFI`
      })) {
        const fd = box(14, 5.2, 8.2, "#e2e8f0", { rough: 0.35 });
        fd.position.set(56, 2.65, -73.5);
        monumentsGroup.add(fd);
      }
    }
  }

  // =========================================================================
  // 🏛️ v33.1 + v34.0 — MERKEZ İLÇEDE HALİHAZIRDA KURULU İKİ RESMİ BELEDİYE BAŞKANLIK BİNASI!
  // 1) Merkez İlçe Belediye Binası (-50, -88) • 2) Büyükşehir Belediye Sarayı (+48, -100)
  // =========================================================================
  function buildDistrictHallScene(group, data) {
    const m28 = (data.empire && data.empire.v28 && data.empire.v28.mayor) || {};
    const elected = !!m28.elected;

    // Ana Bulvara (-63) Temiz Bağlanan Asfalt Protokol Yolu & Mermer Tören Meydanı
    const drive = box(5.8, 0.14, 18.8, "#22262e", { rough: 0.9, shadow: false });
    drive.position.set(0, 0.015, 15.6);
    const plaza = box(28.5, 0.24, 19.5, "#cbd5e1", { rough: 0.65, shadow: false });
    plaza.position.set(0, 0.08, 0);
    const plazaRim = box(29.2, 0.3, 20.2, elected ? "#facc15" : "#38bdf8", {
      emissive: elected ? "#eab308" : "#0284c7",
      emInt: elected ? 0.85 : 0.35,
      shadow: false
    });
    plazaRim.position.set(0, 0.04, 0);
    group.add(plazaRim, plaza, drive);

    if (!placeSPBuilding(group, group, "district_hall", 0, 0.2, -1.8, {
      scale: 1.32,
      noBasePad: true,
      noTrees: true,
      signText: elected ? "T.C. MERKEZ İLÇE BELEDİYESİ • MAKAMIN" : "T.C. MERKEZ İLÇE BELEDİYESİ"
    })) {
      const mainHall = box(18.2, 7.2, 9.6, "#e2e8f0");
      mainHall.position.set(0, 3.72, -2.2);
      group.add(mainHall);
    }

    placeParkedVehicle(group, group, "official_sedan", "#0f172a", 8.2, 0.22, 6.2, Math.PI * 0.5);
    placeParkedVehicle(group, group, "zabita", "#1d4ed8", -8.2, 0.22, 6.2, -Math.PI * 0.5);
    group.add(createPineTree(-12.2, -6.8, 1.0), createPineTree(12.2, -6.8, 1.0));
  }

  function buildMetroHallScene(group, data) {
    const m28 = (data.empire && data.empire.v28 && data.empire.v28.mayor) || {};
    const metroElected = !!m28.metroMayorElected;

    // Ana Bulvara Temiz Bağlanan Geniş Protokol Yolu, Mermer Meydan & Işıklı Süs Havuzu
    const drive = box(7.2, 0.14, 28.0, "#22262e", { rough: 0.9, shadow: false });
    drive.position.set(0, 0.015, 23.0);
    const plaza = box(36.0, 0.28, 24.5, "#e2e8f0", { rough: 0.55, shadow: false });
    plaza.position.set(0, 0.1, 0);
    const goldRim = box(36.8, 0.34, 25.3, metroElected ? "#fde047" : "#a855f7", {
      emissive: metroElected ? "#facc15" : "#7e22ce",
      emInt: metroElected ? 1.05 : 0.45,
      shadow: false
    });
    goldRim.position.set(0, 0.05, 0);

    const fountainBase = cyl(2.6, 3.0, 0.68, 18, "#f8fafc", { rough: 0.35 });
    fountainBase.position.set(0, 0.48, 9.6);
    const fountainWater = cyl(2.2, 2.2, 0.8, 18, "#38bdf8", { emissive: "#0ea5e9", emInt: 0.9, shadow: false });
    fountainWater.position.set(0, 0.56, 9.6);
    group.add(goldRim, plaza, drive, fountainBase, fountainWater);

    if (placeSPBuilding(group, group, "metro_hall", 0, 0.24, -4.2, {
      scale: 1.56,
      heightMult: 1.22,
      noBasePad: true,
      noTrees: true,
      noLamp: true,
      signText: metroElected ? "T.C. BÜYÜKŞEHİR BELEDİYE SARAYI • MAKAMIN" : "T.C. BÜYÜKŞEHİR BELEDİYE SARAYI"
    })) {
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(4.2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        getMat(metroElected ? "#facc15" : "#fde047", {
          emissive: "#eab308",
          emInt: metroElected ? 1.05 : 0.6,
          metal: 0.78,
          rough: 0.18
        })
      );
      dome.position.set(0, 11.9, -4.2);
      group.add(dome);
    } else {
      const mainPalace = box(25.6, 8.8, 10.8, "#0f172a");
      mainPalace.position.set(0, 4.55, -4.2);
      group.add(mainPalace);
    }

    placeParkedVehicle(group, group, "mayor_suv", "#0f172a", 12.6, 0.24, 8.4, -Math.PI * 0.42);
    placeParkedVehicle(group, group, "limo", "#0f172a", -11.4, 0.24, 8.4, Math.PI * 0.42);
    group.add(createPalmTree(-16.2, -8.2, 1.05), createPalmTree(16.2, -8.2, 1.05));
  }

  // =========================================================================
  // KUZEY TEPESİ — 🏡 3D PATRON MALİKANESİ, SONSUZLUK HAVUZU & ÖZEL GARAJ
  // =========================================================================
  function buildMansionScene(group, data) {
    const emp = data.empire || {};
    const v24 = (emp.v24 && emp.v24.mansion) || {};
    const props = emp.properties || {};
    const carsMap = emp.cars || {};
    const hasHeli = !!(emp.v16 && emp.v16.vipAssets && emp.v16.vipAssets.helicopter);
    const hasVilla = !!props.villa;
    const hasAnyHome = !!(props.villa || props.residence || props.city2p1 || props.studio);

    // Yükseltilmiş Manzaralı Yeşil Teras Tepesi + Taş İstinat Duvarı
    const cliffWall = box(72, 3.1, 34, "#475569", { rough: 0.85 });
    cliffWall.position.set(0, 1.45, 0);
    const lawnTop = box(70, 0.35, 32, "#15803d", { rough: 0.88 });
    lawnTop.position.set(0, 3.1, 0);
    const marbleCourt = box(46, 0.2, 22, "#f1f5f9", { rough: 0.35 });
    marbleCourt.position.set(0, 3.3, 1.5);
    group.add(cliffWall, lawnTop, marbleCourt);

    // Altın Ferforje Korkuluklar & Palmiyeler
    [-31, -22, 22, 31].forEach((px) => {
      const palm = createPalmTree(px, -10, 1.05);
      palm.position.y = 3.2;
      group.add(palm);
    });

    const baseY = 3.35;
    if (!hasAnyHome) {
      const tex = createSignTexture("🏡 PATRON VİLLA TEPESİ", "#0f172a", "#fde047", "#22c55e");
      const sMat = new THREE.MeshStandardMaterial({ map: tex, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.6 });
      const brd = new THREE.Mesh(new THREE.BoxGeometry(14, 3.0, 0.45), sMat);
      brd.position.set(0, baseY + 3.2, -2);
      group.add(brd);
    } else {
      const bShort = window.MechanicsV23 ? window.MechanicsV23.getBrandShort(data) : "PATRON";
      if (!placeSPBuilding(group, group, "villa", -2.5, baseY, -1.5, {
        scale: hasVilla ? 1.42 : 1.12,
        noBasePad: true,
        noTrees: true,
        signText: `${bShort} MALİKANESİ`
      })) {
        const vw = hasVilla ? 22 : 15;
        const vh = hasVilla ? 6.6 : 4.6;
        const vd = hasVilla ? 11 : 9;
        const villaMesh = box(vw, vh, vd, "#f8fafc");
        villaMesh.position.set(0, baseY + vh / 2, -4.5);
        group.add(villaMesh);
      }
    }

    // Sonsuzluk Havuzu (Ekstra Sonsuzluk Havuzu Yükseltmesi Varsa)
    if (v24.infinityPool) {
      const poolRim = box(13.5, 0.36, 5.2, "#ffffff", { rough: 0.25 });
      poolRim.position.set(-2.5, baseY + 0.18, 8.2);
      const poolWater = box(12.2, 0.4, 4.2, "#38bdf8", { emissive: "#0ea5e9", emInt: 0.78, rough: 0.08 });
      poolWater.position.set(-2.5, baseY + 0.22, 8.2);
      group.add(poolRim, poolWater);
    }

    // VIP Misafir Köşkü
    if (v24.vipGuesthouse) {
      const gh = box(8.5, 3.8, 7.5, "#fef3c7", { rough: 0.4 });
      gh.position.set(-18.5, baseY + 1.9, -3.5);
      addDetailedRoof(group, -18.5, baseY + 3.9, -3.5, 8.8, 7.8, "#78350f", "#facc15", "VIP KÖŞK", "#92400e");
      group.add(gh);
    }

    // Özel Koleksiyon Garajı — Sahip Olunan Tüm 52 Plakalı Özel Arabalar Park Halinde!
    const carSlots = [
      { key: "hatchback", x: 11.8, z: 5.5, col: "#22c55e", shape: "hatch" },
      { key: "sedan_lux", x: 15.6, z: 5.5, col: "#0f172a", shape: "official_sedan" },
      { key: "ev_suv",    x: 19.4, z: 5.5, col: "#38bdf8", shape: "ev_suv" },
      { key: "supercar",  x: 15.6, z: 10.6, col: "#eab308", shape: "boss_gold" }
    ];
    carSlots.forEach((cs) => {
      if (carsMap[cs.key]) {
        placeParkedVehicle(group, group, cs.shape, cs.col, cs.x, baseY, cs.z, 0);
      }
    });

    // Özel Helikopter Pisti & Park Halinde Patron Helikopteri
    if (hasHeli) {
      const hPad = cyl(4.6, 4.8, 0.3, 20, "#1e293b");
      hPad.position.set(18.5, baseY + 0.15, -4.5);
      const hRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.2, 8, 24), getMat("#facc15", { emissive: "#fde047", emInt: 1.0 }));
      hRing.rotation.x = Math.PI / 2;
      hRing.position.set(18.5, baseY + 0.35, -4.5);
      const parkedHeli = createHelicopter3D();
      parkedHeli.position.set(18.5, baseY + 1.15, -4.5);
      parkedHeli.rotation.y = 0.5;
      group.add(hPad, hRing, parkedHeli);
    }
  }

  // =========================================================================
  // GÜNEY DENİZ KIYISI — ⚓ v41.0 ULUSLARARASI TİCARET LİMANI, DENİZ FENERİ & YAT MARİNASI
  // =========================================================================
  function buildPortScene(group, data) {
    const emp = data.empire || {};
    const pState = (emp.v24 && emp.v24.port) || {};
    const hasYacht = !!(emp.v16 && emp.v16.vipAssets && emp.v16.vipAssets.yacht);

    // 1) Gümrük Giriş Asfaltı + Güvenlik Kulübesi & Bariyer
    const portAccess = box(14.8, 0.22, 12.2, "#2b2f36", { rough: 0.88, shadow: false });
    portAccess.position.set(0, 0.12, -19.2);
    const portCurbL = box(0.45, 0.3, 12.0, "#d97706", { shadow: false });
    portCurbL.position.set(-7.5, 0.2, -19.2);
    const portCurbR = box(0.45, 0.3, 12.0, "#d97706", { shadow: false });
    portCurbR.position.set(7.5, 0.2, -19.2);
    const gateBooth = box(2.6, 2.5, 2.4, "#e2e8f0", { rough: 0.38 });
    gateBooth.position.set(-9.4, 1.4, -17.5);
    const gateGlass = box(2.7, 0.85, 2.5, "#0b192c", { metal: 0.88, rough: 0.08, shadow: false });
    gateGlass.position.set(-9.4, 1.85, -17.5);
    const gateRoof = box(3.2, 0.22, 3.0, "#1e3a8a", { rough: 0.35, shadow: false });
    gateRoof.position.set(-9.4, 2.75, -17.5);
    group.add(portAccess, portCurbL, portCurbR, gateBooth, gateGlass, gateRoof);

    // 2) Derzli Beton Ana Rıhtım + Su İçi Taş Temel + Kauçuk Usturmaçalar (Fenders) + Baba (Bollards)
    const pierTex = createPierConcreteTexture();
    const pierMatKey = "port_pier_mat_v41";
    if (!matCache[pierMatKey]) {
      matCache[pierMatKey] = markCached(new THREE.MeshStandardMaterial({
        map: pierTex,
        roughness: 0.86,
        metalness: 0.05
      }));
    }
    const pier = new THREE.Mesh(getBoxGeo(80, 1.35, 28.6), matCache[pierMatKey]);
    pier.position.set(0, 0.48, -2);
    pier.receiveShadow = true;
    const seawall = box(81.2, 0.75, 29.6, "#334155", { rough: 0.92, shadow: false });
    seawall.position.set(0, -0.02, -2);
    const pierEdge = box(80.2, 0.24, 0.65, "#eab308", { rough: 0.55, shadow: false });
    pierEdge.position.set(0, 1.18, 12.05);
    // Rıhtım Kenarı Su Köpüğü Şeridi
    const quayFoam = box(82.4, 0.06, 1.4, "#bae6fd", { op: 0.36, shadow: false });
    quayFoam.position.set(0, 0.01, 13.3);
    // Kıyı Vinç Rayları (Çift Çelik Ray)
    [-2.5, 9.6].forEach((rz) => {
      const rail = box(72, 0.1, 0.28, "#94a3b8", { metal: 0.82, rough: 0.24, shadow: false });
      rail.position.set(0, 1.18, rz);
      group.add(rail);
    });
    // Kauçuk Usturmaçalar & Demir Palamar Babaları
    for (let bx = -34; bx <= 34; bx += 8.5) {
      const fender = box(1.2, 0.95, 0.52, "#111827", { rough: 0.88, shadow: false });
      fender.position.set(bx, 0.65, 12.55);
      const bollard = cyl(0.24, 0.3, 0.55, 8, "#eab308", { metal: 0.55, rough: 0.35, shadow: false });
      bollard.position.set(bx + 3.2, 1.4, 11.4);
      group.add(fender, bollard);
    }
    group.add(pier, seawall, pierEdge, quayFoam);

    // 3) Klasik Karadeniz Kırmızı-Beyaz Deniz Feneri (Doğu Burnu — Taş Kaide + Galeri + Kubbe)
    const lhRock = cyl(3.4, 4.4, 1.5, 10, "#475569", { rough: 0.94, shadow: false });
    lhRock.position.set(36, 0.72, 8.5);
    const lhTower = cyl(1.35, 2.05, 9.6, 14, "#f1f5f9", { rough: 0.38 });
    lhTower.position.set(36, 6.2, 8.5);
    const lhBand1 = cyl(1.52, 1.72, 2.1, 14, "#b91c1c", { rough: 0.42, shadow: false });
    lhBand1.position.set(36, 7.6, 8.5);
    const lhBand2 = cyl(1.82, 1.98, 2.0, 14, "#b91c1c", { rough: 0.42, shadow: false });
    lhBand2.position.set(36, 3.6, 8.5);
    const lhGallery = cyl(1.95, 1.85, 0.38, 14, "#1e293b", { metal: 0.6, shadow: false });
    lhGallery.position.set(36, 11.1, 8.5);
    const lhLamp = cyl(1.05, 1.05, 1.55, 12, "#fef08a", { emissive: "#fde047", emInt: 1.9, shadow: false });
    lhLamp.position.set(36, 12.05, 8.5);
    const lhCap = new THREE.Mesh(
      markCached(new THREE.ConeGeometry(1.38, 1.45, 12)),
      getMat("#991b1b", { rough: 0.35, metal: 0.35, shadow: false })
    );
    lhCap.position.set(36, 13.52, 8.5);
    group.add(lhRock, lhTower, lhBand1, lhBand2, lhGallery, lhLamp, lhCap);

    // 4) Batı VIP Yat Marinası (Ahşap Ana İskele + 3 Parmak İskele + Fener Direkleri + Bağlı Tekneler + 28m Süper Yat!)
    const marinaMain = box(24, 0.55, 5.2, "#92400e", { rough: 0.78 });
    marinaMain.position.set(-54, 0.45, -1.5);
    group.add(marinaMain);
    [-62, -54, -46].forEach((fx) => {
      const finger = box(2.1, 0.42, 14.5, "#a16207", { rough: 0.76, shadow: false });
      finger.position.set(fx, 0.4, 7.2);
      const pile = cyl(0.2, 0.22, 1.8, 6, "#451a03", { shadow: false });
      pile.position.set(fx, 0.72, 14.2);
      const mLamp = cyl(0.14, 0.14, 0.32, 6, "#fef08a", { emissive: "#fde047", emInt: 1.4, shadow: false });
      mLamp.position.set(fx, 1.75, 14.2);
      group.add(finger, pile, mLamp);
    });
    // Marinada bağlı şık sahil yatı (her zaman canlı liman atmosferi!)
    const guestCruiser = new THREE.Group();
    const gHull = new THREE.Mesh(getShipHullGeo(2.5, 0.85, 8.2, 0.34, 1), getMat("#f8fafc", { rough: 0.2, metal: 0.22, shadow: false }));
    const gStripe = new THREE.Mesh(getShipHullGeo(2.58, 0.22, 8.3, 0.34, 1), getMat("#0369a1", { rough: 0.24, shadow: false }));
    gStripe.position.y = 0.24;
    const gCab = box(1.85, 0.85, 3.4, "#f8fafc", { rough: 0.2, shadow: false });
    gCab.position.set(0, 1.15, -0.3);
    const gGlass = box(1.94, 0.42, 2.2, "#0b192c", { metal: 0.9, rough: 0.06, shadow: false });
    gGlass.position.set(0, 1.25, 0.4);
    guestCruiser.add(gHull, gStripe, gCab, gGlass);
    guestCruiser.position.set(-58, 0.06, 8.5);
    group.add(guestCruiser);

    if (hasYacht) {
      // 28m Patron Süper Yatı (Sivri Gövde, Panoramik Siyah Cam Salon, Flybridge & Jakuzi!)
      const sy = new THREE.Group();
      const yLower = new THREE.Mesh(getShipHullGeo(4.4, 0.72, 15.8, 0.34, 1), getMat("#0f172a", { rough: 0.26, metal: 0.3 }));
      const yUpper = new THREE.Mesh(getShipHullGeo(4.65, 1.15, 16.6, 0.35, 1), getMat("#f8fafc", { rough: 0.16, metal: 0.28 }));
      yUpper.position.y = 0.7;
      yUpper.castShadow = true;
      const ySalon = box(3.6, 1.25, 8.4, "#f8fafc", { rough: 0.18, metal: 0.24 });
      ySalon.position.set(0, 2.35, -1.0);
      const yGlass = box(3.74, 0.68, 6.8, "#0b192c", { metal: 0.92, rough: 0.05, shadow: false });
      yGlass.position.set(0, 2.45, -0.4);
      const yFly = box(3.1, 0.85, 5.2, "#f1f5f9", { rough: 0.2, shadow: false });
      yFly.position.set(0, 3.35, -1.8);
      const yFlyGlass = box(3.22, 0.36, 3.6, "#0b192c", { metal: 0.9, rough: 0.06, shadow: false });
      yFlyGlass.position.set(0, 3.55, -1.0);
      const yPool = box(1.8, 0.18, 1.6, "#22d3ee", { emissive: "#0ea5e9", emInt: 0.65, shadow: false });
      yPool.position.set(0, 1.92, 4.4);
      const yRadar = cyl(0.08, 0.12, 1.5, 6, "#e2e8f0", { shadow: false });
      yRadar.position.set(0, 4.4, -2.0);
      sy.add(yLower, yUpper, ySalon, yGlass, yFly, yFlyGlass, yPool, yRadar);
      sy.position.set(-49.8, 0.06, 12.2);
      sy.rotation.y = Math.PI * 0.15;
      group.add(sy);
    }

    if (!pState.unlocked) {
      const tex = createSignTexture("⚓ LİMAN KUR (42.000₺)", "#0f172a", "#bae6fd", "#38bdf8");
      const sMat = new THREE.MeshStandardMaterial({ map: tex, emissive: new THREE.Color("#ffffff"), emissiveMap: tex, emissiveIntensity: 0.55 });
      const brd = new THREE.Mesh(new THREE.BoxGeometry(15, 3.2, 0.45), sMat);
      brd.position.set(0, 4.2, -2);
      group.add(brd);
      return;
    }

    // 5) Modern Cam Cepheli Liman & Gümrük Yönetim Binası + Trafik Gözetleme Kulesi
    const bShort = window.MechanicsV23 ? window.MechanicsV23.getBrandShort(data) : "SON";
    const hq = box(15.2, 5.2, 9.0, "#1e293b", { rough: 0.38, metal: 0.25 });
    hq.position.set(-25, 3.7, -6.5);
    const hqGlass = box(15.4, 3.2, 9.2, "#0b192c", { metal: 0.88, rough: 0.08, shadow: false });
    hqGlass.position.set(-25, 4.0, -6.5);
    const hqBand = box(15.5, 0.48, 9.3, "#0284c7", { metal: 0.45, rough: 0.28, shadow: false });
    hqBand.position.set(-25, 2.25, -6.5);
    // Liman Kulesi (VTS Radar Kulesi)
    const vtsShaft = box(3.2, 4.2, 3.2, "#cbd5e1", { rough: 0.35 });
    vtsShaft.position.set(-30, 8.2, -6.5);
    const vtsCab = box(4.2, 1.5, 4.2, "#0b192c", { metal: 0.9, rough: 0.06, shadow: false });
    vtsCab.position.set(-30, 10.7, -6.5);
    const vtsRoof = box(4.5, 0.26, 4.5, "#f1f5f9", { shadow: false });
    vtsRoof.position.set(-30, 11.55, -6.5);
    addDetailedRoof(group, -25, 6.35, -6.5, 15.4, 9.2, "#0f172a", "#38bdf8", `${bShort} LİMAN`, "#0369a1");
    group.add(hq, hqGlass, hqBand, vtsShaft, vtsCab, vtsRoof);

    // 6) Rıhtım Konteyner Sahası (Nervürlü Çelik Konteynerler — Tek InstancedMesh = 1 Draw Call!)
    const yardMatKey = "port_yard_cont_v41";
    if (!matCache[yardMatKey]) {
      matCache[yardMatKey] = markCached(new THREE.MeshStandardMaterial({
        color: 0xffffff,
        bumpMap: createContainerBumpTexture(),
        bumpScale: 0.08,
        roughness: 0.46,
        metalness: 0.32
      }));
    }
    const yCols = [0xb91c1c, 0x1d4ed8, 0x15803d, 0xc2410c, 0x0f766e, 0x334155];
    const yardSpecs = [];
    for (let r = 0; r < 2; r++) {
      for (let col = 0; col < 5; col++) {
        const tiers = (col + r) % 3 === 0 ? 3 : 2;
        for (let lv = 0; lv < tiers; lv++) {
          yardSpecs.push([-10 + col * 4.4, 1.9 + lv * 1.52, -10.5 + r * 5.2]);
        }
      }
    }
    if (THREE.InstancedMesh) {
      const yInst = new THREE.InstancedMesh(getBoxGeo(2.35, 1.46, 4.4), matCache[yardMatKey], yardSpecs.length);
      yInst.castShadow = true;
      yInst.receiveShadow = true;
      const dObj = new THREE.Object3D();
      const tmpC = new THREE.Color();
      for (let i = 0; i < yardSpecs.length; i++) {
        dObj.position.set(yardSpecs[i][0], yardSpecs[i][1], yardSpecs[i][2]);
        dObj.updateMatrix();
        yInst.setMatrixAt(i, dObj.matrix);
        tmpC.setHex(yCols[(i * 5 + 2) % yCols.length]);
        yInst.setColorAt(i, tmpC);
      }
      yInst.instanceMatrix.needsUpdate = true;
      if (yInst.instanceColor) yInst.instanceColor.needsUpdate = true;
      group.add(yInst);
    }

    // Yüksek Liman Projektör Direkleri
    [-34, 28].forEach((px) => {
      const pole = cyl(0.16, 0.24, 12.5, 6, "#cbd5e1", { metal: 0.65, shadow: false });
      pole.position.set(px, 7.2, -13.5);
      const lampBar = box(2.4, 0.42, 0.65, "#f8fafc", { emissive: "#fef08a", emInt: 1.2, shadow: false });
      lampBar.position.set(px, 13.4, -13.2);
      group.add(pole, lampBar);
    });

    // 7) Gerçekçi STS Dev Konteyner Kıyı Vinçleri (4 Ayaklı Portal + A-Çerçeve + Gergi Halatları + Operatör Kabini & Spreader!)
    const craneCount = Math.min(3, 1 + Math.floor((pState.craneLvl || 1) / 2));
    [-12, 5, 22].slice(0, craneCount).forEach((cx) => {
      // 4 Çelik Portal Ayak (Rayların Üzerinde)
      [
        [cx - 2.6, 9.6], [cx + 2.6, 9.6],
        [cx - 2.6, -2.5], [cx + 2.6, -2.5]
      ].forEach(([lx, lz]) => {
        const leg = box(0.68, 12.6, 0.68, "#dc2626", { metal: 0.48, rough: 0.36 });
        leg.position.set(lx, 7.4, lz);
        const bogie = box(1.3, 0.6, 1.1, "#1e293b", { metal: 0.6, shadow: false });
        bogie.position.set(lx, 1.48, lz);
        group.add(leg, bogie);
      });
      // Portal Yatay Kirişleri + Üst Makine Odası
      const portalFront = box(5.8, 0.72, 0.72, "#f8fafc", { metal: 0.4, shadow: false });
      portalFront.position.set(cx, 13.4, 9.6);
      const portalBack = box(5.8, 0.72, 0.72, "#f8fafc", { metal: 0.4, shadow: false });
      portalBack.position.set(cx, 13.4, -2.5);
      const machineHouse = box(4.6, 2.2, 5.2, "#f8fafc", { rough: 0.3 });
      machineHouse.position.set(cx, 14.8, 3.6);
      const apex = box(4.8, 0.75, 0.8, "#dc2626", { metal: 0.45, shadow: false });
      apex.position.set(cx, 18.8, 6.2);
      // A-Çerçeve Kule Dikmeleri
      [-2.1, 2.1].forEach((ax) => {
        const mast = box(0.45, 5.6, 0.45, "#dc2626", { metal: 0.45, shadow: false });
        mast.position.set(cx + ax, 16.0, 6.2);
        group.add(mast);
      });
      // Deniz Üzerine Uzanan Uzun Kırmızı-Beyaz Bom + Askılı Operatör Kabini & Sarı Spreader
      const boom = box(1.55, 0.92, 26.0, "#dc2626", { metal: 0.46, rough: 0.34 });
      boom.position.set(cx, 13.45, 11.5);
      const boomStripe = box(1.62, 0.34, 25.8, "#f8fafc", { shadow: false });
      boomStripe.position.set(cx, 13.45, 11.5);
      // Çapraz Gergi Halatları
      const stayF = box(0.14, 0.14, 15.8, "#cbd5e1", { metal: 0.8, shadow: false });
      stayF.position.set(cx, 16.2, 13.6);
      stayF.rotation.x = 0.36;
      const stayB = box(0.14, 0.14, 10.6, "#cbd5e1", { metal: 0.8, shadow: false });
      stayB.position.set(cx, 16.2, 1.4);
      stayB.rotation.x = -0.54;
      const trolleyCab = box(1.4, 1.15, 1.8, "#0b192c", { metal: 0.8, rough: 0.1, shadow: false });
      trolleyCab.position.set(cx, 12.2, 17.5);
      const cable1 = cyl(0.05, 0.05, 4.2, 4, "#94a3b8", { shadow: false });
      cable1.position.set(cx - 0.5, 9.8, 17.5);
      const cable2 = cyl(0.05, 0.05, 4.2, 4, "#94a3b8", { shadow: false });
      cable2.position.set(cx + 0.5, 9.8, 17.5);
      const spreader = box(2.6, 0.42, 4.2, "#eab308", { metal: 0.4, shadow: false });
      spreader.position.set(cx, 7.6, 17.5);
      group.add(portalFront, portalBack, machineHouse, apex, boom, boomStripe, stayF, stayB, trolleyCab, cable1, cable2, spreader);
    });
  }

  function computeSceneSig(activeLand, data) {
    const v23 = (data.empire && data.empire.v23) || {};
    const v24 = (data.empire && data.empire.v24) || {};
    const bSig = `${v23.brandName || "SON"}_${v23.neonTheme || "amber"}_${v23.fuelPolicy || "normal"}`;
    if (activeLand === "mansion") {
      const e = data.empire || {};
      const pSig = Object.keys(e.properties || {}).filter((k) => e.properties[k]).join("");
      const cSig = Object.keys(e.cars || {}).filter((k) => e.cars[k]).join("");
      const hSig = e.v16 && e.v16.vipAssets && e.v16.vipAssets.helicopter ? 1 : 0;
      const m24 = v24.mansion || {};
      return `mn_${bSig}_${pSig}_${cSig}_${hSig}_${m24.infinityPool}_${m24.vipGuesthouse}`;
    }
    if (activeLand === "district_hall") {
      const m28 = (data.empire && data.empire.v28 && data.empire.v28.mayor) || {};
      return `dh_${bSig}_${!!m28.elected}`;
    }
    if (activeLand === "metro_hall") {
      const m28 = (data.empire && data.empire.v28 && data.empire.v28.mayor) || {};
      return `mh_${bSig}_${!!m28.metroMayorElected}`;
    }
    if (activeLand === "port") {
      const e = data.empire || {};
      const ySig = e.v16 && e.v16.vipAssets && e.v16.vipAssets.yacht ? 1 : 0;
      const p24 = v24.port || {};
      return `pt_${bSig}_${ySig}_${p24.unlocked}_${p24.craneLvl}_${p24.roroUnlocked}`;
    }
    if (activeLand === "station") {
      const v43 = (data.empire && data.empire.v43) || {};
      return `st_${bSig}_${data.pumpsUnlocked}_${data.lpgUnlocked}_${data.towUnlocked}_${data.busBakeryUnlocked}_${data.evUnlocked}_${data.carWashUnlocked}_${data.garageUnlocked}_${data.scaleUnlocked}_${data.restaurantUnlocked}_${data.motelUnlocked}_${data.solarInstalled}_${data.billboardInstalled}_${!!v43.samovarUnlocked}_${v43.samovarLvl || 1}`;
    }
    if (activeLand === "land2") {
      const e = data.empire;
      return `l2_${bSig}_${e.land2Owned}_${e.parkingUnlocked}_${e.parkingCapLvl}_${e.mallUnlocked}_${e.sideLevels.logistics}_${e.sideLevels.office}`;
    }
    if (activeLand === "land3") {
      const l3 = data.empire.land3 || {};
      const bOwned = Object.values(l3.bungalows || {}).map((x) => (x.owned ? (x.rented ? 2 : 1) : 0)).join("");
      return `l3_${l3.owned}_${l3.themeUnlocked}_${l3.refineryUnlocked}_${l3.resortUnlocked}_${l3.spaUnlocked}_${bOwned}`;
    }
    const st = (data.empire.extraLands && data.empire.extraLands[activeLand]) || {};
    const mc = st.mixedConfig || {};
    return `ex_${bSig}_${activeLand}_${st.owned}_${st.projectKey}_${st.floorsLvl}_${st.vipUpgrade}_${st.heliUpgrade}_${mc.ground || ""}_${mc.mid || ""}_${mc.top || ""}_${mc.roof || ""}`;
  }

  function disposeMaterialSafely(mat) {
    if (!mat || mat.__cached) return;
    if (mat.map && !mat.map.__cached) mat.map.dispose();
    if (mat.emissiveMap && !mat.emissiveMap.__cached) mat.emissiveMap.dispose();
    mat.dispose();
  }

  function clearGroup(grp) {
    if (grp && grp.userData && grp.userData.spControllers) {
      grp.userData.spControllers.length = 0;
    }
    grp.traverse((child) => {
      if (child === grp) return;
      if (child.geometry && !child.geometry.__cached) {
        child.geometry.dispose();
      }
      if (child.material) {
        if (Array.isArray(child.material)) {
          for (let i = 0; i < child.material.length; i++) disposeMaterialSafely(child.material[i]);
        } else {
          disposeMaterialSafely(child.material);
        }
      }
    });
    while (grp.children.length > 0) grp.remove(grp.children[0]);
  }

  function rebuildLandGroup(lid, data, stMeta) {
    const grp = landGroups[lid];
    if (!grp) return;
    clearGroup(grp);
    animRefs = {
      ferrisWheel: null,
      ferrisCabins: [],
      entryBarrier: null,
      exitBarrier: null,
      fuelFillMesh: null,
      fountainRings: [],
      hotelRoomMeshes: [],
      fireMesh: null,
      washRollers: [],
      windRotors: [],
      radarRotors: [],
      marketInteriorMat: null,
      restInteriorMat: null,
      motelRoomMats: [],
      sailFlags: [],
      samovarSteam: []
    };
    landAnimRefs[lid] = animRefs;
    if (lid === "mansion") buildMansionScene(grp, data);
    else if (lid === "district_hall") buildDistrictHallScene(grp, data);
    else if (lid === "metro_hall") buildMetroHallScene(grp, data);
    else if (lid === "port") buildPortScene(grp, data);
    else if (lid === "station") buildStationScene(grp, data, stMeta);
    else if (lid === "land2") buildLand2Scene(grp, data);
    else if (lid === "land3") buildLand3Scene(grp, data);
    else buildExtraLandScene(grp, data, lid);
  }

  // =========================================================================
  // 60 FPS SIFIR GECİKMELİ AÇIK DÜNYA RENDER DÖNGÜSÜ (HAVUZLU & MESAFE CULLING!)
  // =========================================================================
  let lastFrameMs = performance.now();
  function renderFrame(activeLand, phase, data, stMeta) {
    if (!ready) return;
    const nowMs = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
    lastFrameMs = nowMs;

    // 🚪 v37.0 — 3B İÇ MEKAN MODU AKTİFSE YALNIZCA ODAYI 60 FPS ÇİZ!
    if (activeInteriorRoom && interiorGroup && interiorGroup.visible) {
      scene.background.setHex(0x0f172a);
      if (fog) fog.density = 0.00008;
      sunLight.intensity = 1.28;
      hemiLight.intensity = 1.05;
      sunLight.position.set(8, 18, 14);
      sunLight.target.position.set(0, 1.5, -2);
      sunLight.target.updateMatrixWorld();

      let dYawIn = targetYaw - curYaw;
      while (dYawIn > Math.PI) dYawIn -= Math.PI * 2;
      while (dYawIn < -Math.PI) dYawIn += Math.PI * 2;
      curYaw += dYawIn * 0.28;
      const clampedPitchIn = Math.max(0.18, Math.min(0.68, targetPitch));
      curPitch += (clampedPitchIn - curPitch) * 0.25;
      const clampedZoomIn = Math.max(0.55, Math.min(1.35, targetZoom));
      camZoom += (clampedZoomIn - camZoom) * 0.25;

      if (Math.abs(camera.fov - 38) > 0.1) {
        camera.fov = 38;
        camera.updateProjectionMatrix();
      }
      const rIn = 18.5 * camZoom;
      camera.position.set(Math.sin(curYaw) * rIn * Math.cos(curPitch), 2.2 + Math.sin(curPitch) * rIn * 0.65, 2.2 + Math.cos(curYaw) * rIn * Math.cos(curPitch));
      camera.lookAt(0, 2.1, -2.2);
      camera.updateMatrixWorld();

      for (let ti = 0; ti < interiorTurntables.length; ti++) {
        interiorTurntables[ti].rotation.y = nowMs * 0.00055 + ti * 0.7;
      }
      renderer.render(scene, camera);
      if (overlayCtx && overlayCanvas) {
        overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
      }
      return;
    }

    // 20 Arazinin Tamamını Her 8 Karede Bir Kontrol Et (Sıfır GC Çöpü — Sadece Değişen Arazi Yenilenir!)
    const runSigCheck = sigTickCounter % 8 === 0 || !landSigs.station;
    sigTickCounter++;
    if (runSigCheck) {
      for (let i = 0; i < LAND_IDS.length; i++) {
        const lid = LAND_IDS[i];
        const sig = computeSceneSig(lid, data);
        if (sig !== landSigs[lid]) {
          landSigs[lid] = sig;
          rebuildLandGroup(lid, data, stMeta);
        }
      }
    }

    // v40.0 — Foto-Gerçekçi Dinamik IBL Yansıması, Atmosfer Kubbesi, Dalgalanan Karadeniz & Ufuk Uyumlu Sis!
    createTotemTexture(data);
    const n = phase.night;
    const sunset = Math.max(0, 1 - Math.abs(n - 0.45) * 2.9);
    const targetEnvKey = n > 0.62 ? "night" : sunset > 0.24 ? "sunset" : "day";
    if (targetEnvKey !== activeEnvKey && envDayTex) {
      activeEnvKey = targetEnvKey;
      scene.environment = targetEnvKey === "night" ? envNightTex : targetEnvKey === "sunset" ? envSunsetTex : envDayTex;
    }
    _tmpSkyCol.setRGB(
      0.085 + (1 - n) * 0.535 + sunset * 0.34,
      0.125 + (1 - n) * 0.635 + sunset * 0.14,
      0.235 + (1 - n) * 0.685 - sunset * 0.12
    );
    scene.background.copy(_tmpSkyCol);
    fog.color.copy(_tmpSkyCol);
    updateSkyDomeGradient(n, sunset);
    if (skyDomeMesh) {
      skyDomeMesh.position.set(curLookAt.x, -30, curLookAt.z);
    }
    if (sunDiscMesh) {
      const sArc = typeof phase.sunArc === "number" ? phase.sunArc : 0.35;
      const sAng = (sArc - 0.5) * Math.PI * 0.85;
      sunDiscMesh.visible = n < 0.72;
      sunDiscMesh.position.set(
        curLookAt.x + Math.sin(sAng) * 520,
        Math.max(35, 70 + Math.cos(sAng) * 290),
        curLookAt.z - 460
      );
      sunDiscMesh.material.color.setHex(sunset > 0.22 ? 0xffb35c : 0xfff8d6);
    }
    if (moonDiscMesh) {
      moonDiscMesh.visible = n > 0.36;
      moonDiscMesh.position.set(curLookAt.x - 280, 260, curLookAt.z - 480);
    }
    if (seaWaterMat) {
      if (seaWaterMat.map) {
        seaWaterMat.map.offset.x = (seaWaterMat.map.offset.x + dt * 0.018) % 1;
        seaWaterMat.map.offset.y = (seaWaterMat.map.offset.y + dt * 0.008) % 1;
      }
      if (seaWaterMat.bumpMap) {
        seaWaterMat.bumpMap.offset.x = (seaWaterMat.bumpMap.offset.x - dt * 0.026) % 1;
        seaWaterMat.bumpMap.offset.y = (seaWaterMat.bumpMap.offset.y + dt * 0.014) % 1;
      }
      seaWaterMat.emissiveIntensity = 0.08 + n * 0.08 + sunset * 0.09 + Math.sin(nowMs * 0.002) * 0.02;
    }

    // v43.1 — Canlı Akşam/Gece Sokak Lambaları, Zemin Işık Haleleri, Sıcak Pencereler & Dengeli Ay Işığı!
    const lampFactor = Math.max(0, Math.min(1, (n - 0.16) / 0.44));
    sunLight.intensity = 0.68 + (1 - n) * 1.08 + sunset * 0.12;
    hemiLight.intensity = 0.46 + (1 - n) * 0.18;
    sunLight.color.setHex(n > 0.62 ? 0x9fc2f5 : sunset > 0.20 ? 0xffb066 : 0xfff3dc);
    if (hemiLight.groundColor) {
      hemiLight.groundColor.setHex(lampFactor > 0.35 ? 0x4f3d28 : 0x2a3c28);
    }
    if (streetLampBulbMat) {
      streetLampBulbMat.emissiveIntensity = 0.22 + lampFactor * 3.05;
    }
    if (streetLampPoolMat) {
      streetLampPoolMat.opacity = lampFactor * (elevIdx === 3 ? 0.22 : 0.52);
    }
    if (cityLampPoolInst) {
      cityLampPoolInst.visible = lampFactor > 0.02;
    }
    if (hillHouseWinMat) {
      hillHouseWinMat.emissiveIntensity = 0.2 + lampFactor * 1.85;
    }
    if (livedInWinMat) {
      livedInWinMat.emissiveIntensity = 0.26 + lampFactor * 1.95;
    }
    if (window.SP3D && window.SP3D.setNightWindowIntensity) {
      window.SP3D.setNightWindowIntensity(0.08 + lampFactor * 1.28);
    }
    if (matCache.headlightBeamMat) {
      matCache.headlightBeamMat.opacity = 0.14 + lampFactor * 0.22;
    }
    if (starFieldMesh && starFieldMat) {
      starFieldMesh.visible = n > 0.32;
      if (starFieldMesh.visible) {
        starFieldMesh.position.set(curLookAt.x, 0, curLookAt.z);
        starFieldMat.opacity = Math.min(0.88, (n - 0.32) * 1.3);
      }
    }

    // Tek Aşamalı Hızlı Kamera Takibi (Parmakla Kaydırma/Döndürmede Sıfır Gecikme!)
    const pr = ELEV_PRESETS[elevIdx];
    const userActive = nowMs - lastUserInputMs < 150;
    const k = userActive ? 0.56 : 0.18;
    camZoom += (targetZoom - camZoom) * k;
    panX += (targetPanX - panX) * k;
    panZ += (targetPanZ - panZ) * k;
    curPitch += (targetPitch - curPitch) * k;

    let dYaw = targetYaw - curYaw;
    while (dYaw > Math.PI) dYaw -= Math.PI * 2;
    while (dYaw < -Math.PI) dYaw += Math.PI * 2;
    targetYaw = curYaw + dYaw;
    curYaw += dYaw * k;

    // Kuşbakışı İl Haritası modunda geniş görüş açısı (FOV 42°) ve berrak atmosfer!
    const isBirdseye = elevIdx === 3;
    const targetFov = isBirdseye ? 42 : 28;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov += (targetFov - camera.fov) * 0.22;
      camera.updateProjectionMatrix();
    }
    if (fog) {
      fog.density = isBirdseye ? 0.00014 : 0.00055;
    }

    const portraitFit = camera.aspect < 0.8
      ? Math.min(isBirdseye ? 1.66 : 1.48, (isBirdseye ? 0.88 : 0.8) / Math.max(0.46, camera.aspect))
      : 1.0;
    if (streetModeOn) {
      // 🚶 SOKAK SEVİYESİNDE GEZME MODU: Yaya/Sürücü göz hizasından caddelere ve binalara bakış!
      const streetDist = 26 * camZoom;
      curCamPos.x = panX + Math.sin(curYaw) * streetDist;
      curCamPos.y = 4.4;
      curCamPos.z = panZ + Math.cos(curYaw) * streetDist;
      curLookAt.x = panX - Math.sin(curYaw) * 8;
      curLookAt.z = panZ - Math.cos(curYaw) * 8;
      camera.position.set(curCamPos.x, curCamPos.y, curCamPos.z);
      camera.lookAt(curLookAt.x, 3.2, curLookAt.z);
    } else {
      const effRadius = pr.radius * camZoom * portraitFit;
      const horizDist = effRadius * Math.cos(curPitch);
      curCamPos.x = panX + Math.sin(curYaw) * horizDist;
      curCamPos.y = Math.max(11, effRadius * Math.sin(curPitch));
      curCamPos.z = panZ + pr.lookZ + Math.cos(curYaw) * horizDist;
      curLookAt.x = panX;
      curLookAt.z = panZ + pr.lookZ;
      camera.position.set(curCamPos.x, curCamPos.y, curCamPos.z);
      camera.lookAt(curLookAt.x, 0, curLookAt.z);
    }
    camera.updateMatrixWorld();

    const isSkyOverview = elevIdx === 2 || elevIdx === 3 || camZoom > 1.75;

    // v43.6 — Akıcı mobil modda gölge haritası kapalı (3x FPS); Yüksek modda yakın görünümde keskin gölge!
    sunLight.castShadow = perfMode !== "smooth" && !isSkyOverview;
    const desiredShadowSpan = elevIdx <= 1 && camZoom < 1.35 ? 38 : 56;
    if (desiredShadowSpan !== lastShadowSpan) {
      lastShadowSpan = desiredShadowSpan;
      sunLight.shadow.camera.left = -desiredShadowSpan;
      sunLight.shadow.camera.right = desiredShadowSpan;
      sunLight.shadow.camera.top = desiredShadowSpan;
      sunLight.shadow.camera.bottom = -desiredShadowSpan;
      sunLight.shadow.camera.updateProjectionMatrix();
    }
    const sunArc = typeof phase.sunArc === "number" ? phase.sunArc : 0.35;
    const sunAngle = (sunArc - 0.5) * Math.PI * 0.82;
    const smSize = sunLight.shadow.mapSize.width || 1024;
    const texel = (lastShadowSpan * 2) / smSize;
    const snapX = Math.round(curLookAt.x / texel) * texel;
    const snapZ = Math.round(curLookAt.z / texel) * texel;
    const sunX = snapX + Math.sin(sunAngle) * 58;
    const sunY = Math.max(26, 36 + Math.cos(sunAngle) * 42);
    const sunZ = snapZ + 28 + Math.cos(sunAngle) * 14;
    sunLight.target.position.set(snapX, 0, snapZ);
    sunLight.position.set(sunX, sunY, sunZ);
    sunLight.target.updateMatrixWorld();

    // v42.2 Genişletilmiş Mesafe Yönetimi (Ekran Köşesinde Ani Araç/Arazi Kaybolmasını Önler!)
    const isLandNear = (lid) => {
      if (isSkyOverview) return true;
      if (lid === "district_hall" || lid === "metro_hall") return Math.hypot(curLookAt.x, curLookAt.z) < 235;
      const L = LAND_LAYOUT[lid];
      return Math.hypot(L.ox - curLookAt.x, L.oz - curLookAt.z) < 155;
    };
    for (let i = 0; i < LAND_IDS.length; i++) {
      const lid = LAND_IDS[i];
      if (landGroups[lid]) landGroups[lid].visible = isLandNear(lid);
    }

    // Süzülen 3D Bulutlar (Yüksek Ufuk Seviyesinde — Binaları ve Kuşbakışı Haritayı Asla Kapatmaz!)
    for (let ci = 0; ci < cloudMeshes.length; ci++) {
      const cg = cloudMeshes[ci];
      cg.visible = !isSkyOverview;
      if (!cg.visible) continue;
      cg.position.x += cg.userData.speed * dt;
      if (cg.position.x > 260) cg.position.x = -260;
      if (ci === 0 && cg.userData.mat) {
        cg.userData.mat.color.setHex(n > 0.6 ? 0x64748b : sunset > 0.25 ? 0xfed7aa : 0xffffff);
        cg.userData.mat.opacity = 0.28 + (1 - n) * 0.24;
      }
    }

    // Yükselen Sıcak Baca Dumanı (Restoran & Taş Fırın!)
    const stL = LAND_LAYOUT.station;
    const stationNear = isLandNear("station");
    for (let si = 0; si < smokeMeshes.length; si++) {
      const sm = smokeMeshes[si];
      const activeSmoke = sm.userData.isOven ? !!data.busBakeryUnlocked : !!data.restaurantUnlocked;
      sm.visible = activeSmoke && stationNear && !isSkyOverview;
      if (sm.visible) {
        const cyc = (nowMs * 0.00032 + sm.userData.phase) % 1;
        const baseX = sm.userData.isOven ? stL.ox + to3DX(342) : stL.ox + to3DX(276);
        const baseZ = sm.userData.isOven ? stL.oz + to3DZ(90) : stL.oz + to3DZ(554);
        const baseY = sm.userData.isOven ? 3.4 : 5.1;
        sm.position.set(baseX + Math.sin(cyc * 5 + si) * 0.55 + cyc * 1.1, baseY + cyc * 4.2, baseZ - cyc * 0.5);
        sm.scale.setScalar(0.55 + cyc * 1.35);
        sm.material.opacity = Math.sin(cyc * Math.PI) * 0.32;
      }
    }

    // GÖRÜNÜR ARAZİLERİN DİNAMİK VARLIKLARINI TOPLA!
    const vehList = [];
    const charList = [];
    const overlayLabels = [];
    const floats = [];

    const pushVeh = (lid, lx, ly, angle, color, shape, uid) => {
      const L = LAND_LAYOUT[lid];
      const wx = L.ox + to3DX(lx);
      const wz = L.oz + to3DZ(ly);
      const vid = uid || (lid + "_" + (shape || "sedan") + "_" + vehList.length);
      vehList.push({ uid: vid, wx, wz, angle, color, shape: shape || "sedan", isLandVeh: true });
      // Bulvar hizasındaki arazi araçlarını TrafficDirector'a bildir ki şehir trafiği içlerinden geçmesin!
      if (window.TrafficDirector && (Math.abs(wz + 63) < 5.0 || Math.abs(wz - 9) < 5.0 || Math.abs(wz - 73.5) < 4.5)) {
        const fx = Math.sin(angle);
        const fz = -Math.cos(angle);
        const vLen = (shape === "tanker" || shape === "coach" || shape === "truck" || shape === "container_truck" || shape === "bus") ? 9.2 : 5.4;
        window.TrafficDirector.registerBlocker(vid, wx, wz, fx, fz, vLen, 10);
      }
    };
    const pushChar = (lid, lx, ly, shirt, hat, moving, isDog = false) => {
      const L = LAND_LAYOUT[lid];
      charList.push({ wx: L.ox + to3DX(lx), wz: L.oz + to3DZ(ly), shirt, hat, moving, isDog });
    };
    const pushLbl = (lid, lx, ly, h, opts) => {
      const L = LAND_LAYOUT[lid];
      overlayLabels.push(Object.assign({ wx: L.ox + to3DX(lx), wz: L.oz + to3DZ(ly), h }, opts));
    };
    const pushFloat = (lid, ft) => {
      const L = LAND_LAYOUT[lid];
      floats.push({ wx: L.ox + to3DX(ft.x), wz: L.oz + to3DZ(ft.y), text: ft.text, color: ft.color, life: ft.life });
    };

    // 0. İki Ana Şehir Bulvarında Birleşik Takip Mesafeli Trafik (TrafficDirector — Sıfır İç İçe Geçme, Sıfır Işınlanma!)
    const TD = window.TrafficDirector;
    for (let i = 0; i < boulevardCars.length; i++) {
      const bc = boulevardCars[i];
      const bid = bc.uid || ("blvd_" + i);
      const effSpd = TD ? TD.safeSpeed(bid, bc.wx, bc.wz, bc.dir, 0, 5.4, bc.speed) : bc.speed;
      bc.wx += bc.dir * effSpd * dt;
      if (bc.dir > 0 && bc.wx > 250) {
        bc.wx = TD ? TD.safeWrapCoord(bid, -250, bc.wz, "x", 1, 5.4) : -250;
      } else if (bc.dir < 0 && bc.wx < -250) {
        bc.wx = TD ? TD.safeWrapCoord(bid, 250, bc.wz, "x", -1, 5.4) : 250;
      }
      if (isSkyOverview || Math.hypot(bc.wx - curLookAt.x, bc.wz - curLookAt.z) < 205) {
        vehList.push({
          uid: bid,
          wx: bc.wx,
          wz: bc.wz,
          angle: bc.dir > 0 ? Math.PI / 2 : -Math.PI / 2,
          color: bc.color,
          shape: bc.shape
        });
      }
    }

    // v37.0 — 🚌 3B SEÇİM OTOBÜSÜ (Doğru Yön + Dönel Kavşak Kavisli!) & 🚨 HARİTA ÜSTÜ CANLI 3B ŞEHİR OLAYLARI
    const s37 = window.LivingCityV37 && data ? window.LivingCityV37.get3DRenderState(data) : null;
    if (s37 && s37.campaignBus) {
      if (!campaignBusMesh) {
        campaignBusMesh = new THREE.Group();
        const baseBus = createVehicle3D("#0284c7", "tour_bus");
        if (baseBus) campaignBusMesh.add(baseBus);
        const busSignTex = createSignTexture("🗳️ SEÇİM OTOBÜSÜ", "#dc2626", "#fde047", "#ffffff");
        const roofBoard = new THREE.Mesh(
          getBoxGeo(0.22, 0.95, 4.2),
          new THREE.MeshStandardMaterial({ map: busSignTex, emissive: 0xfacc15, emissiveIntensity: 0.35 })
        );
        roofBoard.position.set(0, 2.85, 0);
        campaignBusMesh.add(roofBoard);
        scene.add(campaignBusMesh);
      }
      const cbPose = {
        wx: s37.campaignBus.wx,
        wz: s37.campaignBus.wz,
        angle: s37.campaignBus.dir > 0 ? Math.PI / 2 : -Math.PI / 2
      };
      if (TD) TD.registerBlocker("v37_cbus", s37.campaignBus.wx, s37.campaignBus.wz, s37.campaignBus.dir, 0, 9.6, 20);
      deflectVehicleAroundRoundabouts(cbPose);
      campaignBusMesh.visible = true;
      campaignBusMesh.position.set(cbPose.wx, 0.13, cbPose.wz);
      campaignBusMesh.rotation.y = -cbPose.angle;
      overlayLabels.push({
        wx: cbPose.wx,
        wz: cbPose.wz,
        h: 4.6,
        text: "🚌 Seçim Otobüsü Mitingde!",
        bg: "rgba(3, 105, 161, 0.92)",
        brd: "#fde047",
        major: true
      });
    } else if (campaignBusMesh) {
      campaignBusMesh.visible = false;
    }

    if (s37 && s37.activeMapEvent && liveEventGroup) {
      const ev = s37.activeMapEvent;
      if (currentEventKind !== ev.kind) {
        currentEventKind = ev.kind;
        buildLiveEvent3D(liveEventGroup, ev.kind);
      }
      liveEventGroup.visible = true;
      liveEventGroup.position.set(ev.wx, 0, ev.wz);
      const pulseObj = liveEventGroup.getObjectByName("evPulse");
      if (pulseObj) {
        pulseObj.scale.setScalar(0.92 + Math.sin(nowMs * 0.012) * 0.16);
      }
      overlayLabels.push({
        wx: ev.wx,
        wz: ev.wz,
        h: 5.8,
        text: ev.resolvingTimer > 0 ? "✅ Müdahale Ediliyor!" : ev.shortLabel,
        bg: ev.resolvingTimer > 0 ? "rgba(21, 128, 61, 0.94)" : "rgba(185, 28, 28, 0.94)",
        brd: "#fde047",
        major: true
      });
    } else if (liveEventGroup) {
      liveEventGroup.visible = false;
      currentEventKind = "";
    }

    // v38.0 — 🚤 KARADENİZ TEKNE SÜRÜŞÜ, 🐟 DENİZDE BALIK SÜRÜLERİ & 🚁 3B SERBEST HELİKOPTER UÇUŞU
    const s38 = window.GameplayV38 && data ? window.GameplayV38.get3DRenderState(data) : null;
    if (s38 && s38.screenTrauma > 0.01) {
      const sh = s38.screenTrauma * s38.screenTrauma * 1.35;
      camera.position.x += Math.sin(nowMs * 0.055) * sh;
      camera.position.y += Math.cos(nowMs * 0.072) * sh * 0.7;
    }

    if (s38 && fishShoalsGroup) {
      const shoals = s38.fishShoals || [];
      while (fishShoalMeshes.length < shoals.length) {
        // v41.2 — Katı Mavi Disk Yerine Doğal Yarı Saydam Deniz Köpüğü Halkası & Gümüş Balıklar!
        const sg = new THREE.Group();
        const outerRingGeo = geoCache["shoal_ring_out_v41"] || (geoCache["shoal_ring_out_v41"] = markCached(new THREE.RingGeometry(3.2, 4.1, 24)));
        const innerRingGeo = geoCache["shoal_ring_in_v41"] || (geoCache["shoal_ring_in_v41"] = markCached(new THREE.RingGeometry(1.5, 2.05, 20)));
        const foamRingMat = matCache["shoal_foam_v41"] || (matCache["shoal_foam_v41"] = markCached(new THREE.MeshBasicMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.36,
          side: THREE.DoubleSide,
          depthWrite: false
        })));
        const rOut = new THREE.Mesh(outerRingGeo, foamRingMat);
        rOut.rotation.x = -Math.PI / 2;
        const rIn = new THREE.Mesh(innerRingGeo, foamRingMat);
        rIn.rotation.x = -Math.PI / 2;
        sg.add(rOut, rIn);
        for (let fi = 0; fi < 4; fi++) {
          const fish = new THREE.Mesh(
            getBoxGeo(0.95, 0.24, 0.32),
            getMat("#bae6fd", { metal: 0.72, rough: 0.22, shadow: false })
          );
          const ang = fi * (Math.PI / 2) + 0.4;
          fish.position.set(Math.cos(ang) * 2.4, 0.14, Math.sin(ang) * 2.4);
          fish.rotation.y = -ang;
          sg.add(fish);
        }
        fishShoalsGroup.add(sg);
        fishShoalMeshes.push(sg);
      }
      for (let si = 0; si < fishShoalMeshes.length; si++) {
        const sm = fishShoalMeshes[si];
        const sh = shoals[si];
        sm.visible = !!(sh && sh.active && !isBirdseye);
        if (sm.visible) {
          sm.position.set(sh.wx, 0.16, sh.wz);
          sm.rotation.y = nowMs * 0.0012 + si;
          if (s38.pilotState && s38.pilotState.mode === "boat") {
            overlayLabels.push({
              wx: sh.wx,
              wz: sh.wz,
              h: 2.6,
              text: `🐟 Balık Sürüsü (+${sh.tons} Ton)`,
              bg: "rgba(8, 145, 178, 0.92)",
              brd: "#fde047",
              major: true
            });
          }
        }
      }
    }

    if (s38 && s38.pilotState && s38.pilotState.mode === "boat") {
      if (!pilotBoatMesh) {
        // v41.0 — Lüks Sivri Pruvalı Sürat & Balıkçı Teknesi (-Z Pruva, +Z Kıç)
        pilotBoatMesh = new THREE.Group();
        const bLower = new THREE.Mesh(getShipHullGeo(3.4, 0.55, 9.2, 0.35, -1), getMat("#0f172a", { rough: 0.28, metal: 0.25 }));
        const bUpper = new THREE.Mesh(getShipHullGeo(3.6, 0.85, 9.6, 0.35, -1), getMat("#f8fafc", { rough: 0.16, metal: 0.28 }));
        bUpper.position.y = 0.52;
        bUpper.castShadow = true;
        const stripe = new THREE.Mesh(getShipHullGeo(3.68, 0.24, 9.7, 0.35, -1), getMat("#0284c7", { rough: 0.24, shadow: false }));
        stripe.position.y = 0.72;
        const teak = box(2.5, 0.14, 3.6, "#92400e", { rough: 0.72, shadow: false });
        teak.position.set(0, 1.38, 2.2);
        const cabin = box(2.5, 1.15, 3.5, "#f8fafc", { rough: 0.18, metal: 0.22 });
        cabin.position.set(0, 1.85, -0.4);
        const windshield = box(2.62, 0.58, 2.4, "#0b192c", { metal: 0.92, rough: 0.05, shadow: false });
        windshield.position.set(0, 2.02, -0.8);
        const arch = box(2.65, 0.18, 0.45, "#e2e8f0", { metal: 0.65, shadow: false });
        arch.position.set(0, 2.75, 0.9);
        const wake = createShipWakeMesh(3.4, 7.6, -1);
        wake.position.set(0, 0.05, 8.2);
        pilotBoatMesh.add(bLower, bUpper, stripe, teak, cabin, windshield, arch, wake);
        scene.add(pilotBoatMesh);
      }
      pilotBoatMesh.visible = true;
      if (pilotHeliMesh) pilotHeliMesh.visible = false;
      const ps = s38.pilotState;
      pilotBoatMesh.position.set(ps.wx, 0.22 + Math.sin(nowMs * 0.005) * 0.14, ps.wz);
      pilotBoatMesh.rotation.set(0, -ps.angle, ps.bankRoll * 0.45);
      overlayLabels.push({
        wx: ps.wx,
        wz: ps.wz,
        h: 4.4,
        text: "🚤 Senin Teknen",
        bg: "rgba(3, 105, 161, 0.94)",
        brd: "#fde047",
        major: true
      });
    } else if (s38 && s38.pilotState && s38.pilotState.mode === "heli") {
      if (!pilotHeliMesh) {
        pilotHeliMesh = new THREE.Group();
        const hModel = createHelicopter3D();
        hModel.scale.setScalar(1.35);
        pilotHeliMesh.add(hModel);
        pilotHeliMesh.userData.rotorPivot = hModel.userData && hModel.userData.rotorPivot;
        const groundRing = new THREE.Mesh(
          getCylGeo(4.2, 4.5, 0.12, 20),
          getMat("#fde047", { emissive: "#facc15", emInt: 0.75, op: 0.55 })
        );
        groundRing.position.set(0, -24.6, 0);
        pilotHeliMesh.add(groundRing);
        scene.add(pilotHeliMesh);
      }
      pilotHeliMesh.visible = true;
      if (pilotBoatMesh) pilotBoatMesh.visible = false;
      const ps = s38.pilotState;
      pilotHeliMesh.position.set(ps.wx, ps.wy + Math.sin(nowMs * 0.004) * 0.35, ps.wz);
      pilotHeliMesh.rotation.set(0, -ps.angle, ps.bankRoll);
      if (pilotHeliMesh.userData.rotorPivot) {
        pilotHeliMesh.userData.rotorPivot.rotation.y = ps.rotorPhase;
      }
      overlayLabels.push({
        wx: ps.wx,
        wz: ps.wz,
        h: ps.wy + 4.2,
        text: "🚁 VIP Helikopterin",
        bg: "rgba(180, 83, 9, 0.94)",
        brd: "#fde047",
        major: true,
        provinceMajor: true
      });
    } else {
      if (pilotBoatMesh) pilotBoatMesh.visible = false;
      if (pilotHeliMesh) pilotHeliMesh.visible = false;
    }

    // 1. ARAZİ (İSTASYON) CANLI VERİLERİ + İÇERİDEKİ MÜŞTERİ GÖRÜNÜRLÜĞÜ!
    if (stationNear) {
      const mQ = stMeta.marketQueue || 0;
      const rList = stMeta.restaurantQueue || [];
      const rQ = rList.length;
      const mWait = (stMeta.motelQueue && stMeta.motelQueue.length) || 0;
      const mOcc = (stMeta.motelOccupants && stMeta.motelOccupants.length) || 0;
      const mMax = stMeta.maxMotel || 2;

      const ar1 = landAnimRefs.station;
      if (ar1) {
        if (ar1.fuelFillMesh) {
          const pct = Math.max(0.05, Math.min(1, data.fuelStock / stMeta.maxFuel));
          ar1.fuelFillMesh.scale.y = pct;
          ar1.fuelFillMesh.position.y = 0.6 + 1.9 * pct;
        }
        if (ar1.fireMesh) ar1.fireMesh.scale.setScalar(0.85 + Math.sin(nowMs * 0.016) * 0.22);
        if (ar1.washRollers && ar1.washRollers.length > 0) {
          ar1.washRollers.forEach((r, idx) => (r.rotation.y += idx % 2 === 0 ? 0.12 : -0.12));
        }
        if (ar1.sailFlags && ar1.sailFlags.length > 0) {
          for (let fi = 0; fi < ar1.sailFlags.length; fi++) {
            const fl = ar1.sailFlags[fi];
            fl.rotation.y = Math.sin(nowMs * 0.0042 + (fl.userData.phase || 0)) * 0.34;
          }
        }
        if (ar1.samovarSteam && ar1.samovarSteam.length > 0) {
          for (let si = 0; si < ar1.samovarSteam.length; si++) {
            const sp = ar1.samovarSteam[si];
            const cyc = (nowMs * 0.00055 + sp.userData.phase) % 1;
            sp.position.set(
              sp.userData.baseX + Math.sin(cyc * 5 + si) * 0.22,
              2.25 + cyc * 1.45,
              sp.userData.baseZ
            );
            sp.scale.setScalar(0.55 + cyc * 0.95);
            sp.material.opacity = Math.sin(cyc * Math.PI) * 0.38;
          }
        }
        // Market & Restoran İç Vitrin Işığı: İçeride müşteri varken sıcak altın parlar, boşken sakin mavi kalır!
        if (ar1.marketInteriorMat) {
          ar1.marketInteriorMat.color.setHex(mQ > 0 ? 0xfef3c7 : 0x93c5fd);
          ar1.marketInteriorMat.emissive.setHex(mQ > 0 ? 0xfacc15 : 0x38bdf8);
          ar1.marketInteriorMat.emissiveIntensity = mQ > 0 ? 1.15 : 0.22;
        }
        if (ar1.restInteriorMat) {
          ar1.restInteriorMat.color.setHex(rQ > 0 ? 0xfed7aa : 0x93c5fd);
          ar1.restInteriorMat.emissive.setHex(rQ > 0 ? 0xfb923c : 0x38bdf8);
          ar1.restInteriorMat.emissiveIntensity = rQ > 0 ? 1.18 : 0.22;
        }
        // Motel 2. Kat Oda Pencereleri: İçeride kalan misafir sayısı kadar oda penceresi sıcak sarı yanar!
        if (ar1.motelRoomMats && ar1.motelRoomMats.length > 0) {
          ar1.motelRoomMats.forEach((rm, ri) => {
            if (ri < mOcc) {
              rm.color.setHex(0xfef08a);
              rm.emissive.setHex(0xf59e0b);
              rm.emissiveIntensity = 1.3;
            } else {
              rm.color.setHex(0x1e293b);
              rm.emissive.setHex(0x0284c7);
              rm.emissiveIntensity = 0.2;
            }
          });
        }
      }

      stMeta.cars.forEach((c) => {
        pushVeh("station", c.x, c.y, c.angle, c.color, c.shape, c._tdUid || getObjUid("st_car", c));
        if (c.state === "story_wait") {
          pushLbl("station", c.x, c.y, 3.4, { text: "❗ İNCELE!", bg: "#dc2626", brd: "#fef08a", major: true });
        } else if (!isSkyOverview && !c.isStory && c.pumpIdx >= 0 && (c.state === "waiting_fuel" || c.state === "fueling")) {
          const pct = Math.min(1, c.fuelFilled / c.fuelNeeded);
          const noPumper = data.staff.ali === 0 && data.staff.murat === 0 && data.staff.hasan === 0;
          if (pct < 0.04 && noPumper) {
            pushLbl("station", c.x, c.y, 3.0, { text: "⛽ DOLDUR", bg: "#16a34a", brd: "#fef08a" });
          } else if (pct > 0.04 && pct < 0.99) {
            pushLbl("station", c.x, c.y, 2.7, { pct, barCol: "#4ade80" });
          }
        } else if (!isSkyOverview && c.state === "charging") {
          if (data.staff.kerem === 0 && !c.serviceManual) {
            pushLbl("station", c.x, c.y, 3.3, { text: "⚡ ŞARJ ET!", bg: "#0891b2", brd: "#fef08a", major: true });
          } else {
            pushLbl("station", c.x, c.y, 3.6, { text: "⚡ EV Müşterisi", bg: "rgba(8,145,178,0.9)", brd: "#22d3ee" });
            pushLbl("station", c.x, c.y, 2.6, { pct: Math.min(1, (c.serviceProg || 0) / 100), barCol: "#22d3ee" });
          }
        } else if (!isSkyOverview && c.state === "washing") {
          if (data.staff.kadir === 0 && !c.serviceManual) {
            pushLbl("station", c.x, c.y, 3.3, { text: "🚿 YIKA!", bg: "#0284c7", brd: "#fef08a", major: true });
          } else {
            pushLbl("station", c.x, c.y, 3.6, { text: "🚿 Yıkanıyor", bg: "rgba(3,105,161,0.9)", brd: "#38bdf8" });
            pushLbl("station", c.x, c.y, 2.6, { pct: Math.min(1, (c.serviceProg || 0) / 100), barCol: "#38bdf8" });
          }
        } else if (!isSkyOverview && c.state === "repairing") {
          if (data.staff.cemil === 0 && !c.serviceManual) {
            pushLbl("station", c.x, c.y, 3.3, { text: "🔧 ONAR!", bg: "#7e22ce", brd: "#fef08a", major: true });
          } else {
            pushLbl("station", c.x, c.y, 3.6, { text: "🔧 Tamirde", bg: "rgba(107,33,168,0.9)", brd: "#c084fc" });
            pushLbl("station", c.x, c.y, 2.6, { pct: Math.min(1, (c.serviceProg || 0) / 100), barCol: "#c084fc" });
          }
        } else if (!isSkyOverview && c.state === "weighing") {
          if (data.staff.osman === 0 && !c.serviceManual) {
            pushLbl("station", c.x, c.y, 3.6, { text: `⚖️ TART (${c.weightTons}T)`, bg: "#ca8a04", brd: "#fef08a", major: true });
          } else {
            pushLbl("station", c.x, c.y, 3.8, { text: `⚖️ ${c.weightTons} TON`, bg: "rgba(133,77,14,0.9)", brd: "#facc15" });
            pushLbl("station", c.x, c.y, 2.8, { pct: Math.min(1, (c.serviceProg || 0) / 100), barCol: "#facc15" });
          }
        } else if (!isSkyOverview && c.state === "lpg_filling") {
          const hasPumper = data.staff.ali > 0 || data.staff.murat > 0 || data.staff.hasan > 0;
          if (!hasPumper && !c.serviceManual && !stMeta.pointerHeldLpg) {
            pushLbl("station", c.x, c.y, 3.3, { text: "🔵 LPG VER!", bg: "#0284c7", brd: "#fef08a", major: true });
          } else {
            pushLbl("station", c.x, c.y, 2.7, { pct: Math.min(1, (c.serviceProg || 0) / 100), barCol: "#38bdf8" });
          }
        }
      });

      if (stMeta.tanker) pushVeh("station", stMeta.tanker.x, stMeta.tanker.y, stMeta.tanker.angle, "#ea580c", "tanker", stMeta.tanker._tdUid || "st_tanker");
      if (stMeta.activeTowTruck) pushVeh("station", stMeta.activeTowTruck.x, stMeta.activeTowTruck.y, stMeta.activeTowTruck.angle, "#f59e0b", "tow", stMeta.activeTowTruck._tdUid || "st_tow");
      if (stMeta.activeBus) {
        pushVeh("station", stMeta.activeBus.x, stMeta.activeBus.y, stMeta.activeBus.angle, stMeta.activeBus.color, "coach", stMeta.activeBus._tdUid || "st_bus");
        if (!isSkyOverview && stMeta.activeBus.phase === "boarding") {
          pushLbl("station", stMeta.activeBus.x, stMeta.activeBus.y, 3.6, { text: "🚌 YOLCU MOLASI • 🥖 Sıcak Ekmek", bg: "rgba(154,52,18,0.92)", brd: "#fde047" });
        }
      }
      if (stMeta.policeCruiser) pushVeh("station", stMeta.policeCruiser.x, stMeta.policeCruiser.y, stMeta.policeCruiser.angle, "#1e3a8a", "police_car", stMeta.policeCruiser._tdUid || "st_police");

      const wMap = stMeta.workers;
      ["ali", "murat", "hasan", "zeynep", "mehmet", "selin", "kerem", "kadir", "cemil", "osman"].forEach((k) => {
        if (data.staff[k] > 0 && wMap[k]) pushChar("station", wMap[k].x, wMap[k].y, wMap[k].color, wMap[k].hat, !!wMap[k].moving);
      });
      if (data.dumanHired && wMap.duman) pushChar("station", wMap.duman.x, wMap.duman.y, "", "", true, true);

      // Yürüyen Müşteriler + Market/Restoran/Motel İçindeki Görünür 3D Müşteriler!
      const insideMarketShoppers = [];
      stMeta.shoppers.forEach((sh) => {
        if (sh.phase !== "inside") {
          pushChar("station", sh.x, sh.y, sh.shirt, sh.hair, true);
        } else if (sh.dest === "market") {
          insideMarketShoppers.push(sh);
        }
      });

      // 1a) MARKET: Vitrin önünde / kasada bekleyen 3D müşteriler + Canlı Rozet!
      const fallbackCols = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#ec4899"];
      for (let mi = 0; mi < Math.min(mQ, 4); mi++) {
        const ref = insideMarketShoppers[mi];
        pushChar(
          "station",
          92 + mi * 12,
          470 - (mi % 2) * 5,
          (ref && ref.shirt) || fallbackCols[mi % fallbackCols.length],
          (ref && ref.hair) || "#18181b",
          false
        );
      }
      if (!isSkyOverview) {
        if (stMeta.powerOutage) {
          pushLbl("station", stMeta.MARKET_POS.doorX, stMeta.MARKET_POS.y + 40, 5.6, { text: "⚡ SİGORTAYI AÇ!", bg: "#dc2626", brd: "#fde047", major: true });
        } else if (mQ > 0) {
          if (data.staff.zeynep === 0) {
            pushLbl("station", 112, 488, 5.4, { text: `🛒 MARKET: ${mQ} Müşteri • DOKUN SAT!`, bg: "#16a34a", brd: "#fef08a", major: true });
          } else {
            pushLbl("station", 112, 488, 5.6, { text: `🛒 MARKET: ${mQ} Müşteri`, bg: "rgba(20,83,45,0.92)", brd: "#4ade80" });
            pushLbl("station", 112, 488, 4.3, { pct: Math.min(1, (stMeta.marketProgress || 0) / 100), barCol: "#4ade80" });
          }
        } else {
          pushLbl("station", 112, 492, 5.2, { text: "🏪 MARKET • Boş", bg: "rgba(15,23,42,0.74)", brd: "#64748b" });
        }
      }

      // 1b) RESTORAN: Şemsiyeli teras masalarında oturan/bekleyen 3D müşteriler + Canlı Rozet!
      if (data.restaurantUnlocked) {
        const seatCoords = [
          [211, 464],
          [267, 464],
          [224, 471],
          [254, 471]
        ];
        for (let ri = 0; ri < Math.min(rQ, 4); ri++) {
          const ref = rList[ri] && rList[ri].shopperRef;
          pushChar(
            "station",
            seatCoords[ri][0],
            seatCoords[ri][1],
            (ref && ref.shirt) || fallbackCols[(ri + 2) % fallbackCols.length],
            (ref && ref.hair) || "#451a03",
            false
          );
        }
        if (!isSkyOverview) {
          if (rQ > 0) {
            const dishEmoji = (rList[0] && rList[0].emoji) || "🍽️";
            if (data.staff.mehmet === 0) {
              pushLbl("station", 239, 488, 5.4, { text: `🍽️ RESTORAN: ${rQ} Müşteri ${dishEmoji} • SERVİS ET!`, bg: "#ea580c", brd: "#fef08a", major: true });
            } else {
              pushLbl("station", 239, 488, 5.6, { text: `🍽️ RESTORAN: ${rQ} Müşteri ${dishEmoji}`, bg: "rgba(124,45,18,0.92)", brd: "#fb923c" });
              pushLbl("station", 239, 488, 4.3, { pct: Math.min(1, (stMeta.restaurantProgress || 0) / 100), barCol: "#fb923c" });
            }
          } else {
            pushLbl("station", 239, 492, 5.2, { text: "🍽️ RESTORAN • Boş", bg: "rgba(15,23,42,0.74)", brd: "#64748b" });
          }
        }
      }

      // 1c) MİNİ MOTEL: Resepsiyon önü bekleyen misafirler + Dolu Oda Sayısı Rozeti!
      if (data.motelUnlocked) {
        for (let gi = 0; gi < Math.min(mWait, 3); gi++) {
          const ref = stMeta.motelQueue[gi] && stMeta.motelQueue[gi].shopperRef;
          pushChar(
            "station",
            356 + gi * 13,
            470,
            (ref && ref.shirt) || fallbackCols[(gi + 1) % fallbackCols.length],
            (ref && ref.hair) || "#27272a",
            false
          );
        }
        if (!isSkyOverview) {
          if (mWait > 0 && data.staff.selin === 0 && mOcc < mMax) {
            pushLbl("station", 368, 492, 6.8, { text: `🏨 MOTEL: ${mWait} Misafir • ODA VER!`, bg: "#db2777", brd: "#fef08a", major: true });
          } else if (mOcc > 0 || mWait > 0) {
            pushLbl("station", 368, 492, 6.9, { text: `🏨 MOTEL: ${mOcc}/${mMax} Dolu${mWait > 0 ? ` (+${mWait} Sırada)` : ""}`, bg: "rgba(131,24,67,0.92)", brd: "#f472b6" });
            if (mWait > 0 && data.staff.selin > 0 && mOcc < mMax) {
              pushLbl("station", 368, 492, 5.5, { pct: Math.min(1, (stMeta.motelProgress || 0) / 100), barCol: "#f472b6" });
            }
          } else {
            pushLbl("station", 368, 492, 6.6, { text: `🏨 MOTEL • 0/${mMax} Boş`, bg: "rgba(15,23,42,0.74)", brd: "#64748b" });
          }
        }
      }

      // Sıradaki açılabilir pompa ve kilitli ön sıra binalar için 3D harita üstü ipucu!
      if (!isSkyOverview) {
        if (data.pumpsUnlocked < stMeta.PUMPS.length) {
          const nextP = stMeta.PUMPS[data.pumpsUnlocked];
          pushLbl("station", nextP.x, nextP.y + 10, 1.9, {
            text: `🔒 ${nextP.short} (${nextP.unlockCost}₺)`,
            bg: "rgba(15,23,42,0.82)",
            brd: "#94a3b8"
          });
        }
        if (data.pumpsUnlocked >= 2 && !data.restaurantUnlocked) {
          pushLbl("station", 239, 512, 1.9, {
            text: `🔒 Restoran (${stMeta.RESTAURANT_POS.unlockCost}₺)`,
            bg: "rgba(15,23,42,0.82)",
            brd: "#fb923c"
          });
        }
        if (data.pumpsUnlocked >= 2 && !data.motelUnlocked) {
          pushLbl("station", 368, 512, 1.9, {
            text: `🔒 Motel (${stMeta.MOTEL_POS.unlockCost}₺)`,
            bg: "rgba(15,23,42,0.82)",
            brd: "#f472b6"
          });
        }
      }

      if (!isSkyOverview) stMeta.floatingTexts.forEach((ft) => pushFloat("station", ft));
      if (isSkyOverview) {
        pushLbl("station", 240, 260, 7.5, { text: "⛽ 1. İSTASYON", bg: "rgba(153,27,27,0.92)", brd: "#facc15", major: true });
      }
    }

    // 2. ARAZİ (OTOPARK & GRAND AVM) CANLI VERİLERİ
    if (isLandNear("land2") && window.EmpireSystem && window.EmpireSystem.get3DState) {
      const s2 = window.EmpireSystem.get3DState();
      const emp = data.empire;
      const ar2 = landAnimRefs.land2;
      if (emp.land2Owned) {
        s2.parkingCars.forEach((c) => {
          if (!(c.isDeck && c.state === "parked")) pushVeh("land2", c.x, c.y, c.angle, c.color, c.shape, c.uid ? "l2_p_" + c.uid : getObjUid("l2_car", c));
        });
        if (emp.mallUnlocked && s2.mallDeliveryWaiting) {
          pushVeh("land2", 96, 296, Math.PI / 2, "#ea580c", "fridge_truck", "l2_delivery");
        }
        s2.lotShoppers.forEach((sh) => pushChar("land2", sh.x, sh.y, sh.shirt, sh.hair, true));
        if (!isSkyOverview) s2.land2Floats.forEach((ft) => pushFloat("land2", ft));
        if (ar2) {
          if (ar2.entryBarrier) ar2.entryBarrier.rotation.z += ((s2.entryGateOpen ? Math.PI * 0.42 : 0) - ar2.entryBarrier.rotation.z) * 0.2;
          if (ar2.exitBarrier) ar2.exitBarrier.rotation.z += ((s2.exitGateOpen ? Math.PI * 0.42 : 0) - ar2.exitBarrier.rotation.z) * 0.2;
          if (ar2.fountainRings[0]) ar2.fountainRings[0].scale.y = 0.85 + Math.sin(nowMs * 0.008) * 0.22;
        }
        if (isSkyOverview) {
          pushLbl("land2", 240, 360, 12.0, { text: "🏬 2. GRAND AVM", bg: "rgba(124,45,18,0.92)", brd: "#fde047", major: true });
        } else {
          const waitingGateCars = s2.parkingCars.filter((c) => c.waitingAtBooth).length;
          const l2Stf = emp.land2Staff || {};
          pushLbl("land2", 230, 110, 4.0, { text: emp.parkingUnlocked ? `🅿️ OTOPARK (${s2.parkingCars.length} Araç)` : `🔒 Otopark (${window.EmpireSystem.PARKING_UNLOCK_COST}₺)`, bg: "rgba(9,13,26,0.88)", brd: "#38bdf8" });
          if (emp.parkingUnlocked && waitingGateCars > 0 && !l2Stf.gateOfficer && !l2Stf.land2Manager) {
            pushLbl("land2", 392, 108, 3.8, { text: `🎫 ÜCRET AL (${waitingGateCars})!`, bg: "#16a34a", brd: "#fef08a", major: true });
          }
          if (emp.mallUnlocked && s2.mallDeliveryWaiting) {
            pushLbl("land2", 98, 296, 3.6, { text: "📦 MAL KABUL YAP!", bg: "#ea580c", brd: "#fef08a", major: true });
          }
          if (emp.mallUnlocked && s2.mallNeedsCleaning) {
            pushLbl("land2", 174, 368, 3.6, { text: "🧹 AVM BAKIM YAP!", bg: "#dc2626", brd: "#fef08a", major: true });
          }
          pushLbl("land2", 174, 456, 11.6, {
            text: emp.mallUnlocked ? `🏬 GRAND AVM (${s2.lotShoppers.length} Müşteri)` : `🔒 AVM Kur (${window.EmpireSystem.MALL_UNLOCK_COST}₺)`,
            bg: "rgba(124,45,18,0.92)",
            brd: "#fde047"
          });
          const logLvl = (emp.sideLevels && emp.sideLevels.logistics) || 0;
          const offLvl = (emp.sideLevels && emp.sideLevels.office) || 0;
          pushLbl("land2", 370, 388, logLvl > 0 ? 4.4 + logLvl * 0.5 : 2.0, {
            text: logLvl > 0 ? `📦 LOJİSTİK ★${logLvl}` : "🔒 Lojistik (4200₺)",
            bg: logLvl > 0 ? "rgba(6,78,59,0.9)" : "rgba(15,23,42,0.84)",
            brd: "#34d399"
          });
          pushLbl("land2", 370, 524, offLvl > 0 ? 6.8 + offLvl * 2.0 : 2.0, {
            text: offLvl > 0 ? `🏢 PLAZA ★${offLvl}` : "🔒 Plaza (9500₺)",
            bg: offLvl > 0 ? "rgba(15,23,42,0.92)" : "rgba(15,23,42,0.84)",
            brd: "#38bdf8"
          });
        }
      } else {
        pushLbl("land2", 240, 310, 6.2, { text: `🏗️ 2. ARAZİ AL (${window.EmpireSystem.LAND2_COST}₺)`, bg: "#16a34a", brd: "#fef08a", major: true });
      }
    }

    // 3. ARAZİ (LUNAPARK, RAFİNERİ & TATİL KÖYÜ) CANLI VERİLERİ
    if (isLandNear("land3") && window.Land3System && window.Land3System.get3DState) {
      const s3 = window.Land3System.get3DState();
      const l3 = data.empire.land3 || {};
      const ar3 = landAnimRefs.land3;
      if (l3.owned) {
        s3.activeFleetTrucks.forEach((tr) => {
          if (tr.phase !== "on_route") pushVeh("land3", tr.x, tr.y, tr.angle, tr.color, "truck", tr.uid ? "l3_t_" + tr.uid : getObjUid("l3_trk", tr));
        });
        s3.resortGuests.forEach((g) => pushChar("land3", g.x, g.y, g.shirt, "#18181b", true));
        if (!isSkyOverview) s3.land3Floats.forEach((ft) => pushFloat("land3", ft));
        if (l3.themeUnlocked) {
          s3.karts.forEach((k, ki) => {
            const p1 = s3.KART_TRACK_PTS[k.seg];
            const p2 = s3.KART_TRACK_PTS[(k.seg + 1) % s3.KART_TRACK_PTS.length];
            const kx = p1.x + (p2.x - p1.x) * k.t;
            const ky = p1.y + (p2.y - p1.y) * k.t;
            pushVeh("land3", kx, ky, Math.atan2(p2.x - p1.x, -(p2.y - p1.y)), k.col, "sport", "l3_kart_" + ki);
          });
        }
        if (ar3 && ar3.ferrisWheel) {
          ar3.ferrisWheel.rotation.z = s3.wheelAngle;
          ar3.ferrisCabins.forEach((cab) => (cab.rotation.z = -s3.wheelAngle));
        }
        if (isSkyOverview) {
          pushLbl("land3", 240, 290, 12.5, { text: "🎡 3. LUNAPARK & KÖY", bg: "rgba(131,24,67,0.92)", brd: "#f472b6", major: true });
        } else {
          pushLbl("land3", 150, 170, 12.2, { text: l3.themeUnlocked ? `🎡 LUNAPARK ★${l3.themeLvl}` : `🔒 Lunapark`, bg: "rgba(131,24,67,0.9)", brd: "#f472b6" });
          pushLbl("land3", 346, 200, 9.0, { text: `🏭 RAFİNERİ & ${l3.fleetCount || 0}/10`, bg: "rgba(15,23,42,0.9)", brd: "#38bdf8" });
          pushLbl("land3", 240, 470, 4.8, { text: l3.resortUnlocked ? `🏖️ TATİL KÖYÜ (${s3.resortGuests.length} Misafir)` : `🔒 Tatil Köyü`, bg: "rgba(4,120,87,0.9)", brd: "#4ade80" });
        }
      } else {
        pushLbl("land3", 240, 310, 6.2, { text: `🎡 3. ARAZİ AL (${window.Land3System.LAND3_COST}₺)`, bg: "#7c3aed", brd: "#fef08a", major: true });
      }
    }

    // 4.–16. ARAZİLERİN TAMAMI (Rakip Arsalar + 15 Özel Yapı — Ekran İçi Mesafe Kontrollü!)
    if (window.ExtraLandsSystem && window.ExtraLandsSystem.get3DState) {
      for (let idx = 4; idx <= 16; idx++) {
        const lid = `land${idx}`;
        if (!isLandNear(lid)) continue;
        const rt = window.ExtraLandsSystem.get3DState(lid);
        const lDef = window.ExtraLandsSystem.getLandDef(lid);
        const st = data.empire.extraLands && data.empire.extraLands[lid];
        const arX = landAnimRefs[lid];
        if (!rt || !st || !lDef) continue;
        if (st.owned) {
          rt.waitingCars.forEach((c) => pushVeh(lid, c.x, c.y, c.angle, c.color, c.shape, getObjUid(lid + "_w", c)));
          if (rt.exitingCars) {
            rt.exitingCars.forEach((c) => pushVeh(lid, c.x, c.y, c.angle, c.color, c.shape, getObjUid(lid + "_w", c)));
          }
          rt.walkers.forEach((w) => pushChar(lid, w.x, w.y, w.col, "#18181b", true));
          if (!isSkyOverview) rt.floats.forEach((ft) => pushFloat(lid, ft));
          const occU = rt.occupiedTimers.length;
          const dirtyU = rt.dirtyCount;
          if (arX && arX.windRotors && arX.windRotors.length > 0) {
            arX.windRotors.forEach((wr) => (wr.rotation.z -= 1.65 * dt));
          }
          if (arX && arX.radarRotors && arX.radarRotors.length > 0) {
            arX.radarRotors.forEach((rr) => (rr.rotation.y += 2.2 * dt));
          }
          if (arX && arX.hotelRoomMeshes) {
            arX.hotelRoomMeshes.forEach((mat, rIdx) => {
              if (rIdx < occU) {
                mat.color.setHex(0xfef08a); mat.emissive.setHex(0xf59e0b); mat.emissiveIntensity = 1.15;
              } else if (rIdx < occU + dirtyU) {
                mat.color.setHex(0xc2410c); mat.emissive.setHex(0x9a3412); mat.emissiveIntensity = 0.65;
              } else {
                mat.color.setHex(0x1e3a5f); mat.emissive.setHex(0x0284c7); mat.emissiveIntensity = 0.3;
              }
            });
          }
          if (!st.projectKey) {
            pushLbl(lid, 240, 360, 4.5, { text: `🏗️ ${idx}. ARAZİ YAPI SEÇ`, bg: "#0284c7", brd: "#fef08a", major: true });
          } else {
            const proj = window.ExtraLandsSystem.getProjectDef(st.projectKey);
            const maxU = 6 * (st.floorsLvl || 1);
            const hTop = 5.5 + (st.floorsLvl || 1) * 3.0;
            pushLbl(lid, 240, 420, hTop + 2.2, {
              text: isSkyOverview ? `${proj.emoji} ${idx}. ${proj.short || proj.name}` : `${proj.emoji} ${proj.name} ★${st.floorsLvl} (${occU}/${maxU} Müşteri)`,
              bg: "rgba(9,13,26,0.9)",
              brd: proj.accent,
              major: true
            });
            if (!isSkyOverview) {
              const waitingReady = rt.waitingCars.filter((c) => c.arrived).length;
              const stf = st.staff || {};
              if (waitingReady > 0 && !stf.clerk && !stf.manager) {
                pushLbl(lid, 148, 548, 2.2, {
                  text: `${proj.checkinLabel} (${waitingReady})!`,
                  bg: "#16a34a",
                  brd: "#fef08a",
                  major: true
                });
              }
              if (dirtyU > 0 && !stf.cleaner && !stf.manager) {
                pushLbl(lid, 332, 548, 2.2, {
                  text: `${proj.prepLabel} (${dirtyU})!`,
                  bg: "#ea580c",
                  brd: "#fef08a",
                  major: true
                });
              }
            }
          }
        } else if (lDef.rivalBoss) {
          pushLbl(lid, 240, 360, 10.6, {
            text: isSkyOverview
              ? `⚔️ ${lDef.num}. ${lDef.rivalShort}`
              : `⚔️ RAKİP ${lDef.rivalShort} • SATIN AL (${lDef.deedCost.toLocaleString("tr-TR")}₺)`,
            bg: "rgba(153, 27, 27, 0.94)",
            brd: "#fde047",
            major: true
          });
        } else {
          pushLbl(lid, 240, 310, 8.2, { text: `🏞️ ${lDef.num}. ARSA (${lDef.deedCost.toLocaleString("tr-TR")}₺)`, bg: "#16a34a", brd: "#fef08a", major: true });
        }
      }
    }

    // v23.0 — 3D PATRON MAKAM ARACI SÜRÜŞÜ, ARAZİLER ARASI AMBULANS/İTFAİYE VE 2X TEFTİŞ ETİKETLERİ!
    let v23Render = null;
    if (window.MechanicsV23 && window.MechanicsV23.get3DRenderState) {
      v23Render = window.MechanicsV23.get3DRenderState(data);
      if (v23Render.bossDrive) {
        const bd = v23Render.bossDrive;
        const bAng = Math.PI - bd.angle;
        vehList.push({
          uid: "v23_boss",
          wx: bd.wx,
          wz: bd.wz,
          angle: bAng,
          color: bd.color,
          shape: bd.shape
        });
        if (TD) TD.registerBlocker("v23_boss", bd.wx, bd.wz, Math.sin(bAng), -Math.cos(bAng), 5.4, 22);
        overlayLabels.push({
          wx: bd.wx,
          wz: bd.wz,
          h: 3.1,
          text: bd.tag,
          bg: "rgba(153, 27, 27, 0.94)",
          brd: "#fde047",
          major: true
        });
      }
      if (v23Render.emergencyVehicle) {
        const ev = v23Render.emergencyVehicle;
        const eAng = Math.PI - ev.angle;
        vehList.push({
          uid: "v23_emerg",
          wx: ev.wx,
          wz: ev.wz,
          angle: eAng,
          color: ev.kind === "ambulance" ? "#f8fafc" : "#dc2626",
          shape: ev.kind === "ambulance" ? "ambulance" : "fire"
        });
        if (TD) TD.registerBlocker("v23_emerg", ev.wx, ev.wz, Math.sin(eAng), -Math.cos(eAng), 7.2, 26);
        overlayLabels.push({
          wx: ev.wx,
          wz: ev.wz,
          h: 3.6,
          text: ev.kind === "ambulance" ? "🚑 ACİL AMBULANS" : "🚒 ACİL EKİP",
          bg: "#dc2626",
          brd: "#fef08a",
          major: true
        });
      }
      if (v23Render.pendingEmergencyLand) {
        const pL = LAND_LAYOUT[v23Render.pendingEmergencyLand.landId];
        if (pL) {
          overlayLabels.push({
            wx: pL.ox,
            wz: pL.oz,
            h: 11.5,
            text: v23Render.pendingEmergencyLand.kind === "ambulance" ? "🚨 🚑 ACİL DURUM!" : "🚨 🚒 KIVILCIM ALARMI!",
            bg: "#dc2626",
            brd: "#fef08a",
            major: true
          });
        }
      }
      if (v23Render.inspectedLands) {
        Object.keys(v23Render.inspectedLands).forEach((lid) => {
          const rem = v23Render.inspectedLands[lid];
          if (rem > 0 && LAND_LAYOUT[lid]) {
            overlayLabels.push({
              wx: LAND_LAYOUT[lid].ox,
              wz: LAND_LAYOUT[lid].oz - 14,
              h: 6.2,
              text: `📣 2X HIZ (${Math.ceil(rem)}sn)`,
              bg: "rgba(21, 128, 61, 0.92)",
              brd: "#fde047",
              major: true
            });
          }
        });
      }
      if (v23Render.floats) {
        v23Render.floats.forEach((ft) => floats.push(ft));
      }
    }

    // v24.0 + v35.0 — 🌊 AKAN IRMAK, TRAFİK LAMBALARI, FENERLER & YAMAÇ EVLERİ GECE IŞIKLARI!
    if (riverWaterMat && riverWaterMat.map) {
      riverWaterMat.map.offset.y = -((nowMs * 0.00042) % 1);
      riverWaterMat.emissiveIntensity = n > 0.4 ? 0.38 : 0.16;
    }
    if (trafficRedMat && trafficAmberMat && trafficGreenMat) {
      // 9 Saniyelik Gerçekçi Trafik Lambası Döngüsü (Yeşil ➔ Sarı ➔ Kırmızı)
      const tSec = (nowMs * 0.001) % 9.0;
      const step = tSec < 4.2 ? 2 : tSec < 5.2 ? 1 : 0;
      if (step !== lastTrafficStep) {
        lastTrafficStep = step;
        trafficGreenMat.color.setHex(step === 2 ? 0x22c55e : 0x14532d);
        trafficGreenMat.emissiveIntensity = step === 2 ? 2.1 : 0.06;
        trafficAmberMat.color.setHex(step === 1 ? 0xfacc15 : 0x451a03);
        trafficAmberMat.emissiveIntensity = step === 1 ? 2.0 : 0.06;
        trafficRedMat.color.setHex(step === 0 ? 0xef4444 : 0x450a0a);
        trafficRedMat.emissiveIntensity = step === 0 ? 2.1 : 0.06;
      }
    }
    const hillNight = n > 0.34;
    if (hillHouseWinMat && hillNight !== lastHillNightState) {
      lastHillNightState = hillNight;
      hillHouseWinMat.color.setHex(hillNight ? 0xfef08a : 0x93c5fd);
      hillHouseWinMat.emissiveIntensity = hillNight ? 1.75 : 0.15;
    }
    if (harborBeaconMats.length > 0) {
      const pulse = 0.6 + Math.abs(Math.sin(nowMs * 0.004)) * 1.9;
      for (let bi = 0; bi < harborBeaconMats.length; bi++) {
        harborBeaconMats[bi].emissiveIntensity = pulse;
      }
    }
    if (window.CityV24 && window.CityV24.get3DRenderState) {
      const s24 = window.CityV24.get3DRenderState(data);
      const v24 = s24.v24 || {};

      if (isLandNear("mansion")) {
        overlayLabels.push({
          wx: LAND_LAYOUT.mansion.ox,
          wz: LAND_LAYOUT.mansion.oz,
          h: 11.2,
          text: "🏡 PATRON MALİKANESİ & GARAJ",
          bg: "rgba(20, 83, 45, 0.92)",
          brd: "#fde047",
          major: true
        });
      }
      if (isLandNear("port")) {
        overlayLabels.push({
          wx: LAND_LAYOUT.port.ox,
          wz: LAND_LAYOUT.port.oz,
          h: 10.5,
          text: v24.port && v24.port.unlocked ? `⚓ İHRACAT LİMANI ★${v24.port.craneLvl}` : "⚓ LİMAN KUR (42.000₺)",
          bg: "rgba(12, 74, 110, 0.92)",
          brd: "#38bdf8",
          major: true
        });
      }
      if (stationNear) {
        overlayLabels.push({
          wx: -124,
          wz: -70,
          h: 4.6,
          text: v24.taxi && v24.taxi.unlocked ? `🚕 TAKSİ (${v24.taxi.fleetCount}/8)` : "🚕 TAKSİ DURAĞI",
          bg: "rgba(113, 63, 18, 0.92)",
          brd: "#facc15",
          major: false
        });
      }

      // Canlı Taksi & Şehir Dolmuşları (v34.0: Sarı taksi -> arac_02, Şehir dolmuşu -> arac_30!)
      s24.taxis.forEach((tx, tIdx) => {
        if (isSkyOverview || Math.hypot(tx.wx - curLookAt.x, tx.wz - curLookAt.z) < 205) {
          vehList.push({
            uid: "taxi_" + tIdx,
            wx: tx.wx,
            wz: tx.wz,
            angle: Math.PI - tx.angle,
            color: tx.color,
            shape: tx.color === "#facc15" ? "taxi" : tx.shape === "bus" ? "dolmus" : tx.shape
          });
        }
      });

      // Canlı 3D Kargo Gemisi (Güney Denizinde Yüzer!)
      if (s24.cargoShip && isLandNear("port")) {
        if (!cargoShipMesh) {
          cargoShipMesh = createCargoShip3D();
          scene.add(cargoShipMesh);
        }
        cargoShipMesh.visible = true;
        cargoShipMesh.position.set(s24.cargoShip.wx, Math.sin(nowMs * 0.003) * 0.16, s24.cargoShip.wz);
        overlayLabels.push({
          wx: s24.cargoShip.wx,
          wz: s24.cargoShip.wz,
          h: 10.2,
          text: s24.cargoShip.phase === "loading" ? `🚢 YÜKLENİYOR (+${s24.cargoShip.payout.toLocaleString("tr-TR")}₺)` : `🚢 ${s24.cargoShip.cargoDef.emoji} İHRACAT GEMİSİ`,
          bg: "rgba(153, 27, 27, 0.92)",
          brd: "#fde047",
          major: true
        });
      } else if (cargoShipMesh) {
        cargoShipMesh.visible = false;
      }

      // Canlı Futbol Maçı Skorbordu
      if (s24.liveMatch) {
        const mLid = s24.liveMatch.stadiumLandId || "land7";
        const sL = LAND_LAYOUT[mLid] || LAND_LAYOUT.land7;
        overlayLabels.push({
          wx: sL.ox,
          wz: sL.oz,
          h: 16.5,
          text: `⚽ ${s24.liveMatch.minute}' | ${s24.liveMatch.myScore} - ${s24.liveMatch.oppScore}`,
          bg: "#15803d",
          brd: "#fef08a",
          major: true
        });
      }

      if (s24.floats) {
        s24.floats.forEach((ft) => floats.push(ft));
      }

      // Köşe Mini Radar Çizimini Saniyede ~11 Kez Güncelle (Ana 3D FPS'yi Hiç Yormaz!)
      if (window.CityV24.renderMiniRadar && nowMs - lastRadarMs > 90) {
        lastRadarMs = nowMs;
        window.CityV24.renderMiniRadar(data, activeLand, curLookAt);
      }
    }

    // v28.0 — 🚄 3D HIZLI TRAMVAY, 🛵 MOTOKURYE, 🛡️ ZIRHLI KASA ARACI, 🛳️ KRUVAZİYER, 🛥️ BALIKÇI, 🏫 ESERLER & 🌧️ ISLAK ASFALT!
    if (window.MetropolisV28 && window.MetropolisV28.get3DRenderState) {
      const s28 = window.MetropolisV28.get3DRenderState(data);
      const bShort28 = window.MechanicsV23 ? window.MechanicsV23.getBrandShort(data) : "SON";

      // 1) Islak Asfalt Parlaması & Yağmur Damlaları
      if (s28.isRain !== lastRoadWetState) {
        lastRoadWetState = s28.isRain;
        roadMaterials.forEach((rm) => {
          rm.roughness = s28.isRain ? 0.2 : 0.86;
          rm.metalness = s28.isRain ? 0.55 : 0.12;
        });
      }
      if (s28.isRain && !isSkyOverview) {
        while (rainStreakMeshes.length < 36) {
          const rLine = new THREE.Mesh(
            getBoxGeo(0.05, 1.85, 0.05),
            getMat("#bae6fd", { op: 0.48, shadow: false })
          );
          weatherGroup.add(rLine);
          rainStreakMeshes.push(rLine);
        }
        for (let ri = 0; ri < rainStreakMeshes.length; ri++) {
          const rl = rainStreakMeshes[ri];
          rl.visible = true;
          const cyc = ((nowMs * 0.0022 + ri * 0.17) % 1);
          rl.position.set(
            curLookAt.x + ((ri * 19) % 64) - 32,
            24 * (1 - cyc),
            curLookAt.z + ((ri * 13) % 56) - 28
          );
        }
      } else {
        for (let ri = 0; ri < rainStreakMeshes.length; ri++) rainStreakMeshes[ri].visible = false;
      }

      // 2) Kalıcı Şehir Eserleri (Sadece yeni eser yapıldığında güncellenir!)
      const mSig = `${bShort28}_${!!s28.monuments.school}_${!!s28.monuments.park}_${!!s28.monuments.bridge}_${!!s28.monuments.foundation}`;
      if (mSig !== monumentSig) {
        monumentSig = mSig;
        rebuildMonuments3D(s28.monuments, bShort28);
      }

      // 3) 3D Hızlı Tramvay & Ray Hattı
      if (tramTrackGroup) tramTrackGroup.visible = !!s28.tram;
      if (s28.tram) {
        if (!tramMesh) {
          tramMesh = createTram3D();
          scene.add(tramMesh);
        }
        const nearTram = isSkyOverview || Math.hypot(s28.tram.wx - curLookAt.x, s28.tram.wz - curLookAt.z) < 125;
        tramMesh.visible = nearTram;
        if (nearTram) {
          tramMesh.position.set(s28.tram.wx, 0.12, s28.tram.wz);
          overlayLabels.push({
            wx: s28.tram.wx,
            wz: s28.tram.wz,
            h: 4.4,
            text: s28.tram.stopTimer > 0 ? "🚄 YOLCU İNDİRİYOR" : "🚄 HIZLI TRAMVAY",
            bg: "rgba(3, 105, 161, 0.92)",
            brd: "#bae6fd",
            major: false
          });
        }
      } else if (tramMesh) {
        tramMesh.visible = false;
      }

      // 4) 3D Motokuryeler, Bulvar Rallisi & Zırhlı Para Aracı
      s28.couriers.forEach((mc, mIdx) => {
        if (isSkyOverview || Math.hypot(mc.wx - curLookAt.x, mc.wz - curLookAt.z) < 205) {
          vehList.push({
            uid: "moto_" + mIdx,
            wx: mc.wx,
            wz: mc.wz,
            angle: mc.dir > 0 ? Math.PI / 2 : -Math.PI / 2,
            color: "#ef4444",
            shape: "moto"
          });
        }
      });
      s28.rallyCars.forEach((rc, rIdx) => {
        if (isSkyOverview || Math.hypot(rc.wx - curLookAt.x, rc.wz - curLookAt.z) < 205) {
          vehList.push({ uid: "rally_" + rIdx, wx: rc.wx, wz: rc.wz, angle: Math.PI / 2, color: rc.color, shape: "supercar" });
        }
      });
      if (s28.armoredVan) {
        vehList.push({ uid: "armored_van", wx: s28.armoredVan.wx, wz: s28.armoredVan.wz, angle: Math.PI / 2, color: "#0f172a", shape: "armored" });
        overlayLabels.push({
          wx: s28.armoredVan.wx,
          wz: s28.armoredVan.wz,
          h: 3.8,
          text: "🛡️ ZIRHLI KASA ARACI",
          bg: "#0f172a",
          brd: "#facc15",
          major: true
        });
      }

      // 5) Dev 3D Kruvaziyer Yolcu Gemisi & Balıkçı Tekneleri
      const portNear = isLandNear("port");
      if (s28.cruiseShip && portNear) {
        if (!cruiseShipMesh) {
          cruiseShipMesh = createCruiseShip3D();
          scene.add(cruiseShipMesh);
        }
        cruiseShipMesh.visible = true;
        cruiseShipMesh.position.set(s28.cruiseShip.wx, Math.sin(nowMs * 0.0025) * 0.14, s28.cruiseShip.wz);
        overlayLabels.push({
          wx: s28.cruiseShip.wx,
          wz: s28.cruiseShip.wz,
          h: 11.4,
          text: s28.cruiseShip.phase === "docked" ? `🛳️ TURİST İNDİRİYOR (+${s28.cruiseShip.payout.toLocaleString("tr-TR")}₺)` : "🛳️ DEV KRUVAZİYER GEMİSİ",
          bg: "rgba(3, 105, 161, 0.94)",
          brd: "#fde047",
          major: true
        });
      } else if (cruiseShipMesh) {
        cruiseShipMesh.visible = false;
      }

      const fbCount = portNear ? s28.fishingBoatsCount : 0;
      while (fishingBoatMeshes.length < fbCount) {
        const fb = createFishingBoat3D();
        scene.add(fb);
        fishingBoatMeshes.push(fb);
      }
      for (let fi = 0; fi < fishingBoatMeshes.length; fi++) {
        const fb = fishingBoatMeshes[fi];
        fb.visible = fi < fbCount;
        if (fb.visible) {
          fb.position.set(-58 - (fi % 3) * 10.5, Math.sin(nowMs * 0.004 + fi) * 0.14, 96 + Math.floor(fi / 3) * 9.5);
        }
      }

      if (s28.floats) {
        s28.floats.forEach((ft) => floats.push(ft));
      }

      // 6) 🗺️ 10 KOMŞU İLÇE + BÖLGESEL TRAFİK (Dış Otoyollarda Güvenli Takip Mesafesi & Yön Kontrollü Wrap!)
      for (let pi = 0; pi < provinceCars.length; pi++) {
        const pc = provinceCars[pi];
        const pid = pc.uid || ("prov_" + pi);
        const pwx = pc.axis === "x" ? pc.pos : pc.fixed;
        const pwz = pc.axis === "x" ? pc.fixed : pc.pos;
        const dxDir = pc.axis === "x" ? pc.dir : 0;
        const dzDir = pc.axis === "z" ? pc.dir : 0;
        const pLen = pc.shape === "coach" || pc.shape === "truck" || pc.shape === "container_truck" ? 9.2 : 6.2;
        const effP = TD ? TD.safeSpeed(pid, pwx, pwz, dxDir, dzDir, pLen, pc.speed) : pc.speed;
        pc.pos += pc.dir * effP * dt;
        if (pc.dir > 0 && pc.pos > pc.max) {
          pc.pos = TD ? TD.safeWrapCoord(pid, pc.min, pc.fixed, pc.axis, 1, pLen) : pc.min;
        } else if (pc.dir < 0 && pc.pos < pc.min) {
          pc.pos = TD ? TD.safeWrapCoord(pid, pc.max, pc.fixed, pc.axis, -1, pLen) : pc.max;
        }
        const cwx = pc.axis === "x" ? pc.pos : pc.fixed;
        const cwz = pc.axis === "x" ? pc.fixed : pc.pos;
        if (!isBirdseye && (isSkyOverview || Math.hypot(cwx - curLookAt.x, cwz - curLookAt.z) < 205)) {
          vehList.push({
            uid: pid,
            wx: cwx,
            wz: cwz,
            angle: pc.axis === "x" ? (pc.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (pc.dir > 0 ? Math.PI : 0),
            color: pc.color,
            shape: pc.shape
          });
        }
      }

      const mainComp33 = window.ExtraLandsSystem
        ? window.ExtraLandsSystem.getMainCityCompletion(data)
        : { built: 1, total: 16, completed: false };
      if (isBirdseye) {
        overlayLabels.push({
          wx: 0,
          wz: -12,
          h: 18,
          text: mainComp33.completed ? `✅ ⛽ 1. MERKEZ İLÇE (16/16 TAMAM)` : `⛽ 1. MERKEZ İLÇE (${mainComp33.built}/16)`,
          bg: mainComp33.completed ? "rgba(21, 128, 61, 0.95)" : "rgba(180, 83, 9, 0.95)",
          brd: "#fef08a",
          major: true,
          provinceMajor: true
        });
      } else {
        const mayorObj = (s28.v28 && s28.v28.mayor) || {};
        if (isLandNear("district_hall")) {
          overlayLabels.push({
            wx: LAND_LAYOUT.district_hall.ox,
            wz: LAND_LAYOUT.district_hall.oz,
            h: 10.2,
            text: mayorObj.elected ? "🏛️ MERKEZ İLÇE BELEDİYESİ • MAKAMIN ✓" : "🏛️ İLÇE BELEDİYESİ • Bşk. Ekrem Çetin",
            bg: mayorObj.elected ? "rgba(21, 128, 61, 0.94)" : "rgba(3, 105, 161, 0.94)",
            brd: mayorObj.elected ? "#fde047" : "#7dd3fc",
            major: true
          });
        }
        if (isLandNear("metro_hall")) {
          overlayLabels.push({
            wx: LAND_LAYOUT.metro_hall.ox,
            wz: LAND_LAYOUT.metro_hall.oz,
            h: 18.6,
            text: mayorObj.metroMayorElected ? "👑 BÜYÜKŞEHİR SARAYI • MAKAMIN ✓" : "👑 BÜYÜKŞEHİR BELEDİYESİ • Bşk. Kemal Soylu",
            bg: mayorObj.metroMayorElected ? "rgba(161, 98, 7, 0.95)" : "rgba(88, 28, 135, 0.94)",
            brd: "#fde047",
            major: true
          });
        }
      }

      const cities33 = window.MetropolisV28.SURROUNDING_CITIES || [];
      const subPlots33 = window.MetropolisV28.SUBCITY_PLOTS || [];
      const canUnlockAny = (s28.unlockTokens || 0) > 0;
      for (let ci = 0; ci < cities33.length; ci++) {
        const cDef = cities33[ci];
        const st = s28.v28.surroundingCities && s28.v28.surroundingCities[cDef.id];
        if (!st) continue;
        if (runSigCheck || !districtSigs[cDef.id]) {
          const plotSig = (st.plots || []).map((p) => `${p.owned ? 1 : 0}:${p.builtKey || "-"}:${p.lvl || 1}`).join("|");
          const sig = `${st.unlocked ? 1 : 0}_${canUnlockAny && !st.unlocked ? 1 : 0}_${st.managerHired ? 1 : 0}_${st.hallProtocol ? 1 : 0}_${plotSig}`;
          if (districtSigs[cDef.id] !== sig) {
            districtSigs[cDef.id] = sig;
            rebuildSingleDistrict3D(cDef, st, canUnlockAny && !st.unlocked);
          }
        }

        const dGrp = districtGroups[cDef.id];
        const distFromCam = Math.hypot(cDef.wx - curLookAt.x, cDef.wz - curLookAt.z);
        const nearDist = isBirdseye || isSkyOverview || distFromCam < 235;
        if (dGrp) dGrp.visible = nearDist;
        if (!nearDist) continue;

        const wRotors = districtWindRotors[cDef.id];
        if (wRotors && wRotors.length > 0) {
          for (let wi = 0; wi < wRotors.length; wi++) wRotors[wi].rotation.z -= 1.8 * dt;
        }
        const halo = districtUnlockHalos[cDef.id];
        if (halo) {
          halo.rotation.y += 1.4 * dt;
          halo.position.y = 0.4 + Math.sin(nowMs * 0.005 + ci) * 0.65;
        }

        const builtCnt = (st.plots || []).filter((p) => p.owned && p.builtKey).length;
        const doneDist = builtCnt >= 8;
        const shortName = cDef.name.replace(" İlçesi", "");

        if (!st.unlocked) {
          overlayLabels.push({
            wx: cDef.wx,
            wz: cDef.wz,
            h: canUnlockAny ? 20 : 14,
            text: canUnlockAny ? `🔓 ${cDef.num}. ${shortName} • AÇ!` : `🔒 ${cDef.num}. ${shortName}`,
            bg: canUnlockAny ? "rgba(202, 138, 4, 0.96)" : "rgba(15, 23, 42, 0.9)",
            brd: canUnlockAny ? "#fef08a" : "#64748b",
            major: true,
            provinceMajor: true
          });
        } else if (isBirdseye) {
          overlayLabels.push({
            wx: cDef.wx,
            wz: cDef.wz,
            h: 18,
            text: doneDist ? `✅ ${cDef.num}. ${shortName} (8/8)` : `🏗️ ${cDef.num}. ${shortName} (${builtCnt}/8)`,
            bg: doneDist ? "rgba(21, 128, 61, 0.95)" : "rgba(3, 105, 161, 0.95)",
            brd: doneDist ? "#4ade80" : "#bae6fd",
            major: true,
            provinceMajor: true
          });
        } else if (distFromCam < 165) {
          overlayLabels.push({
            wx: cDef.wx,
            wz: cDef.wz - 46,
            h: 11.4,
            text: st.hallProtocol
              ? `🏛️ ${shortName} İlçe Belediyesi ✓ (+%20)`
              : `🏛️ ${shortName} İlçe Belediyesi • Dokun`,
            bg: st.hallProtocol ? "rgba(21, 128, 61, 0.94)" : "rgba(3, 105, 161, 0.94)",
            brd: st.hallProtocol ? "#fde047" : "#7dd3fc",
            major: true
          });
          for (let pi = 0; pi < subPlots33.length; pi++) {
            const sp = subPlots33[pi];
            const pSt = st.plots[pi];
            if (!pSt) continue;
            const pCost = Math.round(cDef.basePlotCost * (1 + pi * 0.22));
            let pTxt = "";
            let pBg = "rgba(15, 23, 42, 0.9)";
            let pBrd = "#38bdf8";
            let pH = 6.5;
            const fmtPlotCost = (val) =>
              val >= 1000000
                ? `${(val / 1000000).toFixed(2).replace(".", ",")}M₺`
                : `${Math.round(val / 1000).toLocaleString("tr-TR")}B₺`;
            if (!pSt.owned) {
              if (pSt.rivalOwner) {
                pTxt = `⚔️ ${pSt.rivalOwner} (${fmtPlotCost(pCost)})`;
                pBg = "rgba(153, 27, 27, 0.94)";
                pBrd = "#fde047";
                pH = 10.2;
              } else {
                pTxt = `🔑 ARSA ${pi + 1} (${fmtPlotCost(pCost)})`;
                pBg = "rgba(21, 128, 61, 0.92)";
                pBrd = "#fef08a";
                pH = 5.2;
              }
            } else if (!pSt.builtKey) {
              pTxt = `🏗️ ${pi + 1}. YAPI SEÇ`;
              pBg = "rgba(2, 132, 199, 0.94)";
              pBrd = "#fef08a";
              pH = 6.0;
            } else {
              const bDef = window.MetropolisV28.findDistrictBuildDef(cDef, pSt.builtKey);
              pTxt = `${bDef.emoji} ★${pSt.lvl}`;
              pBg = "rgba(9, 13, 26, 0.88)";
              pBrd = bDef.acc || "#4ade80";
              pH = 10.5 + pSt.lvl * 1.8;
            }
            overlayLabels.push({
              wx: cDef.wx + sp.dx,
              wz: cDef.wz + sp.dz,
              h: pH,
              text: pTxt,
              bg: pBg,
              brd: pBrd,
              major: true
            });
          }
        }
      }
    }

    // v29.0 — 🌸 4 MEVSİM, 🏗️ 3D KULE VİNÇ, 🌉 KÖRFEZ KÖPRÜSÜ, 🌲 TELEFERİK, 🏖️ PLAJ, ✈️ UÇAK, 🚌 BELEDİYE & NEON!
    if (window.RealCityV29 && window.RealCityV29.get3DRenderState) {
      const s29 = window.RealCityV29.get3DRenderState(data);

      // 1) 4 Mevsim Zemin Rengi Geçişi
      if (mainTerrainMat && s29.season && s29.season.key !== lastSeasonKey) {
        lastSeasonKey = s29.season.key;
        const tintMap = { spring: 0xa7f3d0, summer: 0xffffff, autumn: 0xfde68a, winter: 0xdbeafe };
        mainTerrainMat.color.setHex(tintMap[lastSeasonKey] || 0xffffff);
      }

      // 2) 🏗️ Canlı 3D İnşaat Şantiyesi & Sarı Kule Vinç
      const siteEntries = Object.entries(s29.constructionSites || {});
      for (let i = 0; i < LAND_IDS.length; i++) {
        const lid = LAND_IDS[i];
        const grp = landGroups[lid];
        if (!grp) continue;
        const site = s29.constructionSites && s29.constructionSites[lid];
        if (site && site.total > 0) {
          const pct = Math.max(0.38, Math.min(1, 1 - site.timeLeft / site.total));
          grp.scale.set(1, pct, 1);
        } else if (grp.scale.y !== 1) {
          grp.scale.set(1, 1, 1);
        }
      }
      while (cranePool.length < siteEntries.length) {
        const cr = createTowerCrane3D();
        scene.add(cr);
        cranePool.push(cr);
      }
      for (let ci = 0; ci < cranePool.length; ci++) {
        const cr = cranePool[ci];
        if (ci < siteEntries.length) {
          const [lid, site] = siteEntries[ci];
          const L = LAND_LAYOUT[lid] || LAND_LAYOUT.station;
          cr.visible = true;
          cr.position.set(L.ox + 18, 0, L.oz - 12);
          if (cr.userData.jibPivot) cr.userData.jibPivot.rotation.y = Math.sin(nowMs * 0.0016 + ci) * 0.85;
          const pctDone = Math.round((1 - site.timeLeft / site.total) * 100);
          overlayLabels.push({
            wx: L.ox,
            wz: L.oz,
            h: 22.5,
            text: `🏗️ İNŞAAT %${pctDone}`,
            bg: "rgba(180, 83, 9, 0.94)",
            brd: "#fef08a",
            major: true
          });
          vehList.push({ uid: "crane_veh_" + lid, wx: L.ox - 16, wz: L.oz + 18, angle: 0.4, color: "#facc15", shape: ci % 2 === 0 ? "mixer" : "dump_truck" });
        } else {
          cr.visible = false;
        }
      }

      // 3) 🌉 3D Körfez Asma Köprüsü, 🌲 3D Teleferik, 🏖️ Plaj, 🎪 Gece Pazarı & 🪧 Bilboardlar
      ensureBayBridge3D();
      bayBridgeGroup.visible = !!s29.bayBridgeUnlocked;
      if (s29.bayBridgeUnlocked) {
        overlayLabels.push({
          wx: -112,
          wz: 94,
          h: 23.5,
          text: "🌉 3D KÖRFEZ ASMA KÖPRÜSÜ",
          bg: "rgba(153, 27, 27, 0.92)",
          brd: "#fde047",
          major: true
        });
      }

      ensureCableCar3D();
      cableCarGroup.visible = !!s29.cableCarUnlocked;
      if (s29.cableCarUnlocked && cableCabinA && cableCabinB) {
        const { p1, p2 } = cableCarGroup.userData;
        const tA = s29.cableCarPhase;
        const tB = 1 - tA;
        cableCabinA.position.lerpVectors(p1, p2, tA);
        cableCabinB.position.lerpVectors(p1, p2, tB);
      }

      ensureBeachClub3D();
      beachClubGroup.visible = !!s29.beachUnlocked;

      ensureNightMarket3D();
      nightMarketGroup.visible = !!s29.nightMarketActive;
      if (s29.nightMarketActive) {
        vehList.push({ uid: "night_foodtruck", wx: -45.5, wz: 15.8, angle: Math.PI / 2, color: "#f59e0b", shape: "foodtruck" });
      }

      if (s29.billboardsCount !== lastBillboardCount) {
        lastBillboardCount = s29.billboardsCount;
        rebuildBillboards3D(s29.billboardsCount);
      }

      // 4) ✈️ Gökyüzünden İnip Kalkan Canlı 3D Yolcu Uçağı
      if (s29.airplane) {
        if (!livePlaneMesh) {
          livePlaneMesh = createAirplane3D();
          scene.add(livePlaneMesh);
        }
        livePlaneMesh.visible = true;
        livePlaneMesh.position.set(s29.airplane.wx, s29.airplane.wy, s29.airplane.wz);
        livePlaneMesh.rotation.z = s29.airplane.phase === "takeoff" ? 0.18 : s29.airplane.phase === "landing" ? -0.14 : 0;
        overlayLabels.push({
          wx: s29.airplane.wx,
          wz: s29.airplane.wz,
          h: s29.airplane.wy + 4.0,
          text: s29.airplane.phase === "boarding" ? "✈️ YOLCU BİNİYOR" : "✈️ ŞEHİRLERARASI UÇUŞ",
          bg: "rgba(2, 132, 199, 0.94)",
          brd: "#fef08a",
          major: true
        });
      } else if (livePlaneMesh) {
        livePlaneMesh.visible = false;
      }

      // 5) 🚌 Belediye Otobüsleri, 🗑️ Çöp Kamyonları, 🚚 Dağıtım Kamyonetleri, 👰 Düğün Konvoyu, 🏎️ Yarış & 🛣️ Yol Süpürme
      s29.cityBuses.forEach((b, bi) => {
        if (isSkyOverview || Math.hypot(b.wx - curLookAt.x, b.wz - curLookAt.z) < 205) {
          vehList.push({ uid: "rc_bus_" + bi, wx: b.wx, wz: b.wz, angle: b.dir > 0 ? Math.PI / 2 : -Math.PI / 2, color: "#0284c7", shape: "city_bus" });
        }
      });
      s29.garbageTrucks.forEach((gt, gi) => {
        if (isSkyOverview || Math.hypot(gt.wx - curLookAt.x, gt.wz - curLookAt.z) < 205) {
          vehList.push({ uid: "rc_garb_" + gi, wx: gt.wx, wz: gt.wz, angle: gt.dir > 0 ? Math.PI / 2 : -Math.PI / 2, color: "#16a34a", shape: "garbage" });
        }
      });
      s29.deliveryVans.forEach((dv, di) => {
        if (isSkyOverview || Math.hypot(dv.wx - curLookAt.x, dv.wz - curLookAt.z) < 205) {
          vehList.push({ uid: "rc_van_" + di, wx: dv.wx, wz: dv.wz, angle: dv.dir > 0 ? Math.PI / 2 : -Math.PI / 2, color: "#38bdf8", shape: "delivery_van" });
        }
      });
      s29.weddingCars.forEach((wc, idx) => {
        vehList.push({ uid: "rc_wed_" + idx, wx: wc.wx, wz: wc.wz, angle: Math.PI / 2, color: wc.color, shape: idx === 0 ? "limo" : "classic_cabrio" });
        if (idx === 0) {
          overlayLabels.push({ wx: wc.wx, wz: wc.wz, h: 3.4, text: "👰 GELİN ARABASI KONVOYU", bg: "#be185d", brd: "#fbcfe8", major: false });
        }
      });
      s29.raceCars.forEach((rc, rci) => {
        vehList.push({ uid: "rc_race_" + rci, wx: rc.wx, wz: rc.wz, angle: Math.PI / 2, color: rc.color, shape: "supercar" });
      });
      if (s29.asphaltRoller) {
        vehList.push({ uid: "rc_roller", wx: s29.asphaltRoller.wx, wz: s29.asphaltRoller.wz, angle: Math.PI / 2, color: "#eab308", shape: "sweeper" });
        overlayLabels.push({ wx: s29.asphaltRoller.wx, wz: s29.asphaltRoller.wz, h: 4.0, text: "🛣️ BELEDİYE YOL BAKIMI", bg: "#ca8a04", brd: "#fef08a", major: true });
      }

      // 6) 🛥️ Sahil Gezi Tekneleri
      while (tourBoatMeshes.length < s29.tourBoats.length) {
        const tb = createFishingBoat3D();
        scene.add(tb);
        tourBoatMeshes.push(tb);
      }
      for (let ti = 0; ti < tourBoatMeshes.length; ti++) {
        const tb = tourBoatMeshes[ti];
        tb.visible = ti < s29.tourBoats.length;
        if (tb.visible) {
          const stB = s29.tourBoats[ti];
          tb.position.set(stB.wx, Math.sin(nowMs * 0.004 + ti) * 0.14, stB.wz);
          tb.rotation.y = stB.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
        }
      }

      // 7) 🎨 Patron Makam Aracı Özel Rengi & Araç Altı 3D Neon LED Işığı!
      if (v23Render && v23Render.bossDrive && v23Render.bossDrive.active) {
        const bd = v23Render.bossDrive;
        const m28Mayor = (data.empire && data.empire.v28 && data.empire.v28.mayor) || {};
        const bossEntry = vehList.find((v) => v.wx === bd.wx && v.wz === bd.wz);
        if (bossEntry) {
          if (m28Mayor.metroMayorElected && bossEntry.shape !== "boss_gold") {
            bossEntry.shape = "mayor_suv";
          }
          if (s29.bossCarColor) bossEntry.color = s29.bossCarColor;
        }
        if (s29.bossNeonColor) {
          if (!bossNeonMesh) {
            bossNeonMesh = new THREE.Mesh(
              new THREE.CircleGeometry(2.3, 18),
              new THREE.MeshBasicMaterial({ color: s29.bossNeonColor, transparent: true, opacity: 0.58 })
            );
            bossNeonMesh.rotation.x = -Math.PI / 2;
            scene.add(bossNeonMesh);
          }
          bossNeonMesh.visible = true;
          bossNeonMesh.material.color.set(s29.bossNeonColor);
          bossNeonMesh.position.set(bd.wx, 0.14, bd.wz);
        } else if (bossNeonMesh) {
          bossNeonMesh.visible = false;
        }
      } else if (bossNeonMesh) {
        bossNeonMesh.visible = false;
      }

      // 8) v32.0 + v34.0 — 🚌 Otogar & Otobüs Firman, 🏭 OSB Tırları, ⚓ Balıkçı Mezatı, 🎓 Yurtlar, 🚓 Radar, 🏥 112 & 🎪 Dev Ekran
      ensureOtogar3D();
      otogarGroup.visible = !!s29.otogarUnlocked;
      if (s29.otogarUnlocked && isSkyOverview) {
        overlayLabels.push({ wx: -216, wz: -38, h: 9.5, text: "🚌 ŞEHİR OTOGARI", bg: "#0f172a", brd: "#facc15", major: false });
      }
      if (s29.intercityCoaches) {
        s29.intercityCoaches.forEach((ic, ici) => {
          if (isSkyOverview || Math.hypot(ic.wx - curLookAt.x, ic.wz - curLookAt.z) < 205) {
            vehList.push({ uid: "rc_coach_" + ici, wx: ic.wx, wz: ic.wz, angle: ic.dir > 0 ? Math.PI / 2 : -Math.PI / 2, color: "#f8fafc", shape: "coach" });
          }
        });
      }
      if (s29.osbTrucks) {
        s29.osbTrucks.forEach((ot, otIdx) => {
          if (isSkyOverview || Math.hypot(ot.wx - curLookAt.x, ot.wz - curLookAt.z) < 205) {
            vehList.push({ uid: "rc_osb_" + otIdx, wx: ot.wx, wz: ot.wz, angle: ot.dir > 0 ? Math.PI / 2 : -Math.PI / 2, color: "#16a34a", shape: otIdx % 2 === 0 ? "truck" : "container_truck" });
          }
        });
      }

      ensureFishHarbor3D();
      fishHarborGroup.visible = !!s29.fishHarborUnlocked;

      ensureStudentStreet3D();
      studentStreetGroup.visible = !!s29.studentStreetUnlocked;

      ensureTrafficRadar3D();
      const radarOn = (s29.trafficRadarLvl || 0) > 0;
      trafficRadarGroup.visible = radarOn;
      if (radarOn && (isSkyOverview || Math.hypot(28 - curLookAt.x, -67 - curLookAt.z) < 205)) {
        vehList.push({ uid: "rc_radar_pol", wx: 22.5, wz: -66.8, angle: Math.PI / 2, color: "#1d4ed8", shape: "police_car" });
      }

      ensurePlazaScreen3D();
      plazaScreenGroup.visible = !!s29.plazaEventActive;
      if (s29.plazaEventActive) {
        vehList.push({ uid: "rc_plaza_tv", wx: -20.2, wz: -4.2, angle: -Math.PI * 0.3, color: "#1e293b", shape: "tv_van" });
        overlayLabels.push({ wx: -28, wz: -4.5, h: 7.4, text: "🎪 MEYDAN DEV EKRAN & ŞENLİK", bg: "#6d28d9", brd: "#fde047", major: true });
      }

      ensureHealthNet3D();
      const healthOn = (s29.healthNetLvl || 0) > 0;
      healthNetGroup.visible = healthOn;
      if (s29.healthAmbulances) {
        s29.healthAmbulances.forEach((am, ami) => {
          if (isSkyOverview || Math.hypot(am.wx - curLookAt.x, am.wz - curLookAt.z) < 205) {
            vehList.push({ uid: "rc_amb_" + ami, wx: am.wx, wz: am.wz, angle: am.dir > 0 ? Math.PI / 2 : -Math.PI / 2, color: "#f8fafc", shape: "ambulance" });
          }
        });
      }

      if (s29.floats) {
        s29.floats.forEach((ft) => floats.push(ft));
      }
    }

    // v34.0 — GÖRÜNÜR TÜM ÖZEL 3B BİNALARIN GECE IŞIKLARI & CANLI ANİMASYONLARI (Dönme Dolap, Rüzgar Türbini, Bayrak, Siren)!
    const nowSec = nowMs * 0.001;
    const isNightScene = n > 0.34;
    if (!isBirdseye) {
      for (let wi = 0; wi < worldSPControllers.length; wi++) {
        const wm = worldSPControllers[wi];
        if (!wm || !wm.userData || typeof wm.userData.update !== "function") continue;
        if (!wm.userData.hasAnims && wm.userData.isNight === isNightScene) continue;
        if (!isSkyOverview && Math.hypot(wm.position.x - curLookAt.x, wm.position.z - curLookAt.z) > 165) continue;
        wm.userData.update(dt, nowSec, isNightScene);
      }
      for (let li = 0; li < LAND_IDS.length; li++) {
        const lg = landGroups[LAND_IDS[li]];
        if (lg && lg.visible) stepGroupSPControllers(lg, dt, nowSec, isNightScene);
      }
      const dIds = Object.keys(districtGroups);
      for (let di = 0; di < dIds.length; di++) {
        const dg = districtGroups[dIds[di]];
        if (dg && dg.visible) stepGroupSPControllers(dg, dt, nowSec, isNightScene);
      }
      stepGroupSPControllers(monumentsGroup, dt, nowSec, isNightScene);
      stepGroupSPControllers(otogarGroup, dt, nowSec, isNightScene);
      stepGroupSPControllers(fishHarborGroup, dt, nowSec, isNightScene);
      stepGroupSPControllers(studentStreetGroup, dt, nowSec, isNightScene);
      stepGroupSPControllers(healthNetGroup, dt, nowSec, isNightScene);
    }

    // v35.1 — Açık Deniz Beyaz Yelkenlileri Canlı Salınım & Süzülme!
    for (let si = 0; si < sailboatMeshes.length; si++) {
      const sb = sailboatMeshes[si];
      const ud = sb.userData;
      ud.baseX += ud.dir * ud.speed * dt;
      if (ud.baseX > 310) ud.dir = -1;
      if (ud.baseX < -310) ud.dir = 1;
      sb.position.set(ud.baseX, Math.sin(nowMs * 0.0028 + ud.phase) * 0.14, ud.baseZ + Math.cos(nowMs * 0.0012 + ud.phase) * 1.8);
      sb.rotation.y = ud.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      sb.rotation.z = Math.sin(nowMs * 0.0024 + ud.phase) * 0.06;
    }

    // v39.0 — CANLI RAKİP KAYA PETROL ARAÇLARI + SOKAK VATANDAŞLARI + YAKINLIK TÜRKÇE KONUŞMA
    if (window.RealismV39 && window.RealismV39.get3DEntities) {
      const r39 = window.RealismV39.get3DEntities(data);
      if (r39.vehicles) {
        for (let vi = 0; vi < r39.vehicles.length; vi++) {
          const rv = r39.vehicles[vi];
          vehList.push(Object.assign({ uid: rv.uid || ("rival_" + vi) }, rv));
        }
      }
      if (r39.chars) {
        for (let ci = 0; ci < r39.chars.length; ci++) charList.push(r39.chars[ci]);
      }
      if (r39.labels) {
        for (let li = 0; li < r39.labels.length; li++) overlayLabels.push(r39.labels[li]);
      }
      if (r39.floats) {
        for (let fi = 0; fi < r39.floats.length; fi++) floats.push(r39.floats[fi]);
      }
    }

    // v43.0 — YAŞAYAN ŞEHİR HALKI, MAHALLE KONUTLARI, KİRA/ARIZA BALONLARI, RİNG HATTI & SEMAVER ADASI!
    if (window.CityLifeV43 && window.CityLifeV43.get3DRenderState && data) {
      const s43 = window.CityLifeV43.get3DRenderState(data);
      if (s43.homesSig !== lastV43HomesSig) {
        lastV43HomesSig = s43.homesSig;
        rebuildNeighborhoodV43(s43.homes, s43.ringUnlocked);
      }
      if (neighborhoodV43Group) neighborhoodV43Group.visible = !isBirdseye;

      if (!isBirdseye) {
        // 1) Semaver & Hava-Su İkram Adası Rozeti + Meydancı Dursun Usta
        if (stationNear && !isSkyOverview) {
          if (!s43.samovarUnlocked) {
            overlayLabels.push({
              wx: s43.samovarWorld.wx,
              wz: s43.samovarWorld.wz,
              h: 2.1,
              text: "🔒 Hava-Su & Semaver (2.400₺)",
              bg: "rgba(15, 23, 42, 0.85)",
              brd: "#34d399"
            });
          } else if (s43.samovarReady && !s43.dursunHired) {
            overlayLabels.push({
              wx: s43.samovarWorld.wx,
              wz: s43.samovarWorld.wz,
              h: 3.4,
              text: "🫖 ÇAY & HAVA İKRAM ET!",
              bg: "rgba(180, 83, 9, 0.94)",
              brd: "#fde047",
              major: true
            });
          } else if (s43.samovarBuffActive) {
            overlayLabels.push({
              wx: s43.samovarWorld.wx,
              wz: s43.samovarWorld.wz,
              h: 3.2,
              text: "🫖 Semaver Bereketi (+%24 Akın)",
              bg: "rgba(6, 95, 70, 0.9)",
              brd: "#6ee7b7"
            });
          }
          if (s43.dursunHired) {
            charList.push({
              wx: s43.samovarWorld.wx + 0.9,
              wz: s43.samovarWorld.wz + 0.9,
              shirt: "#b45309",
              hat: "#78350f",
              moving: false,
              isDog: false
            });
          }
        }

        // 2) Mahalle Kira Sandığı & Komşu Arıza Balonları
        if (s43.faultCluster) {
          overlayLabels.push({
            wx: s43.faultCluster.wx,
            wz: s43.faultCluster.wz,
            h: 8.6,
            text: "🔧 ARIZA ONAR! (+Bahşiş & Mutluluk)",
            bg: "rgba(185, 28, 28, 0.94)",
            brd: "#fde047",
            major: true
          });
        } else if (s43.rentCluster) {
          overlayLabels.push({
            wx: s43.rentCluster.wx,
            wz: s43.rentCluster.wz,
            h: 8.4,
            text: `💵 KİRA TOPLA (+${s43.rentPot.toLocaleString("tr-TR")}₺)!`,
            bg: "rgba(5, 150, 105, 0.94)",
            brd: "#fde047",
            major: true
          });
        }

        // 3) Mahalle Ring Minibüsü & Durakta Bekleyen Vatandaşlar
        if (s43.ringUnlocked) {
          const rs = s43.ringShuttle;
          vehList.push({
            uid: "v43_ring_bus_mesh",
            wx: rs.wx,
            wz: rs.wz,
            angle: rs.dir > 0 ? Math.PI / 2 : -Math.PI / 2,
            color: "#06b6d4",
            shape: "dolmus"
          });
          if (rs.waitingCount >= 4 && Math.hypot(-136 - curLookAt.x, -96.5 - curLookAt.z) < 145) {
            overlayLabels.push({
              wx: -136,
              wz: -96.5,
              h: 4.2,
              text: `🚐 RİNG HAZIR (${rs.waitingCount} Yolcu) • DOKUN!`,
              bg: "rgba(8, 145, 178, 0.94)",
              brd: "#fde047",
              major: true
            });
          }
          for (let qi = 0; qi < Math.min(4, rs.waitingCount); qi++) {
            charList.push({
              wx: -137.4 + qi * 0.95,
              wz: -96.2,
              shirt: ["#38bdf8", "#f59e0b", "#22c55e", "#ec4899"][qi % 4],
              hat: "#1e293b",
              moving: false,
              isDog: false
            });
          }
        }

        // 4) Mahalle Sokaklarında Yürüyen Şehir Halkı + Site Müdürü Hüseyin
        if (v43Citizens.length === 0) {
          const cols = ["#38bdf8", "#ef4444", "#22c55e", "#f59e0b", "#ec4899", "#a855f7", "#14b8a6", "#fb923c"];
          const routes = [
            { fixed: -105.6, min: -156, max: -126, spd: 2.5 },
            { fixed: -105.6, min: 126, max: 156, spd: 2.5 },
            { fixed: 4.55, min: -175, max: 175, spd: 3.1 },
            { fixed: 69.8, min: -170, max: 170, spd: 2.9 }
          ];
          for (let ci = 0; ci < 20; ci++) {
            const rt = routes[ci % routes.length];
            v43Citizens.push({
              fixed: rt.fixed,
              min: rt.min,
              max: rt.max,
              pos: rt.min + ((ci * 0.31) % 1) * (rt.max - rt.min),
              dir: ci % 2 === 0 ? 1 : -1,
              spd: rt.spd,
              shirt: cols[ci % cols.length]
            });
          }
        }
        const maxPopVis = Math.min(v43Citizens.length, Math.max(8, Math.floor((s43.popStats.visiblePedestrians || 16) * 0.6)));
        let visCnt = 0;
        for (let pi = 0; pi < v43Citizens.length; pi++) {
          const p = v43Citizens[pi];
          p.pos += p.dir * p.spd * dt;
          if (p.pos > p.max) { p.pos = p.max; p.dir = -1; }
          if (p.pos < p.min) { p.pos = p.min; p.dir = 1; }
          if (visCnt < maxPopVis && Math.hypot(p.pos - curLookAt.x, p.fixed - curLookAt.z) < 145) {
            visCnt++;
            charList.push({
              wx: p.pos,
              wz: p.fixed,
              shirt: p.shirt,
              hat: "#1e293b",
              moving: true,
              isDog: false
            });
          }
        }
        if (s43.siteManagerHired && Math.hypot(-141 - curLookAt.x, -108 - curLookAt.z) < 140) {
          charList.push({ wx: -139 + Math.sin(nowMs * 0.0012) * 8, wz: -105.6, shirt: "#0f172a", hat: "#eab308", moving: true, isDog: false });
        }
      }

      if (s43.floats) {
        for (let fi = 0; fi < s43.floats.length; fi++) floats.push(s43.floats[fi]);
      }
    }

    // v42.2 — KARARLI KİMLİKLİ (UID) 3B ARAÇ HAVUZU: Her araç doğumundan çıkışına kadar AYNI 3B modeli kullanır (Sıfır Renk/Mesh Kayması, Sıfır Yanıp Sönme!)
    vehRenderFrame++;
    const isNightVeh = n > 0.22 && !isBirdseye;
    for (let i = 0; i < vehList.length; i++) {
      const v = vehList[i];
      deflectVehicleAroundRoundabouts(v);
      const sh = v.shape || "sedan";
      const uid = v.uid || ("anon_" + sh + "_" + i);

      let entry = vehicleByUid.get(uid);
      if (entry && entry.shape !== sh) {
        // Şekil değiştiyse eski modeli havuza iade et
        entry.mesh.visible = false;
        if (!vehiclePools[entry.shape]) vehiclePools[entry.shape] = [];
        vehiclePools[entry.shape].push(entry.mesh);
        vehicleByUid.delete(uid);
        entry = null;
      }
      if (!entry) {
        if (!vehiclePools[sh]) vehiclePools[sh] = [];
        let mesh = vehiclePools[sh].pop();
        if (!mesh) {
          mesh = createVehicle3D(v.color, sh);
          dynamicGroup.add(mesh);
        }
        entry = { shape: sh, mesh, seenFrame: vehRenderFrame };
        vehicleByUid.set(uid, entry);
      } else {
        entry.seenFrame = vehRenderFrame;
      }

      const mesh = entry.mesh;
      if (mesh.userData.color !== v.color) {
        mesh.userData.color = v.color;
        if (mesh.userData.bodyMat) mesh.userData.bodyMat.color.set(v.color || "#ef4444");
        if (mesh.userData.roofMat) mesh.userData.roofMat.color.set(v.color || "#ef4444");
        if (mesh.userData.policeBar) mesh.userData.policeBar.visible = v.color === "#1e3a8a";
      }
      if (mesh.userData.taxiSign) {
        mesh.userData.taxiSign.visible = sh === "taxi" || (sh === "sedan" && v.color === "#facc15");
      }
      mesh.visible = true;
      mesh.position.set(v.wx, 0.13, v.wz);
      mesh.rotation.y = -v.angle;
      if (mesh.userData.headlightBeam) {
        mesh.userData.headlightBeam.visible = isNightVeh;
      }
      if (typeof mesh.userData.update === "function") {
        mesh.userData.update(dt, nowSec, isNightVeh);
      }
    }
    vehicleByUid.forEach((entry, uid) => {
      if (entry.seenFrame !== vehRenderFrame) {
        entry.mesh.visible = false;
        if (!vehiclePools[entry.shape]) vehiclePools[entry.shape] = [];
        vehiclePools[entry.shape].push(entry.mesh);
        vehicleByUid.delete(uid);
      }
    });

    // Canlı 3D Yakıt / EV / LPG Dolum Hortumları
    const activeFueling = [];
    if (stationNear && !isSkyOverview) {
      stMeta.cars.forEach((c) => {
        if (c.state === "fueling" && c.pumpIdx >= 0 && stMeta.PUMPS[c.pumpIdx]) {
          activeFueling.push({ px: stMeta.PUMPS[c.pumpIdx].x, py: stMeta.PUMPS[c.pumpIdx].y, car: c });
        } else if (c.state === "charging" && stMeta.EV_POS) {
          activeFueling.push({ px: stMeta.EV_POS.x + 14, py: stMeta.EV_POS.y + 48, car: c });
        } else if (c.state === "lpg_filling" && stMeta.LPG_POS) {
          activeFueling.push({ px: stMeta.LPG_POS.x, py: stMeta.LPG_POS.y, car: c });
        }
      });
    }
    while (fuelHoseMeshes.length < activeFueling.length) {
      const hm = new THREE.Mesh(
        getCylGeo(0.08, 0.08, 1, 6),
        getMat("#22c55e", { emissive: "#16a34a", emInt: 0.75, shadow: false })
      );
      dynamicGroup.add(hm);
      fuelHoseMeshes.push(hm);
    }
    for (let hi = 0; hi < fuelHoseMeshes.length; hi++) {
      const hm = fuelHoseMeshes[hi];
      if (hi < activeFueling.length) {
        const { px, py, car } = activeFueling[hi];
        _tmpP1.set(stL.ox + to3DX(px), 1.35, stL.oz + to3DZ(py));
        _tmpP2.set(stL.ox + to3DX(car.x), 0.92, stL.oz + to3DZ(car.y));
        const distH = _tmpP1.distanceTo(_tmpP2);
        hm.visible = distH > 0.2 && distH < 10;
        if (hm.visible) {
          hm.position.copy(_tmpP1).add(_tmpP2).multiplyScalar(0.5);
          hm.scale.set(1, distH, 1);
          hm.quaternion.setFromUnitVectors(_tmpUpVec, _tmpP2.sub(_tmpP1).normalize());
        }
      } else {
        hm.visible = false;
      }
    }

    // v27.0 SIFIR TAHSİSLİ KARAKTER HAVUZU (İnsan & Köpek Ayrı Havuzlarda!)
    const walkT = nowMs * 0.015;
    let humanUsed = 0;
    let dogUsed = 0;
    for (let i = 0; i < charList.length; i++) {
      const c = charList[i];
      let mesh;
      if (c.isDog) {
        mesh = dogCharPool[dogUsed];
        if (!mesh) {
          mesh = createCharacter3D("", "", true);
          dynamicGroup.add(mesh);
          dogCharPool.push(mesh);
        }
        dogUsed++;
      } else {
        mesh = humanCharPool[humanUsed];
        if (!mesh) {
          mesh = createCharacter3D(c.shirt || "#38bdf8", c.hat || "#1e293b", false);
          dynamicGroup.add(mesh);
          humanCharPool.push(mesh);
        }
        humanUsed++;
        const sCol = c.shirt || "#38bdf8";
        const hCol = c.hat || "#1e293b";
        if (mesh.userData.shirtCol !== sCol) {
          mesh.userData.shirtCol = sCol;
          mesh.userData.shirtMat.color.set(sCol);
        }
        if (mesh.userData.hatCol !== hCol) {
          mesh.userData.hatCol = hCol;
          mesh.userData.hatMat.color.set(hCol);
        }
      }
      mesh.visible = true;
      const bob = c.moving ? Math.abs(Math.sin(walkT + i)) * 0.14 : 0;
      mesh.position.set(c.wx, 0.08 + bob, c.wz);
      if (mesh.userData.legL) {
        const sw = c.moving ? Math.sin(walkT + i) * 0.58 : 0;
        mesh.userData.legL.rotation.x = sw;
        mesh.userData.legR.rotation.x = -sw;
        if (mesh.userData.armL) {
          mesh.userData.armL.rotation.x = -sw * 0.85;
          mesh.userData.armR.rotation.x = sw * 0.85;
        }
      }
      if (mesh.userData.tail) {
        mesh.userData.tail.rotation.z = Math.sin(walkT * 1.8) * 0.55;
      }
    }
    for (let hi = humanUsed; hi < humanCharPool.length; hi++) humanCharPool[hi].visible = false;
    for (let di = dogUsed; di < dogCharPool.length; di++) dogCharPool[di].visible = false;

    // Helikopter & Hava Efektleri
    if (window.HoldingV16 && window.HoldingV16.get3DState) {
      const v16s = window.HoldingV16.get3DState();
      if (v16s.heliFly && v16s.heliFly.active) {
        if (!heliMesh) {
          heliMesh = createHelicopter3D();
          scene.add(heliMesh);
        }
        heliMesh.visible = true;
        heliMesh.position.set(curLookAt.x + to3DX(v16s.heliFly.x), 17.5, curLookAt.z + to3DZ(v16s.heliFly.y));
        heliMesh.rotation.y = -Math.PI * 0.4;
        if (heliMesh.userData.rotorPivot) heliMesh.userData.rotorPivot.rotation.y = v16s.heliFly.rotor;
      } else if (heliMesh) {
        heliMesh.visible = false;
      }

      const particles = v16s.snowFlakes.length > 0 ? v16s.snowFlakes : v16s.confettiBits;
      const isSnow = v16s.snowFlakes.length > 0;
      while (weatherMeshes.length < particles.length) {
        const pm = new THREE.Mesh(
          getBoxGeo(0.3, 0.14, 0.3),
          getMat("#ffffff", { emissive: "#e0f2fe", emInt: 0.7, shadow: false })
        );
        weatherGroup.add(pm);
        weatherMeshes.push(pm);
      }
      for (let i = 0; i < weatherMeshes.length; i++) {
        if (i < particles.length) {
          const p = particles[i];
          const pm = weatherMeshes[i];
          pm.visible = true;
          pm.position.set(curLookAt.x + to3DX(p.x) * 1.5, 26 - (p.y / 620) * 25, curLookAt.z + to3DZ((p.y * 0.9 + i * 17) % 600) * 1.5);
          if (!isSnow && p.col) pm.material = getMat(p.col, { emissive: p.col, emInt: 0.6, shadow: false });
          else if (isSnow) pm.material = getMat("#ffffff", { emissive: "#bae6fd", emInt: 0.7, shadow: false });
          pm.rotation.y += 0.08;
        } else {
          weatherMeshes[i].visible = false;
        }
      }
    }

    // v43.0 — Sıfır Tahsisli 3B Altın Para, Kıvılcım ve Oto Yıkama Köpüğü Efektleri!
    let washingPos = null;
    if (stationNear && !isSkyOverview && stMeta && stMeta.cars) {
      for (let wi = 0; wi < stMeta.cars.length; wi++) {
        const wc = stMeta.cars[wi];
        if (wc.state === "washing") {
          washingPos = { wx: stL.ox + to3DX(wc.x), wz: stL.oz + to3DZ(wc.y) };
          break;
        }
      }
    }
    stepVfxPools3D(dt, washingPos, isBirdseye);

    shadowFrameTick++;
    if (perfMode !== "smooth" && sunLight.castShadow && shadowFrameTick % 4 === 0) {
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);

    // Ekran Üstü Net 2D Etiketler, Konuşma Balonları & Kazanç Yazıları (v43.6 — Akıcı modda 30Hz çizim = %50 daha az Android WebView CPU!)
    if (overlayCtx && overlayCanvas && (perfMode !== "smooth" || shadowFrameTick % 2 === 0)) {
      const dpr = getOverlayDpr();
      const cw = overlayCanvas.width / dpr;
      const ch = overlayCanvas.height / dpr;
      overlayCtx.save();
      overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      overlayCtx.clearRect(0, 0, cw, ch);

      const lblFont = isBirdseye ? "900 9.5px sans-serif" : isSkyOverview ? "900 9px sans-serif" : "900 9.8px sans-serif";
      const measureCached = (fontStr, txt) => {
        const k = fontStr + "|" + txt;
        let w = textWidthCache.get(k);
        if (w === undefined) {
          if (textWidthCache.size > 500) textWidthCache.clear();
          w = overlayCtx.measureText(txt).width;
          textWidthCache.set(k, w);
        }
        return w;
      };

      const placedPills = [];
      overlayLabels.forEach((lbl) => {
        if (isBirdseye && !lbl.provinceMajor) return;
        if (!isBirdseye && isSkyOverview && !lbl.major) return;
        const sc = worldPosToScreen(lbl.wx, lbl.h || 3, lbl.wz, cw, ch);
        if (!sc.visible || sc.x < 4 || sc.x > cw - 4 || sc.y < 42 || sc.y > ch - 22) return;

        if (lbl.pct !== undefined) {
          const bx = Math.max(26, Math.min(cw - 26, sc.x));
          overlayCtx.fillStyle = "rgba(9, 13, 26, 0.9)";
          overlayCtx.strokeStyle = lbl.barCol || "#4ade80";
          overlayCtx.lineWidth = 1.3;
          overlayCtx.beginPath();
          overlayCtx.roundRect(bx - 23, sc.y - 4.5, 46, 8.4, 4);
          overlayCtx.fill();
          overlayCtx.stroke();
          overlayCtx.fillStyle = lbl.barCol || "#4ade80";
          overlayCtx.fillRect(bx - 21, sc.y - 2.8, 42 * Math.max(0.03, lbl.pct), 5);
        } else {
          let activeFont = lblFont;
          overlayCtx.font = activeFont;
          let dy = Math.max(46, Math.min(ch - 24, sc.y));
          const minL = dy > ch - 145 ? 48 : 6;
          const maxR = dy > 110 && dy < 438 ? cw - 56 : cw - 6;
          const availW = Math.max(72, maxR - minL);
          let rawW = measureCached(activeFont, lbl.text);
          if (rawW + 12 > availW) {
            activeFont = "900 8.3px sans-serif";
            overlayCtx.font = activeFont;
            rawW = measureCached(activeFont, lbl.text);
          }
          const tw = Math.min(availW, rawW + 12);
          const dx = Math.max(minL + tw / 2, Math.min(maxR - tw / 2, sc.x));

          // Üst üste binen etiketleri dikeyde otomatik ayır!
          let collides = false;
          const tryOffsets = [0, -21, 21, -42];
          let resolvedY = dy;
          for (let oi = 0; oi < tryOffsets.length; oi++) {
            const candY = dy + tryOffsets[oi];
            if (candY < 44 || candY > ch - 22) { collides = true; continue; }
            collides = false;
            for (let pi = 0; pi < placedPills.length; pi++) {
              const p = placedPills[pi];
              if (Math.abs(candY - p.y) < 19.5 && dx - tw / 2 < p.x2 + 4 && dx + tw / 2 > p.x1 - 4) {
                collides = true;
                break;
              }
            }
            if (!collides) { resolvedY = candY; break; }
          }
          if (collides && !lbl.provinceMajor) return;
          dy = resolvedY;
          placedPills.push({ x1: dx - tw / 2, x2: dx + tw / 2, y: dy });

          overlayCtx.fillStyle = lbl.bg || "rgba(9, 13, 26, 0.88)";
          overlayCtx.strokeStyle = lbl.brd || "#facc15";
          overlayCtx.lineWidth = 1.5;
          overlayCtx.beginPath();
          overlayCtx.roundRect(dx - tw / 2, dy - 9.5, tw, 18.5, 999);
          overlayCtx.fill();
          overlayCtx.stroke();
          overlayCtx.fillStyle = "#ffffff";
          overlayCtx.textAlign = "center";
          overlayCtx.fillText(lbl.text, dx, dy + 2.5, tw - 10);
        }
      });

      floats.forEach((ft) => {
        const sc = worldPosToScreen(ft.wx, 4.5 + (1.6 - Math.min(1.6, ft.life)) * 2.8, ft.wz, cw, ch);
        if (!sc.visible || sc.x < -40 || sc.x > cw + 40 || sc.y < 14 || sc.y > ch - 14) return;
        const prettyTxt = String(ft.text || "").replace(/(\d{4,})(?=\s*₺)/g, (m) => Number(m).toLocaleString("tr-TR"));
        overlayCtx.globalAlpha = Math.max(0, Math.min(1, ft.life));
        const fltFont = "900 11.8px sans-serif";
        overlayCtx.font = fltFont;
        const maxFloatW = Math.max(80, cw - 16);
        const halfW = Math.min(maxFloatW, measureCached(fltFont, prettyTxt)) * 0.5;
        const fx = Math.max(halfW + 8, Math.min(cw - halfW - 8, sc.x));
        overlayCtx.textAlign = "center";
        overlayCtx.strokeStyle = "#050811";
        overlayCtx.lineWidth = 3.4;
        overlayCtx.strokeText(prettyTxt, fx, sc.y, maxFloatW);
        overlayCtx.fillStyle = ft.color || "#4ade80";
        overlayCtx.fillText(prettyTxt, fx, sc.y, maxFloatW);
        overlayCtx.globalAlpha = 1;
      });

      if (v23Render && v23Render.bossDrive && v23Render.bossDrive.hornFlash > 0) {
        const hSc = worldPosToScreen(v23Render.bossDrive.wx, 1.0, v23Render.bossDrive.wz, cw, ch);
        if (hSc.visible) {
          const prog = 1 - v23Render.bossDrive.hornFlash / 0.85;
          overlayCtx.strokeStyle = `rgba(253, 224, 71, ${Math.max(0, 1 - prog)})`;
          overlayCtx.lineWidth = 3.2;
          overlayCtx.beginPath();
          overlayCtx.arc(hSc.x, hSc.y, 18 + prog * 56, 0, Math.PI * 2);
          overlayCtx.stroke();
        }
      }

      overlayCtx.restore();
    }
  }

  function getPerfStats() {
    if (!renderer || !renderer.info) return null;
    return {
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      perfMode,
      dpr: getActiveDpr(),
      overlayDpr: getOverlayDpr()
    };
  }

  return {
    init,
    isReady() { return ready; },
    handleResize,
    setPerformanceMode,
    getPerformanceMode,
    getPerfStats,
    getCameraState,
    screenToLogical,
    screenToWorldHit,
    worldToScreen,
    zoomBy,
    zoomByFactor,
    panBy,
    panByScreen,
    rotateBy,
    tiltBy,
    focusLand,
    focusDistrict,
    focusWorldPoint,
    enterProvinceBirdseyeMode,
    isBirdseyeMode,
    followWorldPos,
    getFocusedLand,
    rotate90,
    resetCamera,
    setStreetViewMode,
    setInteriorRoom,
    getActiveInteriorRoom: () => activeInteriorRoom,
    cycleAngle,
    renderFrame
  };
})();
