import { useState, useRef } from "react";
import { Camera, Save, CheckCircle, XCircle, User, Mail, Shield, AlertTriangle } from "lucide-react";
import useAuthStore from "../store/authStore";

export default function Profil() {
  const { user, updateUserProfile, error: storeError, clearError } = useAuthStore();

  const [form, setForm] = useState({
    displayName: user?.displayName || "",
    email:       user?.email       || "",
  });
  const [photoFile,    setPhotoFile]    = useState(null);
  const [photoPreview, setPhotoPreview] = useState(user?.photoURL || "");
  const [loading,      setLoading]      = useState(false);
  const [status,       setStatus]       = useState(null);
  const [statusMsg,    setStatusMsg]    = useState("");
  const fileRef = useRef(null);

  const initials = form.displayName
    ? form.displayName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setStatus("warn");
      setStatusMsg("L'image doit faire moins de 5 Mo.");
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
    setStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setStatus(null);
    setStatusMsg("");

    if (!form.displayName.trim()) {
      setStatus("warn");
      setStatusMsg("Le nom ne peut pas être vide.");
      return;
    }

    setLoading(true);

    // Sécurité : arrête le loader après 20s
    const safetyTimer = setTimeout(() => {
      setLoading(false);
      setStatus("error");
      setStatusMsg("Délai dépassé. Vérifiez votre connexion.");
    }, 20000);

    try {
      await updateUserProfile({
        displayName: form.displayName.trim(),
        email:       form.email !== user?.email ? form.email : undefined,
        photoFile,
      });

      clearTimeout(safetyTimer);
      setLoading(false);
      setPhotoFile(null);
      setStatus("success");
      setStatusMsg(photoFile ? "Profil et photo mis à jour !" : "Profil mis à jour !");
      setTimeout(() => setStatus(null), 5000);

    } catch (err) {
      clearTimeout(safetyTimer);
      setLoading(false);
      setStatus("error");
      setStatusMsg(err?.message || "Erreur. Réessayez.");
    }
  };

  const inp = {
    width: "100%", padding: "12px 16px", borderRadius: 12,
    border: "1.5px solid #e2e8f0", fontSize: 14, fontWeight: 700,
    color: "#1e293b", outline: "none", boxSizing: "border-box", background: "#f8fafc",
  };

  const lbl = {
    fontWeight: 800, fontSize: 11, color: "#64748b",
    display: "flex", alignItems: "center", gap: 5,
    marginBottom: 7, textTransform: "uppercase", letterSpacing: "0.05em",
  };

  return (
    <div style={{ maxWidth: 540, margin: "0 auto" }} className="fadeIn">

      {/* Titre */}
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontWeight: 900, fontSize: 26, color: "#1e293b", margin: 0 }}>Mon Profil</h1>
        <p style={{ color: "#64748b", fontWeight: 600, fontSize: 13, marginTop: 4 }}>
          Gérez vos informations personnelles
        </p>
      </div>

      {/* Alertes */}
      {status === "success" && (
        <div style={{ display:"flex", alignItems:"center", gap:12, background:"#f0fdf4", border:"2px solid #22c55e", borderRadius:14, padding:"13px 18px", marginBottom:18 }}>
          <CheckCircle size={22} color="#16a34a" style={{ flexShrink:0 }}/>
          <div>
            <p style={{ fontWeight:900, fontSize:14, color:"#16a34a", margin:0 }}>✅ {statusMsg}</p>
            <p style={{ fontSize:12, color:"#64748b", fontWeight:600, margin:"3px 0 0" }}>Synchronisé sur tous vos appareils.</p>
          </div>
        </div>
      )}

      {(status === "error" || storeError) && (
        <div style={{ display:"flex", alignItems:"flex-start", gap:12, background:"#fef2f2", border:"2px solid #ef4444", borderRadius:14, padding:"13px 18px", marginBottom:18 }}>
          <XCircle size={22} color="#dc2626" style={{ flexShrink:0, marginTop:1 }}/>
          <p style={{ fontWeight:800, fontSize:13, color:"#dc2626", margin:0 }}>{statusMsg || storeError}</p>
        </div>
      )}

      {status === "warn" && (
        <div style={{ display:"flex", alignItems:"center", gap:12, background:"#fffbeb", border:"2px solid #f59e0b", borderRadius:14, padding:"12px 18px", marginBottom:18 }}>
          <AlertTriangle size={20} color="#d97706" style={{ flexShrink:0 }}/>
          <p style={{ fontWeight:800, fontSize:13, color:"#d97706", margin:0 }}>{statusMsg}</p>
        </div>
      )}

      {/* Carte hero */}
      <div style={{
        background: "linear-gradient(135deg,#1D4ED8 0%,#1e3a8a 100%)",
        borderRadius: 22, padding: "30px 24px", marginBottom: 18,
        display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position:"absolute", width:200, height:200, borderRadius:"50%", border:"1px solid rgba(255,255,255,0.06)", top:-60, right:-60 }}/>
        <div style={{ position:"absolute", width:320, height:320, borderRadius:"50%", border:"1px solid rgba(255,255,255,0.03)", top:-110, right:-110 }}/>

        {/* Avatar */}
        <div style={{ position:"relative", zIndex:1 }}>
          <div style={{
            width: 100, height: 100, borderRadius: "50%",
            background: "#FACC15", border: "4px solid rgba(255,255,255,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 34, fontWeight: 900, color: "#1D4ED8",
            overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
          }}>
            {photoPreview
              ? <img src={photoPreview} alt="avatar" style={{ width:"100%", height:"100%", objectFit:"cover" }} key={photoPreview}/>
              : <span>{initials}</span>
            }
          </div>

          {/* Bouton changer photo */}
          <button
            onClick={() => fileRef.current.click()}
            style={{
              position:"absolute", bottom:0, right:0,
              width:32, height:32, borderRadius:"50%",
              background:"#FACC15", border:"3px solid white",
              display:"flex", alignItems:"center", justifyContent:"center",
              cursor:"pointer", boxShadow:"0 2px 8px rgba(0,0,0,0.3)",
            }}
            title="Changer la photo"
          >
            <Camera size={14} color="#1D4ED8"/>
          </button>
          <input ref={fileRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handlePhoto}/>
        </div>

        {/* Nom + email */}
        <div style={{ textAlign:"center", zIndex:1 }}>
          <p style={{ fontWeight:900, fontSize:19, color:"white", margin:0 }}>
            {form.displayName || "Votre nom"}
          </p>
          <p style={{ fontSize:12, color:"rgba(255,255,255,0.55)", fontWeight:600, margin:"3px 0 0" }}>
            {form.email}
          </p>
        </div>

        {/* Badge */}
        <div style={{ display:"flex", alignItems:"center", gap:6, background:"rgba(255,255,255,0.1)", borderRadius:20, padding:"4px 14px", zIndex:1 }}>
          <Shield size={12} color="#FACC15"/>
          <span style={{ fontSize:11, fontWeight:700, color:"white" }}>Compte actif</span>
        </div>

        {/* Indicateur photo choisie */}
        {photoFile && (
          <div style={{ background:"rgba(250,204,21,0.15)", border:"1px solid rgba(250,204,21,0.4)", borderRadius:10, padding:"6px 14px", zIndex:1 }}>
            <p style={{ fontSize:12, fontWeight:700, color:"#FACC15", margin:0 }}>
              📸 Nouvelle photo prête — cliquez sur Sauvegarder
            </p>
          </div>
        )}
      </div>

      {/* Formulaire */}
      <div style={{ background:"white", borderRadius:20, border:"1px solid #e2e8f0", padding:"24px" }}>
        <p style={{ fontWeight:900, fontSize:15, color:"#1e293b", marginBottom:20 }}>✏️ Modifier mes informations</p>

        <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Nom */}
          <div>
            <label style={lbl}><User size={12}/> Nom complet</label>
            <input
              type="text" value={form.displayName} required
              onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))}
              placeholder="Votre nom complet" style={inp}
              onFocus={e => e.target.style.borderColor="#1D4ED8"}
              onBlur={e  => e.target.style.borderColor="#e2e8f0"}
            />
          </div>

          {/* Email */}
          <div>
            <label style={lbl}><Mail size={12}/> Adresse email</label>
            <input
              type="email" value={form.email} required
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="votre@email.com" style={inp}
              onFocus={e => e.target.style.borderColor="#1D4ED8"}
              onBlur={e  => e.target.style.borderColor="#e2e8f0"}
            />
            {form.email !== user?.email && (
              <p style={{ fontSize:11, color:"#f59e0b", fontWeight:700, marginTop:5 }}>
                ⚠️ Changer l'email vous déconnectera
              </p>
            )}
          </div>

          {/* UID */}
          <div style={{ background:"#f8fafc", borderRadius:12, padding:"10px 14px", border:"1px solid #e2e8f0" }}>
            <p style={{ fontSize:10, fontWeight:800, color:"#94a3b8", textTransform:"uppercase", letterSpacing:"0.06em", margin:"0 0 3px" }}>ID Utilisateur</p>
            <p style={{ fontSize:11, fontWeight:600, color:"#64748b", margin:0, wordBreak:"break-all", fontFamily:"monospace" }}>{user?.uid}</p>
          </div>

          {/* Note sur la photo */}
          <div style={{ background:"#eff6ff", borderRadius:12, padding:"10px 14px", border:"1px solid #bfdbfe" }}>
            <p style={{ fontSize:12, fontWeight:700, color:"#1D4ED8", margin:0 }}>
              💡 La photo est compressée et sauvegardée automatiquement — aucun service externe requis.
            </p>
          </div>

          {/* Bouton */}
          <button
            type="submit" disabled={loading}
            style={{
              padding:"13px", borderRadius:12, border:"none",
              background: loading ? "#94a3b8" : "#1D4ED8",
              color:"white", fontWeight:900, fontSize:14,
              cursor: loading ? "not-allowed" : "pointer",
              display:"flex", alignItems:"center", justifyContent:"center", gap:10,
              boxShadow: loading ? "none" : "0 4px 14px rgba(29,78,216,0.35)",
            }}
          >
            {loading ? (
              <>
                <div style={{ width:18, height:18, border:"3px solid rgba(255,255,255,0.3)", borderTop:"3px solid white", borderRadius:"50%", animation:"spin 0.75s linear infinite" }}/>
                Sauvegarde en cours…
              </>
            ) : (
              <><Save size={17}/> Sauvegarder les modifications</>
            )}
          </button>

        </form>
      </div>

      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}