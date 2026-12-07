/**
 * RCRAFT — UMKM ABC & Pricing Seed Data
 * Produk utama: Tas Tutup Botol Upcycled (4 Tahap Produksi + Penentuan Harga Jual).
 */

export function createDefaultState() {
  return {
    business: {
      unitName: "RCRAFT — Kerajinan Tutup Botol",
      sector: "Kerajinan Daur Ulang",
      ownerName: "ADMIN RCRAFT",
      ownerRole: "Admin & Pengelola Sistem",
    },
    activeProductId: "prod-tas-tutup-botol",
    activityLogs: [
      {
        id: "log-init",
        timestamp: new Date().toISOString(),
        actor: "ADMIN RCRAFT",
        action: "Masuk ke sistem dan memuat data awal Tas Tutup Botol Upcycled",
        module: "Sistem",
      },
    ],
    costPools: [
      {
        id: "pool-pencucian",
        code: "TAHAP 1",
        tag: "TAHAP 1 • PERSIAPAN",
        name: "Pencucian",
        simpleQuestion: "Berapa biaya tutup botol bekas dan air pencucian per tas?",
        driverName: "Liter air",
        monthlyBudget: 4000,
        normalCapacity: 400,
        capacityUnit: "liter",
        status: "Terkunci",
        sensitivity: "Aktif (100%)",
      },
      {
        id: "pool-pelubangan",
        code: "TAHAP 2",
        tag: "TAHAP 2 • PRODUKSI",
        name: "Pelubangan tutup botol",
        simpleQuestion: "Berapa konsumsi listrik (Watt × Jam) untuk melubangi tutup botol?",
        driverName: "kWh listrik",
        monthlyBudget: 5400,
        normalCapacity: 3.6,
        capacityUnit: "kWh",
        status: "Terkunci",
        sensitivity: "Aktif (100%)",
      },
      {
        id: "pool-penyambungan",
        code: "TAHAP 3",
        tag: "TAHAP 3 • PERAKITAN",
        name: "Penyambungan",
        simpleQuestion: "Berapa biaya tali lis dan upah pengrajin penyambungan per tas?",
        driverName: "Unit tas",
        monthlyBudget: 600000,
        normalCapacity: 20,
        capacityUnit: "tas",
        status: "Fleksibel",
        sensitivity: "Aktif (100%)",
      },
      {
        id: "pool-finishing",
        code: "TAHAP 4",
        tag: "TAHAP 4 • FINISHING",
        name: "Finishing",
        simpleQuestion: "Berapa total biaya material finishing (kain, pegangan, resleting, kancing)?",
        driverName: "Unit tas",
        monthlyBudget: 586660,
        normalCapacity: 20,
        capacityUnit: "tas",
        status: "Terkunci",
        sensitivity: "Aktif (100%)",
      },
    ],
    products: [
      {
        id: "prod-tas-tutup-botol",
        sku: "TTB-001",
        name: "Tas Tutup Botol Upcycled",
        category: "Kerajinan Daur Ulang",
        unitName: "tas",
        packLabel: "1 TAS STANDAR",
        batchSize: 20, // kapasitas produksi standar per bulan (20 tas)
        periodMonths: 1,
        monthlySoldUnits: 20, // Penjualan / Bulan pada simulasi rekapitulasi
        marketLow: 55000,
        marketHigh: 90000,
        materials: [
          {
            id: "mat-tutup-botol",
            name: "Tutup Botol Bekas",
            purchasePrice: 1500,
            purchaseUnit: "tas",
            calcMode: "per_unit",
            packQuantity: 1,
            usagePerUnit: 1,
            usageUnit: "tas",
            roundToThousand: false,
            includeInAbc: true,
            poolId: "pool-pencucian",
          },
          {
            id: "mat-tali-lis",
            name: "Tali Lis",
            purchasePrice: 5000,
            purchaseUnit: "tas",
            calcMode: "per_unit",
            packQuantity: 1,
            usagePerUnit: 1,
            usageUnit: "tas",
            roundToThousand: false,
            includeInAbc: true,
            poolId: "pool-penyambungan",
          },
          {
            id: "mat-kain",
            name: "Kain",
            purchasePrice: 3333,
            purchaseUnit: "tas",
            calcMode: "per_unit",
            packQuantity: 1,
            usagePerUnit: 1,
            usageUnit: "tas",
            roundToThousand: false,
            includeInAbc: true,
            poolId: "pool-finishing",
          },
          {
            id: "mat-pegangan",
            name: "Pegangan Tas",
            purchasePrice: 20000,
            purchaseUnit: "buah",
            calcMode: "per_unit",
            packQuantity: 1,
            usagePerUnit: 1,
            usageUnit: "buah",
            roundToThousand: false,
            includeInAbc: true,
            poolId: "pool-finishing",
          },
          {
            id: "mat-resleting",
            name: "Resleting",
            purchasePrice: 5000,
            purchaseUnit: "pcs",
            calcMode: "per_unit",
            packQuantity: 1,
            usagePerUnit: 1,
            usageUnit: "pcs",
            roundToThousand: false,
            includeInAbc: true,
            poolId: "pool-finishing",
          },
          {
            id: "mat-kancing",
            name: "Kancing",
            purchasePrice: 1000,
            purchaseUnit: "buah",
            calcMode: "per_unit",
            packQuantity: 1,
            usagePerUnit: 1,
            usageUnit: "buah",
            roundToThousand: false,
            includeInAbc: true,
            poolId: "pool-finishing",
          },
        ],
        labor: [
          {
            id: "lab-pengrajin",
            name: "Pengrajin Penyambungan",
            workerCount: 1,
            payType: "per_product", // 'per_product' | 'per_hour' | 'per_day'
            rate: 25000,
            workAmountPerUnit: 1,
            poolId: "pool-penyambungan",
          },
        ],
        overheads: [
          {
            id: "ovh-air",
            name: "Air (Pencucian Tutup Botol)",
            category: "water",
            watt: 0,
            hoursPerUnit: 0,
            ratePerKwh: 0,
            useMonthlyBill: true,
            usageVolume: 20, // Penggunaan Air / tas: 20 liter
            unitLabel: "liter",
            monthlyBill: 4000, // Rp 4.000 / bulan untuk 20 tas = Rp 200 / tas
            poolId: "pool-pencucian",
          },
          {
            id: "ovh-listrik",
            name: "Pelubangan Tutup Botol",
            category: "electricity",
            watt: 180,
            hoursPerUnit: 1,
            ratePerKwh: 1500,
            useMonthlyBill: false,
            unitLabel: "kWh",
            monthlyBill: 5400, // 0.18 kWh * Rp 1.500 = Rp 270 / tas * 20 tas
            poolId: "pool-pelubangan",
          },
        ],
        activityDriverConsumption: {
          "pool-pencucian": 20,
          "pool-pelubangan": 0.18,
          "pool-penyambungan": 1,
          "pool-finishing": 1,
        },
        pricing: {
          costBasis: "abc",
          pricingModel: "cost_plus", // 'cost_plus' | 'value_based'
          marginPercent: 20,
          roundingStep: 100,
          channelFeePercent: 0,
          valueBasedBaseMode: "abc",
          valueBasedCustomBase: 61303,
          valueAddFactors: [
            { id: "val-handmade", label: "Produk Handmade", percent: 10, enabled: true },
            { id: "val-eco", label: "Produk Ramah Lingkungan", percent: 10, enabled: true },
            { id: "val-social", label: "Cerita Sosial & Daur Ulang", percent: 10, enabled: false },
            { id: "val-branding", label: "Kemasan & Branding Menarik", percent: 5, enabled: false },
          ],
        },
        profitPlan: {
          monthlyFixedCost: 500000,
          monthlyTargetProfit: 1500000,
          simulationVolumes: [20],
        },
      },
    ],
  };
}

/**
 * State kosong (semua nominal biaya, harga, dan target dimulai dari 0)
 * untuk input baru, reset data, maupun setelah menyimpan ke katalog.
 */
export function createEmptyState() {
  const base = createDefaultState();
  base.activityLogs = [
    {
      id: "log-init",
      timestamp: new Date().toISOString(),
      actor: base.business?.ownerName || "ADMIN RCRAFT",
      action: "Membuka form kosong siap isi",
      module: "Sistem",
    },
  ];
  base.costPools = base.costPools.map((pool) => ({
    ...pool,
    monthlyBudget: 0,
  }));
  base.products = base.products.map((prod) => ({
    ...prod,
    batchSize: 1,
    monthlySoldUnits: 1,
    materials: prod.materials.map((m) => ({
      ...m,
      purchasePrice: 0,
    })),
    labor: prod.labor.map((l) => ({
      ...l,
      workerCount: 1,
      rate: 0,
      workAmountPerUnit: 1,
    })),
    overheads: prod.overheads.map((o) => ({
      ...o,
      watt: 0,
      hoursPerUnit: 0,
      ratePerKwh: 0,
      usageVolume: 0,
      monthlyBill: 0,
    })),
    pricing: {
      ...prod.pricing,
      marginPercent: 0,
      channelFeePercent: 0,
      valueBasedCustomBase: 0,
      valueAddFactors: prod.pricing.valueAddFactors.map((f) => ({
        ...f,
        enabled: false,
      })),
    },
    profitPlan: {
      monthlyFixedCost: 0,
      monthlyTargetProfit: 0,
      simulationVolumes: [1],
    },
  }));
  return base;
}
