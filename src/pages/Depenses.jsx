import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, ChevronDown, ChevronUp, Pencil, X, Check } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import useAuthStore from "../store/authStore";
import useDepensesStore from "../store/depensesStore";

const TABS = ["Par jour", "Par mois", "Par année"];

// ── Modal de modification ────────────────────────────────────────
function EditModal({ dep, categories, onSave, onClose }) {
  const [form, setForm] = useState({
    description: dep.description,
    montant:     dep.montant,
    categorie:   dep.categorie,
    date:        dep.date ? dep.date.slice(0, 10) : format(new Date(), "yyyy-MM-dd"),
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.description.trim() || !form.montant || Number(form.montant) <= 0) return;
    setSaving(true);
    await onSave(dep.id, { ...form, montant: Number(form.montant) });
    setSaving(false);
    onClose();
  };

  const inp = {
    width: "100%", padding: "10px 14px", borderRadius: 10,
    border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 700,
    color: "#1e293b", outline: "none", boxSizing: "border-box", background: "#f8fafc",
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 16px" }}>
      {/* Fond sombre */}
      <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)" }} onClick={onClose} />

      {/* Carte modal */}
      <div style={{ position: "relative", zIndex: 10, background: "white", borderRadius: 22, padding: "28px", width: "100%", maxWidth: 480, boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <h2 style={{ fontWeight: 900, fontSize: 18, color: "#1e293b", margin: 0 }}>✏️ Modifier la dépense</h2>
          <button onClick={onClose} style={{ background: "#f1f5f9", border: "none", borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <X size={16} color="#64748b" />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

          {/* Description */}
          <div>
            <label style={{ fontWeight: 800, fontSize: 11, color: "#64748b", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Description</label>
            <input type="text" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} style={inp}
              onFocus={e => e.target.style.borderColor = "#1D4ED8"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
          </div>

          {/* Montant + Date */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontWeight: 800, fontSize: 11, color: "#64748b", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Montant (FCFA)</label>
              <input type="number" min="1" value={form.montant} onChange={e => setForm(f => ({ ...f, montant: e.target.value }))} style={inp}
                onFocus={e => e.target.style.borderColor = "#1D4ED8"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
            </div>
            <div>
              <label style={{ fontWeight: 800, fontSize: 11, color: "#64748b", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} style={inp}
                onFocus={e => e.target.style.borderColor = "#1D4ED8"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
            </div>
          </div>

          {/* Catégorie */}
          <div>
            <label style={{ fontWeight: 800, fontSize: 11, color: "#64748b", display: "block", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Catégorie</label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
              {categories.map(cat => (
                <button key={cat.label} onClick={() => setForm(f => ({ ...f, categorie: cat.label }))} style={{
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 3,
                  padding: "8px 4px", borderRadius: 10, cursor: "pointer", transition: "all 0.15s",
                  border: `2px solid ${form.categorie === cat.label ? "#1D4ED8" : "#e2e8f0"}`,
                  background: form.categorie === cat.label ? "#eff6ff" : "white",
                }}>
                  <span style={{ fontSize: 18 }}>{cat.icon}</span>
                  <span style={{ fontSize: 9, fontWeight: 800, color: form.categorie === cat.label ? "#1D4ED8" : "#94a3b8", textAlign: "center" }}>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Boutons */}
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button onClick={onClose} style={{ flex: 1, padding: "11px", borderRadius: 10, border: "1.5px solid #e2e8f0", background: "white", color: "#64748b", fontWeight: 800, fontSize: 14, cursor: "pointer" }}>
              Annuler
            </button>
            <button onClick={handleSave} disabled={saving} style={{ flex: 2, padding: "11px", borderRadius: 10, border: "none", background: "#1D4ED8", color: "white", fontWeight: 900, fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 4px 14px rgba(29,78,216,0.35)" }}>
              {saving ? (
                <div style={{ width: 18, height: 18, border: "3px solid rgba(255,255,255,0.3)", borderTop: "3px solid white", borderRadius: "50%", animation: "spin 0.75s linear infinite" }} />
              ) : (
                <><Check size={16} /> Sauvegarder</>
              )}
            </button>
          </div>

        </div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ── Page Dépenses ────────────────────────────────────────────────
export default function Depenses() {
  const { user }   = useAuthStore();
  const { loading, fetchDepenses, deleteDepense, updateDepense, getTotalGeneral, getDepensesParJour, getDepensesParMois, getDepensesParAnnee, categories } = useDepensesStore();

  const [tab,     setTab]     = useState(0);
  const [open,    setOpen]    = useState({});
  const [editing, setEditing] = useState(null); // dépense en cours de modification

  useEffect(() => { if (user?.uid) fetchDepenses(user.uid); }, [user?.uid]);

  const total    = getTotalGeneral();
  const groups   = [getDepensesParJour(), getDepensesParMois(), getDepensesParAnnee()][tab];
  const getKey   = g => g.date || g.mois || g.annee;
  const getLabel = g => g.date || g.mois || (g.annee ? `Année ${g.annee}` : "");
  const getCat   = l => categories.find(c => c.label === l);
  const toggle   = k => setOpen(o => ({ ...o, [k]: !o[k] }));
  const del      = async id => { if (window.confirm("Supprimer cette dépense ?")) await deleteDepense(id); };

  return (
    <div className="fadeIn">

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ fontWeight: 900, fontSize: 26, color: "#1e293b", margin: 0 }}>Mes Dépenses</h1>
          <p style={{ color: "#64748b", fontWeight: 700, fontSize: 13, marginTop: 4 }}>
            Total : <span style={{ color: "#1D4ED8", fontWeight: 900 }}>{total.toLocaleString("fr-FR")} FCFA</span>
          </p>
        </div>
        <Link to="/add-depense" style={{ background: "#1D4ED8", color: "white", padding: "10px 20px", borderRadius: 12, fontWeight: 800, fontSize: 14, textDecoration: "none", boxShadow: "0 4px 14px rgba(29,78,216,0.35)" }}>
          + Ajouter
        </Link>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, background: "white", borderRadius: 16, padding: 5, border: "1px solid #e2e8f0", marginBottom: 22, width: "fit-content" }}>
        {TABS.map((t, i) => (
          <button key={t} onClick={() => setTab(i)} style={{ padding: "8px 18px", borderRadius: 12, border: "none", fontWeight: 800, fontSize: 13, cursor: "pointer", transition: "all 0.15s", background: tab === i ? "#1D4ED8" : "transparent", color: tab === i ? "white" : "#64748b" }}>
            {t}
          </button>
        ))}
      </div>

      {/* Contenu */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
          <div style={{ width: 44, height: 44, border: "4px solid #e2e8f0", borderTop: "4px solid #1D4ED8", borderRadius: "50%", animation: "spin 0.75s linear infinite" }} />
        </div>
      ) : groups.length === 0 ? (
        <div style={{ background: "white", borderRadius: 20, border: "1px solid #e2e8f0", textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🧾</div>
          <p style={{ fontWeight: 900, fontSize: 17, color: "#1e293b", marginBottom: 6 }}>Aucune dépense</p>
          <p style={{ color: "#94a3b8", fontWeight: 600, fontSize: 14, marginBottom: 20 }}>Commencez à enregistrer vos dépenses</p>
          <Link to="/add-depense" style={{ background: "#1D4ED8", color: "white", padding: "10px 22px", borderRadius: 12, fontWeight: 800, fontSize: 14, textDecoration: "none" }}>+ Ajouter</Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {groups.map(g => {
            const key    = getKey(g);
            const isOpen = open[key];
            return (
              <div key={key} style={{ background: "white", borderRadius: 18, border: "1px solid #e2e8f0", overflow: "hidden" }}>
                <button onClick={() => toggle(key)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", background: "none", border: "none", cursor: "pointer" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ background: "#eff6ff", color: "#1D4ED8", fontWeight: 900, fontSize: 13, padding: "3px 12px", borderRadius: 8 }}>{getLabel(g)}</span>
                    <span style={{ color: "#94a3b8", fontSize: 12, fontWeight: 700 }}>{g.items.length} dépense{g.items.length > 1 ? "s" : ""}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontWeight: 900, color: "#dc2626", fontSize: 16 }}>-{g.total.toLocaleString("fr-FR")} FCFA</span>
                    {isOpen ? <ChevronUp size={16} color="#94a3b8" /> : <ChevronDown size={16} color="#94a3b8" />}
                  </div>
                </button>

                {isOpen && (
                  <div style={{ borderTop: "1px solid #f1f5f9", padding: "8px 16px 12px" }}>
                    {g.items.map(dep => {
                      const cat = getCat(dep.categorie);
                      return (
                        <div key={dep.id}
                          style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 6px", borderRadius: 10 }}
                          onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                          onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                        >
                          <div style={{ width: 36, height: 36, borderRadius: 10, background: `${cat?.color || "#64748b"}20`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>
                            {cat?.icon || "💰"}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontWeight: 800, color: "#1e293b", fontSize: 13, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{dep.description}</p>
                            <p style={{ color: "#94a3b8", fontSize: 11, fontWeight: 700, margin: 0 }}>
                              {dep.categorie} · {format(new Date(dep.date), "dd MMM yyyy", { locale: fr })}
                            </p>
                          </div>
                          <span style={{ fontWeight: 900, color: "#dc2626", fontSize: 13, whiteSpace: "nowrap" }}>
                            -{Number(dep.montant).toLocaleString("fr-FR")} FCFA
                          </span>

                          {/* Bouton modifier */}
                          <button
                            onClick={() => setEditing(dep)}
                            style={{ background: "#eff6ff", border: "none", borderRadius: 8, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}
                            title="Modifier"
                          >
                            <Pencil size={13} color="#1D4ED8" />
                          </button>

                          {/* Bouton supprimer */}
                          <button
                            onClick={() => del(dep.id)}
                            style={{ background: "#fef2f2", border: "none", borderRadius: 8, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}
                            title="Supprimer"
                          >
                            <Trash2 size={13} color="#ef4444" />
                          </button>
                        </div>
                      );
                    })}

                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "flex-end" }}>
                      <span style={{ fontWeight: 900, color: "#1D4ED8", fontSize: 13 }}>Sous-total : {g.total.toLocaleString("fr-FR")} FCFA</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Total général */}
          <div style={{ background: "#1D4ED8", borderRadius: 16, padding: "16px 22px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontWeight: 800, color: "rgba(255,255,255,0.8)", fontSize: 14 }}>Total général</span>
            <span style={{ fontWeight: 900, color: "white", fontSize: 20 }}>{total.toLocaleString("fr-FR")} FCFA</span>
          </div>
        </div>
      )}

      {/* Modal édition */}
      {editing && (
        <EditModal
          dep={editing}
          categories={categories}
          onSave={updateDepense}
          onClose={() => setEditing(null)}
        />
      )}

      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}