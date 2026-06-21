import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Plus, Trash2, Image as ImageIcon, Upload, X, TrendingUp, TrendingDown, PiggyBank,
  Package, FileSpreadsheet, Pencil, Check, Settings, Calculator, History,
  BarChart3, Boxes, Filter, Download, PawPrint, Sparkles, ArrowRight,
  CalendarDays, ChevronLeft, ChevronRight, Clapperboard, Circle as CircleIcon,
  Image as ImageTag, Search, Users, Images, Truck, AlertTriangle, Receipt,
  Moon, Sun, StickyNote, CalendarClock, Printer, Upload as UploadIcon, Layers,
} from "lucide-react";
import * as XLSX from "xlsx";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

/* ---------- paleta (usa variables CSS para soportar modo claro/oscuro) ---------- */
const GOLD = "var(--gold)";
const GOLD_LIGHT = "var(--gold-light)";
const CREAM = "var(--cream)";
const MUTED = "var(--muted)";
const GREEN = "var(--green)";
const RED = "var(--red)";
const BG = "var(--bg)";
const PANEL = "var(--panel)";
const PANEL2 = "var(--panel2)";
const BORDER = "var(--border)";

const DEFAULT_TYPES = ["Pasapañuelo", "Pañuelo", "Remera", "Gorra", "Parche", "Insignia", "Otro"];
const HOOP_SIZES = [
  { label: "14x14 cm", cm: 14 },
  { label: "20x20 cm", cm: 20 },
  { label: "Otro", cm: 0 },
];
const MATERIAL_KINDS = [
  { key: "tela", label: "Tela / Gabardina" },
  { key: "entretela", label: "Entretela" },
  { key: "hilo", label: "Hilo" },
  { key: "boton", label: "Botón / Woggle" },
  { key: "otro", label: "Otro" },
];
const ESTADOS = ["Cotizado", "En curso", "Vendido", "Entregado"];
const ESTADO_COLOR = { Cotizado: MUTED, "En curso": GOLD_LIGHT, Vendido: GREEN, Entregado: "#6FA0C9" };
const FIN_CATS = [
  { key: "ingreso", label: "Ingreso", color: GREEN, icon: TrendingUp },
  { key: "gasto", label: "Gasto", color: RED, icon: TrendingDown },
  { key: "reinversion", label: "Reinversión", color: GOLD_LIGHT, icon: PiggyBank },
];
const DEFAULT_SETTINGS = { marginCm: 3, mmPerStitch: 3, colorWasteCm: 20 };
const POST_TAGS = [
  { key: "publicacion", label: "Publicación", color: "#6FA0C9", icon: ImageTag },
  { key: "historia", label: "Historia", color: GOLD_LIGHT, icon: CircleIcon },
  { key: "reel", label: "Reel", color: "#C97FAE", icon: Clapperboard },
];
const MONTHS = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const MONTHS_SHORT = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const WEEKDAYS = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const money = (n) => "$" + (Number(n) || 0).toLocaleString("es-AR", { maximumFractionDigits: 0 });
const today = () => new Date().toISOString().slice(0, 10);
const round2 = (n) => Math.round(n * 100) / 100;
const dateStr = (d) => d.toISOString().slice(0, 10);

async function compressImage(file, maxW = 700) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function useStore(key, initial) {
  const [data, setData] = useState(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get(key, false);
        if (r && r.value) setData(JSON.parse(r.value));
      } catch (e) {}
      setLoaded(true);
    })();
  }, [key]);
  useEffect(() => {
    if (!loaded) return;
    window.storage.set(key, JSON.stringify(data), false).catch(() => {});
  }, [data, loaded, key]);
  return [data, setData, loaded];
}

/* ---------- UI base ---------- */
const sans = { fontFamily: "ui-sans-serif, system-ui" };
const serif = { fontFamily: "'Iowan Old Style', Georgia, serif" };

const Card = ({ children, className = "", style = {} }) => (
  <div className={`rounded-2xl border ${className}`} style={{ background: PANEL, borderColor: BORDER, ...style }}>{children}</div>
);

const Field = ({ label, hint, children }) => (
  <label className="block mb-3">
    <span className="block text-[11px] font-semibold mb-1 tracking-widest uppercase" style={{ color: MUTED, ...sans }}>{label}</span>
    {children}
    {hint && <span className="block text-[11px] mt-1" style={{ color: MUTED, opacity: 0.8, ...sans }}>{hint}</span>}
  </label>
);

const inputCls = "w-full rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition-shadow";
const inputStyle = { background: BG, border: `1px solid ${BORDER}`, color: CREAM };
function Input(props) { return <input {...props} className={inputCls + " " + (props.className || "")} style={{ ...inputStyle, ...(props.style || {}) }} />; }
function Select(props) { return <select {...props} className={inputCls + " " + (props.className || "")} style={{ ...inputStyle, ...(props.style || {}) }} />; }
function TextArea(props) { return <textarea {...props} className={inputCls + " " + (props.className || "")} style={{ ...inputStyle, ...(props.style || {}) }} />; }

function GoldButton({ children, onClick, className = "", type = "button" }) {
  return (
    <button type={type} onClick={onClick} className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-semibold transition-all hover:brightness-110 active:scale-[0.97] ${className}`}
      style={{ background: `linear-gradient(135deg, ${GOLD_LIGHT}, ${GOLD})`, color: "#1B1208", ...sans }}>
      {children}
    </button>
  );
}
function GhostButton({ children, onClick, className = "" }) {
  return (
    <button onClick={onClick} className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm transition-colors active:scale-[0.97] ${className}`}
      style={{ border: `1px solid ${BORDER}`, color: CREAM, ...sans }}
      onMouseEnter={(e) => (e.currentTarget.style.background = PANEL2)}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>
      {children}
    </button>
  );
}
function Badge({ children, color }) {
  return <span className="text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap" style={{ background: PANEL2, color, ...sans }}>{children}</span>;
}

const fadeIn = { animation: "irbisFade .35s ease" };
const ROSETTE_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cg fill='none' stroke='%23CD8E30' stroke-width='1.4' opacity='0.07'%3E%3Cpath d='M20 25c4-6 14-6 17 1 5-3 12 1 11 7 6 1 8 9 2 12 2 6-4 11-10 9-3 5-12 5-14-1-6 2-12-3-10-9-5-2-5-10 1-12-1-4 1-7 3-7z'/%3E%3Cpath d='M75 70c4-6 14-6 17 1 5-3 12 1 11 7 6 1 8 9 2 12 2 6-4 11-10 9-3 5-12 5-14-1-6 2-12-3-10-9-5-2-5-10 1-12-1-4 1-7 3-7z'/%3E%3C/g%3E%3C/svg%3E")`;

function CountUp({ value, format = money, duration = 700 }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(0);
  useEffect(() => {
    const start = ref.current;
    const target = Number(value) || 0;
    const t0 = performance.now();
    let raf;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(start + (target - start) * eased);
      if (p < 1) raf = requestAnimationFrame(step);
      else ref.current = target;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{format(display)}</>;
}

function PawDivider() {
  return (
    <div className="flex items-center gap-2 my-5 select-none" aria-hidden>
      <div className="flex-1 h-px" style={{ background: BORDER }} />
      <span style={{ color: BORDER, fontSize: 14, letterSpacing: 6 }}>🐾</span>
      <div className="flex-1 h-px" style={{ background: BORDER }} />
    </div>
  );
}

function calcCost(p) {
  const items = (p.items || []).reduce((s, it) => s + (Number(it.cost) || 0), 0);
  const labor = (Number(p.laborHours) || 0) * (Number(p.laborRate) || 0);
  return items + labor;
}

function autoCalc(product, materials, settings) {
  const margin = Number(settings.marginCm) || 0;
  const sideCm = (Number(product.hoopCm) || 0) + margin * 2;
  const areaM2 = sideCm > 0 ? Math.pow(sideCm / 100, 2) : 0;
  const tela = materials.find((m) => m.id === product.calc?.telaId);
  const entretela = materials.find((m) => m.id === product.calc?.entretelaId);
  const hilo = materials.find((m) => m.id === product.calc?.hiloId);
  const boton = materials.find((m) => m.id === product.calc?.botonId);
  const telaCost = tela && tela.pricePerM2 ? areaM2 * tela.pricePerM2 : 0;
  const entretelaCost = entretela && entretela.pricePerM2 ? areaM2 * entretela.pricePerM2 : 0;
  const botonQty = Number(product.calc?.botonQty) || 0;
  const botonCost = boton && boton.pricePerUnit ? botonQty * boton.pricePerUnit : 0;
  const stitches = Number(product.calc?.stitches) || 0;
  const colors = Number(product.calc?.colors) || 0;
  const mmPerStitch = Number(settings.mmPerStitch) || 0;
  const colorWasteCm = Number(settings.colorWasteCm) || 0;
  const threadMm = stitches * mmPerStitch + colors * colorWasteCm * 10;
  const threadMeters = threadMm / 1000;
  const hiloCost = hilo && hilo.pricePerMeter ? threadMeters * hilo.pricePerMeter : 0;
  return { areaM2, telaCost, entretelaCost, threadMeters, hiloCost, botonCost, botonQty };
}

/* ===================================================================== */
/* APP                                                                    */
/* ===================================================================== */

export default function App() {
  const [tab, setTab] = useState("inicio");
  const [types, setTypes] = useStore("types", DEFAULT_TYPES);
  const [products, setProducts, prodLoaded] = useStore("products", []);
  const [materials, setMaterials, matLoaded] = useStore("materials", []);
  const [finance, setFinance, finLoaded] = useStore("finance", []);
  const [settings, setSettings, setLoaded2] = useStore("settings", DEFAULT_SETTINGS);
  const [posts, setPosts, postsLoaded] = useStore("posts", []);
  const [clients, setClients, clientsLoaded] = useStore("clients", []);
  const [suppliers, setSuppliers, suppliersLoaded] = useStore("suppliers", []);
  const [templates, setTemplates, templatesLoaded] = useStore("templates", []);
  const [notes, setNotes, notesLoaded] = useStore("notes", []);
  const [theme, setTheme, themeLoaded] = useStore("theme", "dark");
  const [search, setSearch] = useState("");
  const [showPriceList, setShowPriceList] = useState(false);
  const fileRestoreRef = useRef(null);

  const ready = prodLoaded && matLoaded && finLoaded && setLoaded2 && postsLoaded && clientsLoaded && suppliersLoaded && templatesLoaded && notesLoaded && themeLoaded;

  if (!ready) {
    return <div className="min-h-screen flex items-center justify-center text-sm" style={{ background: "#171109", color: "#A98F6B", ...sans }}>Cargando el taller…</div>;
  }

  const TABS = [
    ["inicio", "Inicio", PawPrint],
    ["calculadora", "Calculadora", Calculator],
    ["historial", "Historial", History],
    ["calendario", "Calendario", CalendarDays],
    ["clientes", "Clientes", Users],
    ["galeria", "Galería", Images],
    ["proveedores", "Proveedores", Truck],
    ["resumen", "Resumen", BarChart3],
    ["inventario", "Inventario", Boxes],
    ["herramientas", "Herramientas", Settings],
  ];

  const allBackup = { types, products, materials, finance, settings, posts, clients, suppliers, templates, notes };
  const downloadBackup = () => {
    const blob = new Blob([JSON.stringify(allBackup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `taller-del-irbis-backup-${today()}.json`; a.click();
    URL.revokeObjectURL(url);
  };
  const restoreBackup = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (data.types) setTypes(data.types);
      if (data.products) setProducts(data.products);
      if (data.materials) setMaterials(data.materials);
      if (data.finance) setFinance(data.finance);
      if (data.settings) setSettings(data.settings);
      if (data.posts) setPosts(data.posts);
      if (data.clients) setClients(data.clients);
      if (data.suppliers) setSuppliers(data.suppliers);
      if (data.templates) setTemplates(data.templates);
      if (data.notes) setNotes(data.notes);
      alert("Respaldo restaurado con éxito.");
    } catch (err) {
      alert("No se pudo leer el archivo de respaldo.");
    }
    e.target.value = "";
  };

  return (
    <div data-theme={theme} className="min-h-screen" style={{ background: BG, backgroundImage: ROSETTE_BG, color: CREAM, ...serif }}>
      <style>{`
        :root, [data-theme="dark"] {
          --gold:#CD8E30; --gold-light:#E8B05C; --cream:#F3E9D8; --muted:#A98F6B;
          --green:#7FAE72; --red:#C2584B; --bg:#171109; --panel:#221A11; --panel2:#2C2114; --border:#3A2C1A;
        }
        [data-theme="light"] {
          --gold:#B5762A; --gold-light:#8C5E22; --cream:#2E2414; --muted:#7A6A4E;
          --green:#3E7A3A; --red:#A23F33; --bg:#FBF6EC; --panel:#FFFFFF; --panel2:#F3E9D8; --border:#E4D6BA;
        }
        @keyframes irbisFade { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes irbisPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.08); } }
        @keyframes irbisFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        ::-webkit-scrollbar { height: 6px; width: 6px; }
        ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }
        @media print {
          body * { visibility: hidden; }
          #price-list-print, #price-list-print * { visibility: visible; }
          #price-list-print { position: absolute; top: 0; left: 0; width: 100%; background: white; color: black; }
        }
      `}</style>

      <header className="sticky top-0 z-20 backdrop-blur" style={{ background: theme === "dark" ? "rgba(23,17,9,0.92)" : "rgba(251,246,236,0.92)", borderBottom: `1px solid ${BORDER}` }}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3 flex-wrap">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0" style={{ background: `radial-gradient(circle at 30% 30%, ${GOLD_LIGHT}, ${GOLD})`, animation: "irbisPulse 3.5s ease-in-out infinite" }}>🐆</div>
          <div className="mr-auto">
            <h1 className="text-lg font-semibold leading-tight tracking-wide">Taller del Irbis</h1>
            <p className="text-xs" style={{ color: MUTED, ...sans }}>Calculadora de bordados</p>
          </div>
          <div className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5" style={{ background: PANEL2, border: `1px solid ${BORDER}`, ...sans }}>
            <Search size={14} style={{ color: MUTED }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && search.trim()) setTab("historial"); }}
              placeholder="Buscar diseño…"
              className="bg-transparent text-sm focus:outline-none w-32 sm:w-44"
              style={{ color: CREAM }}
            />
          </div>
          <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ border: `1px solid ${BORDER}`, color: GOLD_LIGHT }}>
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
        <nav className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto" style={sans}>
          {TABS.map(([key, label, Icon]) => (
            <button key={key} onClick={() => setTab(key)} className="flex items-center gap-1.5 px-3.5 py-2.5 text-sm border-b-2 transition-colors whitespace-nowrap"
              style={{ borderColor: tab === key ? GOLD : "transparent", color: tab === key ? GOLD_LIGHT : MUTED, fontWeight: tab === key ? 600 : 400 }}>
              <Icon size={15} />{label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 pb-20" style={fadeIn} key={tab}>
        {tab === "inicio" && (
          <Dashboard products={products} materials={materials} finance={finance} posts={posts} notes={notes} setNotes={setNotes} setTab={setTab} />
        )}
        {tab === "calculadora" && (
          <Calculadora products={products} setProducts={setProducts} materials={materials} types={types} setTypes={setTypes} setFinance={setFinance} settings={settings} clients={clients} templates={templates} setTemplates={setTemplates} />
        )}
        {tab === "historial" && <Historial products={products} setProducts={setProducts} types={types} clients={clients} search={search} setSearch={setSearch} />}
        {tab === "calendario" && <Calendario posts={posts} setPosts={setPosts} />}
        {tab === "clientes" && <Clientes clients={clients} setClients={setClients} products={products} />}
        {tab === "galeria" && <Galeria products={products} />}
        {tab === "proveedores" && <Proveedores suppliers={suppliers} setSuppliers={setSuppliers} materials={materials} />}
        {tab === "resumen" && <Resumen finance={finance} setFinance={setFinance} products={products} types={types} />}
        {tab === "inventario" && <Inventario materials={materials} setMaterials={setMaterials} suppliers={suppliers} />}
        {tab === "herramientas" && (
          <Herramientas settings={settings} setSettings={setSettings} products={products} materials={materials} finance={finance} setFinance={setFinance}
            onDownloadBackup={downloadBackup} onRestoreBackup={restoreBackup} fileRestoreRef={fileRestoreRef} onShowPriceList={() => setShowPriceList(true)} />
        )}
      </main>

      {showPriceList && <PriceListOverlay products={products} types={types} onClose={() => setShowPriceList(false)} />}
    </div>
  );
}

/* ===================================================================== */
/* INICIO                                                                 */
/* ===================================================================== */

function Dashboard({ products, materials, finance, posts, notes, setNotes, setTab }) {
  const totals = FIN_CATS.reduce((acc, { key }) => {
    acc[key] = finance.filter((f) => f.type === key).reduce((s, f) => s + (Number(f.amount) || 0), 0);
    return acc;
  }, {});
  const balance = (totals.ingreso || 0) - (totals.gasto || 0) - (totals.reinversion || 0);
  const vendidos = products.filter((p) => p.estado === "Vendido" || p.estado === "Entregado");
  const enCurso = products.filter((p) => p.estado === "Cotizado" || p.estado === "En curso");

  const now = new Date();
  const thisMonthIngresos = finance.filter((f) => f.type === "ingreso" && new Date(f.date).getMonth() === now.getMonth() && new Date(f.date).getFullYear() === now.getFullYear()).reduce((s, f) => s + Number(f.amount), 0);

  const lowStock = materials.filter((m) => m.minStock && Number(m.stockQty) <= Number(m.minStock));
  const pendientesCobro = products.filter((p) => (p.estado === "Vendido" || p.estado === "Entregado") && pendingAmount(p) > 0);

  const in7 = new Date(now); in7.setDate(in7.getDate() + 7);
  const proximasEntregas = products.filter((p) => p.deliveryDate && p.estado !== "Entregado" && new Date(p.deliveryDate) >= new Date(dateStr(now)) && new Date(p.deliveryDate) <= in7)
    .sort((a, b) => (a.deliveryDate > b.deliveryDate ? 1 : -1));

  const proximasPubs = posts.filter((p) => p.date >= dateStr(now)).sort((a, b) => (a.date > b.date ? 1 : -1)).slice(0, 3);

  const recientes = products.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 4);
  const hour = now.getHours();
  const saludo = hour < 12 ? "Buen día" : hour < 19 ? "Buenas tardes" : "Buenas noches";

  const [noteText, setNoteText] = useState("");
  const addNote = () => { if (!noteText.trim()) return; setNotes((prev) => [{ id: uid(), text: noteText.trim(), done: false }, ...prev]); setNoteText(""); };
  const toggleNote = (id) => setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, done: !n.done } : n)));
  const removeNote = (id) => setNotes((prev) => prev.filter((n) => n.id !== id));

  return (
    <div>
      <Card className="p-6 mb-5 relative overflow-hidden">
        <div className="absolute -right-6 -top-6 text-7xl opacity-10 select-none" style={{ animation: "irbisFloat 4s ease-in-out infinite" }} aria-hidden>🐆</div>
        <p className="text-xs uppercase tracking-widest mb-1" style={{ color: GOLD_LIGHT, ...sans }}>{saludo}</p>
        <h2 className="text-xl font-semibold mb-1">Bienvenida al Taller del Irbis</h2>
        <p className="text-sm mb-4" style={{ color: MUTED, ...sans }}>Acá tenés de un vistazo tus diseños, tus ventas y tu inventario.</p>
        <div className="flex flex-wrap gap-2">
          <GoldButton onClick={() => setTab("calculadora")}><Sparkles size={14} /> Calcular un diseño nuevo</GoldButton>
          <GhostButton onClick={() => setTab("resumen")}>Ver resumen completo <ArrowRight size={13} /></GhostButton>
        </div>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <Card className="p-3 transition-transform hover:-translate-y-0.5" style={sans}><div className="text-xs mb-1" style={{ color: MUTED }}>Diseños totales</div><p className="text-xl font-semibold">{products.length}</p></Card>
        <Card className="p-3 transition-transform hover:-translate-y-0.5" style={sans}><div className="text-xs mb-1" style={{ color: MUTED }}>Vendidos</div><p className="text-xl font-semibold" style={{ color: GREEN }}>{vendidos.length}</p></Card>
        <Card className="p-3 transition-transform hover:-translate-y-0.5" style={sans}><div className="text-xs mb-1" style={{ color: MUTED }}>Ingresos del mes</div><p className="text-xl font-semibold" style={{ color: GOLD_LIGHT }}><CountUp value={thisMonthIngresos} /></p></Card>
        <Card className="p-3 transition-transform hover:-translate-y-0.5" style={{ background: PANEL2 }}><div className="text-xs mb-1" style={{ color: MUTED, ...sans }}>Balance total</div><p className="text-xl font-semibold" style={{ color: balance >= 0 ? GREEN : RED }}><CountUp value={balance} /></p></Card>
      </div>

      {(lowStock.length > 0 || pendientesCobro.length > 0 || proximasEntregas.length > 0) && (
        <div className="grid sm:grid-cols-3 gap-3 mb-5">
          {lowStock.length > 0 && (
            <Card className="p-3" style={{ ...sans, borderColor: RED }}>
              <div className="flex items-center gap-1.5 text-xs font-semibold mb-1" style={{ color: RED }}><AlertTriangle size={13} /> Stock bajo</div>
              <p className="text-sm" style={{ color: MUTED }}>{lowStock.map((m) => m.name).join(", ")}</p>
            </Card>
          )}
          {pendientesCobro.length > 0 && (
            <Card className="p-3" style={sans}>
              <div className="flex items-center gap-1.5 text-xs font-semibold mb-1" style={{ color: GOLD_LIGHT }}><Receipt size={13} /> Cobros pendientes</div>
              <p className="text-sm" style={{ color: MUTED }}>{pendientesCobro.length} diseño(s) · {money(pendientesCobro.reduce((s, p) => s + pendingAmount(p), 0))}</p>
            </Card>
          )}
          {proximasEntregas.length > 0 && (
            <Card className="p-3" style={sans}>
              <div className="flex items-center gap-1.5 text-xs font-semibold mb-1" style={{ color: "#6FA0C9" }}><CalendarClock size={13} /> Entregas en 7 días</div>
              <p className="text-sm" style={{ color: MUTED }}>{proximasEntregas.map((p) => `${p.name} (${p.deliveryDate})`).join(", ")}</p>
            </Card>
          )}
        </div>
      )}

      <PawDivider />

      <div className="grid sm:grid-cols-2 gap-4 mb-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: GOLD_LIGHT, ...sans }}>Diseños recientes</p>
            <button onClick={() => setTab("historial")} className="text-xs flex items-center gap-1" style={{ color: MUTED, ...sans }}>Ver todos <ArrowRight size={11} /></button>
          </div>
          {recientes.length === 0 ? <p className="text-sm" style={{ color: MUTED, ...sans }}>Todavía no cargaste diseños.</p> : (
            <div className="space-y-2">
              {recientes.map((p) => (
                <div key={p.id} className="flex items-center gap-3" style={sans}>
                  <div className="w-9 h-9 rounded-lg overflow-hidden flex items-center justify-center shrink-0" style={{ background: PANEL2 }}>
                    {p.image ? <img src={p.image} className="w-full h-full object-cover" /> : <ImageIcon size={14} style={{ color: BORDER }} />}
                  </div>
                  <div className="flex-1 min-w-0"><p className="text-sm truncate">{p.name}</p><p className="text-[11px]" style={{ color: MUTED }}>{p.type} · {p.date}</p></div>
                  <Badge color={ESTADO_COLOR[p.estado] || MUTED}>{p.estado}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: GOLD_LIGHT, ...sans }}>Próximas publicaciones</p>
            <button onClick={() => setTab("calendario")} className="text-xs flex items-center gap-1" style={{ color: MUTED, ...sans }}>Ver calendario <ArrowRight size={11} /></button>
          </div>
          {proximasPubs.length === 0 ? <p className="text-sm" style={{ color: MUTED, ...sans }}>No hay publicaciones programadas.</p> : (
            <div className="space-y-2" style={sans}>
              {proximasPubs.map((p) => {
                const tag = POST_TAGS.find((t) => t.key === p.tag);
                return (
                  <div key={p.id} className="flex items-center gap-3">
                    <div className="text-xs px-2 py-1 rounded-lg shrink-0" style={{ background: PANEL2, color: MUTED }}>{p.date}</div>
                    <p className="text-sm flex-1 truncate">{p.title}</p>
                    <Badge color={tag?.color}>{tag?.label}</Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <Card className="p-4">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: GOLD_LIGHT, ...sans }}><StickyNote size={13} /> Notas rápidas</div>
        <div className="flex gap-2 mb-3">
          <Input value={noteText} onChange={(e) => setNoteText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addNote()} placeholder="Ej: comprar hilo blanco, llamar a Marisa…" />
          <GoldButton onClick={addNote}><Plus size={14} /></GoldButton>
        </div>
        {notes.length === 0 ? <p className="text-sm" style={{ color: MUTED, ...sans }}>Sin notas pendientes.</p> : (
          <div className="space-y-1.5" style={sans}>
            {notes.map((n) => (
              <div key={n.id} className="flex items-center gap-2 text-sm">
                <button onClick={() => toggleNote(n.id)} className="w-4 h-4 rounded border flex items-center justify-center shrink-0" style={{ borderColor: n.done ? GREEN : BORDER, background: n.done ? GREEN : "transparent" }}>
                  {n.done && <Check size={11} color="#171109" />}
                </button>
                <span className="flex-1" style={{ textDecoration: n.done ? "line-through" : "none", color: n.done ? MUTED : CREAM }}>{n.text}</span>
                <button onClick={() => removeNote(n.id)} style={{ color: RED }}><X size={13} /></button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function pendingAmount(p) {
  const total = (Number(p.salePrice) || 0) * (Number(p.quantity) || 1);
  return Math.max(0, total - (Number(p.amountPaid) || 0));
}

/* ===================================================================== */
/* CALCULADORA                                                            */
/* ===================================================================== */

function Calculadora({ products, setProducts, materials, types, setTypes, setFinance, settings, clients, templates, setTemplates }) {
  const [editing, setEditing] = useState(null);
  const [showNewType, setShowNewType] = useState(false);
  const [newType, setNewType] = useState("");

  const blankProduct = () => ({
    id: uid(), name: "", type: types[0], hoop: HOOP_SIZES[0].label, hoopCm: HOOP_SIZES[0].cm,
    date: today(), estado: "Cotizado", image: null, items: [],
    calc: { telaId: "", entretelaId: "", stitches: "", colors: 1, hiloId: "" },
    laborHours: "", laborRate: "", quantity: 1, salePrice: "", clientId: "", deliveryDate: "", amountPaid: "",
    alloc: { gasto: "", ingreso: "", reinversion: "" }, notes: "",
  });
  const startNew = () => setEditing(blankProduct());

  const startFromTemplate = (templateId) => {
    const t = templates.find((x) => x.id === templateId);
    if (!t) return;
    setEditing({ ...blankProduct(), type: t.type, hoop: t.hoop, hoopCm: t.hoopCm, calc: t.calc, items: t.items, laborHours: t.laborHours, laborRate: t.laborRate });
  };

  const save = (p) => {
    setProducts((prev) => { const exists = prev.some((x) => x.id === p.id); return exists ? prev.map((x) => (x.id === p.id ? p : x)) : [p, ...prev]; });
    setEditing(null);
  };
  const remove = (id) => { if (confirm("¿Eliminar este producto?")) setProducts((prev) => prev.filter((x) => x.id !== id)); };
  const addType = () => { const t = newType.trim(); if (t && !types.includes(t)) setTypes((prev) => [...prev, t]); setNewType(""); setShowNewType(false); };

  const saveAsTemplate = (p) => {
    const name = prompt("Nombre para esta plantilla:", `${p.type} ${p.hoop}`);
    if (!name) return;
    setTemplates((prev) => [{ id: uid(), name, type: p.type, hoop: p.hoop, hoopCm: p.hoopCm, calc: p.calc, items: (p.items || []).filter((i) => i.auto), laborHours: p.laborHours, laborRate: p.laborRate }, ...prev]);
    alert("Plantilla guardada.");
  };

  if (editing) {
    return (
      <ProductForm product={editing} setProduct={setEditing} materials={materials} types={types} onSave={save} onCancel={() => setEditing(null)} setFinance={setFinance}
        showNewType={showNewType} setShowNewType={setShowNewType} newType={newType} setNewType={setNewType} addType={addType}
        settings={settings} clients={clients} onSaveAsTemplate={saveAsTemplate} />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <h2 className="text-base font-semibold" style={{ color: GOLD_LIGHT }}>Calculadora de precios</h2>
          <p className="text-xs" style={{ color: MUTED, ...sans }}>{products.length} diseños cargados</p>
        </div>
        <div className="flex gap-2 items-center" style={sans}>
          {templates.length > 0 && (
            <Select className="!w-auto !py-2" defaultValue="" onChange={(e) => e.target.value && startFromTemplate(e.target.value)}>
              <option value="">Usar plantilla…</option>
              {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          )}
          <GoldButton onClick={startNew}><Plus size={15} /> Nuevo diseño</GoldButton>
        </div>
      </div>

      {products.length === 0 ? (
        <Card className="p-8 text-center text-sm" style={{ color: MUTED, ...sans }}>Todavía no cargaste ningún diseño. Creá el primero para calcular su precio.</Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => {
            const cost = calcCost(p);
            const qty = Number(p.quantity) || 1;
            const profit = ((Number(p.salePrice) || 0) - cost) * qty;
            return (
              <Card key={p.id} className="overflow-hidden flex flex-col transition-transform hover:-translate-y-0.5" style={fadeIn}>
                <div className="h-32 flex items-center justify-center overflow-hidden" style={{ background: PANEL2 }}>
                  {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : <ImageIcon style={{ color: BORDER }} size={26} />}
                </div>
                <div className="p-3 flex-1 flex flex-col" style={sans}>
                  <div className="flex items-start justify-between gap-2">
                    <div><p className="font-medium text-sm">{p.name || "Sin nombre"}</p><p className="text-xs" style={{ color: MUTED }}>{p.type} · {p.hoop}</p></div>
                    <Badge color={ESTADO_COLOR[p.estado] || MUTED}>{p.estado}</Badge>
                  </div>
                  <div className="mt-2 text-xs space-y-0.5" style={{ color: CREAM }}>
                    <div className="flex justify-between"><span style={{ color: MUTED }}>Costo unit.</span><span>{money(cost)}</span></div>
                    <div className="flex justify-between"><span style={{ color: MUTED }}>Venta unit.</span><span>{money(p.salePrice)}</span></div>
                    <div className="flex justify-between" style={{ color: profit >= 0 ? GREEN : RED, fontWeight: 600 }}><span>Ganancia (x{qty})</span><span>{money(profit)}</span></div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <GhostButton onClick={() => setEditing(p)} className="flex-1 !text-xs"><Pencil size={12} /> Editar</GhostButton>
                    <button onClick={() => saveAsTemplate(p)} title="Guardar como plantilla" className="rounded-lg py-1.5 px-2.5" style={{ border: `1px solid ${BORDER}`, color: GOLD_LIGHT }}><Layers size={13} /></button>
                    <button onClick={() => remove(p.id)} className="flex items-center justify-center text-xs rounded-lg py-1.5 px-2.5" style={{ border: `1px solid #5A2E26`, color: RED }}><Trash2 size={12} /></button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ProductForm({ product, setProduct, materials, types, onSave, onCancel, setFinance, showNewType, setShowNewType, newType, setNewType, addType, settings, clients, onSaveAsTemplate }) {
  const fileRef = useRef(null);
  const update = (patch) => setProduct((p) => ({ ...p, ...patch }));
  const telas = materials.filter((m) => m.kind === "tela");
  const entretelas = materials.filter((m) => m.kind === "entretela");
  const hilos = materials.filter((m) => m.kind === "hilo");
  const botones = materials.filter((m) => m.kind === "boton");
  const calc = autoCalc(product, materials, settings);

  const applyAutoToItems = (next) => {
    const c = autoCalc({ ...product, calc: next }, materials, settings);
    const manual = (product.items || []).filter((it) => !it.auto);
    const autoItems = [];
    if (c.telaCost > 0) autoItems.push({ id: "auto-tela", auto: true, name: "Tela / Gabardina (auto)", cost: round2(c.telaCost) });
    if (c.entretelaCost > 0) autoItems.push({ id: "auto-entretela", auto: true, name: "Entretela (auto)", cost: round2(c.entretelaCost) });
    if (c.hiloCost > 0) autoItems.push({ id: "auto-hilo", auto: true, name: `Hilo (auto, ${c.threadMeters.toFixed(1)}m)`, cost: round2(c.hiloCost) });
    if (c.botonCost > 0) autoItems.push({ id: "auto-boton", auto: true, name: `Botones (auto, x${c.botonQty})`, cost: round2(c.botonCost) });
    update({ calc: next, items: [...autoItems, ...manual] });
  };

  useEffect(() => { applyAutoToItems(product.calc || {}); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.hoopCm, settings.marginCm, settings.mmPerStitch, settings.colorWasteCm]);

  const cost = calcCost(product);
  const qty = Number(product.quantity) || 1;
  const profitUnit = (Number(product.salePrice) || 0) - cost;
  const marginPct = product.salePrice ? ((profitUnit / Number(product.salePrice)) * 100).toFixed(0) : null;
  const pending = pendingAmount(product);

  const addItem = () => update({ items: [...(product.items || []), { id: uid(), name: "", cost: "" }] });
  const updateItem = (id, patch) => update({ items: product.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) });
  const removeItem = (id) => update({ items: product.items.filter((it) => it.id !== id) });

  const onImage = async (e) => { const file = e.target.files[0]; if (!file) return; update({ image: await compressImage(file) }); };
  const onHoopChange = (label) => { const h = HOOP_SIZES.find((x) => x.label === label); update({ hoop: label, hoopCm: h ? h.cm : 0 }); };

  const allocTotal = (Number(product.alloc?.gasto) || 0) + (Number(product.alloc?.ingreso) || 0) + (Number(product.alloc?.reinversion) || 0);

  const handleSave = () => {
    if (!product.name.trim()) return alert("Poné un nombre para el diseño.");
    onSave(product);
    const entries = [];
    FIN_CATS.forEach(({ key }) => {
      const amt = Number(product.alloc?.[key]);
      if (amt) entries.push({ id: uid(), type: key, amount: amt, date: product.date, place: "", category: "Venta de producto", projectId: product.id, projectName: product.name });
    });
    if (entries.length) setFinance((prev) => [...entries, ...prev]);
  };

  return (
    <div className="max-w-2xl" style={fadeIn}>
      <button onClick={onCancel} className="text-xs mb-4 flex items-center gap-1" style={{ color: MUTED, ...sans }}><X size={13} /> Volver</button>

      <Card className="p-5">
        <div className="grid sm:grid-cols-2 gap-x-4">
          <Field label="Nombre del diseño"><Input value={product.name} onChange={(e) => update({ name: e.target.value })} placeholder="Ej: Pañuelo flores azules" /></Field>
          <Field label="Fecha"><Input type="date" value={product.date} onChange={(e) => update({ date: e.target.value })} /></Field>
          <Field label="Categoría">
            <div className="flex gap-2">
              <Select value={product.type} onChange={(e) => {
                const t = e.target.value;
                if (t === "Pasapañuelo" && !product.calc?.botonQty) applyAutoToItems({ ...product.calc, botonQty: 4 });
                update({ type: t });
              }}>{types.map((t) => <option key={t}>{t}</option>)}</Select>
              <button onClick={() => setShowNewType(true)} className="text-xs whitespace-nowrap px-2" style={{ color: GOLD_LIGHT }}>+ tipo</button>
            </div>
            {showNewType && (<div className="flex gap-2 mt-2"><Input placeholder="Nuevo tipo" value={newType} onChange={(e) => setNewType(e.target.value)} /><button onClick={addType} style={{ color: GREEN }}><Check size={18} /></button></div>)}
          </Field>
          <Field label="Tamaño de bastidor"><Select value={product.hoop} onChange={(e) => onHoopChange(e.target.value)}>{HOOP_SIZES.map((h) => <option key={h.label}>{h.label}</option>)}</Select></Field>
          <Field label="Estado"><Select value={product.estado} onChange={(e) => update({ estado: e.target.value })}>{ESTADOS.map((e2) => <option key={e2}>{e2}</option>)}</Select></Field>
          <Field label="Cantidad a vender"><Input type="number" min="1" value={product.quantity} onChange={(e) => update({ quantity: e.target.value })} /></Field>
          <Field label="Cliente (opcional)">
            <Select value={product.clientId || ""} onChange={(e) => update({ clientId: e.target.value })}>
              <option value="">— sin cliente —</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Fecha de entrega (opcional)"><Input type="date" value={product.deliveryDate || ""} onChange={(e) => update({ deliveryDate: e.target.value })} /></Field>
        </div>

        <Field label="Foto">
          <div className="flex items-center gap-3">
            {product.image && <img src={product.image} className="w-16 h-16 rounded-lg object-cover" style={{ border: `1px solid ${BORDER}` }} />}
            <GhostButton onClick={() => fileRef.current?.click()} className="!text-xs"><Upload size={13} /> {product.image ? "Cambiar imagen" : "Subir imagen"}</GhostButton>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onImage} />
          </div>
        </Field>

        <div className="rounded-xl p-3 mb-4" style={{ background: PANEL2, border: `1px solid ${BORDER}` }}>
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: GOLD_LIGHT, ...sans }}><Calculator size={13} /> Calculadora automática</div>
          <div className="grid sm:grid-cols-2 gap-x-3">
            <Field label="Tela / Gabardina">
              <Select value={product.calc?.telaId || ""} onChange={(e) => applyAutoToItems({ ...product.calc, telaId: e.target.value })}>
                <option value="">— sin tela —</option>
                {telas.map((m) => <option key={m.id} value={m.id}>{m.name} ({money(m.pricePerM2)}/m²)</option>)}
              </Select>
            </Field>
            <Field label="Entretela">
              <Select value={product.calc?.entretelaId || ""} onChange={(e) => applyAutoToItems({ ...product.calc, entretelaId: e.target.value })}>
                <option value="">— sin entretela —</option>
                {entretelas.map((m) => <option key={m.id} value={m.id}>{m.name} ({money(m.pricePerM2)}/m²)</option>)}
              </Select>
            </Field>
          </div>
          {calc.areaM2 > 0 && (
            <p className="text-[11px] mb-2" style={{ color: MUTED, ...sans }}>
              Área a cortar con margen: {(calc.areaM2 * 10000).toFixed(0)} cm² ({Number(product.hoopCm) + Number(settings.marginCm) * 2}x{Number(product.hoopCm) + Number(settings.marginCm) * 2} cm)
            </p>
          )}
          <div className="grid sm:grid-cols-3 gap-x-3">
            <Field label="Puntadas"><Input type="number" value={product.calc?.stitches || ""} onChange={(e) => applyAutoToItems({ ...product.calc, stitches: e.target.value })} placeholder="Ej: 5000" /></Field>
            <Field label="Colores"><Input type="number" value={product.calc?.colors || ""} onChange={(e) => applyAutoToItems({ ...product.calc, colors: e.target.value })} placeholder="Ej: 4" /></Field>
            <Field label="Hilo">
              <Select value={product.calc?.hiloId || ""} onChange={(e) => applyAutoToItems({ ...product.calc, hiloId: e.target.value })}>
                <option value="">— sin hilo —</option>
                {hilos.map((m) => <option key={m.id} value={m.id}>{m.name} ({money(m.pricePerMeter)}/m)</option>)}
              </Select>
            </Field>
          </div>
          {calc.threadMeters > 0 && <p className="text-[11px]" style={{ color: MUTED, ...sans }}>Hilo estimado: {calc.threadMeters.toFixed(1)} metros</p>}

          <div className="grid sm:grid-cols-2 gap-x-3 mt-2">
            <Field label="Botón / Woggle" hint="Para pasapañuelos: precio del pack ÷ cantidad de botones que trae.">
              <Select value={product.calc?.botonId || ""} onChange={(e) => applyAutoToItems({ ...product.calc, botonId: e.target.value })}>
                <option value="">— sin botón —</option>
                {botones.map((m) => <option key={m.id} value={m.id}>{m.name} ({money(m.pricePerUnit)}/u)</option>)}
              </Select>
            </Field>
            <Field label="Cantidad de botones">
              <Input type="number" value={product.calc?.botonQty || ""} onChange={(e) => applyAutoToItems({ ...product.calc, botonQty: e.target.value })} placeholder="Ej: 4" />
            </Field>
          </div>
          {calc.botonCost > 0 && <p className="text-[11px]" style={{ color: MUTED, ...sans }}>Costo de botones: {money(calc.botonCost)}</p>}
          {botones.length === 0 && <p className="text-[11px]" style={{ color: MUTED, opacity: 0.8, ...sans }}>Cargá tus botones en Inventario (tipo "Botón / Woggle") para que aparezcan acá.</p>}
        </div>

        <div className="mt-2 mb-1 flex items-center justify-between">
          <span className="block text-[11px] font-semibold tracking-widest uppercase" style={{ color: MUTED, ...sans }}>Insumos del diseño</span>
          <button onClick={addItem} className="text-xs flex items-center gap-1" style={{ color: GOLD_LIGHT }}><Plus size={12} /> Insumo manual</button>
        </div>
        <div className="space-y-2 mb-3">
          {(product.items || []).map((it) => (
            <div key={it.id} className="flex gap-2 items-center">
              {it.auto ? <div className={inputCls + " flex-1"} style={{ ...inputStyle, color: GOLD_LIGHT, background: PANEL2 }}>{it.name}</div>
                : <Input className="flex-1" placeholder="Nombre" value={it.name} onChange={(e) => updateItem(it.id, { name: e.target.value })} />}
              <Input type="number" className="w-24" placeholder="Costo" value={it.cost} disabled={it.auto} onChange={(e) => updateItem(it.id, { cost: e.target.value })} />
              {!it.auto && <button onClick={() => removeItem(it.id)} style={{ color: RED }}><Trash2 size={14} /></button>}
            </div>
          ))}
          {(!product.items || product.items.length === 0) && <p className="text-xs" style={{ color: MUTED, ...sans }}>Sin insumos cargados todavía.</p>}
        </div>

        <div className="grid sm:grid-cols-2 gap-x-4">
          <Field label="Horas de trabajo"><Input type="number" value={product.laborHours} onChange={(e) => update({ laborHours: e.target.value })} placeholder="0" /></Field>
          <Field label="Valor de tu hora"><Input type="number" value={product.laborRate} onChange={(e) => update({ laborRate: e.target.value })} placeholder="0" /></Field>
        </div>

        <div className="rounded-lg p-3 my-3 text-sm" style={{ background: PANEL2, ...sans }}><div className="flex justify-between"><span style={{ color: MUTED }}>Costo unitario</span><span className="font-semibold">{money(cost)}</span></div></div>

        <Field label="Precio de venta (unitario)"><Input type="number" value={product.salePrice} onChange={(e) => update({ salePrice: e.target.value })} placeholder="0" /></Field>
        <Field label="Seña / monto ya cobrado (opcional)"><Input type="number" value={product.amountPaid || ""} onChange={(e) => update({ amountPaid: e.target.value })} placeholder="0" /></Field>

        <div className="rounded-lg p-3 mb-4 text-sm space-y-1" style={{ background: PANEL2, ...sans }}>
          <div className="flex justify-between" style={{ color: profitUnit >= 0 ? GREEN : RED, fontWeight: 600 }}><span>Ganancia unitaria</span><span>{money(profitUnit)} {marginPct !== null && `(${marginPct}%)`}</span></div>
          <div className="flex justify-between" style={{ color: GOLD_LIGHT, fontWeight: 600 }}><span>Total venta (x{qty})</span><span>{money((Number(product.salePrice) || 0) * qty)}</span></div>
          {pending > 0 && <div className="flex justify-between" style={{ color: RED, fontWeight: 600 }}><span>Saldo pendiente de cobro</span><span>{money(pending)}</span></div>}
        </div>

        <div className="mb-1 block text-[11px] font-semibold tracking-widest uppercase" style={{ color: MUTED, ...sans }}>Si ya lo vendiste: distribuí el dinero (opcional)</div>
        <div className="grid grid-cols-3 gap-2 mb-2">
          {FIN_CATS.map(({ key, label }) => (<Field key={key} label={label}><Input type="number" value={product.alloc?.[key] || ""} onChange={(e) => update({ alloc: { ...product.alloc, [key]: e.target.value } })} placeholder="0" /></Field>))}
        </div>
        {allocTotal > 0 && <p className="text-xs mb-3" style={{ color: MUTED, ...sans }}>Total distribuido: {money(allocTotal)}. Se guarda como movimientos en Resumen al guardar.</p>}

        <Field label="Notas"><TextArea rows={2} value={product.notes} onChange={(e) => update({ notes: e.target.value })} /></Field>

        <div className="flex gap-2 mt-4 flex-wrap">
          <GoldButton onClick={handleSave} className="flex-1">Guardar diseño</GoldButton>
          <GhostButton onClick={() => onSaveAsTemplate(product)}><Layers size={14} /> Plantilla</GhostButton>
          <GhostButton onClick={onCancel}>Cancelar</GhostButton>
        </div>
      </Card>
    </div>
  );
}

/* ===================================================================== */
/* HISTORIAL                                                              */
/* ===================================================================== */

function Historial({ products, setProducts, types, clients, search, setSearch }) {
  const [filterType, setFilterType] = useState("");
  const [filterEstado, setFilterEstado] = useState("");

  const filtered = products.filter((p) =>
    (!filterType || p.type === filterType) &&
    (!filterEstado || p.estado === filterEstado) &&
    (!search.trim() || p.name.toLowerCase().includes(search.trim().toLowerCase()) || p.type.toLowerCase().includes(search.trim().toLowerCase()))
  );
  const setEstado = (id, estado) => setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, estado } : p)));
  const clientName = (id) => clients.find((c) => c.id === id)?.name;

  return (
    <div>
      <div className="flex items-center justify-between mb-4"><h2 className="text-base font-semibold" style={{ color: GOLD_LIGHT }}>Historial de diseños</h2></div>

      <div className="flex flex-wrap gap-2 mb-4" style={sans}>
        <div className="flex items-center gap-1.5 rounded-lg px-2.5" style={{ background: PANEL2, border: `1px solid ${BORDER}` }}>
          <Search size={13} style={{ color: MUTED }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar…" className="bg-transparent text-sm py-2 focus:outline-none w-32" style={{ color: CREAM }} />
        </div>
        <Select className="!w-auto" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">Todas las categorías</option>{types.map((t) => <option key={t}>{t}</option>)}
        </Select>
        <Select className="!w-auto" value={filterEstado} onChange={(e) => setFilterEstado(e.target.value)}>
          <option value="">Todos los estados</option>{ESTADOS.map((e) => <option key={e}>{e}</option>)}
        </Select>
        {(filterType || filterEstado || search) && (<button onClick={() => { setFilterType(""); setFilterEstado(""); setSearch(""); }} className="text-xs" style={{ color: GOLD_LIGHT }}>Limpiar filtros</button>)}
      </div>

      {filtered.length === 0 ? (
        <Card className="p-8 text-center text-sm" style={{ color: MUTED, ...sans }}>No hay diseños con esos filtros.</Card>
      ) : (
        <div className="space-y-2" style={sans}>
          {filtered.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((p) => {
            const cost = calcCost(p);
            const qty = Number(p.quantity) || 1;
            const total = (Number(p.salePrice) || 0) * qty;
            const pending = pendingAmount(p);
            return (
              <Card key={p.id} className="p-3 flex items-center gap-3 flex-wrap">
                <div className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center shrink-0" style={{ background: PANEL2 }}>
                  {p.image ? <img src={p.image} className="w-full h-full object-cover" /> : <ImageIcon size={16} style={{ color: BORDER }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{p.name}{clientName(p.clientId) && ` · ${clientName(p.clientId)}`}</p>
                  <p className="text-xs truncate" style={{ color: MUTED }}>{p.date} · {p.type} · {p.hoop} · costo {money(cost)} {pending > 0 && `· debe ${money(pending)}`}</p>
                </div>
                <div className="text-right"><p className="text-sm font-semibold" style={{ color: GOLD_LIGHT }}>{money(total)}</p><p className="text-[11px]" style={{ color: MUTED }}>x{qty}</p></div>
                <Select className="!w-auto !py-1 !text-xs" value={p.estado} onChange={(e) => setEstado(p.id, e.target.value)} style={{ color: ESTADO_COLOR[p.estado] }}>
                  {ESTADOS.map((e) => <option key={e}>{e}</option>)}
                </Select>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ===================================================================== */
/* CALENDARIO DE CONTENIDO                                                */
/* ===================================================================== */

function Calendario({ posts, setPosts }) {
  const [cursor, setCursor] = useState(new Date(today()));
  const [selected, setSelected] = useState(dateStr(new Date()));
  const [form, setForm] = useState(null);

  const year = cursor.getFullYear(), month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // lunes=0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const postsFor = (ds) => posts.filter((p) => p.date === ds);
  const selectedPosts = postsFor(selected);

  const startNew = () => setForm({ id: uid(), date: selected, tag: "publicacion", title: "", description: "" });
  const save = () => {
    if (!form.title.trim()) return alert("Poné un título para la publicación.");
    setPosts((prev) => { const exists = prev.some((p) => p.id === form.id); return exists ? prev.map((p) => (p.id === form.id ? form : p)) : [form, ...prev]; });
    setForm(null);
  };
  const remove = (id) => setPosts((prev) => prev.filter((p) => p.id !== id));

  return (
    <div>
      <h2 className="text-base font-semibold mb-1" style={{ color: GOLD_LIGHT }}>Calendario de contenido</h2>
      <p className="text-xs mb-4" style={{ color: MUTED, ...sans }}>Planificá tus historias, publicaciones y reels.</p>

      <div className="grid lg:grid-cols-[1fr_320px] gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3" style={sans}>
            <button onClick={() => setCursor(new Date(year, month - 1, 1))} className="p-1.5 rounded-lg" style={{ border: `1px solid ${BORDER}`, color: MUTED }}><ChevronLeft size={15} /></button>
            <p className="text-sm font-semibold" style={{ color: GOLD_LIGHT }}>{MONTHS[month]} {year}</p>
            <button onClick={() => setCursor(new Date(year, month + 1, 1))} className="p-1.5 rounded-lg" style={{ border: `1px solid ${BORDER}`, color: MUTED }}><ChevronRight size={15} /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 mb-1" style={sans}>
            {WEEKDAYS.map((w) => <div key={w} className="text-center text-[11px] py-1" style={{ color: MUTED }}>{w}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((d, i) => {
              if (!d) return <div key={i} />;
              const ds = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
              const dayPosts = postsFor(ds);
              const isSelected = ds === selected;
              const isToday = ds === today();
              return (
                <button key={i} onClick={() => setSelected(ds)} className="aspect-square rounded-lg p-1 flex flex-col items-center justify-start transition-all"
                  style={{ background: isSelected ? PANEL2 : "transparent", border: `1px solid ${isSelected ? GOLD : isToday ? BORDER : "transparent"}`, color: isToday ? GOLD_LIGHT : CREAM }}>
                  <span className="text-xs" style={sans}>{d}</span>
                  {dayPosts.length > 0 && (
                    <div className="flex gap-0.5 mt-1 flex-wrap justify-center">
                      {dayPosts.slice(0, 3).map((p) => (<span key={p.id} className="w-1.5 h-1.5 rounded-full" style={{ background: POST_TAGS.find((t) => t.key === p.tag)?.color }} />))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          <div className="flex gap-3 mt-3" style={sans}>
            {POST_TAGS.map((t) => (<div key={t.key} className="flex items-center gap-1 text-[11px]" style={{ color: MUTED }}><span className="w-2 h-2 rounded-full" style={{ background: t.color }} />{t.label}</div>))}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold" style={{ color: GOLD_LIGHT, ...sans }}>{selected}</p>
            <button onClick={startNew} className="text-xs flex items-center gap-1" style={{ color: GOLD_LIGHT, ...sans }}><Plus size={13} /> Agregar</button>
          </div>

          {form && (
            <div className="rounded-lg p-3 mb-3" style={{ background: PANEL2 }}>
              <Field label="Título"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Ej: Pañuelo nuevo en stock" /></Field>
              <Field label="Tipo">
                <div className="flex gap-2">
                  {POST_TAGS.map((t) => (
                    <button key={t.key} onClick={() => setForm({ ...form, tag: t.key })} className="flex-1 text-xs py-1.5 rounded-lg flex items-center justify-center gap-1" style={{ background: form.tag === t.key ? t.color : "transparent", color: form.tag === t.key ? "#171109" : MUTED, border: `1px solid ${form.tag === t.key ? t.color : BORDER}` }}>
                      <t.icon size={12} /> {t.label}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Descripción"><TextArea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Detalle del contenido, guion, hashtags…" /></Field>
              <div className="flex gap-2"><GoldButton onClick={save} className="flex-1">Guardar</GoldButton><GhostButton onClick={() => setForm(null)}>Cancelar</GhostButton></div>
            </div>
          )}

          {selectedPosts.length === 0 && !form ? (
            <p className="text-sm" style={{ color: MUTED, ...sans }}>Sin publicaciones este día.</p>
          ) : (
            <div className="space-y-2">
              {selectedPosts.map((p) => {
                const tag = POST_TAGS.find((t) => t.key === p.tag);
                return (
                  <div key={p.id} className="rounded-lg p-3" style={{ background: PANEL2 }}>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-medium" style={sans}>{p.title}</p>
                      <Badge color={tag?.color}>{tag?.label}</Badge>
                    </div>
                    {p.description && <p className="text-xs mb-2" style={{ color: MUTED, ...sans }}>{p.description}</p>}
                    <div className="flex gap-2">
                      <button onClick={() => setForm(p)} className="text-xs" style={{ color: GOLD_LIGHT, ...sans }}>Editar</button>
                      <button onClick={() => remove(p.id)} className="text-xs" style={{ color: RED, ...sans }}>Eliminar</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

/* ===================================================================== */
/* CLIENTES                                                               */
/* ===================================================================== */

function Clientes({ clients, setClients, products }) {
  const [form, setForm] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const startNew = () => setForm({ id: uid(), name: "", phone: "", notes: "" });
  const save = () => { if (!form.name.trim()) return alert("Poné un nombre."); setClients((prev) => { const exists = prev.some((c) => c.id === form.id); return exists ? prev.map((c) => (c.id === form.id ? form : c)) : [form, ...prev]; }); setForm(null); };
  const remove = (id) => { if (confirm("¿Eliminar este cliente?")) setClients((prev) => prev.filter((c) => c.id !== id)); };
  const ordersFor = (id) => products.filter((p) => p.clientId === id);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div><h2 className="text-base font-semibold" style={{ color: GOLD_LIGHT }}>Clientes</h2><p className="text-xs" style={{ color: MUTED, ...sans }}>{clients.length} clientes</p></div>
        <GoldButton onClick={startNew}><Plus size={15} /> Nuevo cliente</GoldButton>
      </div>

      {form && (
        <Card className="p-4 mb-4">
          <div className="grid sm:grid-cols-2 gap-x-4">
            <Field label="Nombre"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Teléfono / contacto"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          </div>
          <Field label="Notas"><TextArea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Preferencias, talles, colores favoritos…" /></Field>
          <div className="flex gap-2"><GoldButton onClick={save} className="flex-1">Guardar</GoldButton><GhostButton onClick={() => setForm(null)}>Cancelar</GhostButton></div>
        </Card>
      )}

      {clients.length === 0 && !form ? (
        <Card className="p-8 text-center text-sm" style={{ color: MUTED, ...sans }}>Todavía no cargaste clientes.</Card>
      ) : (
        <div className="space-y-2" style={sans}>
          {clients.map((c) => {
            const orders = ordersFor(c.id);
            const totalSpent = orders.reduce((s, p) => s + (Number(p.salePrice) || 0) * (Number(p.quantity) || 1), 0);
            const isOpen = expanded === c.id;
            return (
              <Card key={c.id} className="p-3">
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setExpanded(isOpen ? null : c.id)}>
                    <p className="text-sm font-medium">{c.name}</p>
                    <p className="text-xs" style={{ color: MUTED }}>{c.phone || "—"} · {orders.length} pedido(s) · {money(totalSpent)} gastado</p>
                  </div>
                  <button onClick={() => setForm(c)} style={{ color: MUTED }}><Pencil size={14} /></button>
                  <button onClick={() => remove(c.id)} style={{ color: RED }}><Trash2 size={14} /></button>
                </div>
                {isOpen && (
                  <div className="mt-3 pt-3 space-y-1.5" style={{ borderTop: `1px solid ${BORDER}` }}>
                    {c.notes && <p className="text-xs mb-2" style={{ color: MUTED }}>{c.notes}</p>}
                    {orders.length === 0 ? <p className="text-xs" style={{ color: MUTED }}>Sin pedidos todavía.</p> : orders.map((o) => (
                      <div key={o.id} className="flex justify-between text-xs"><span>{o.name} ({o.date})</span><span style={{ color: GOLD_LIGHT }}>{money((Number(o.salePrice) || 0) * (Number(o.quantity) || 1))}</span></div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ===================================================================== */
/* GALERÍA                                                                */
/* ===================================================================== */

function Galeria({ products }) {
  const withImage = products.filter((p) => p.image);
  return (
    <div>
      <h2 className="text-base font-semibold mb-1" style={{ color: GOLD_LIGHT }}>Galería</h2>
      <p className="text-xs mb-4" style={{ color: MUTED, ...sans }}>{withImage.length} fotos de tus diseños.</p>
      {withImage.length === 0 ? (
        <Card className="p-8 text-center text-sm" style={{ color: MUTED, ...sans }}>Todavía no subiste fotos. Agregalas desde la Calculadora al crear un diseño.</Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {withImage.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((p) => (
            <Card key={p.id} className="overflow-hidden transition-transform hover:-translate-y-0.5">
              <div className="aspect-square" style={{ background: PANEL2 }}><img src={p.image} className="w-full h-full object-cover" /></div>
              <div className="p-2" style={sans}>
                <p className="text-xs font-medium truncate">{p.name}</p>
                <p className="text-[11px]" style={{ color: MUTED }}>{p.type} · {p.date}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ===================================================================== */
/* PROVEEDORES                                                            */
/* ===================================================================== */

function Proveedores({ suppliers, setSuppliers, materials }) {
  const [form, setForm] = useState(null);
  const startNew = () => setForm({ id: uid(), name: "", phone: "", address: "", items: "", notes: "" });
  const save = () => { if (!form.name.trim()) return alert("Poné un nombre."); setSuppliers((prev) => { const exists = prev.some((s) => s.id === form.id); return exists ? prev.map((s) => (s.id === form.id ? form : s)) : [form, ...prev]; }); setForm(null); };
  const remove = (id) => { if (confirm("¿Eliminar este proveedor?")) setSuppliers((prev) => prev.filter((s) => s.id !== id)); };
  const materialsFrom = (id) => materials.filter((m) => m.supplierId === id);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div><h2 className="text-base font-semibold" style={{ color: GOLD_LIGHT }}>Proveedores</h2><p className="text-xs" style={{ color: MUTED, ...sans }}>{suppliers.length} lugares de compra</p></div>
        <GoldButton onClick={startNew}><Plus size={15} /> Nuevo proveedor</GoldButton>
      </div>

      {form && (
        <Card className="p-4 mb-4">
          <div className="grid sm:grid-cols-2 gap-x-4">
            <Field label="Nombre"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej: Mercería Don José" /></Field>
            <Field label="Teléfono / contacto"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
          </div>
          <Field label="Dirección"><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
          <Field label="Qué le compro"><Input value={form.items} onChange={(e) => setForm({ ...form, items: e.target.value })} placeholder="Ej: hilos, entretela" /></Field>
          <Field label="Notas"><TextArea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          <div className="flex gap-2"><GoldButton onClick={save} className="flex-1">Guardar</GoldButton><GhostButton onClick={() => setForm(null)}>Cancelar</GhostButton></div>
        </Card>
      )}

      {suppliers.length === 0 && !form ? (
        <Card className="p-8 text-center text-sm" style={{ color: MUTED, ...sans }}>Todavía no cargaste proveedores.</Card>
      ) : (
        <div className="space-y-2" style={sans}>
          {suppliers.map((s) => (
            <Card key={s.id} className="p-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{s.name}</p>
                  <p className="text-xs" style={{ color: MUTED }}>{s.phone || "—"} · {s.items || "sin detallar"} · {materialsFrom(s.id).length} insumo(s) cargados</p>
                </div>
                <button onClick={() => setForm(s)} style={{ color: MUTED }}><Pencil size={14} /></button>
                <button onClick={() => remove(s.id)} style={{ color: RED }}><Trash2 size={14} /></button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/* ===================================================================== */
/* RESUMEN                                                                */
/* ===================================================================== */

function Resumen({ finance, setFinance, products, types }) {
  const [form, setForm] = useState(null);

  const totals = FIN_CATS.reduce((acc, { key }) => { acc[key] = finance.filter((f) => f.type === key).reduce((s, f) => s + (Number(f.amount) || 0), 0); return acc; }, {});
  const balance = (totals.ingreso || 0) - (totals.gasto || 0) - (totals.reinversion || 0);
  const ingresos = finance.filter((f) => f.type === "ingreso");
  const ticketProm = ingresos.length ? Math.round(totals.ingreso / ingresos.length) : 0;
  const vendidos = products.filter((p) => p.estado === "Vendido" || p.estado === "Entregado");
  const catCount = {};
  vendidos.forEach((p) => { catCount[p.type] = (catCount[p.type] || 0) + (Number(p.quantity) || 1); });
  const topCat = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
  const pendientesCobro = products.filter((p) => (p.estado === "Vendido" || p.estado === "Entregado") && pendingAmount(p) > 0);

  const monthly = useMemo(() => {
    const map = {};
    ingresos.forEach((f) => { const d = new Date(f.date); if (isNaN(d)) return; const key = `${d.getFullYear()}-${d.getMonth()}`; map[key] = (map[key] || 0) + Number(f.amount); });
    return Object.entries(map).sort((a, b) => (a[0] > b[0] ? 1 : -1)).slice(-8).map(([key, val]) => { const [y, m] = key.split("-").map(Number); return { name: `${MONTHS_SHORT[m]} '${String(y).slice(2)}`, total: val }; });
  }, [ingresos]);

  const rentabilidad = useMemo(() => {
    return types.map((t) => {
      const ps = vendidos.filter((p) => p.type === t);
      const profit = ps.reduce((s, p) => s + ((Number(p.salePrice) || 0) - calcCost(p)) * (Number(p.quantity) || 1), 0);
      return { name: t, ganancia: profit };
    }).filter((r) => r.ganancia !== 0);
  }, [vendidos, types]);

  const startNew = (type) => setForm({ id: uid(), type: type || "gasto", amount: "", date: today(), place: "", category: "", projectId: "" });
  const save = () => { if (!form.amount) return alert("Poné un monto."); setFinance((prev) => { const exists = prev.some((f) => f.id === form.id); const proj = products.find((p) => p.id === form.projectId); const entry = { ...form, projectName: proj ? proj.name : "" }; return exists ? prev.map((f) => (f.id === form.id ? entry : f)) : [entry, ...prev]; }); setForm(null); };
  const remove = (id) => setFinance((prev) => prev.filter((f) => f.id !== id));

  return (
    <div>
      <h2 className="text-base font-semibold mb-1" style={{ color: GOLD_LIGHT }}>Resumen del taller</h2>
      <p className="text-xs mb-4" style={{ color: MUTED, ...sans }}>Lo que vendiste, gastaste y reinvertiste.</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {FIN_CATS.map(({ key, label, color, icon: Icon }) => (
          <Card key={key} className="p-3" style={sans}><div className="flex items-center gap-1.5 text-xs mb-1" style={{ color: MUTED }}><Icon size={13} style={{ color }} />{label}</div><p className="text-base font-semibold" style={{ color }}>{money(totals[key] || 0)}</p></Card>
        ))}
        <Card className="p-3" style={{ ...sans, background: PANEL2 }}><div className="text-xs mb-1" style={{ color: MUTED }}>Balance</div><p className="text-base font-semibold" style={{ color: balance >= 0 ? GREEN : RED }}>{money(balance)}</p></Card>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 mb-5">
        <Card className="p-3" style={sans}><div className="text-xs mb-1" style={{ color: MUTED }}>Ticket promedio</div><p className="text-base font-semibold">{money(ticketProm)}</p></Card>
        <Card className="p-3" style={sans}><div className="text-xs mb-1" style={{ color: MUTED }}>Unidades vendidas</div><p className="text-base font-semibold">{vendidos.reduce((s, p) => s + (Number(p.quantity) || 1), 0)}</p></Card>
        <Card className="p-3" style={sans}><div className="text-xs mb-1" style={{ color: MUTED }}>Categoría top</div><p className="text-base font-semibold">{topCat}</p></Card>
      </div>

      <Card className="p-4 mb-5">
        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: GOLD_LIGHT, ...sans }}>Evolución mensual de ingresos</p>
        {monthly.length === 0 ? <p className="text-sm" style={{ color: MUTED, ...sans }}>Todavía no hay ingresos registrados.</p> : (
          <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={monthly}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted)" fontSize={11} tickLine={false} axisLine={{ stroke: "var(--border)" }} />
                <YAxis stroke="var(--muted)" fontSize={11} tickLine={false} axisLine={false} width={50} tickFormatter={(v) => money(v)} />
                <Tooltip contentStyle={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--cream)" }} formatter={(v) => money(v)} />
                <Bar dataKey="total" fill="var(--gold)" radius={[6, 6, 0, 0]} animationDuration={700} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {rentabilidad.length > 0 && (
        <Card className="p-4 mb-5">
          <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: GOLD_LIGHT, ...sans }}>Rentabilidad por categoría</p>
          <div style={{ width: "100%", height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={rentabilidad} layout="vertical">
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" stroke="var(--muted)" fontSize={11} tickFormatter={(v) => money(v)} />
                <YAxis dataKey="name" type="category" stroke="var(--muted)" fontSize={11} width={90} />
                <Tooltip contentStyle={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--cream)" }} formatter={(v) => money(v)} />
                <Bar dataKey="ganancia" fill="var(--green)" radius={[0, 6, 6, 0]} animationDuration={700} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      {pendientesCobro.length > 0 && (
        <Card className="p-4 mb-5">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: GOLD_LIGHT, ...sans }}><Receipt size={13} /> Cuentas pendientes de cobro</div>
          <div className="space-y-1.5" style={sans}>
            {pendientesCobro.map((p) => (<div key={p.id} className="flex justify-between text-sm"><span>{p.name}</span><span style={{ color: RED, fontWeight: 600 }}>{money(pendingAmount(p))}</span></div>))}
          </div>
        </Card>
      )}

      <div className="flex flex-wrap gap-2 mb-4" style={sans}>
        {FIN_CATS.map(({ key, label }) => (<button key={key} onClick={() => startNew(key)} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all hover:brightness-110 active:scale-[0.97]" style={{ background: PANEL2, border: `1px solid ${BORDER}`, color: CREAM }}><Plus size={14} /> {label}</button>))}
      </div>

      {form && (
        <Card className="p-4 mb-4">
          <div className="grid sm:grid-cols-2 gap-x-4">
            <Field label="Tipo"><Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{FIN_CATS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</Select></Field>
            <Field label="Monto"><Input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
            <Field label="Fecha"><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
            <Field label="Lugar"><Input value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} /></Field>
            <Field label="Descripción"><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
            <Field label="Diseño asociado (opcional)"><Select value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}><option value="">— ninguno —</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select></Field>
          </div>
          <div className="flex gap-2"><GoldButton onClick={save} className="flex-1">Guardar</GoldButton><GhostButton onClick={() => setForm(null)}>Cancelar</GhostButton></div>
        </Card>
      )}

      {finance.length === 0 ? <Card className="p-8 text-center text-sm" style={{ color: MUTED, ...sans }}>Sin movimientos todavía.</Card> : (
        <div className="space-y-2" style={sans}>
          {finance.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).map((f) => {
            const cat = FIN_CATS.find((c) => c.key === f.type);
            return (
              <Card key={f.id} className="p-3 flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{f.category || cat?.label}</p><p className="text-xs truncate" style={{ color: MUTED }}>{f.date} {f.place && `· ${f.place}`} {f.projectName && `· ${f.projectName}`}</p></div>
                <span className="text-sm font-semibold whitespace-nowrap" style={{ color: cat?.color }}>{money(f.amount)}</span>
                <button onClick={() => remove(f.id)} style={{ color: RED }}><Trash2 size={14} /></button>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ===================================================================== */
/* INVENTARIO                                                             */
/* ===================================================================== */

function Inventario({ materials, setMaterials, suppliers }) {
  const [form, setForm] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(null);
  const startNew = () => setForm({ id: uid(), kind: "tela", name: "", place: "", supplierId: "", date: today(), notes: "", purchasePrice: "", lengthM: "1", widthM: "1.4", pricePerM2: "", spoolMeters: "", pricePerMeter: "", unitCost: "", stockQty: "", minStock: "", priceHistory: [], packQty: "", pricePerUnit: "" });

  const recompute = (f) => {
    if (f.kind === "tela" || f.kind === "entretela") {
      const area = (Number(f.lengthM) || 0) * (Number(f.widthM) || 0);
      return { ...f, pricePerM2: area > 0 ? round2((Number(f.purchasePrice) || 0) / area) : 0 };
    }
    if (f.kind === "hilo") return { ...f, pricePerMeter: Number(f.spoolMeters) > 0 ? round2((Number(f.purchasePrice) || 0) / Number(f.spoolMeters)) : 0 };
    if (f.kind === "boton") return { ...f, pricePerUnit: Number(f.packQty) > 0 ? round2((Number(f.purchasePrice) || 0) / Number(f.packQty)) : 0 };
    return f;
  };
  const update = (patch) => setForm((f) => recompute({ ...f, ...patch }));

  const save = () => {
    if (!form.name.trim()) return alert("Poné un nombre para el insumo.");
    let f = recompute(form);
    const prevMaterial = materials.find((m) => m.id === f.id);
    const newPrice = f.kind === "hilo" ? f.pricePerMeter : f.kind === "tela" || f.kind === "entretela" ? f.pricePerM2 : f.kind === "boton" ? f.pricePerUnit : f.unitCost;
    const oldPrice = prevMaterial ? (prevMaterial.kind === "hilo" ? prevMaterial.pricePerMeter : prevMaterial.kind === "tela" || prevMaterial.kind === "entretela" ? prevMaterial.pricePerM2 : prevMaterial.kind === "boton" ? prevMaterial.pricePerUnit : prevMaterial.unitCost) : null;
    if (prevMaterial && oldPrice !== null && Number(oldPrice) !== Number(newPrice)) {
      f = { ...f, priceHistory: [...(prevMaterial.priceHistory || []), { date: today(), price: oldPrice }] };
    }
    setMaterials((prev) => { const exists = prev.some((m) => m.id === f.id); return exists ? prev.map((m) => (m.id === f.id ? f : m)) : [f, ...prev]; });
    setForm(null);
  };
  const remove = (id) => { if (confirm("¿Eliminar este insumo?")) setMaterials((prev) => prev.filter((m) => m.id !== id)); };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div><h2 className="text-base font-semibold" style={{ color: GOLD_LIGHT }}>Inventario de insumos</h2><p className="text-xs" style={{ color: MUTED, ...sans }}>{materials.length} insumos cargados</p></div>
        <GoldButton onClick={startNew}><Plus size={15} /> Nuevo insumo</GoldButton>
      </div>

      {form && (
        <Card className="p-4 mb-4">
          <div className="grid sm:grid-cols-2 gap-x-4">
            <Field label="Tipo de insumo"><Select value={form.kind} onChange={(e) => update({ kind: e.target.value })}>{MATERIAL_KINDS.map((k) => <option key={k.key} value={k.key}>{k.label}</option>)}</Select></Field>
            <Field label="Nombre"><Input value={form.name} onChange={(e) => update({ name: e.target.value })} placeholder={form.kind === "hilo" ? "Ej: Mouliné azul DMC" : "Ej: Lino crudo"} /></Field>
          </div>
          {(form.kind === "tela" || form.kind === "entretela") && (<>
            <div className="grid sm:grid-cols-3 gap-x-4">
              <Field label="Precio pagado"><Input type="number" value={form.purchasePrice} onChange={(e) => update({ purchasePrice: e.target.value })} /></Field>
              <Field label="Largo comprado (m)"><Input type="number" step="0.1" value={form.lengthM} onChange={(e) => update({ lengthM: e.target.value })} /></Field>
              <Field label="Ancho del rollo (m)"><Input type="number" step="0.1" value={form.widthM} onChange={(e) => update({ widthM: e.target.value })} /></Field>
            </div>
            <p className="text-xs -mt-2 mb-3" style={{ color: MUTED, ...sans }}>Precio por m²: <strong style={{ color: GOLD_LIGHT }}>{money(form.pricePerM2)}</strong></p>
          </>)}
          {form.kind === "hilo" && (<>
            <div className="grid sm:grid-cols-2 gap-x-4">
              <Field label="Precio pagado"><Input type="number" value={form.purchasePrice} onChange={(e) => update({ purchasePrice: e.target.value })} /></Field>
              <Field label="Metros de la madeja/cono"><Input type="number" value={form.spoolMeters} onChange={(e) => update({ spoolMeters: e.target.value })} /></Field>
            </div>
            <p className="text-xs -mt-2 mb-3" style={{ color: MUTED, ...sans }}>Precio por metro: <strong style={{ color: GOLD_LIGHT }}>{money(form.pricePerMeter)}</strong></p>
          </>)}
          {form.kind === "boton" && (<>
            <div className="grid sm:grid-cols-2 gap-x-4">
              <Field label="Precio pagado por el pack" hint="Ej: el pack de 24 botones de colores"><Input type="number" value={form.purchasePrice} onChange={(e) => update({ purchasePrice: e.target.value })} /></Field>
              <Field label="Cantidad de botones en el pack"><Input type="number" value={form.packQty} onChange={(e) => update({ packQty: e.target.value })} placeholder="Ej: 24" /></Field>
            </div>
            <p className="text-xs -mt-2 mb-3" style={{ color: MUTED, ...sans }}>Precio por botón: <strong style={{ color: GOLD_LIGHT }}>{money(form.pricePerUnit)}</strong></p>
          </>)}
          {form.kind === "otro" && <Field label="Costo unitario"><Input type="number" value={form.unitCost} onChange={(e) => update({ unitCost: e.target.value })} /></Field>}
          <div className="grid sm:grid-cols-2 gap-x-4">
            <Field label="Cantidad en stock" hint="Para recibir alerta cuando se esté por terminar."><Input type="number" value={form.stockQty} onChange={(e) => update({ stockQty: e.target.value })} /></Field>
            <Field label="Stock mínimo (alerta)"><Input type="number" value={form.minStock} onChange={(e) => update({ minStock: e.target.value })} /></Field>
          </div>
          <div className="grid sm:grid-cols-2 gap-x-4">
            <Field label="Proveedor">
              <Select value={form.supplierId || ""} onChange={(e) => update({ supplierId: e.target.value, place: suppliers.find((s) => s.id === e.target.value)?.name || form.place })}>
                <option value="">— sin proveedor —</option>
                {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </Field>
            <Field label="Lugar de compra (texto libre)"><Input value={form.place} onChange={(e) => update({ place: e.target.value })} /></Field>
          </div>
          <Field label="Fecha"><Input type="date" value={form.date} onChange={(e) => update({ date: e.target.value })} /></Field>
          <Field label="Notas"><TextArea rows={2} value={form.notes} onChange={(e) => update({ notes: e.target.value })} /></Field>
          <div className="flex gap-2"><GoldButton onClick={save} className="flex-1">Guardar</GoldButton><GhostButton onClick={() => setForm(null)}>Cancelar</GhostButton></div>
        </Card>
      )}

      {materials.length === 0 && !form ? (
        <Card className="p-8 text-center text-sm" style={{ color: MUTED, ...sans }}>Todavía no cargaste insumos.</Card>
      ) : (
        <div className="space-y-2" style={sans}>
          {materials.map((m) => {
            const low = m.minStock && Number(m.stockQty) <= Number(m.minStock);
            const isOpen = historyOpen === m.id;
            return (
              <Card key={m.id} className="p-3" style={{ borderColor: low ? RED : BORDER }}>
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => (m.priceHistory || []).length > 0 && setHistoryOpen(isOpen ? null : m.id)}>
                    <p className="text-sm font-medium truncate">{m.name} <span style={{ color: MUTED }}>· {MATERIAL_KINDS.find((k) => k.key === m.kind)?.label}</span> {low && <AlertTriangle size={12} className="inline ml-1" style={{ color: RED }} />}</p>
                    <p className="text-xs" style={{ color: MUTED }}>{m.place || "—"} · {m.date} {m.stockQty !== "" && m.stockQty !== undefined && `· stock: ${m.stockQty}`}</p>
                  </div>
                  <span className="text-sm font-semibold whitespace-nowrap" style={{ color: GOLD_LIGHT }}>
                    {m.kind === "hilo" ? `${money(m.pricePerMeter)}/m` : m.kind === "tela" || m.kind === "entretela" ? `${money(m.pricePerM2)}/m²` : m.kind === "boton" ? `${money(m.pricePerUnit)}/u` : money(m.unitCost)}
                  </span>
                  <div className="flex gap-1">
                    <button onClick={() => setForm(m)} style={{ color: MUTED }}><Pencil size={14} /></button>
                    <button onClick={() => remove(m.id)} style={{ color: RED }}><Trash2 size={14} /></button>
                  </div>
                </div>
                {isOpen && (
                  <div className="mt-2 pt-2 text-xs space-y-1" style={{ borderTop: `1px solid ${BORDER}`, color: MUTED }}>
                    <p className="font-semibold" style={{ color: GOLD_LIGHT }}>Historial de precios</p>
                    {(m.priceHistory || []).slice().reverse().map((h, i) => (<div key={i} className="flex justify-between"><span>{h.date}</span><span>{money(h.price)}</span></div>))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ===================================================================== */
/* HERRAMIENTAS                                                           */
/* ===================================================================== */

function Herramientas({ settings, setSettings, products, materials, finance, setFinance, onDownloadBackup, onRestoreBackup, fileRestoreRef, onShowPriceList }) {
  const fileRef = useRef(null);
  const [importMsg, setImportMsg] = useState("");
  const update = (patch) => setSettings({ ...settings, ...patch });

  const onExcel = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
      const mapped = rows.map((r) => {
        const keys = Object.keys(r).reduce((o, k) => ({ ...o, [k.toLowerCase().trim()]: r[k] }), {});
        const amount = Number(keys.monto || keys.amount || keys.importe || 0);
        if (!amount) return null;
        let type = (keys.tipo || keys.categoria || keys.category || "gasto").toString().toLowerCase();
        if (type.includes("ingres")) type = "ingreso"; else if (type.includes("reinv")) type = "reinversion"; else type = "gasto";
        let date = keys.fecha || keys.date || today();
        if (typeof date === "number") { const d = XLSX.SSF.parse_date_code(date); date = `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}`; }
        return { id: uid(), type, amount, date: String(date), place: keys.lugar || keys.place || "", category: keys.descripcion || keys.detalle || keys.concepto || "", projectId: "", projectName: "" };
      }).filter(Boolean);
      if (mapped.length === 0) setImportMsg("No se encontraron filas con un monto válido. Revisá que haya una columna 'monto'.");
      else { setFinance((prev) => [...mapped, ...prev]); setImportMsg(`Se importaron ${mapped.length} movimientos a Resumen.`); }
    } catch (err) { setImportMsg("No se pudo leer el archivo. Probá exportarlo como .xlsx."); }
    e.target.value = "";
  };

  const exportExcel = () => {
    const wb = XLSX.utils.book_new();
    const prodRows = products.map((p) => ({ Fecha: p.date, Nombre: p.name, Categoria: p.type, Bastidor: p.hoop, Estado: p.estado, Costo_unit: calcCost(p), Precio_venta: p.salePrice, Cantidad: p.quantity }));
    const finRows = finance.map((f) => ({ Fecha: f.date, Tipo: f.type, Monto: f.amount, Lugar: f.place, Descripcion: f.category, Diseno: f.projectName }));
    wb.SheetNames.push("Diseños"); wb.Sheets["Diseños"] = XLSX.utils.json_to_sheet(prodRows);
    wb.SheetNames.push("Movimientos"); wb.Sheets["Movimientos"] = XLSX.utils.json_to_sheet(finRows);
    XLSX.writeFile(wb, "taller-del-irbis.xlsx");
  };

  return (
    <div className="max-w-xl">
      <h2 className="text-base font-semibold mb-1" style={{ color: GOLD_LIGHT }}>Herramientas</h2>
      <p className="text-xs mb-4" style={{ color: MUTED, ...sans }}>Ajustá la calculadora, generá tu lista de precios y respaldá tus datos.</p>

      <Card className="p-5 mb-5">
        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: GOLD_LIGHT, ...sans }}>Calculadora de costos</p>
        <Field label="Margen de tela para tensar en el bastidor"><div className="flex items-center gap-2"><Input type="number" value={settings.marginCm} onChange={(e) => update({ marginCm: e.target.value })} /><span className="text-sm" style={{ color: MUTED }}>cm por lado</span></div></Field>
        <Field label="Milímetros de hilo por puntada"><div className="flex items-center gap-2"><Input type="number" step="0.1" value={settings.mmPerStitch} onChange={(e) => update({ mmPerStitch: e.target.value })} /><span className="text-sm" style={{ color: MUTED }}>mm / puntada</span></div></Field>
        <Field label="Desperdicio de hilo por cambio de color"><div className="flex items-center gap-2"><Input type="number" value={settings.colorWasteCm} onChange={(e) => update({ colorWasteCm: e.target.value })} /><span className="text-sm" style={{ color: MUTED }}>cm por color</span></div></Field>
      </Card>

      <Card className="p-5 mb-5">
        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: GOLD_LIGHT, ...sans }}>Lista de precios pública</p>
        <p className="text-xs mb-3" style={{ color: MUTED, ...sans }}>Genera una lista lista para imprimir o guardar como PDF, agrupada por categoría, con el precio de venta de cada diseño.</p>
        <GoldButton onClick={onShowPriceList}><Printer size={14} /> Generar lista de precios</GoldButton>
      </Card>

      <Card className="p-5 mb-5">
        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: GOLD_LIGHT, ...sans }}>Importar / exportar</p>
        <div className="flex flex-wrap gap-2">
          <GhostButton onClick={() => fileRef.current?.click()}><FileSpreadsheet size={14} /> Importar Excel de gastos</GhostButton>
          <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={onExcel} />
          <GhostButton onClick={exportExcel}><Download size={14} /> Descargar todo (.xlsx)</GhostButton>
        </div>
        {importMsg && <p className="text-xs mt-3" style={{ color: MUTED, ...sans }}>{importMsg}</p>}
        <p className="text-[11px] mt-2" style={{ color: MUTED, opacity: 0.8, ...sans }}>El Excel a importar necesita al menos una columna "monto"; opcionalmente "fecha", "tipo", "lugar" y "descripción".</p>
      </Card>

      <Card className="p-5">
        <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: GOLD_LIGHT, ...sans }}>Respaldo completo</p>
        <p className="text-xs mb-3" style={{ color: MUTED, ...sans }}>Descargá todos tus datos (diseños, insumos, clientes, calendario, finanzas) en un archivo y restauralos cuando quieras, incluso en otro dispositivo.</p>
        <div className="flex flex-wrap gap-2">
          <GhostButton onClick={onDownloadBackup}><Download size={14} /> Descargar respaldo</GhostButton>
          <GhostButton onClick={() => fileRestoreRef.current?.click()}><UploadIcon size={14} /> Restaurar respaldo</GhostButton>
          <input ref={fileRestoreRef} type="file" accept=".json" className="hidden" onChange={onRestoreBackup} />
        </div>
      </Card>
    </div>
  );
}

/* ===================================================================== */
/* LISTA DE PRECIOS (overlay imprimible)                                  */
/* ===================================================================== */

function PriceListOverlay({ products, types, onClose }) {
  const grouped = types.map((t) => ({ type: t, items: products.filter((p) => p.type === t && p.salePrice) })).filter((g) => g.items.length > 0);
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-auto p-4" style={{ background: "rgba(0,0,0,0.6)" }}>
      <div className="w-full max-w-lg my-8">
        <div className="flex justify-end gap-2 mb-2 print:hidden">
          <GoldButton onClick={() => window.print()}><Printer size={14} /> Imprimir / Guardar PDF</GoldButton>
          <GhostButton onClick={onClose} className="!bg-white"><X size={14} /> Cerrar</GhostButton>
        </div>
        <div id="price-list-print" className="bg-white text-[#2A2014] rounded-xl p-8" style={serif}>
          <div className="text-center mb-6">
            <div className="text-3xl mb-1">🐆</div>
            <h1 className="text-xl font-semibold">Taller del Irbis</h1>
            <p className="text-xs" style={sans}>Lista de precios — {today()}</p>
          </div>
          {grouped.length === 0 ? (
            <p className="text-sm text-center" style={sans}>Todavía no hay diseños con precio de venta cargado.</p>
          ) : grouped.map((g) => (
            <div key={g.type} className="mb-5">
              <p className="text-sm font-semibold uppercase tracking-widest mb-2" style={{ ...sans, color: "#B5762A" }}>{g.type}</p>
              <div className="space-y-1">
                {g.items.map((p) => (
                  <div key={p.id} className="flex justify-between text-sm border-b border-dashed pb-1" style={{ ...sans, borderColor: "#E4D6BA" }}>
                    <span>{p.name}</span><span className="font-semibold">{money(p.salePrice)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
