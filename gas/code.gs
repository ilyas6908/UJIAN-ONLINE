/**
 * ============================================================================
 * BACKEND CONTROLLER UTAMA (code.gs)
 * Aplikasi : CBT Bahasa Indonesia SMPN 1 GONDANG KABUPATEN MOJOKERTO
 * ============================================================================
 */

const COL_SOAL = { ID: 0, PAKET: 1, NOMOR: 2, TOPIK: 3, BENTUK: 4, STIMULUS: 5, PERTANYAAN: 6, OPSI: 7, KUNCI: 8, PEMBAHASAN: 9, INDIKATOR: 10 };
const COL_HASIL = { ID_UJIAN: 0, WAKTU: 1, PAKET: 2, NAMA: 3, KELAS: 4, ABSEN: 5, SKOR: 6, BENAR: 7, TOTAL_OBJ: 8, STATUS: 9, SARAN: 10 };
const COL_DETAIL = { ID_UJIAN: 0, PAKET: 1, ID_SOAL: 2, NOMOR: 3, JAWABAN: 4, IS_BENAR: 5, KELAS: 6 };
const COL_SETTING = { KEY: 0, VAL: 1 };

function doGet(e) {
  ensureAutoSetup();
  return HtmlService.createTemplateFromFile('index').evaluate()
    .setTitle('CBT Bahasa Indonesia — SMPN 1 Gondang Kab. Mojokerto')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
}

function ensureAutoSetup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(SHEET_NAMES.BANK_SOAL)) setupDatabase();
}

function getInitialBootstrapData() {
  ensureAutoSetup();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rowsSet = ss.getSheetByName(SHEET_NAMES.PENGATURAN).getDataRange().getValues();
  const settings = {};
  for (let i = 1; i < rowsSet.length; i++) {
    const k = String(rowsSet[i][COL_SETTING.KEY] || '').trim();
    if (k) settings[k] = String(rowsSet[i][COL_SETTING.VAL] || '').trim();
  }
  const daftarKelas = (settings.DAFTAR_KELAS || 'VII-A,VII-B,VII-C,VII-D,VII-E,VII-F,VII-G,VII-H,VII-I').split(',').map(c => c.trim()).filter(Boolean);
  return {
    namaSekolah: settings.NAMA_SEKOLAH || 'SMPN 1 GONDANG KABUPATEN MOJOKERTO',
    paketAktif: settings.PAKET_AKTIF || 'ASAS I Bahasa Indonesia Kelas VII - Utama (40 Soal)',
    durasiMenit: Number(settings.DURASI_MENIT || 120),
    kktpMinimal: Number(settings.KKTP_MINIMAL || 75),
    daftarKelas: daftarKelas
  };
}

function verifyTeacherPin(pinInput) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rows = ss.getSheetByName(SHEET_NAMES.PENGATURAN).getDataRange().getValues();
  let validPin = '123456';
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][COL_SETTING.KEY]).trim() === 'PIN_GURU') {
      validPin = String(rows[i][COL_SETTING.VAL]).trim();
      break;
    }
  }
  const ok = String(pinInput || '').trim() === validPin;
  return { success: ok, message: ok ? 'Akses Guru Diberikan.' : 'PIN Guru tidak sesuai!' };
}

function saveSystemSettings(pinInput, payload) {
  if (!verifyTeacherPin(pinInput).success) throw new Error('PIN Guru salah.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheetSet = ss.getSheetByName(SHEET_NAMES.PENGATURAN);
  const rows = sheetSet.getDataRange().getValues();
  const updates = {
    NAMA_SEKOLAH: payload.namaSekolah,
    PAKET_AKTIF: payload.paketAktif,
    DURASI_MENIT: String(payload.durasiMenit || 120),
    KKTP_MINIMAL: String(payload.kktpMinimal || 75),
    DAFTAR_KELAS: payload.daftarKelas
  };
  if (payload.pinBaru && String(payload.pinBaru).trim().length >= 4) updates.PIN_GURU = String(payload.pinBaru).trim();
  const existingKeys = {};
  for (let i = 1; i < rows.length; i++) existingKeys[String(rows[i][COL_SETTING.KEY]).trim()] = i + 1;
  Object.keys(updates).forEach((key) => {
    if (existingKeys[key]) sheetSet.getRange(existingKeys[key], 2).setValue(updates[key]);
    else sheetSet.appendRow([key, updates[key]]);
  });
  return { success: true };
}