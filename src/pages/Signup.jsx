import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, User } from "lucide-react";
import useAuthStore from "../store/authStore";

const inp = { width:"100%", padding:"12px 12px 12px 40px", borderRadius:12, border:"1.5px solid #e2e8f0", fontSize:14, fontWeight:600, color:"#1e293b", outline:"none", background:"#f8fafc", boxSizing:"border-box" };
const lbl = { fontWeight:800, fontSize:13, color:"#1e293b", display:"block", marginBottom:6 };
const ico = { position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#94a3b8" };

export default function Signup() {
  const [name, setName]     = useState("");
  const [email, setEmail]   = useState("");
  const [pass, setPass]     = useState("");
  const [conf, setConf]     = useState("");
  const [show, setShow]     = useState(false);
  const [busy, setBusy]     = useState(false);
  const [localErr, setLocalErr] = useState("");
  const { signup, user, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate("/dashboard", { replace:true }); }, [user]);

  const submit = async (e) => {
    e.preventDefault(); clearError(); setLocalErr("");
    if (pass !== conf) { setLocalErr("Les mots de passe ne correspondent pas."); return; }
    if (pass.length < 6) { setLocalErr("Minimum 6 caractères."); return; }
    setBusy(true);
    try { await signup(email, pass, name); }
    catch { setBusy(false); }
  };

  if (busy && !error && !localErr) return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#1D4ED8,#1e3a8a)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:24 }}>
      <div style={{ fontSize:52, background:"#FACC15", borderRadius:24, padding:18 }} className="pulse">💰</div>
      <div style={{ width:48, height:48, border:"4px solid rgba(255,255,255,0.2)", borderTop:"4px solid #FACC15", borderRadius:"50%" }} className="spin" />
      <p style={{ color:"white", fontWeight:900, fontSize:20 }}>Création du compte…</p>
    </div>
  );

  const err = localErr || error;

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", position:"relative",
      backgroundImage:`url("https://i.pinimg.com/736x/a8/ef/3b/a8ef3bdc3cfde195d679ec51e4e30fd6.jpg")`,
      backgroundSize:"cover", backgroundPosition:"center", padding:"24px 16px" }}>
      <div style={{ position:"absolute", inset:0, background:"linear-gradient(135deg,rgba(29,78,216,0.80),rgba(0,0,0,0.62))" }} />

      <div style={{ position:"relative", zIndex:10, width:"100%", maxWidth:420,
        background:"white", borderRadius:24, padding:"36px", boxShadow:"0 24px 60px rgba(0,0,0,0.35)" }} className="fadeIn">

        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
          <div style={{ background:"#1D4ED8", borderRadius:14, padding:10, fontSize:22 }}>💰</div>
          <div>
            <div style={{ fontWeight:900, fontSize:20, color:"#1D4ED8" }}>BudgetApp</div>
            <div style={{ fontSize:11, color:"#94a3b8", fontWeight:600 }}>Gérez vos finances</div>
          </div>
        </div>

        <h2 style={{ fontWeight:900, fontSize:24, color:"#1e293b", marginBottom:4 }}>Créer un compte </h2>
        <p style={{ fontSize:14, color:"#64748b", fontWeight:600, marginBottom:24 }}>Rejoignez et maîtrisez votre budget</p>

        {err && <div style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:12, padding:"10px 14px", color:"#dc2626", fontSize:13, fontWeight:700, marginBottom:18 }}>{err}</div>}

        <form onSubmit={submit} style={{ display:"flex", flexDirection:"column", gap:15 }}>
          {[
            { label:"Nom complet", val:name, set:setName, type:"text", ph:"Jean Dupont", icon:<User size={16} style={ico}/> },
            { label:"Email",       val:email, set:setEmail, type:"email", ph:"vous@email.com", icon:<Mail size={16} style={ico}/> },
          ].map(({ label, val, set, type, ph, icon }) => (
            <div key={label}>
              <label style={lbl}>{label}</label>
              <div style={{ position:"relative" }}>
                {icon}
                <input type={type} value={val} onChange={e => set(e.target.value)} placeholder={ph} required style={inp}
                  onFocus={e => e.target.style.borderColor="#1D4ED8"} onBlur={e => e.target.style.borderColor="#e2e8f0"} />
              </div>
            </div>
          ))}

          <div>
            <label style={lbl}>Mot de passe</label>
            <div style={{ position:"relative" }}>
              <Lock size={16} style={ico} />
              <input type={show?"text":"password"} value={pass} onChange={e => setPass(e.target.value)} placeholder="Min. 6 caractères" required style={{ ...inp, paddingRight:40 }}
                onFocus={e => e.target.style.borderColor="#1D4ED8"} onBlur={e => e.target.style.borderColor="#e2e8f0"} />
              <button type="button" onClick={() => setShow(!show)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#94a3b8", display:"flex" }}>
                {show?<EyeOff size={16}/>:<Eye size={16}/>}
              </button>
            </div>
          </div>

          <div>
            <label style={lbl}>Confirmer le mot de passe</label>
            <div style={{ position:"relative" }}>
              <Lock size={16} style={ico} />
              <input type="password" value={conf} onChange={e => setConf(e.target.value)} placeholder="••••••••" required style={inp}
                onFocus={e => e.target.style.borderColor="#1D4ED8"} onBlur={e => e.target.style.borderColor="#e2e8f0"} />
            </div>
          </div>

          <button type="submit" style={{ padding:"13px", borderRadius:12, border:"none", background:"#1D4ED8", color:"white", fontWeight:900, fontSize:15, cursor:"pointer", boxShadow:"0 4px 16px rgba(29,78,216,0.4)", marginTop:4 }}>
            Créer mon compte
          </button>
        </form>

        <p style={{ textAlign:"center", marginTop:22, fontSize:14, color:"#64748b", fontWeight:600 }}>
          Déjà un compte ?{" "}
          <Link to="/login" style={{ color:"#1D4ED8", fontWeight:900, textDecoration:"none" }}>Se connecter</Link>
        </p>
      </div>
    </div>
  );
}