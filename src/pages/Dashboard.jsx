import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { PencilLine, Check, X } from "lucide-react";
import useAuthStore from "../store/authStore";
import useDepensesStore from "../store/depensesStore";

function Skel({ h = 14, w = "70%", mb = 0 }) {
  return <div style={{ height: h, width: w, background: "#f1f5f9", borderRadius: 8, marginBottom: mb }} />;
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const {
    depenses, loading, fetchDepenses,
    getDepenses5DerniersMois, getTotalGeneral, categories,
    solde, setSolde, getBudgetStats,
  } = useDepensesStore();

  const [editSolde,  setEditSolde]  = useState(false);
  const [soldeInput, setSoldeInput] = useState(solde || "");

  useEffect(() => { if (user?.uid) fetchDepenses(user.uid); }, [user?.uid]);

  const data5        = getDepenses5DerniersMois();
  const total        = getTotalGeneral();
  const budgetStats  = getBudgetStats();
  const recent       = depenses.slice(0, 5);

  const moisAct = depenses
    .filter(d => {
      const dd = new Date(d.date);
      return dd.getMonth() === new Date().getMonth() && dd.getFullYear() === new Date().getFullYear();
    })
    .reduce((a, d) => a + Number(d.montant), 0);

  const soldeRestant = solde - total;

  const saveSolde = () => { setSolde(soldeInput); setEditSolde(false); };

  const pctColor = (p) => p >= 100 ? "#dc2626" : p >= 80 ? "#f59e0b" : "#1D4ED8";
  const pctBg    = (p) => p >= 100 ? "#fef2f2" : p >= 80 ? "#fffbeb" : "#eff6ff";
  const pctBorder= (p) => p >= 100 ? "#fecaca" : p >= 80 ? "#fed7aa" : "#bfdbfe";

  return (
    <div className="fadeIn">

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontWeight: 900, fontSize: 26, color: "#1e293b", marginBottom: 4 }}>
            Bonjour, {user?.displayName?.split(" ")[0] || "vous"} 👋
          </h1>
          <p style={{ color: "#64748b", fontWeight: 600, fontSize: 13, margin: 0 }}>
            {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
          </p>
        </div>
        <Link to="/add-depense" style={{ display: "flex", alignItems: "center", gap: 8, background: "#1D4ED8", color: "white", padding: "10px 20px", borderRadius: 12, fontWeight: 800, fontSize: 14, textDecoration: "none", boxShadow: "0 4px 14px rgba(29,78,216,0.35)" }}>
          + Nouvelle dépense
        </Link>
      </div>

      {/* ── Widget Solde ── */}
      <div style={{
        background: "linear-gradient(135deg,#1D4ED8,#1e3a8a)",
        borderRadius: 20, padding: "22px 24px", marginBottom: 18,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: 16, position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", width: 200, height: 200, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.06)", top: -70, right: -50 }} />
        <div style={{ zIndex: 1 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.55)", textTransform: "uppercase", letterSpacing: "0.06em", margin: "0 0 6px" }}>💳 Mon solde actuel</p>
          {editSolde ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input type="number" value={soldeInput} onChange={e => setSoldeInput(e.target.value)} onKeyDown={e => e.key === "Enter" && saveSolde()}
                placeholder="Ex: 500000" autoFocus
                style={{ padding: "8px 14px", borderRadius: 10, border: "2px solid #FACC15", fontSize: 16, fontWeight: 800, color: "#1e293b", outline: "none", width: 180, background: "white" }} />
              <button onClick={saveSolde} style={{ background: "#FACC15", border: "none", borderRadius: 8, width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <Check size={18} color="#1D4ED8" />
              </button>
              <button onClick={() => setEditSolde(false)} style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: 8, width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <X size={18} color="white" />
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <p style={{ fontSize: 26, fontWeight: 900, color: "white", margin: 0 }}>
                {solde > 0 ? `${Number(solde).toLocaleString("fr-FR")} FCFA` : "Non défini"}
              </p>
              <button onClick={() => { setSoldeInput(solde); setEditSolde(true); }} style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: 8, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <PencilLine size={14} color="white" />
              </button>
            </div>
          )}
        </div>
        {solde > 0 && !editSolde && (
          <div style={{ zIndex: 1, background: "rgba(255,255,255,0.1)", borderRadius: 14, padding: "12px 18px", textAlign: "right" }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.55)", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 4px" }}>Solde restant</p>
            <p style={{ fontSize: 20, fontWeight: 900, color: soldeRestant >= 0 ? "#FACC15" : "#fca5a5", margin: 0 }}>
              {soldeRestant >= 0 ? "+" : ""}{soldeRestant.toLocaleString("fr-FR")} FCFA
            </p>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", fontWeight: 600, margin: "3px 0 0" }}>
              après {total.toLocaleString("fr-FR")} FCFA dépensés
            </p>
          </div>
        )}
        {solde === 0 && !editSolde && (
          <button onClick={() => { setSoldeInput(""); setEditSolde(true); }} style={{ zIndex: 1, background: "#FACC15", border: "none", borderRadius: 12, padding: "10px 20px", fontWeight: 800, fontSize: 13, color: "#1D4ED8", cursor: "pointer" }}>
            + Entrer mon solde
          </button>
        )}
      </div>

      {/* ── Stats rapides ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Total dépensé", val: `${total.toLocaleString("fr-FR")} FCFA`, icon: "💸", color: "#dc2626", bg: "#fef2f2" },
          { label: "Ce mois-ci",   val: `${moisAct.toLocaleString("fr-FR")} FCFA`, icon: "📅", color: "#d97706", bg: "#fffbeb" },
          { label: "Dépenses",     val: depenses.length, icon: "🧾", color: "#0891b2", bg: "#ecfeff" },
          { label: "Budgets actifs", val: Object.keys(budgetStats).length || getBudgetStats().length, icon: "🎯", color: "#7c3aed", bg: "#f5f3ff" },
        ].map(s => (
          <div key={s.label} style={{ background: "white", borderRadius: 14, padding: "16px", border: "1px solid #e2e8f0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ fontSize: 10, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.05em", margin: "0 0 6px" }}>{s.label}</p>
                {loading ? <Skel h={20} w="80%" /> : <p style={{ fontSize: 18, fontWeight: 900, color: s.color, margin: 0 }}>{s.val}</p>}
              </div>
              <div style={{ background: s.bg, borderRadius: 10, width: 38, height: 38, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{s.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Budgets par catégorie ── */}
      {budgetStats.length > 0 && (
        <div style={{ background: "white", borderRadius: 20, border: "1px solid #e2e8f0", marginBottom: 20, padding: "22px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ fontWeight: 900, fontSize: 16, color: "#1e293b", margin: 0 }}>🎯 Budgets du mois</h2>
            <Link to="/add-depense" style={{ fontSize: 12, fontWeight: 800, color: "#1D4ED8", textDecoration: "none" }}>
              Gérer →
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {budgetStats.map(cat => (
              <div key={cat.label}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: `${cat.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{cat.icon}</div>
                    <div>
                      <p style={{ fontWeight: 800, fontSize: 13, color: "#1e293b", margin: 0 }}>{cat.label}</p>
                      <p style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, margin: 0 }}>
                        {cat.depense.toLocaleString("fr-FR")} / {cat.budget.toLocaleString("fr-FR")} FCFA
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span style={{
                      fontSize: 11, fontWeight: 900, padding: "2px 10px", borderRadius: 20,
                      background: pctBg(cat.pct), color: pctColor(cat.pct), border: `1px solid ${pctBorder(cat.pct)}`,
                    }}>
                      {cat.pct >= 100 ? "⛔ Dépassé" : cat.pct >= 80 ? "⚠️ Critique" : `${cat.pct.toFixed(0)}%`}
                    </span>
                  </div>
                </div>
                <div style={{ background: "#f1f5f9", borderRadius: 6, height: 7 }}>
                  <div style={{ height: 7, borderRadius: 6, background: pctColor(cat.pct), width: `${cat.pct}%`, transition: "width 0.6s ease" }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Message si pas de budgets */}
      {budgetStats.length === 0 && !loading && (
        <div style={{ background: "#eff6ff", borderRadius: 16, border: "1px solid #bfdbfe", padding: "16px 20px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div>
            <p style={{ fontWeight: 800, fontSize: 14, color: "#1D4ED8", margin: 0 }}>🎯 Aucun budget défini</p>
            <p style={{ fontSize: 12, color: "#64748b", fontWeight: 600, margin: "4px 0 0" }}>Définissez des budgets par catégorie pour mieux contrôler vos dépenses</p>
          </div>
          <Link to="/add-depense" style={{ background: "#1D4ED8", color: "white", padding: "8px 16px", borderRadius: 10, fontWeight: 800, fontSize: 12, textDecoration: "none", whiteSpace: "nowrap" }}>
            + Définir
          </Link>
        </div>
      )}

      {/* Graphique */}
      <div style={{ background: "white", borderRadius: 20, border: "1px solid #e2e8f0", marginBottom: 20, padding: "22px 16px 16px" }}>
        <h2 style={{ fontWeight: 900, fontSize: 16, color: "#1e293b", marginBottom: 16, paddingLeft: 8 }}>📊 Dépenses — 5 derniers mois</h2>
        {loading ? (
          <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 40, height: 40, border: "4px solid #e2e8f0", borderTop: "4px solid #1D4ED8", borderRadius: "50%", animation: "spin 0.75s linear infinite" }} />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data5} margin={{ top: 0, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fontWeight: 700, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} />
              <Tooltip formatter={v => [`${Number(v).toLocaleString("fr-FR")} FCFA`, "Total"]} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.12)", fontFamily: "Nunito", fontWeight: 700 }} />
              <Bar dataKey="total" fill="#1D4ED8" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Dépenses récentes */}
      <div style={{ background: "white", borderRadius: 20, border: "1px solid #e2e8f0" }}>
        <div style={{ padding: "18px 22px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontWeight: 900, fontSize: 16, color: "#1e293b", margin: 0 }}>🕐 Dépenses récentes</h2>
          <Link to="/depenses" style={{ color: "#1D4ED8", fontWeight: 800, fontSize: 13, textDecoration: "none" }}>Voir tout →</Link>
        </div>
        <div style={{ padding: "8px 16px 16px" }}>
          {loading ? (
            [1,2,3].map(i => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 6px" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#f1f5f9", flexShrink: 0 }} />
                <div style={{ flex: 1 }}><Skel h={12} w="55%" mb={6} /><Skel h={10} w="35%" /></div>
                <Skel h={14} w={70} />
              </div>
            ))
          ) : recent.length === 0 ? (
            <div style={{ textAlign: "center", padding: "32px 0" }}>
              <p style={{ fontSize: 36, marginBottom: 8 }}>🧾</p>
              <p style={{ fontWeight: 800, color: "#1e293b", marginBottom: 4 }}>Aucune dépense</p>
              <Link to="/add-depense" style={{ background: "#1D4ED8", color: "white", padding: "8px 16px", borderRadius: 10, fontWeight: 800, fontSize: 13, textDecoration: "none" }}>+ Ajouter</Link>
            </div>
          ) : recent.map(dep => {
            const cat = categories.find(c => c.label === dep.categorie);
            return (
              <div key={dep.id}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 6px", borderRadius: 12 }}
                onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <div style={{ width: 36, height: 36, borderRadius: 10, background: `${cat?.color || "#64748b"}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>
                  {cat?.icon || "💰"}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 800, color: "#1e293b", fontSize: 13, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{dep.description}</p>
                  <p style={{ color: "#94a3b8", fontSize: 11, fontWeight: 600, margin: 0 }}>{dep.categorie} · {format(new Date(dep.date), "dd MMM", { locale: fr })}</p>
                </div>
                <span style={{ fontWeight: 900, color: "#dc2626", fontSize: 13, whiteSpace: "nowrap" }}>
                  -{Number(dep.montant).toLocaleString("fr-FR")} FCFA
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}