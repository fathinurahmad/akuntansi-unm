/**
 * Frontend API client menggunakan Firebase Cloud Firestore.
 * Tetap kompatibel dengan fallback localStorage di app.js jika offline / gagal konek.
 */

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";
import { db } from "./firebase.js";
import { createDefaultState } from "./data.js";
import { calculateProduct } from "./calculator.js";

const STATE_COLLECTION = "rcraft_state";
const STATE_DOC_ID = "primary";
const LOGS_COLLECTION = "rcraft_logs";
const CATALOG_COLLECTION = "rcraft_catalog";

const STAGE_LABEL_MAP = {
  stage1: "Tutup botol + pencucian",
  stage2: "Pelubangan tutup botol",
  stage3: "Penyambungan",
  stage4: "Finishing",
  pricing: "Penentuan Harga Jual",
};

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function toPlainFirestoreData(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeState(raw) {
  const parsed = JSON.parse(JSON.stringify(raw));
  if (Array.isArray(parsed.costPools)) {
    const p1 = parsed.costPools.find((pl) => pl.id === "pool-pencucian");
    if (p1 && p1.name === "Tutup botol + pencucian") {
      p1.name = "Pencucian";
    }
  }
  if (Array.isArray(parsed.products)) {
    parsed.products.forEach((p) => {
      if (p.pricing) p.pricing.channelFeePercent = 0;
    });
  }
  return parsed;
}

async function getLogs(maxRows = 50) {
  const q = query(collection(db, LOGS_COLLECTION), orderBy("timestamp", "desc"), limit(maxRows));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data());
}

async function addLog({ actor = "ADMIN RCRAFT", action, module = "Sistem" }) {
  if (!action || typeof action !== "string") return null;
  const entry = {
    id: uid("log"),
    timestamp: new Date().toISOString(),
    actor: String(actor).slice(0, 80),
    action: String(action).slice(0, 300),
    module: String(module).slice(0, 60),
  };
  await setDoc(doc(db, LOGS_COLLECTION, entry.id), entry);
  return entry;
}

async function getCatalog() {
  const q = query(collection(db, CATALOG_COLLECTION), orderBy("savedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data());
}

async function ensureSeeded() {
  const stateRef = doc(db, STATE_COLLECTION, STATE_DOC_ID);
  const snap = await getDoc(stateRef);
  if (snap.exists()) {
    return snap.data();
  }

  const seed = createDefaultState();
  const now = new Date().toISOString();
  const { activityLogs, ...coreState } = seed;
  await setDoc(stateRef, { state: coreState, updatedAt: now });

  for (const log of activityLogs || []) {
    const entry = {
      id: log.id || uid("log"),
      timestamp: log.timestamp || now,
      actor: log.actor || "ADMIN RCRAFT",
      action: log.action,
      module: log.module || "Sistem",
    };
    await setDoc(doc(db, LOGS_COLLECTION, entry.id), entry);
  }

  return { state: coreState, updatedAt: now };
}

export async function fetchInitialState() {
  const docData = await ensureSeeded();
  const state = normalizeState(docData.state || createDefaultState());
  const [logs, catalog] = await Promise.all([getLogs(50), getCatalog()]);
  state.activityLogs = logs;
  state.updatedAt = docData.updatedAt || new Date().toISOString();
  return { state, catalog };
}

export async function saveFullState(nextState, logAction = null, logModule = "Sistem") {
  if (!nextState || !Array.isArray(nextState.products) || !Array.isArray(nextState.costPools)) {
    throw new Error("Struktur state tidak valid: products dan costPools wajib berupa array.");
  }
  const { activityLogs: _ignoredLogs, updatedAt: _ignoredTs, ...coreState } = nextState;
  const now = new Date().toISOString();
  await setDoc(doc(db, STATE_COLLECTION, STATE_DOC_ID), {
    state: toPlainFirestoreData(coreState),
    updatedAt: now,
  });

  if (logAction) {
    await addLog({
      actor: coreState.business?.ownerName || "ADMIN RCRAFT",
      action: logAction,
      module: logModule || "Sistem",
    });
  }

  const state = normalizeState(coreState);
  state.activityLogs = await getLogs(50);
  state.updatedAt = now;
  return { ok: true, state };
}

export async function saveStageState(stageId, nextState, logAction = null) {
  const label = STAGE_LABEL_MAP[stageId] || "Sistem";
  const action = logAction || `Menyimpan data ${label}`;
  const res = await saveFullState(nextState, action, label);
  return { ok: true, stageId, state: res.state };
}

export async function saveCatalogSnapshot(productId, currentState) {
  const sourceState = currentState || (await fetchInitialState()).state;
  const product =
    sourceState.products.find((p) => p.id === productId) || sourceState.products[0];
  if (!product) throw new Error("Produk aktif tidak ditemukan.");

  const calc = calculateProduct(product, sourceState.costPools);
  const id = uid("cat");
  const savedAt = new Date().toISOString();
  const hppAbc = Math.round(calc.abc.totalPerUnitRounded);
  const sellingPrice = Math.round(calc.pricing.activeSellingPrice);
  const netProfit = Math.round(calc.pricing.activeNetProfitPerUnit);
  const marginPercent = Number((calc.pricing.activeGrossMarginRatio * 100).toFixed(1));
  const pricingModel = product.pricing?.pricingModel || "cost_plus";

  const entry = {
    id,
    productId: product.id,
    sku: product.sku || "TTB-001",
    name: product.name,
    hppAbc,
    sellingPrice,
    netProfit,
    marginPercent,
    pricingModel,
    snapshot: { product, calc },
    savedAt,
  };

  await setDoc(doc(db, CATALOG_COLLECTION, id), toPlainFirestoreData(entry));
  await addLog({
    actor: sourceState.business?.ownerName || "ADMIN RCRAFT",
    action: `Menyimpan ${product.name} (Rp ${sellingPrice.toLocaleString("id-ID")}) ke Katalog`,
    module: "Katalog",
  });

  const [catalog, logs] = await Promise.all([getCatalog(), getLogs(50)]);
  return { ok: true, entry, catalog, logs };
}

export async function deleteCatalogSnapshot(id) {
  await deleteDoc(doc(db, CATALOG_COLLECTION, id));
  const catalog = await getCatalog();
  return { ok: true, catalog };
}

export async function clearBackendLogs() {
  const snap = await getDocs(collection(db, LOGS_COLLECTION));
  if (!snap.empty) {
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  return { ok: true, logs: [] };
}

export async function resetBackendState() {
  const seed = createDefaultState();
  const now = new Date().toISOString();
  const { activityLogs, ...coreState } = seed;

  await clearBackendLogs();
  await setDoc(doc(db, STATE_COLLECTION, STATE_DOC_ID), {
    state: toPlainFirestoreData(coreState),
    updatedAt: now,
  });

  for (const log of activityLogs || []) {
    const entry = {
      id: log.id || uid("log"),
      timestamp: log.timestamp || now,
      actor: log.actor || "ADMIN RCRAFT",
      action: log.action,
      module: log.module || "Sistem",
    };
    await setDoc(doc(db, LOGS_COLLECTION, entry.id), entry);
  }

  await addLog({
    actor: coreState.business?.ownerName || "ADMIN RCRAFT",
    action: "Memuat ulang data awal Tas Tutup Botol Upcycled",
    module: "Sistem",
  });

  const state = normalizeState(coreState);
  state.activityLogs = await getLogs(50);
  state.updatedAt = now;
  return { ok: true, state };
}
