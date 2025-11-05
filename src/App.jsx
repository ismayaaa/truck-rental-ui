import { useMemo, useState } from "react";

/* ===== Data contoh truk ===== */
/* ===== Data contoh truk (lebih banyak & terbaru) ===== */
const TRUCKS = [
  { id: "T01", jenis: "Pickup Box",            kapasitasTon: 1.0,  tahun: 2024, hargaHarian: 350000,  hargaMingguan: 2100000 },
  { id: "T02", jenis: "Van Box",               kapasitasTon: 1.5,  tahun: 2023, hargaHarian: 400000,  hargaMingguan: 2400000 },
  { id: "T03", jenis: "CDE Box",               kapasitasTon: 2.5,  tahun: 2025, hargaHarian: 520000,  hargaMingguan: 3100000 },
  { id: "T04", jenis: "CDD Box",               kapasitasTon: 4.0,  tahun: 2024, hargaHarian: 750000,  hargaMingguan: 4500000 },
  { id: "T05", jenis: "Fuso (8T)",             kapasitasTon: 8.0,  tahun: 2024, hargaHarian: 980000,  hargaMingguan: 5800000 },
  { id: "T06", jenis: "Fuso Wingbox",          kapasitasTon: 8.0,  tahun: 2023, hargaHarian: 1150000, hargaMingguan: 6900000 },
  { id: "T07", jenis: "Tronton Box",           kapasitasTon: 18.0, tahun: 2023, hargaHarian: 1650000, hargaMingguan: 9950000 },
  { id: "T08", jenis: "Tronton Wingbox",       kapasitasTon: 18.0, tahun: 2024, hargaHarian: 1850000, hargaMingguan: 11100000 },
  { id: "T09", jenis: "Trailer 20ft",          kapasitasTon: 24.0, tahun: 2022, hargaHarian: 2200000, hargaMingguan: 13200000 },
  { id: "T10", jenis: "Trailer 40ft",          kapasitasTon: 28.0, tahun: 2023, hargaHarian: 2800000, hargaMingguan: 16000000 },
  { id: "T11", jenis: "Box Reefer (Chiller)",  kapasitasTon: 8.0,  tahun: 2025, hargaHarian: 2000000, hargaMingguan: 12000000 },
  { id: "T12", jenis: "Dump Truck",            kapasitasTon: 10.0, tahun: 2022, hargaHarian: 1400000, hargaMingguan: 8500000 },
  { id: "T13", jenis: "Concrete Mixer",        kapasitasTon: 7.0,  tahun: 2021, hargaHarian: 1700000, hargaMingguan: 10500000 },
  { id: "T14", jenis: "Car Carrier",           kapasitasTon: 12.0, tahun: 2024, hargaHarian: 1900000, hargaMingguan: 11400000 },
  { id: "T15", jenis: "Crane Truck 5T",        kapasitasTon: 5.0,  tahun: 2023, hargaHarian: 2500000, hargaMingguan: 15000000 },
];


const RateType = { HARIAN: "HARIAN", MINGGUAN: "MINGGUAN" };

const EWALLETS = [
  { id: "EWALLET_GOPAY",  label: "GoPay" },
  { id: "EWALLET_OVO",    label: "OVO" },
  { id: "EWALLET_DANA",   label: "DANA" },
  { id: "EWALLET_SPP",    label: "ShopeePay" },
  { id: "EWALLET_LINKAJA",label: "LinkAja" },
];

const BANKS = [
  { id: "BANK_BCA",     label: "BCA" },
  { id: "BANK_BNI",     label: "BNI" },
  { id: "BANK_BRI",     label: "BRI" },
  { id: "BANK_MANDIRI", label: "Mandiri" },
  { id: "BANK_CIMB",    label: "CIMB" },
  { id: "BANK_JAGO",    label: "Bank Jago" },
];

/* ===== Util ===== */
const idr = (x) => new Intl.NumberFormat("id-ID").format(Math.round(x));
function daysInclusive(a, b) {
  const d1 = new Date(a); d1.setHours(0,0,0,0);
  const d2 = new Date(b); d2.setHours(0,0,0,0);
  return Math.floor((d2 - d1) / 86400000) + 1;
}
const ceilWeeks = (days) => Math.ceil(days / 7);

/** Hitung biaya: durasi inklusif, mingguan dibulatkan ke atas, PPN 11% */
function calcQuote(truck, tMulai, tSelesai, tipeTarif) {
  if (!truck || !tMulai || !tSelesai) return null;
  const durasi = daysInclusive(tMulai, tSelesai);
  if (isNaN(durasi) || durasi <= 0) return null;

  const subtotal =
    tipeTarif === RateType.MINGGUAN
      ? ceilWeeks(durasi) * truck.hargaMingguan
      : durasi * truck.hargaHarian;

  const ppn = 11, diskonPct = 0, diskonNom = 0, fee = 0;
  const potPersen = subtotal * (diskonPct / 100);
  let dasar = subtotal - potPersen - diskonNom;
  if (dasar < 0) dasar = 0;
  dasar += fee;
  const pajak = dasar * (ppn / 100);
  const total = dasar + pajak;

  return { durasi, tipeTarif, subtotal: Math.round(subtotal), pajak: Math.round(pajak), total: Math.round(total) };
}

export default function App() {
  const [step, setStep] = useState(1);

  // pilihan pesanan
  const [truckId, setTruckId] = useState("");
  const [tMulai, setTMulai] = useState("");
  const [tSelesai, setTSelesai] = useState("");
  const [tipeTarif, setTipeTarif] = useState(RateType.HARIAN);

  // pembayaran
  const [payCategory, setPayCategory] = useState("");     // 'EWALLET' | 'BANK' | 'MANUAL'
  const [payProvider, setPayProvider] = useState("");     // id dari EWALLETS/BANKS
  const [invoiceUrl, setInvoiceUrl] = useState("");

  const truck = useMemo(() => TRUCKS.find(t => t.id === truckId), [truckId]);
  const quote = useMemo(() => calcQuote(truck, tMulai, tSelesai, tipeTarif), [truck, tMulai, tSelesai, tipeTarif]);

  // batas tanggal: end date tidak boleh < start date
  function onChangeStart(val) {
    setTMulai(val);
    if (tSelesai && new Date(tSelesai) < new Date(val)) {
      setTSelesai(val);
    }
  }

  function nextEnabled() {
    if (step === 1) return !!truckId;
    if (step === 2) return !!tMulai && !!tSelesai && new Date(tSelesai) >= new Date(tMulai);
    if (step === 3) return !!quote;
    if (step === 4) {
      if (payCategory === "MANUAL") return true;
      return !!payCategory && !!payProvider;
    }
    return true;
  }

  function handlePay() {
    // simulasi callback: manual instan, non-manual delay sebentar
    setTimeout(() => {
      const nomor = "INV-" + Date.now();
      setInvoiceUrl("/" + nomor + ".pdf");
      setStep(5);
    }, payCategory === "MANUAL" ? 200 : 900);
  }

  // tampilan chip provider
  const Chip = ({ active, children, onClick }) => (
    <button
      onClick={onClick}
      className={`rounded-xl border px-4 py-2 text-sm transition
        ${active ? "border-blue-600 ring-2 ring-blue-200 bg-blue-50" : "border-slate-300 hover:bg-slate-50"}`}
      type="button"
    >
      {children}
    </button>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-800">
      {/* Header */}
      <header className="border-b bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Truck Rental — <span className="text-blue-600">Prototype by Ismaya</span>
          </h1>
          <span className="text-sm text-slate-500">Step {step} / 5</span>
        </div>
      </header>

      {/* Progress */}
      <div className="mx-auto max-w-5xl px-4 mt-4">
        <div className="h-2 rounded-full bg-slate-200">
          <div
            className="h-2 rounded-full bg-blue-600 transition-all"
            style={{ width: `${(step - 1) * 25}%` }}
          />
        </div>
      </div>

      {/* Card utama */}
      <main className="mx-auto max-w-5xl p-4">
        <div className="rounded-3xl border bg-white p-6 shadow-md">
          {/* STEP 1 - Pilih truk */}
          {step === 1 && (
            <section>
              <h2 className="text-xl font-semibold mb-3">1) Pilih Truk</h2>
              <select
                className="w-full rounded-xl border px-3 py-2"
                value={truckId}
                onChange={e => setTruckId(e.target.value)}
              >
                <option value="">— pilih —</option>
                {TRUCKS.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.jenis} • {t.kapasitasTon} ton • {t.tahun} — Harian Rp {idr(t.hargaHarian)} / Mingguan Rp {idr(t.hargaMingguan)}
                  </option>
                ))}
              </select>

              {truck && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border p-3">
                    <div className="text-xs text-slate-500">Jenis</div>
                    <div className="font-medium">{truck.jenis}</div>
                  </div>
                  <div className="rounded-xl border p-3">
                    <div className="text-xs text-slate-500">Kapasitas</div>
                    <div className="font-medium">{truck.kapasitasTon} ton</div>
                  </div>
                  <div className="rounded-xl border p-3">
                    <div className="text-xs text-slate-500">Tahun</div>
                    <div className="font-medium">{truck.tahun}</div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* STEP 2 - Tanggal & tarif */}
          {step === 2 && (
            <section>
              <h2 className="text-xl font-semibold mb-3">2) Tanggal & Tipe Tarif</h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <label className="flex-1">
                  <span className="block text-sm text-slate-600 mb-1">Mulai</span>
                  <input
                    type="date"
                    className="w-full rounded-xl border px-3 py-2"
                    value={tMulai}
                    onChange={e => onChangeStart(e.target.value)}
                    // optional: batasi minimal hari ini
                    min={new Date().toISOString().slice(0,10)}
                  />
                </label>
                <label className="flex-1">
                  <span className="block text-sm text-slate-600 mb-1">Selesai</span>
                  <input
                    type="date"
                    className="w-full rounded-xl border px-3 py-2"
                    value={tSelesai}
                    onChange={e => setTSelesai(e.target.value)}
                    // inti permintaan: tanggal sebelum start dikunci (tidak bisa dipilih)
                    min={tMulai || undefined}
                  />
                </label>
              </div>

              <div className="mt-3 flex gap-4">
                <label className="inline-flex items-center gap-2">
                  <input type="radio" name="rate" checked={tipeTarif===RateType.HARIAN} onChange={()=>setTipeTarif(RateType.HARIAN)} />
                  <span>Tarif Harian</span>
                </label>
                <label className="inline-flex items-center gap-2">
                  <input type="radio" name="rate" checked={tipeTarif===RateType.MINGGUAN} onChange={()=>setTipeTarif(RateType.MINGGUAN)} />
                  <span>Tarif Mingguan (dibulatkan ke atas)</span>
                </label>
              </div>

              {tMulai && tSelesai && new Date(tSelesai) < new Date(tMulai) && (
                <p className="mt-2 text-sm text-red-600">Tanggal selesai harus ≥ tanggal mulai.</p>
              )}
            </section>
          )}

          {/* STEP 3 - Ringkasan biaya */}
          {step === 3 && (
            <section>
              <h2 className="text-xl font-semibold mb-3">3) Ringkasan Biaya</h2>
              {!quote ? (
                <p className="text-slate-600">Lengkapi langkah sebelumnya.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border p-3">
                    <div className="text-xs text-slate-500">Truk</div>
                    <div className="font-medium">{truck.jenis}</div>
                  </div>
                  <div className="rounded-xl border p-3">
                    <div className="text-xs text-slate-500">Durasi</div>
                    <div className="font-medium">{quote.durasi} hari ({tipeTarif})</div>
                  </div>
                  <div className="rounded-xl border p-3">
                    <div className="text-xs text-slate-500">Subtotal</div>
                    <div className="font-semibold">Rp {idr(quote.subtotal)}</div>
                  </div>
                  <div className="rounded-xl border p-3">
                    <div className="text-xs text-slate-500">PPN 11%</div>
                    <div className="font-semibold">Rp {idr(quote.pajak)}</div>
                  </div>
                  <div className="sm:col-span-2 rounded-xl border p-3 bg-slate-50">
                    <div className="text-xs text-slate-500">Total Bayar</div>
                    <div className="text-2xl font-bold">Rp {idr(quote.total)}</div>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* STEP 4 - Pembayaran */}
          {step === 4 && (
            <section>
              <h2 className="text-xl font-semibold mb-3">4) Metode Pembayaran</h2>

              <div className="mb-3 flex flex-wrap gap-3">
                <Chip active={payCategory==="EWALLET"} onClick={()=>{setPayCategory("EWALLET"); setPayProvider("");}}>
                  E-Wallet
                </Chip>
                <Chip active={payCategory==="BANK"} onClick={()=>{setPayCategory("BANK"); setPayProvider("");}}>
                  Transfer Bank
                </Chip>
                <Chip active={payCategory==="MANUAL"} onClick={()=>{setPayCategory("MANUAL"); setPayProvider("");}}>
                  Bayar di Kantor (Manual)
                </Chip>
              </div>

              {payCategory === "EWALLET" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {EWALLETS.map(w => (
                    <Chip key={w.id} active={payProvider===w.id} onClick={()=>setPayProvider(w.id)}>
                      {w.label}
                    </Chip>
                  ))}
                </div>
              )}

              {payCategory === "BANK" && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {BANKS.map(b => (
                    <Chip key={b.id} active={payProvider===b.id} onClick={()=>setPayProvider(b.id)}>
                      {b.label}
                    </Chip>
                  ))}
                </div>
              )}

              <p className="mt-3 text-sm text-slate-500">
                Simulasi: manual langsung sukses; e-wallet/transfer akan “otorisasi” ±1 detik.
              </p>
            </section>
          )}

          {/* STEP 5 - Invoice */}
          {step === 5 && (
            <section>
              <h2 className="text-xl font-semibold mb-3">5) Invoice</h2>
              <div className="rounded-xl border p-4">
                <p>Transaksi berhasil.</p>
                {payCategory && (
                  <p className="text-sm text-slate-600 mt-1">
                    Metode: <b>
                      {payCategory === "MANUAL" ? "Manual di Kantor" :
                       payCategory === "EWALLET" ? `E-Wallet — ${EWALLETS.find(x=>x.id===payProvider)?.label || "-"}` :
                       `Transfer Bank — ${BANKS.find(x=>x.id===payProvider)?.label || "-"}`}
                    </b>
                  </p>
                )}
                <p className="mt-1">
                  Nomor invoice: <b>{invoiceUrl.replace("/","").replace(".pdf","")}</b>
                </p>
                <a className="mt-2 inline-block text-blue-600 underline" href={invoiceUrl}>
                  Unduh Invoice (simulasi)
                </a>
              </div>
            </section>
          )}

          {/* Navigasi */}
          <div className="mt-6 flex items-center justify-between">
            <button
              className="rounded-xl border px-4 py-2 hover:bg-slate-50 disabled:opacity-50"
              disabled={step===1}
              onClick={()=>setStep(s => Math.max(1, s-1))}
            >
              Kembali
            </button>

            {step < 4 && (
              <button
                className="rounded-xl bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                disabled={!nextEnabled()}
                onClick={()=>setStep(s => s+1)}
              >
                Lanjut
              </button>
            )}

            {step === 4 && (
              <button
                className="rounded-xl bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                disabled={!nextEnabled()}
                onClick={handlePay}
              >
                Bayar sekarang
              </button>
            )}
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} Truck Rental — Demo UI (LO3)
      </footer>
    </div>
  );
}
