import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, Send, Plus, CheckCircle, XCircle, Settings } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import useAuthStore from "../store/authStore";
import useDepensesStore from "../store/depensesStore";

export default function AddDepense() {
  const { user }    = useAuthStore();
  const {
    addDepense, categories, error,
    budgets, setBudgetCategorie, getDepenseParCategorieMoisActuel,
  } = useDepensesStore();
  const navigate    = useNavigate();
  const today       = format(new Date(), "yyyy-MM-dd");

  const [date,       setDate]       = useState(today);
  const [panier,     setPanier]     = useState([]);
  const [ligne,      setLigne]      = useState({ description: "", montant: "", categorie: categories[0].label });
  const [busy,       setBusy]       = useState(false);
  const [status,     setStatus]     = useState(null);
  const [err,        setErr]        = useState("");
  const [showBudget, setShowBudget] = useState(false);
  const [budgetEdit, setBudgetEdit] = useState({}); // valeurs en cours d'édition

  // ── Infos budget de la catégorie sélectionnée ────────────────
  const budgetCat  = budgets[ligne.categorie] || 0;
  const depenseCat = getDepenseParCategorieMoisActuel(ligne.categorie);
  const restantCat = budgetCat - depenseCat;
  const pctCat     = budgetCat > 0 ? Math.min((depenseCat / budgetCat) * 100, 100) : 0;

  const ajouter = () => {
    if (!ligne.description.trim()) { setErr("Ajoutez une description."); return; }
    if (!ligne.montant || Number(ligne.montant) <= 0) { setErr("Montant invalide."); return; }

    // Avertissement si on dépasse le budget
    const montant    = Number(ligne.montant);
    const panierCat  = panier.filter(p => p.categorie === ligne.categorie).reduce((a, p) => a + p.montant, 0);
    const totalFutur = depenseCat + panierCat + montant;

    if (budgetCat > 0 && totalFutur > budgetCat) {
      const dépasse = totalFutur - budgetCat;
      if (!window.confirm(`⚠️ Cette dépense dépasse votre budget ${ligne.categorie} de ${dépasse.toLocaleString("fr-FR")} FCFA.\n\nContinuer quand même ?`)) return;
    }

    setErr("");
    setPanier(p => [...p, { id: Date.now(), ...ligne, montant }]);
    setLigne(l => ({ ...l, description: "", montant: "" }));
  };

  const enregistrer = async () => {
    if (!panier.length) { setErr("Ajoutez au moins une dépense."); return; }
    if (!user?.uid)     { setErr("Vous devez être connecté."); return; }
    setBusy(true); setErr(""); setStatus(null);

    const timeout = setTimeout(() => {
      setBusy(false);
      setStatus({ type: "error", msg: "Requête expirée. Vérifiez vos règles Firestore." });
    }, 15000);

    try {
      await Promise.all(
        panier.map(item => addDepense(user.uid, {
          description: item.description, montant: item.montant,
          categorie: item.categorie, date, note: "",
        }))
      );
      clearTimeout(timeout);
      setBusy(false);
      setPanier([]);
      setStatus({ type: "success", msg: `✅ ${panier.length} dépense(s) enregistrée(s) !` });
      setTimeout(() => navigate("/depenses"), 2000);
    } catch (e) {
      clearTimeout(timeout);
      setBusy(false);
      setStatus({ type: "error", msg: `❌ ${e?.message || "Erreur. Réessayez."}` });
    }
  };

  const saveBudgets = () => {
    Object.entries(budgetEdit).forEach(([cat, val]) => {
      setBudgetCategorie(cat, val || 0);
    });
    setBudgetEdit({});
    setShowBudget(false);
  };

  const total  = panier.reduce((a, l) => a + l.montant, 0);
  const getCat = label => categories.find(c => c.label === label);
  const box    = { background: "white", borderRadius: 20, border: "1px solid #e2e8f0", padding: "22px", marginBottom: 16 };

  const pctColor = (p) => p >= 100 ? "#dc2626" : p >= 80 ? "#f59e0b" : "#1D4ED8";

  return (
    <div style={{ maxWidth: 620, margin: "0 auto" }} className="fadeIn">

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 22, color: "#64748b" }}>←</button>
          <div>
            <h1 style={{ fontWeight: 900, fontSize: 22, color: "#1e293b", margin: 0 }}>Nouvelle dépense</h1>
            <p style={{ color: "#64748b", fontWeight: 600, fontSize: 12, margin: 0 }}>Plusieurs catégories pour la même journée</p>
          </div>
        </div>
        {/* Bouton gérer budgets */}
        <button
          onClick={() => { setShowBudget(true); setBudgetEdit({ ...budgets }); }}
          style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 10, border: "1.5px solid #1D4ED8", background: "white", color: "#1D4ED8", fontWeight: 800, fontSize: 12, cursor: "pointer" }}
        >
          <Settings size={14} /> Budgets
        </button>
      </div>

      {/* Alertes */}
      {status?.type === "success" && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#f0fdf4", border: "2px solid #22c55e", borderRadius: 14, padding: "14px 18px", marginBottom: 16 }}>
          <CheckCircle size={22} color="#16a34a" style={{ flexShrink: 0 }} />
          <div>
            <p style={{ fontWeight: 900, fontSize: 14, color: "#16a34a", margin: 0 }}>{status.msg}</p>
            <p style={{ fontSize: 12, color: "#64748b", fontWeight: 600, margin: "3px 0 0" }}>Redirection...</p>
          </div>
        </div>
      )}
      {status?.type === "error" && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, background: "#fef2f2", border: "2px solid #ef4444", borderRadius: 14, padding: "14px 18px", marginBottom: 16 }}>
          <XCircle size={22} color="#dc2626" style={{ flexShrink: 0 }} />
          <p style={{ fontWeight: 800, fontSize: 13, color: "#dc2626", margin: 0 }}>{status.msg}</p>
        </div>
      )}
      {err && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "10px 14px", color: "#dc2626", fontWeight: 800, fontSize: 13, marginBottom: 14 }}>{err}</div>
      )}

      {/* Date */}
      <div style={box}>
        <label style={{ fontWeight: 900, fontSize: 13, color: "#1e293b", display: "block", marginBottom: 10 }}>📅 Date des dépenses</label>
        <input type="date" value={date} onChange={e => setDate(e.target.value)}
          style={{ padding: "10px 14px", borderRadius: 10, border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 700, color: "#1e293b", outline: "none", background: "#f8fafc" }}
          onFocus={e => e.target.style.borderColor = "#1D4ED8"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
      </div>

      {/* Formulaire */}
      <div style={box}>
        <p style={{ fontWeight: 900, fontSize: 14, color: "#1e293b", marginBottom: 14 }}>➕ Ajouter une dépense</p>

        {/* Grille catégories avec infos budget */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8, marginBottom: 16 }}>
          {categories.map(cat => {
            const bud     = budgets[cat.label] || 0;
            const dep     = getDepenseParCategorieMoisActuel(cat.label);
            const pct     = bud > 0 ? Math.min((dep / bud) * 100, 100) : 0;
            const actif   = ligne.categorie === cat.label;
            return (
              <button key={cat.label} onClick={() => setLigne(l => ({ ...l, categorie: cat.label }))} style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                padding: "10px 4px 8px", borderRadius: 12, cursor: "pointer", transition: "all 0.15s",
                border: `2px solid ${actif ? "#1D4ED8" : "#e2e8f0"}`,
                background: actif ? "#eff6ff" : "white",
                position: "relative",
              }}>
                <span style={{ fontSize: 20 }}>{cat.icon}</span>
                <span style={{ fontSize: 9, fontWeight: 800, color: actif ? "#1D4ED8" : "#94a3b8", textAlign: "center", lineHeight: 1.2 }}>{cat.label}</span>
                {/* Mini barre budget */}
                {bud > 0 && (
                  <div style={{ width: "80%", height: 3, background: "#f1f5f9", borderRadius: 4, marginTop: 2 }}>
                    <div style={{ height: 3, borderRadius: 4, background: pctColor(pct), width: `${pct}%`, transition: "width 0.4s" }} />
                  </div>
                )}
                {/* Badge dépassé */}
                {bud > 0 && pct >= 100 && (
                  <div style={{ position: "absolute", top: -4, right: -4, background: "#ef4444", borderRadius: "50%", width: 14, height: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontWeight: 900, color: "white" }}>!</div>
                )}
              </button>
            );
          })}
        </div>

        {/* Info budget catégorie sélectionnée */}
        {budgetCat > 0 && (
          <div style={{
            background: pctCat >= 100 ? "#fef2f2" : pctCat >= 80 ? "#fffbeb" : "#eff6ff",
            border: `1px solid ${pctCat >= 100 ? "#fecaca" : pctCat >= 80 ? "#fed7aa" : "#bfdbfe"}`,
            borderRadius: 12, padding: "10px 14px", marginBottom: 14,
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <span style={{ fontWeight: 800, fontSize: 13, color: "#1e293b" }}>
                {getCat(ligne.categorie)?.icon} Budget {ligne.categorie}
              </span>
              <span style={{ fontWeight: 900, fontSize: 13, color: pctColor(pctCat) }}>
                {depenseCat.toLocaleString("fr-FR")} / {budgetCat.toLocaleString("fr-FR")} FCFA
              </span>
            </div>
            <div style={{ background: "rgba(255,255,255,0.6)", borderRadius: 6, height: 6 }}>
              <div style={{ height: 6, borderRadius: 6, background: pctColor(pctCat), width: `${pctCat}%`, transition: "width 0.4s" }} />
            </div>
            <p style={{ fontSize: 11, fontWeight: 700, color: pctCat >= 100 ? "#dc2626" : "#64748b", margin: "5px 0 0" }}>
              {pctCat >= 100
                ? `⛔ Budget dépassé de ${(depenseCat - budgetCat).toLocaleString("fr-FR")} FCFA`
                : `Restant ce mois : ${restantCat.toLocaleString("fr-FR")} FCFA`
              }
            </p>
          </div>
        )}

        {/* Description + Montant */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 150px", gap: 10, marginBottom: 12 }}>
          <div>
            <label style={{ fontWeight: 800, fontSize: 11, color: "#64748b", display: "block", marginBottom: 5, textTransform: "uppercase" }}>Description</label>
            <input type="text" value={ligne.description} onChange={e => setLigne(l => ({ ...l, description: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && ajouter()} placeholder="Ex: Déjeuner, Taxi..."
              style={{ width: "100%", padding: "11px 14px", borderRadius: 10, border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 600, color: "#1e293b", outline: "none", boxSizing: "border-box" }}
              onFocus={e => e.target.style.borderColor = "#1D4ED8"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
          </div>
          <div>
            <label style={{ fontWeight: 800, fontSize: 11, color: "#64748b", display: "block", marginBottom: 5, textTransform: "uppercase" }}>Montant (FCFA)</label>
            <input type="number" value={ligne.montant} onChange={e => setLigne(l => ({ ...l, montant: e.target.value }))}
              onKeyDown={e => e.key === "Enter" && ajouter()} placeholder="0" min="1"
              style={{ width: "100%", padding: "11px 14px", borderRadius: 10, border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 700, color: "#1e293b", outline: "none", boxSizing: "border-box" }}
              onFocus={e => e.target.style.borderColor = "#1D4ED8"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
          </div>
        </div>

        <button onClick={ajouter} style={{ width: "100%", padding: "12px", borderRadius: 10, border: "2px solid #1D4ED8", background: "white", color: "#1D4ED8", fontWeight: 900, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <Plus size={18} /> Ajouter au panier
        </button>
      </div>

      {/* Panier */}
      {panier.length > 0 && (
        <div style={box}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <p style={{ fontWeight: 900, fontSize: 14, color: "#1e293b", margin: 0 }}>
              🛒 Panier{" "}
              <span style={{ background: "#1D4ED8", color: "white", borderRadius: 20, padding: "1px 9px", fontSize: 12, marginLeft: 6 }}>{panier.length}</span>
            </p>
            <span style={{ fontSize: 12, color: "#64748b", fontWeight: 700 }}>
              {format(new Date(date + "T12:00:00"), "dd MMMM yyyy", { locale: fr })}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {panier.map(item => {
              const cat = getCat(item.categorie);
              return (
                <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 12, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: `${cat?.color || "#64748b"}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                    {cat?.icon || "💰"}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 800, fontSize: 13, color: "#1e293b", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.description}</p>
                    <p style={{ fontSize: 11, color: "#94a3b8", fontWeight: 700, margin: 0 }}>{item.categorie}</p>
                  </div>
                  <span style={{ fontWeight: 900, color: "#1D4ED8", fontSize: 14, whiteSpace: "nowrap" }}>-{item.montant.toLocaleString("fr-FR")} FCFA</span>
                  <button onClick={() => setPanier(p => p.filter(x => x.id !== item.id))} style={{ background: "#fef2f2", border: "none", borderRadius: 8, width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                    <Trash2 size={13} color="#ef4444" />
                  </button>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 12, paddingTop: 12, borderTop: "2px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontWeight: 800, color: "#64748b", fontSize: 14 }}>Total journée</span>
            <span style={{ fontWeight: 900, fontSize: 20, color: "#1D4ED8" }}>{total.toLocaleString("fr-FR")} FCFA</span>
          </div>
        </div>
      )}

      {/* Boutons finaux */}
      <div style={{ display: "flex", gap: 12 }}>
        <button onClick={() => navigate(-1)} style={{ flex: 1, padding: "13px", borderRadius: 12, border: "1.5px solid #e2e8f0", background: "white", color: "#64748b", fontWeight: 800, fontSize: 14, cursor: "pointer" }}>
          Annuler
        </button>
        <button onClick={enregistrer} disabled={busy || panier.length === 0 || status?.type === "success"} style={{ flex: 2, padding: "13px", borderRadius: 12, border: "none", background: panier.length === 0 ? "#94a3b8" : "#1D4ED8", color: "white", fontWeight: 900, fontSize: 14, cursor: panier.length === 0 ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: panier.length > 0 ? "0 4px 14px rgba(29,78,216,0.35)" : "none" }}>
          {busy
            ? <><div style={{ width: 18, height: 18, border: "3px solid rgba(255,255,255,0.3)", borderTop: "3px solid white", borderRadius: "50%", animation: "spin 0.75s linear infinite" }} /> Enregistrement…</>
            : <><Send size={16} /> Enregistrer {panier.length > 0 ? `(${panier.length})` : ""}</>
          }
        </button>
      </div>

      {/* ── Modal Gérer Budgets ── */}
      {showBudget && (
        <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 16px" }}>
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)" }} onClick={() => setShowBudget(false)} />
          <div style={{ position: "relative", zIndex: 10, background: "white", borderRadius: 22, padding: "28px", width: "100%", maxWidth: 500, boxShadow: "0 24px 60px rgba(0,0,0,0.25)", maxHeight: "90vh", overflowY: "auto" }}>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div>
                <h2 style={{ fontWeight: 900, fontSize: 18, color: "#1e293b", margin: 0 }}>💼 Budgets par catégorie</h2>
                <p style={{ fontSize: 12, color: "#64748b", fontWeight: 600, margin: "4px 0 0" }}>Définissez un budget mensuel par catégorie</p>
              </div>
              <button onClick={() => setShowBudget(false)} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                ✕
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 22 }}>
              {categories.map(cat => {
                const dep = getDepenseParCategorieMoisActuel(cat.label);
                const bud = budgetEdit[cat.label] !== undefined ? budgetEdit[cat.label] : (budgets[cat.label] || "");
                const pct = bud > 0 ? Math.min((dep / bud) * 100, 100) : 0;
                return (
                  <div key={cat.label} style={{ background: "#f8fafc", borderRadius: 14, padding: "14px 16px", border: "1px solid #e2e8f0" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: `${cat.color}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{cat.icon}</div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 800, fontSize: 14, color: "#1e293b", margin: 0 }}>{cat.label}</p>
                        <p style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, margin: 0 }}>
                          Dépensé ce mois : {dep.toLocaleString("fr-FR")} FCFA
                        </p>
                      </div>
                      <input
                        type="number"
                        value={bud}
                        onChange={e => setBudgetEdit(b => ({ ...b, [cat.label]: e.target.value }))}
                        placeholder="Budget FCFA"
                        min="0"
                        style={{ width: 130, padding: "8px 12px", borderRadius: 10, border: "1.5px solid #e2e8f0", fontSize: 13, fontWeight: 700, color: "#1e293b", outline: "none", background: "white" }}
                        onFocus={e => e.target.style.borderColor = "#1D4ED8"}
                        onBlur={e  => e.target.style.borderColor = "#e2e8f0"}
                      />
                    </div>
                    {bud > 0 && (
                      <>
                        <div style={{ background: "#e2e8f0", borderRadius: 6, height: 6 }}>
                          <div style={{ height: 6, borderRadius: 6, background: pctColor(pct), width: `${pct}%`, transition: "width 0.4s" }} />
                        </div>
                        <p style={{ fontSize: 11, color: pctColor(pct), fontWeight: 700, margin: "5px 0 0" }}>
                          {pct >= 100 ? `⛔ Dépassé` : `${pct.toFixed(0)}% utilisé — ${(bud - dep).toLocaleString("fr-FR")} FCFA restants`}
                        </p>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <button onClick={saveBudgets} style={{ width: "100%", padding: "13px", borderRadius: 12, border: "none", background: "#1D4ED8", color: "white", fontWeight: 900, fontSize: 14, cursor: "pointer", boxShadow: "0 4px 14px rgba(29,78,216,0.35)" }}>
              💾 Sauvegarder les budgets
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}