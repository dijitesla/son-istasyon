// Şehir Patronu v34.0 — 82 Özel 3B Model Paketi (50 Araç + 32 Bina, Tamamı 52 Plakalı & Türkçe Tabelalı!)
(function (global) {
  const SP = global.SP3D;
  if (!SP) return;
  const ITEMS = [
  {
    "id": "arac_01",
    "isVehicle": true,
    "meta": {
      "name": "Şehir Sedan Otomobil",
      "category": "Araçlar",
      "group": "Temel Araçlar",
      "number": 1
    },
    "spec": {
      "kind": "sedan",
      "color": 2450411,
      "plate": "52 SP 0001",
      "allowRecolor": true
    }
  },
  {
    "id": "arac_02",
    "isVehicle": true,
    "meta": {
      "name": "Sarı Ticari Taksi",
      "category": "Araçlar",
      "group": "Temel Araçlar",
      "number": 2
    },
    "spec": {
      "kind": "sedan",
      "color": 16436245,
      "plate": "52 T 0002",
      "taxiSign": true,
      "sideText": "ŞEHİR TAKSİ",
      "sideBg": "#facc15",
      "sideFg": "#111827",
      "sideY": 0.78
    }
  },
  {
    "id": "arac_03",
    "isVehicle": true,
    "meta": {
      "name": "Polis Devriye Aracı",
      "category": "Araçlar",
      "group": "Acil & Belediye",
      "number": 3
    },
    "spec": {
      "kind": "sedan",
      "color": 16317180,
      "secondaryColor": 1920728,
      "plate": "52 A 0155",
      "lightbar": [
        15680580,
        3900150
      ],
      "sideText": "POLİS • 112",
      "sideBg": "#1d4ed8",
      "sideFg": "#ffffff",
      "sideY": 0.78
    }
  },
  {
    "id": "arac_04",
    "isVehicle": true,
    "meta": {
      "name": "112 Acil Ambulans",
      "category": "Araçlar",
      "group": "Acil & Belediye",
      "number": 4
    },
    "spec": {
      "kind": "van",
      "color": 16317180,
      "length": 5.2,
      "width": 2.05,
      "lowerH": 0.95,
      "winH": 0.82,
      "plate": "52 AC 0112",
      "lightbar": [
        3900150,
        3900150
      ],
      "lightbarY": 2.36,
      "lightbarZ": -1.2,
      "sideText": "112 ACİL AMBULANS",
      "sideBg": "#dc2626",
      "sideFg": "#ffffff",
      "sideY": 1.25
    }
  },
  {
    "id": "arac_05",
    "isVehicle": true,
    "meta": {
      "name": "İtfaiye Arazözü",
      "category": "Araçlar",
      "group": "Acil & Belediye",
      "number": 5
    },
    "spec": {
      "kind": "firetruck",
      "color": 14427686,
      "cabColor": 14427686,
      "length": 6.8,
      "width": 2.25,
      "wheelR": 0.44,
      "plate": "52 IT 0110",
      "lightbar": [
        15680580,
        15680580
      ],
      "lightbarY": 2.28,
      "lightbarZ": -2.2,
      "sideText": "İTFAİYE • 110",
      "sideBg": "#991b1b",
      "sideFg": "#ffffff",
      "sideY": 1.35,
      "sideZ": 0.8
    }
  },
  {
    "id": "arac_06",
    "isVehicle": true,
    "meta": {
      "name": "Belediye Halk Otobüsü",
      "category": "Araçlar",
      "group": "Acil & Belediye",
      "number": 6
    },
    "spec": {
      "kind": "bus",
      "color": 165063,
      "length": 8.6,
      "width": 2.35,
      "wheelR": 0.44,
      "lowerH": 0.98,
      "winH": 1.02,
      "plate": "52 BB 0006",
      "ledText": "MERKEZ • SAHİL • AVM",
      "sideText": "ŞEHİR BELEDİYESİ",
      "sideBg": "#0369a1",
      "sideFg": "#ffffff",
      "sideY": 1.1
    }
  },
  {
    "id": "arac_07",
    "isVehicle": true,
    "meta": {
      "name": "Akaryakıt Tankeri",
      "category": "Araçlar",
      "group": "Ticari & Lojistik",
      "number": 7
    },
    "spec": {
      "kind": "tanker",
      "color": 16317180,
      "cabColor": 15680580,
      "bedColor": 14870768,
      "length": 7.6,
      "width": 2.3,
      "wheelR": 0.44,
      "axles": [
        -2.5,
        1.3,
        2.4
      ],
      "plate": "52 PT 0007",
      "sideText": "ŞEHİR PETROL",
      "sideBg": "#dc2626",
      "sideFg": "#fde047",
      "sideY": 1.5,
      "sideZ": 0.9
    }
  },
  {
    "id": "arac_08",
    "isVehicle": true,
    "meta": {
      "name": "Belediye Çöp Kamyonu",
      "category": "Araçlar",
      "group": "Acil & Belediye",
      "number": 8
    },
    "spec": {
      "kind": "garbage",
      "color": 16317180,
      "cabColor": 16317180,
      "bedColor": 1483594,
      "length": 6.9,
      "width": 2.25,
      "wheelR": 0.44,
      "plate": "52 BB 0008",
      "lightbar": [
        16096779,
        16096779
      ],
      "lightbarY": 2.28,
      "lightbarZ": -2.2,
      "sideText": "BELEDİYE TEMİZLİK",
      "sideBg": "#15803d",
      "sideFg": "#ffffff",
      "sideY": 1.45,
      "sideZ": 0.7
    }
  },
  {
    "id": "arac_09",
    "isVehicle": true,
    "meta": {
      "name": "Lüks Siyah Makam Arabası",
      "category": "Araçlar",
      "group": "Binek & Şehir",
      "number": 9
    },
    "spec": {
      "kind": "sedan",
      "color": 988970,
      "length": 4.95,
      "width": 2,
      "roughness": 0.14,
      "metalness": 0.75,
      "flags": true,
      "plate": "52 SP 0009"
    }
  },
  {
    "id": "arac_10",
    "isVehicle": true,
    "meta": {
      "name": "Kompakt Hatchback",
      "category": "Araçlar",
      "group": "Binek & Şehir",
      "number": 10
    },
    "spec": {
      "kind": "hatch",
      "color": 165063,
      "length": 3.95,
      "width": 1.84,
      "cabH": 0.68,
      "plate": "52 SP 0010",
      "allowRecolor": true
    }
  },
  {
    "id": "arac_11",
    "isVehicle": true,
    "meta": {
      "name": "Aile SUV",
      "category": "Araçlar",
      "group": "Binek & Şehir",
      "number": 11
    },
    "spec": {
      "kind": "suv",
      "color": 16054267,
      "length": 4.75,
      "width": 2.06,
      "wheelR": 0.42,
      "bodyH": 0.82,
      "cabH": 0.82,
      "plate": "52 SP 0011",
      "allowRecolor": true
    }
  },
  {
    "id": "arac_12",
    "isVehicle": true,
    "meta": {
      "name": "Spor Coupe",
      "category": "Araçlar",
      "group": "Binek & Şehir",
      "number": 12
    },
    "spec": {
      "kind": "coupe",
      "color": 16436245,
      "length": 4.45,
      "width": 1.98,
      "bodyH": 0.64,
      "cabH": 0.56,
      "spoiler": true,
      "seatColor": 14427686,
      "plate": "52 SP 0012",
      "allowRecolor": true
    }
  },
  {
    "id": "arac_13",
    "isVehicle": true,
    "meta": {
      "name": "Üstü Açık Cabrio",
      "category": "Araçlar",
      "group": "Binek & Şehir",
      "number": 13
    },
    "spec": {
      "kind": "cabrio",
      "color": 440020,
      "length": 4.42,
      "width": 1.94,
      "seatColor": 11825724,
      "plate": "52 SP 0013",
      "allowRecolor": true
    }
  },
  {
    "id": "arac_14",
    "isVehicle": true,
    "meta": {
      "name": "Elektrikli Şehir Otomobili",
      "category": "Araçlar",
      "group": "Binek & Şehir",
      "number": 14
    },
    "spec": {
      "kind": "hatch",
      "color": 1096065,
      "length": 3.9,
      "width": 1.84,
      "underGlow": 2282478,
      "plate": "52 SP 0014",
      "allowRecolor": true
    }
  },
  {
    "id": "arac_15",
    "isVehicle": true,
    "meta": {
      "name": "Klasik Retro Otomobil",
      "category": "Araçlar",
      "group": "Binek & Şehir",
      "number": 15
    },
    "spec": {
      "kind": "retro",
      "color": 8330525,
      "secondaryColor": 16708551,
      "length": 4.55,
      "width": 1.88,
      "seatColor": 9584654,
      "whitewall": true,
      "plate": "52 SP 0015",
      "allowRecolor": true
    }
  },
  {
    "id": "arac_16",
    "isVehicle": true,
    "meta": {
      "name": "Zabıta Aracı",
      "category": "Araçlar",
      "group": "Belediye & Hizmet",
      "number": 16
    },
    "spec": {
      "kind": "pickup",
      "color": 16317180,
      "cabColor": 16317180,
      "bedColor": 1059420,
      "length": 5.1,
      "width": 2.02,
      "plate": "52 ZB 0016",
      "lightbar": [
        15680580,
        3900150
      ],
      "lightbarY": 2.2,
      "lightbarZ": -1.1,
      "sideText": "BELEDİYE ZABITA",
      "sideBg": "#102a5c",
      "sideFg": "#ffffff",
      "sideY": 1.05
    }
  },
  {
    "id": "arac_17",
    "isVehicle": true,
    "meta": {
      "name": "Yol Süpürme Aracı",
      "category": "Araçlar",
      "group": "Belediye & Hizmet",
      "number": 17
    },
    "spec": {
      "kind": "sweeper",
      "color": 16347926,
      "cabColor": 16347926,
      "bedColor": 16317180,
      "length": 5.6,
      "width": 2.1,
      "wheelR": 0.4,
      "plate": "52 BB 0017",
      "lightbar": [
        16096779,
        16096779
      ],
      "lightbarY": 2.22,
      "lightbarZ": -1.6,
      "sideText": "TEMİZ ŞEHİR",
      "sideBg": "#ea580c",
      "sideFg": "#ffffff",
      "sideY": 1.35,
      "sideZ": 0.6
    }
  },
  {
    "id": "arac_18",
    "isVehicle": true,
    "meta": {
      "name": "Belediye Bakım Kamyoneti",
      "category": "Araçlar",
      "group": "Belediye & Hizmet",
      "number": 18
    },
    "spec": {
      "kind": "pickup",
      "color": 16317180,
      "cabColor": 16317180,
      "bedColor": 16436245,
      "length": 5.3,
      "width": 2.05,
      "cargoBoxes": true,
      "plate": "52 BB 0018",
      "lightbar": [
        16096779,
        16096779
      ],
      "lightbarY": 2.2,
      "lightbarZ": -1.2,
      "sideText": "FEN İŞLERİ",
      "sideBg": "#1e293b",
      "sideFg": "#facc15",
      "sideY": 1.05
    }
  },
  {
    "id": "arac_19",
    "isVehicle": true,
    "meta": {
      "name": "Cenaze Nakil Aracı",
      "category": "Araçlar",
      "group": "Belediye & Hizmet",
      "number": 19
    },
    "spec": {
      "kind": "van",
      "color": 16317180,
      "length": 5.4,
      "width": 2.02,
      "lowerH": 0.92,
      "winH": 0.78,
      "plate": "52 BB 0019",
      "sideText": "BELEDİYE CENAZE HİZMETİ",
      "sideBg": "#14532d",
      "sideFg": "#ffffff",
      "sideY": 1.2
    }
  },
  {
    "id": "arac_20",
    "isVehicle": true,
    "meta": {
      "name": "Sepetli Aydınlatma Kamyonu",
      "category": "Araçlar",
      "group": "Belediye & Hizmet",
      "number": 20
    },
    "spec": {
      "kind": "crane",
      "color": 16317180,
      "cabColor": 15357964,
      "length": 6.4,
      "width": 2.2,
      "wheelR": 0.42,
      "plate": "52 BB 0020",
      "lightbar": [
        16096779,
        16096779
      ],
      "lightbarY": 2.26,
      "lightbarZ": -2
    }
  },
  {
    "id": "arac_21",
    "isVehicle": true,
    "meta": {
      "name": "Park & Bahçe Sulama Tankeri",
      "category": "Araçlar",
      "group": "Belediye & Hizmet",
      "number": 21
    },
    "spec": {
      "kind": "tanker",
      "color": 1483594,
      "cabColor": 1483594,
      "bedColor": 165063,
      "length": 6.4,
      "width": 2.18,
      "wheelR": 0.42,
      "plate": "52 BB 0021",
      "lightbar": [
        16096779,
        16096779
      ],
      "lightbarY": 2.26,
      "lightbarZ": -2,
      "sideText": "PARKLAR VE BAHÇELER",
      "sideBg": "#15803d",
      "sideFg": "#ffffff",
      "sideY": 1.45,
      "sideZ": 0.8
    }
  },
  {
    "id": "arac_22",
    "isVehicle": true,
    "meta": {
      "name": "Kar Küreme & Tuzlama Kamyonu",
      "category": "Araçlar",
      "group": "Belediye & Hizmet",
      "number": 22
    },
    "spec": {
      "kind": "snowplow",
      "color": 15357964,
      "cabColor": 15357964,
      "bedColor": 6583435,
      "length": 6.6,
      "width": 2.26,
      "wheelR": 0.44,
      "plate": "52 BB 0022",
      "lightbar": [
        16096779,
        16096779
      ],
      "lightbarY": 2.28,
      "lightbarZ": -2.1,
      "sideText": "KARLA MÜCADELE",
      "sideBg": "#ea580c",
      "sideFg": "#ffffff",
      "sideY": 1.35,
      "sideZ": 0.8
    }
  },
  {
    "id": "arac_23",
    "isVehicle": true,
    "meta": {
      "name": "Kargo Minibüsü",
      "category": "Araçlar",
      "group": "Ticari & Lojistik",
      "number": 23
    },
    "spec": {
      "kind": "van",
      "color": 16317180,
      "length": 5.3,
      "width": 2.04,
      "lowerH": 0.95,
      "winH": 0.85,
      "plate": "52 KR 0023",
      "sideText": "ŞEHİR KARGO",
      "sideBg": "#ea580c",
      "sideFg": "#ffffff",
      "sideY": 1.25
    }
  },
  {
    "id": "arac_24",
    "isVehicle": true,
    "meta": {
      "name": "Açık Kasa Nakliye Kamyoneti",
      "category": "Araçlar",
      "group": "Ticari & Lojistik",
      "number": 24
    },
    "spec": {
      "kind": "flatbed",
      "color": 16317180,
      "cabColor": 1981066,
      "bedColor": 6583435,
      "length": 5.7,
      "width": 2.12,
      "cargoBoxes": true,
      "plate": "52 NK 0024"
    }
  },
  {
    "id": "arac_25",
    "isVehicle": true,
    "meta": {
      "name": "Oto Çekici (Kurtarıcı)",
      "category": "Araçlar",
      "group": "Ticari & Lojistik",
      "number": 25
    },
    "spec": {
      "kind": "tow",
      "color": 16436245,
      "cabColor": 16436245,
      "length": 6.4,
      "width": 2.2,
      "wheelR": 0.42,
      "plate": "52 CK 0025",
      "lightbar": [
        16096779,
        16096779
      ],
      "lightbarY": 2.26,
      "lightbarZ": -2
    }
  },
  {
    "id": "arac_26",
    "isVehicle": true,
    "meta": {
      "name": "Soğutuculu Gıda Aracı",
      "category": "Araçlar",
      "group": "Ticari & Lojistik",
      "number": 26
    },
    "spec": {
      "kind": "truck",
      "color": 16317180,
      "cabColor": 16317180,
      "bedColor": 14742270,
      "length": 6.2,
      "width": 2.2,
      "wheelR": 0.42,
      "plate": "52 GD 0026",
      "sideText": "TAZE GIDA • SOĞUK ZİNCİR",
      "sideBg": "#0284c7",
      "sideFg": "#ffffff",
      "sideY": 1.55,
      "sideZ": 0.8
    }
  },
  {
    "id": "arac_27",
    "isVehicle": true,
    "meta": {
      "name": "Beton Mikseri",
      "category": "Araçlar",
      "group": "Ticari & Lojistik",
      "number": 27
    },
    "spec": {
      "kind": "mixer",
      "color": 15357964,
      "cabColor": 15357964,
      "length": 7.2,
      "width": 2.3,
      "wheelR": 0.44,
      "axles": [
        -2.3,
        1.2,
        2.3
      ],
      "plate": "52 BM 0027",
      "lightbar": [
        16096779,
        16096779
      ],
      "lightbarY": 2.28,
      "lightbarZ": -2.3
    }
  },
  {
    "id": "arac_28",
    "isVehicle": true,
    "meta": {
      "name": "Uzun Yol Lojistik Tırı",
      "category": "Araçlar",
      "group": "Ticari & Lojistik",
      "number": 28
    },
    "spec": {
      "kind": "truck",
      "color": 1516884,
      "cabColor": 1516884,
      "bedColor": 16317180,
      "boxH": 2.2,
      "length": 9.6,
      "width": 2.4,
      "wheelR": 0.46,
      "axles": [
        -3.4,
        -0.5,
        2.2,
        3.4
      ],
      "plate": "52 TR 0028",
      "sideText": "ŞEHİR LOJİSTİK",
      "sideBg": "#172554",
      "sideFg": "#fde047",
      "sideY": 1.8,
      "sideZ": 1.1
    }
  },
  {
    "id": "arac_29",
    "isVehicle": true,
    "meta": {
      "name": "Konteyner Taşıyıcı Tır",
      "category": "Araçlar",
      "group": "Ticari & Lojistik",
      "number": 29
    },
    "spec": {
      "kind": "truck",
      "color": 940666,
      "cabColor": 14427686,
      "bedColor": 940666,
      "boxH": 2.15,
      "length": 9.4,
      "width": 2.4,
      "wheelR": 0.46,
      "axles": [
        -3.3,
        -0.4,
        2.1,
        3.3
      ],
      "plate": "52 KT 0029",
      "sideText": "TURK LINE KONTEYNER",
      "sideBg": "#0e5a7a",
      "sideFg": "#ffffff",
      "sideY": 1.75,
      "sideZ": 1
    }
  },
  {
    "id": "arac_30",
    "isVehicle": true,
    "meta": {
      "name": "Şehir İçi Dolmuş",
      "category": "Araçlar",
      "group": "Toplu Taşıma",
      "number": 30
    },
    "spec": {
      "kind": "van",
      "color": 16317180,
      "length": 5.6,
      "width": 2.08,
      "lowerH": 0.92,
      "winH": 0.9,
      "plate": "52 M 0030",
      "ledText": "MEYDAN • SAHİL",
      "sideText": "ŞEHİR İÇİ DOLMUŞ",
      "sideBg": "#0284c7",
      "sideFg": "#ffffff",
      "sideY": 1.15
    }
  },
  {
    "id": "arac_31",
    "isVehicle": true,
    "meta": {
      "name": "Okul Servisi",
      "category": "Araçlar",
      "group": "Toplu Taşıma",
      "number": 31
    },
    "spec": {
      "kind": "van",
      "color": 16436245,
      "length": 6,
      "width": 2.12,
      "lowerH": 0.95,
      "winH": 0.88,
      "plate": "52 S 0031",
      "ledText": "OKUL TAŞITI • DUR",
      "sideText": "OKUL TAŞITI",
      "sideBg": "#111827",
      "sideFg": "#facc15",
      "sideY": 1.18
    }
  },
  {
    "id": "arac_32",
    "isVehicle": true,
    "meta": {
      "name": "Şehirlerarası Otobüs",
      "category": "Araçlar",
      "group": "Toplu Taşıma",
      "number": 32
    },
    "spec": {
      "kind": "bus",
      "color": 992599,
      "length": 9.8,
      "width": 2.42,
      "wheelR": 0.46,
      "axles": [
        -3.3,
        1.8,
        3
      ],
      "lowerH": 1.05,
      "winH": 1.08,
      "plate": "52 TR 0032",
      "ledText": "ORDU • İSTANBUL",
      "sideText": "ŞEHİR TURİZM",
      "sideBg": "#0f2557",
      "sideFg": "#fbbf24",
      "sideY": 1.2
    }
  },
  {
    "id": "arac_33",
    "isVehicle": true,
    "meta": {
      "name": "VIP Transfer Minibüsü",
      "category": "Araçlar",
      "group": "Toplu Taşıma",
      "number": 33
    },
    "spec": {
      "kind": "van",
      "color": 987930,
      "length": 5.5,
      "width": 2.06,
      "lowerH": 0.9,
      "winH": 0.84,
      "seatColor": 15259838,
      "roughness": 0.16,
      "metalness": 0.65,
      "plate": "52 VP 0033"
    }
  },
  {
    "id": "arac_34",
    "isVehicle": true,
    "meta": {
      "name": "Üstü Açık Turist Otobüsü",
      "category": "Araçlar",
      "group": "Toplu Taşıma",
      "number": 34
    },
    "spec": {
      "kind": "doublebus",
      "color": 14427686,
      "length": 8.2,
      "width": 2.34,
      "wheelR": 0.44,
      "lowerH": 0.94,
      "winH": 0.95,
      "plate": "52 GT 0034",
      "ledText": "ŞEHİR TURU • GEZİ",
      "sideText": "ŞEHİR TURU",
      "sideBg": "#991b1b",
      "sideFg": "#fde047",
      "sideY": 1.1
    }
  },
  {
    "id": "arac_35",
    "isVehicle": true,
    "meta": {
      "name": "Havalimanı Ring Otobüsü",
      "category": "Araçlar",
      "group": "Toplu Taşıma",
      "number": 35
    },
    "spec": {
      "kind": "bus",
      "color": 16317180,
      "length": 8.4,
      "width": 2.34,
      "wheelR": 0.44,
      "lowerH": 0.96,
      "winH": 1,
      "plate": "52 HV 0035",
      "ledText": "HAVALİMANI EKSPRES",
      "sideText": "HAVALİMANI RİNG",
      "sideBg": "#f97316",
      "sideFg": "#ffffff",
      "sideY": 1.15
    }
  },
  {
    "id": "arac_36",
    "isVehicle": true,
    "meta": {
      "name": "Personel Servis Midibüsü",
      "category": "Araçlar",
      "group": "Toplu Taşıma",
      "number": 36
    },
    "spec": {
      "kind": "bus",
      "color": 13358561,
      "length": 6.8,
      "width": 2.18,
      "wheelR": 0.4,
      "lowerH": 0.92,
      "winH": 0.92,
      "plate": "52 P 0036",
      "ledText": "PERSONEL SERVİSİ",
      "sideText": "PERSONEL SERVİSİ",
      "sideBg": "#1e3a8a",
      "sideFg": "#ffffff",
      "sideY": 1.15
    }
  },
  {
    "id": "arac_37",
    "isVehicle": true,
    "meta": {
      "name": "Zırhlı Banka Aracı",
      "category": "Araçlar",
      "group": "Özel & Şantiye",
      "number": 37
    },
    "spec": {
      "kind": "truck",
      "color": 992586,
      "cabColor": 992586,
      "bedColor": 3359061,
      "boxH": 1.65,
      "length": 5.6,
      "width": 2.18,
      "wheelR": 0.42,
      "plate": "52 SB 0037",
      "lightbar": [
        15680580,
        3900150
      ],
      "lightbarY": 2.24,
      "lightbarZ": -1.5,
      "sideText": "ŞEHİR BANKASI ZIRHLI",
      "sideBg": "#0f254a",
      "sideFg": "#fbbf24",
      "sideY": 1.35,
      "sideZ": 0.7
    }
  },
  {
    "id": "arac_38",
    "isVehicle": true,
    "meta": {
      "name": "Damperli Hafriyat Kamyonu",
      "category": "Araçlar",
      "group": "Özel & Şantiye",
      "number": 38
    },
    "spec": {
      "kind": "dump",
      "color": 15357964,
      "cabColor": 15357964,
      "bedColor": 16436245,
      "length": 6.8,
      "width": 2.3,
      "wheelR": 0.46,
      "axles": [
        -2.1,
        1.2,
        2.3
      ],
      "plate": "52 IN 0038",
      "lightbar": [
        16096779,
        16096779
      ],
      "lightbarY": 2.3,
      "lightbarZ": -2.1
    }
  },
  {
    "id": "arac_39",
    "isVehicle": true,
    "meta": {
      "name": "Hızlı Kurye Motosikleti",
      "category": "Araçlar",
      "group": "Özel & Şantiye",
      "number": 39
    },
    "spec": {
      "kind": "motorcycle",
      "color": 14753096,
      "boxColor": 14753096,
      "plate": "52 KR 0039",
      "sideText": "HIZLI\nKURYE"
    }
  },
  {
    "id": "arac_40",
    "isVehicle": true,
    "meta": {
      "name": "4x4 Arazi Pikabı",
      "category": "Araçlar",
      "group": "Özel & Şantiye",
      "number": 40
    },
    "spec": {
      "kind": "pickup",
      "color": 1467700,
      "cabColor": 1467700,
      "bedColor": 1332013,
      "length": 5.2,
      "width": 2.08,
      "wheelR": 0.44,
      "groundClearance": 0.14,
      "plate": "52 PK 0040",
      "lightbar": [
        16707722,
        16707722
      ],
      "lightbarY": 2.3,
      "lightbarZ": -1,
      "allowRecolor": true
    }
  },
  {
    "id": "arac_41",
    "isVehicle": true,
    "meta": {
      "name": "Sokak Lezzetleri (Food Truck)",
      "category": "Araçlar",
      "group": "Özel & Şantiye",
      "number": 41
    },
    "spec": {
      "kind": "foodtruck",
      "color": 16708551,
      "length": 5.8,
      "width": 2.16,
      "lowerH": 0.95,
      "winH": 0.95,
      "plate": "52 FT 0041",
      "sideText": "KAHVE & BURGER",
      "sideBg": "#451a03",
      "sideFg": "#fde047",
      "sideY": 1.2
    }
  },
  {
    "id": "arac_42",
    "isVehicle": true,
    "meta": {
      "name": "TV Canlı Yayın Aracı",
      "category": "Araçlar",
      "group": "Özel & Şantiye",
      "number": 42
    },
    "spec": {
      "kind": "truck",
      "color": 16317180,
      "cabColor": 16317180,
      "bedColor": 16317180,
      "boxH": 1.75,
      "length": 6,
      "width": 2.16,
      "wheelR": 0.42,
      "satelliteDish": true,
      "plate": "52 TV 0042",
      "sideText": "ŞEHİR TV 360 CANLI",
      "sideBg": "#dc2626",
      "sideFg": "#ffffff",
      "sideY": 1.45,
      "sideZ": 0.7
    }
  },
  {
    "id": "arac_43",
    "isVehicle": true,
    "meta": {
      "name": "Kamp Karavanı",
      "category": "Araçlar",
      "group": "Özel & Şantiye",
      "number": 43
    },
    "spec": {
      "kind": "camper",
      "color": 16317180,
      "length": 6.4,
      "width": 2.22,
      "lowerH": 0.98,
      "winH": 0.92,
      "plate": "52 KV 0043",
      "sideText": "DOĞA KARAVAN",
      "sideBg": "#06b6d4",
      "sideFg": "#ffffff",
      "sideY": 1.2
    }
  },
  {
    "id": "arac_44",
    "isVehicle": true,
    "meta": {
      "name": "Lüks Uzun Limuzin",
      "category": "Araçlar",
      "group": "Lüks & Özel Seri",
      "number": 44
    },
    "spec": {
      "kind": "limo",
      "color": 724500,
      "length": 7.4,
      "width": 2.04,
      "roughness": 0.12,
      "metalness": 0.8,
      "seatColor": 16119284,
      "underGlow": 9647082,
      "plate": "52 VIP 044"
    }
  },
  {
    "id": "arac_45",
    "isVehicle": true,
    "meta": {
      "name": "Süper Spor Araba",
      "category": "Araçlar",
      "group": "Lüks & Özel Seri",
      "number": 45
    },
    "spec": {
      "kind": "supercar",
      "color": 16340758,
      "length": 4.65,
      "width": 2.12,
      "bodyH": 0.58,
      "cabH": 0.5,
      "roughness": 0.14,
      "metalness": 0.75,
      "seatColor": 14427686,
      "plate": "52 SP 045",
      "allowRecolor": true
    }
  },
  {
    "id": "arac_46",
    "isVehicle": true,
    "meta": {
      "name": "Lüks Arazi Jipi",
      "category": "Araçlar",
      "group": "Lüks & Özel Seri",
      "number": 46
    },
    "spec": {
      "kind": "suv",
      "color": 1133364,
      "length": 4.95,
      "width": 2.12,
      "wheelR": 0.44,
      "bodyH": 0.86,
      "cabH": 0.84,
      "roughness": 0.25,
      "metalness": 0.45,
      "seatColor": 10115884,
      "plate": "52 G 0046",
      "allowRecolor": true
    }
  },
  {
    "id": "arac_47",
    "isVehicle": true,
    "meta": {
      "name": "Üstü Açık Klasik",
      "category": "Araçlar",
      "group": "Lüks & Özel Seri",
      "number": 47
    },
    "spec": {
      "kind": "cabrio",
      "color": 3003583,
      "length": 4.75,
      "width": 1.96,
      "seatColor": 16708551,
      "roughness": 0.18,
      "metalness": 0.6,
      "whitewall": true,
      "plate": "52 KL 047",
      "allowRecolor": true
    }
  },
  {
    "id": "arac_48",
    "isVehicle": true,
    "meta": {
      "name": "Fütüristik Elektrikli SUV",
      "category": "Araçlar",
      "group": "Lüks & Özel Seri",
      "number": 48
    },
    "spec": {
      "kind": "suv",
      "color": 15265525,
      "length": 4.9,
      "width": 2.12,
      "wheelR": 0.44,
      "underGlow": 2282478,
      "roughness": 0.15,
      "metalness": 0.8,
      "plate": "52 EV 048",
      "allowRecolor": true
    }
  },
  {
    "id": "arac_49",
    "isVehicle": true,
    "meta": {
      "name": "Başkanlık Makam SUV",
      "category": "Araçlar",
      "group": "Lüks & Özel Seri",
      "number": 49
    },
    "spec": {
      "kind": "suv",
      "color": 726572,
      "length": 5.15,
      "width": 2.16,
      "wheelR": 0.44,
      "roughness": 0.12,
      "metalness": 0.85,
      "flags": true,
      "lightbar": [
        15680580,
        2450411
      ],
      "lightbarY": 2.18,
      "lightbarZ": -0.3,
      "plate": "52 BSK 49"
    }
  },
  {
    "id": "arac_50",
    "isVehicle": true,
    "meta": {
      "name": "Altın Kaplama Patron Özel",
      "category": "Araçlar",
      "group": "Lüks & Özel Seri",
      "number": 50
    },
    "spec": {
      "kind": "supercar",
      "color": 16106818,
      "secondaryColor": 1120295,
      "rimColor": 16436245,
      "length": 4.85,
      "width": 2.16,
      "bodyH": 0.6,
      "cabH": 0.52,
      "roughness": 0.12,
      "metalness": 0.95,
      "underGlow": 16436245,
      "seatColor": 8330525,
      "plate": "52 PATRON"
    }
  },
  {
    "id": "bina_01",
    "isVehicle": false,
    "meta": {
      "name": "Belediye Binası",
      "category": "Binalar",
      "group": "Ana Binalar",
      "number": 1
    },
    "spec": {
      "w": 13,
      "h": 8.5,
      "d": 9,
      "wallColor": 15590869,
      "accentColor": 8330525,
      "columns": true,
      "flag": true,
      "signText": "T.C. ŞEHİR PATRONU BELEDİYESİ",
      "signBg": "#0b1e44",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_02",
    "isVehicle": false,
    "meta": {
      "name": "Akaryakıt İstasyonu",
      "category": "Binalar",
      "group": "Ana Binalar",
      "number": 2
    },
    "spec": {
      "arch": "fuel",
      "wallColor": 16054267,
      "accentColor": 14427686,
      "stripColor": 16436245,
      "signText": "ŞEHİR PETROL • 7/24",
      "signBg": "#dc2626",
      "signFg": "#fde047",
      "signY": 4.95,
      "signZ": -4.65
    }
  },
  {
    "id": "bina_03",
    "isVehicle": false,
    "meta": {
      "name": "Parlak Oto Yıkama",
      "category": "Binalar",
      "group": "Ana Binalar",
      "number": 3
    },
    "spec": {
      "w": 11.5,
      "h": 4.8,
      "d": 7.2,
      "wallColor": 14742270,
      "accentColor": 165063,
      "washBrushes": true,
      "signText": "PARLAK OTO YIKAMA & DETAY",
      "signBg": "#09152b",
      "signFg": "#22d3ee"
    }
  },
  {
    "id": "bina_04",
    "isVehicle": false,
    "meta": {
      "name": "Şehir AVM",
      "category": "Binalar",
      "group": "Ana Binalar",
      "number": 4
    },
    "spec": {
      "w": 14.5,
      "h": 9.6,
      "d": 10,
      "wallColor": 15590354,
      "accentColor": 8266446,
      "signText": "ŞEHİR AVM • ALIŞVERİŞ MERKEZİ",
      "signBg": "#0a162e",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_05",
    "isVehicle": false,
    "meta": {
      "name": "Şehir Hastanesi",
      "category": "Binalar",
      "group": "Ana Binalar",
      "number": 5
    },
    "spec": {
      "w": 14,
      "h": 10.5,
      "d": 9.5,
      "wallColor": 16317180,
      "accentColor": 14427686,
      "helipad": true,
      "flag": true,
      "signText": "T.C. ŞEHİR HASTANESİ • 112 ACİL",
      "signBg": "#dc2626",
      "signFg": "#ffffff"
    }
  },
  {
    "id": "bina_06",
    "isVehicle": false,
    "meta": {
      "name": "Altın Sarayı Kuyumcu",
      "category": "Binalar",
      "group": "Ana Binalar",
      "number": 6
    },
    "spec": {
      "w": 9.5,
      "h": 5.6,
      "d": 7.5,
      "wallColor": 1448224,
      "accentColor": 15381256,
      "roofColor": 2040878,
      "signText": "ALTIN SARAYI KUYUMCULUK",
      "signBg": "#0a0d14",
      "signFg": "#facc15"
    }
  },
  {
    "id": "bina_07",
    "isVehicle": false,
    "meta": {
      "name": "Şehir Bankası",
      "category": "Binalar",
      "group": "Ana Binalar",
      "number": 7
    },
    "spec": {
      "w": 12.5,
      "h": 9.2,
      "d": 8.8,
      "wallColor": 14870768,
      "accentColor": 1256020,
      "columns": true,
      "flag": true,
      "signText": "ŞEHİR BANKASI • 7/24 ATM",
      "signBg": "#09152b",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_08",
    "isVehicle": false,
    "meta": {
      "name": "Grand Şehir Otel",
      "category": "Binalar",
      "group": "Ana Binalar",
      "number": 8
    },
    "spec": {
      "w": 13,
      "h": 13.5,
      "d": 9.2,
      "wallColor": 15787734,
      "accentColor": 7877903,
      "columns": true,
      "flag": true,
      "signText": "★★★★★ GRAND ŞEHİR OTEL",
      "signBg": "#2a121c",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_09",
    "isVehicle": false,
    "meta": {
      "name": "Emniyet Müdürlüğü",
      "category": "Binalar",
      "group": "Kamu & Eğitim",
      "number": 9
    },
    "spec": {
      "w": 12,
      "h": 8.2,
      "d": 8.5,
      "wallColor": 16054267,
      "accentColor": 798059,
      "flag": true,
      "signText": "T.C. EMNİYET MÜDÜRLÜĞÜ • 112",
      "signBg": "#0c2d6b",
      "signFg": "#ffffff"
    }
  },
  {
    "id": "bina_10",
    "isVehicle": false,
    "meta": {
      "name": "İtfaiye İstasyonu",
      "category": "Binalar",
      "group": "Kamu & Eğitim",
      "number": 10
    },
    "spec": {
      "w": 12.5,
      "h": 6.8,
      "d": 8.2,
      "wallColor": 16317180,
      "accentColor": 14427686,
      "chimney": true,
      "flag": true,
      "signText": "112 İTFAİYE İSTASYONU",
      "signBg": "#dc2626",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_11",
    "isVehicle": false,
    "meta": {
      "name": "Şehir Patronu Lisesi",
      "category": "Binalar",
      "group": "Kamu & Eğitim",
      "number": 11
    },
    "spec": {
      "w": 13.5,
      "h": 7.8,
      "d": 8.4,
      "wallColor": 16116694,
      "accentColor": 12736820,
      "flag": true,
      "signText": "ŞEHİR PATRONU LİSESİ",
      "signBg": "#7c2d12",
      "signFg": "#ffffff"
    }
  },
  {
    "id": "bina_12",
    "isVehicle": false,
    "meta": {
      "name": "Merkez Camii",
      "category": "Binalar",
      "group": "Kamu & Eğitim",
      "number": 12
    },
    "spec": {
      "arch": "mosque",
      "wallColor": 15919576,
      "accentColor": 4674921
    }
  },
  {
    "id": "bina_13",
    "isVehicle": false,
    "meta": {
      "name": "Şehirlerarası Otogar",
      "category": "Binalar",
      "group": "Kamu & Eğitim",
      "number": 13
    },
    "spec": {
      "w": 14.5,
      "h": 6.4,
      "d": 8.2,
      "wallColor": 14870768,
      "accentColor": 165063,
      "signText": "ŞEHİR OTOGARI • PERONLAR",
      "signBg": "#0c2340",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_14",
    "isVehicle": false,
    "meta": {
      "name": "Patron Plaza",
      "category": "Binalar",
      "group": "Kamu & Eğitim",
      "number": 14
    },
    "spec": {
      "w": 10.5,
      "h": 18.5,
      "d": 9.5,
      "wallColor": 1975859,
      "accentColor": 3718648,
      "helipad": true,
      "signText": "PATRON PLAZA",
      "signBg": "#0f172a",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_15",
    "isVehicle": false,
    "meta": {
      "name": "Şehir Süpermarketi",
      "category": "Binalar",
      "group": "Çarşı & Ticaret",
      "number": 15
    },
    "spec": {
      "w": 12.5,
      "h": 5.4,
      "d": 8.5,
      "wallColor": 16317180,
      "accentColor": 1483594,
      "signText": "ŞEHİR MARKET • TAZE & UCUZ",
      "signBg": "#16a34a",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_16",
    "isVehicle": false,
    "meta": {
      "name": "Patron Kafe & Restoran",
      "category": "Binalar",
      "group": "Çarşı & Ticaret",
      "number": 16
    },
    "spec": {
      "w": 10.5,
      "h": 5.2,
      "d": 7.5,
      "wallColor": 16708551,
      "accentColor": 7877903,
      "signText": "PATRON KAFE & RESTORAN",
      "signBg": "#1c1412",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_17",
    "isVehicle": false,
    "meta": {
      "name": "Altın Başak Fırın & Pastane",
      "category": "Binalar",
      "group": "Çarşı & Ticaret",
      "number": 17
    },
    "spec": {
      "w": 9.8,
      "h": 5,
      "d": 7.4,
      "wallColor": 16050904,
      "accentColor": 14251782,
      "chimney": true,
      "signText": "ALTIN BAŞAK FIRIN & PASTANE",
      "signBg": "#451a03",
      "signFg": "#fef08a"
    }
  },
  {
    "id": "bina_18",
    "isVehicle": false,
    "meta": {
      "name": "Nöbetçi Eczane",
      "category": "Binalar",
      "group": "Çarşı & Ticaret",
      "number": 18
    },
    "spec": {
      "w": 9.2,
      "h": 4.8,
      "d": 7.2,
      "wallColor": 16317180,
      "accentColor": 14427686,
      "signText": "E • NÖBETÇİ ECZANE 7/24 • E",
      "signBg": "#dc2626",
      "signFg": "#ffffff"
    }
  },
  {
    "id": "bina_19",
    "isVehicle": false,
    "meta": {
      "name": "Patron Oto Galeri",
      "category": "Binalar",
      "group": "Çarşı & Ticaret",
      "number": 19
    },
    "spec": {
      "w": 12.5,
      "h": 5.8,
      "d": 8.4,
      "wallColor": 1777704,
      "accentColor": 3718648,
      "signText": "PATRON AUTO • 0 KM & 2. EL",
      "signBg": "#0f172a",
      "signFg": "#38bdf8"
    }
  },
  {
    "id": "bina_20",
    "isVehicle": false,
    "meta": {
      "name": "Usta Oto Tamir & Lastikçi",
      "category": "Binalar",
      "group": "Çarşı & Ticaret",
      "number": 20
    },
    "spec": {
      "w": 11.5,
      "h": 5.4,
      "d": 7.8,
      "wallColor": 14870768,
      "accentColor": 1920728,
      "signText": "USTA OTO SERVİS & LASTİK",
      "signBg": "#1e3a8a",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_21",
    "isVehicle": false,
    "meta": {
      "name": "Modern Apartman",
      "category": "Binalar",
      "group": "Konut & Kültür",
      "number": 21
    },
    "spec": {
      "w": 10.5,
      "h": 14.2,
      "d": 8.8,
      "wallColor": 15919836,
      "accentColor": 2765116,
      "signText": "YAŞAM SİTESİ • A BLOK",
      "signBg": "#1e242d",
      "signFg": "#fef9c3"
    }
  },
  {
    "id": "bina_22",
    "isVehicle": false,
    "meta": {
      "name": "Havuzlu Villa",
      "category": "Binalar",
      "group": "Konut & Kültür",
      "number": 22
    },
    "spec": {
      "w": 10.2,
      "h": 6.2,
      "d": 7.4,
      "zOffset": 1.8,
      "wallColor": 16317180,
      "accentColor": 8736039,
      "pool": true,
      "signText": "NO: 52 • PATRON VİLLASI",
      "signBg": "#1e242d",
      "signFg": "#fef08a"
    }
  },
  {
    "id": "bina_23",
    "isVehicle": false,
    "meta": {
      "name": "Fıskiyeli Şehir Parkı",
      "category": "Binalar",
      "group": "Konut & Kültür",
      "number": 23
    },
    "spec": {
      "arch": "park",
      "plotW": 16,
      "plotD": 14,
      "signText": "ŞEHİR PATRONU PARKI",
      "signBg": "#14532d",
      "signFg": "#fef9c3",
      "signY": 3.8,
      "signZ": -6.2
    }
  },
  {
    "id": "bina_24",
    "isVehicle": false,
    "meta": {
      "name": "Sinema & Kültür Merkezi",
      "category": "Binalar",
      "group": "Konut & Kültür",
      "number": 24
    },
    "spec": {
      "w": 13,
      "h": 7.4,
      "d": 9,
      "wallColor": 1711654,
      "accentColor": 8330525,
      "signText": "ŞEHİR SİNEMASI & KÜLTÜR",
      "signBg": "#7f1d1d",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_25",
    "isVehicle": false,
    "meta": {
      "name": "Şehir Stadyumu",
      "category": "Binalar",
      "group": "Konut & Kültür",
      "number": 25
    },
    "spec": {
      "arch": "stadium",
      "plotW": 18,
      "plotD": 15,
      "wallColor": 14410474,
      "accentColor": 14427686,
      "signText": "ŞEHİR ARENA STADYUMU",
      "signBg": "#0f172a",
      "signFg": "#ffffff",
      "signY": 4.8,
      "signZ": -6.8
    }
  },
  {
    "id": "bina_26",
    "isVehicle": false,
    "meta": {
      "name": "Fabrika & Lojistik Deposu",
      "category": "Binalar",
      "group": "Konut & Kültür",
      "number": 26
    },
    "spec": {
      "w": 14,
      "h": 6.8,
      "d": 9.5,
      "wallColor": 6583435,
      "accentColor": 1981023,
      "chimney": true,
      "signText": "PATRON SANAYİ & LOJİSTİK",
      "signBg": "#1e3a5f",
      "signFg": "#fdba74"
    }
  },
  {
    "id": "bina_27",
    "isVehicle": false,
    "meta": {
      "name": "Hızlı EV Şarj İstasyonu",
      "category": "Binalar",
      "group": "Enerji & Sahil",
      "number": 27
    },
    "spec": {
      "arch": "ev",
      "wallColor": 16054267,
      "accentColor": 413243,
      "stripColor": 2278750,
      "signText": "⚡ ŞEHİR ŞARJ • HIZLI EV",
      "signBg": "#064e3b",
      "signFg": "#4ade80",
      "signY": 4.95,
      "signZ": -4.65
    }
  },
  {
    "id": "bina_28",
    "isVehicle": false,
    "meta": {
      "name": "Yeşil Enerji Santrali",
      "category": "Binalar",
      "group": "Enerji & Sahil",
      "number": 28
    },
    "spec": {
      "arch": "energy",
      "plotW": 16,
      "plotD": 14,
      "wallColor": 16317180,
      "signText": "YEŞİL ENERJİ SANTRALİ",
      "signBg": "#064e3b",
      "signFg": "#4ade80",
      "signY": 3.8,
      "signZ": 0
    }
  },
  {
    "id": "bina_29",
    "isVehicle": false,
    "meta": {
      "name": "Şehir Lunaparkı",
      "category": "Binalar",
      "group": "Enerji & Sahil",
      "number": 29
    },
    "spec": {
      "arch": "lunapark",
      "plotW": 16,
      "plotD": 14,
      "accentColor": 4988309,
      "signText": "🎡 ŞEHİR LUNAPARK",
      "signBg": "#4c1d95",
      "signFg": "#fde047",
      "signY": 3.4,
      "signZ": 1.4
    }
  },
  {
    "id": "bina_30",
    "isVehicle": false,
    "meta": {
      "name": "Sahil Balık Restoranı",
      "category": "Binalar",
      "group": "Enerji & Sahil",
      "number": 30
    },
    "spec": {
      "w": 10.5,
      "h": 5,
      "d": 6.2,
      "zOffset": 2.6,
      "wallColor": 16317180,
      "accentColor": 165063,
      "pier": true,
      "signText": "⚓ SAHİL BALIK & MEZE",
      "signBg": "#0c4a6e",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_31",
    "isVehicle": false,
    "meta": {
      "name": "Çarşı Esnaf Pasajı",
      "category": "Binalar",
      "group": "Enerji & Sahil",
      "number": 31
    },
    "spec": {
      "w": 13.5,
      "h": 5.4,
      "d": 7.8,
      "wallColor": 16708551,
      "accentColor": 1975341,
      "barberPole": true,
      "signText": "BERBER • ÇİÇEKÇİ • BÜFE",
      "signBg": "#14532d",
      "signFg": "#fde047"
    }
  },
  {
    "id": "bina_32",
    "isVehicle": false,
    "meta": {
      "name": "Şehir Spor Kompleksi",
      "category": "Binalar",
      "group": "Enerji & Sahil",
      "number": 32
    },
    "spec": {
      "w": 12.5,
      "h": 6.4,
      "d": 7.8,
      "zOffset": 1.8,
      "wallColor": 16054267,
      "accentColor": 16347926,
      "pool": true,
      "signText": "ŞEHİR SPOR & FİTNESS",
      "signBg": "#0f172a",
      "signFg": "#fdba74"
    }
  },
  {
    "id": "bina_33",
    "isVehicle": false,
    "meta": {
      "name": "İlçe Belediye Başkanlığı Binası",
      "category": "Binalar",
      "group": "Kamu & Belediye",
      "number": 33
    },
    "spec": {
      "arch": "ilce_belediye",
      "w": 14.2,
      "h": 6.4,
      "d": 8.4,
      "padW": 18.0,
      "padD": 15.0,
      "wallColor": 16708551,
      "accentColor": 165016,
      "signY": 6.65,
      "signZ": -2.72,
      "signText": "T.C. İLÇE BELEDİYE BAŞKANLIĞI",
      "signBg": "#0c4a6e",
      "signFg": "#fde047",
      "signBorder": "#38bdf8"
    }
  }
];
  for (let i = 0; i < ITEMS.length; i++) {
    const it = ITEMS[i];
    const meta = Object.assign({}, it.meta, { spec: it.spec });
    if (it.isVehicle) {
      SP.register(it.id, meta, function (THREE, overrideColor) {
        return SP.buildVehicle(THREE, it.spec, overrideColor);
      });
    } else {
      SP.register(it.id, meta, function (THREE, opts) {
        return SP.buildBuilding(THREE, it.spec, opts);
      });
    }
  }
  global.SehirPatronuModeller = {
    listele: function () { return Object.values(global.SEHIR_PATRONU_ASSETS || {}); },
    olustur: function (id, THREE, arg) {
      const asset = (global.SEHIR_PATRONU_ASSETS || {})[id];
      return asset ? asset.createAsset3D(THREE, arg) : null;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
