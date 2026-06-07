import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import useAuthStore from "../store/authStore";

const inp = { width:"100%", padding:"12px 12px 12px 40px", borderRadius:12, border:"1.5px solid #e2e8f0", fontSize:14, fontWeight:600, color:"#1e293b", outline:"none", background:"#f8fafc", boxSizing:"border-box" };

export default function Login() {
  const [email, setEmail]     = useState("");
  const [pass,  setPass]      = useState("");
  const [show,  setShow]      = useState(false);
  const [busy,  setBusy]      = useState(false);
  const { login, user, error, clearError } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate("/dashboard", { replace:true }); }, [user]);

  const submit = async (e) => {
    e.preventDefault(); clearError(); setBusy(true);
    try { await login(email, pass); }
    catch { setBusy(false); }
  };

  /* Écran de chargement après clic */
  if (busy && !error) return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#1D4ED8,#1e3a8a)", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:24 }}>
      <div style={{ fontSize:52, background:"#FACC15", borderRadius:24, padding:18, boxShadow:"0 8px 30px rgba(250,204,21,0.4)" }} className="pulse">💰</div>
      <div style={{ width:48, height:48, border:"4px solid rgba(255,255,255,0.2)", borderTop:"4px solid #FACC15", borderRadius:"50%" }} className="spin" />
      <div style={{ textAlign:"center" }}>
        <p style={{ color:"white", fontWeight:900, fontSize:20, marginBottom:6 }}>Connexion en cours…</p>
        <p style={{ color:"rgba(255,255,255,0.55)", fontSize:13, fontWeight:600 }}>Chargement de votre espace</p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", position:"relative",
      backgroundImage:`url("https://i.pinimg.com/736x/98/f1/66/98f166071b5c45eb27f2776143f2e00d.jpg")`,
      backgroundSize:"cover", backgroundPosition:"center" }}>
      <div style={{ position:"absolute", inset:0, background:"linear-gradient(135deg,rgba(29,78,216,0.80),rgba(0,0,0,0.65))" }} />

      <div style={{ position:"relative", zIndex:10, width:"100%", maxWidth:420, margin:"0 16px",
        background:"white", borderRadius:24, padding:"40px 36px", boxShadow:"0 24px 60px rgba(0,0,0,0.35)" }} className="fadeIn">

        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:28 }}>
          <div style={{ background:"#1D4ED8", borderRadius:14, padding:10, fontSize:22 }}>💰</div>
          <div>
            <div style={{ fontWeight:900, fontSize:20, color:"#1D4ED8" }}>BudgetApp</div>
            <div style={{ fontSize:11, color:"#94a3b8", fontWeight:600 }}>Gérez vos finances</div>
          </div>
        </div>

        <h2 style={{ fontWeight:900, fontSize:26, color:"#1e293b", marginBottom:4 }}>Bienvenue</h2>
        <p style={{ fontSize:14, color:"#64748b", fontWeight:600, marginBottom:28 }}>Connectez-vous à votre espace budget</p>

        {error && <div style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:12, padding:"10px 14px", color:"#dc2626", fontSize:13, fontWeight:700, marginBottom:20 }}>{error}</div>}

        <form onSubmit={submit} style={{ display:"flex", flexDirection:"column", gap:18 }}>
          <div>
            <label style={{ fontWeight:800, fontSize:13, color:"#1e293b", display:"block", marginBottom:6 }}>Email</label>
            <div style={{ position:"relative" }}>
              <Mail size={16} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#94a3b8" }} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@email.com" required style={inp}
                onFocus={e => e.target.style.borderColor="#1D4ED8"} onBlur={e => e.target.style.borderColor="#e2e8f0"} />
            </div>
          </div>
          <div>
            <label style={{ fontWeight:800, fontSize:13, color:"#1e293b", display:"block", marginBottom:6 }}>Mot de passe</label>
            <div style={{ position:"relative" }}>
              <Lock size={16} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"#94a3b8" }} />
              <input type={show?"text":"password"} value={pass} onChange={e => setPass(e.target.value)} placeholder="••••••••" required style={{ ...inp, paddingRight:40 }}
                onFocus={e => e.target.style.borderColor="#1D4ED8"} onBlur={e => e.target.style.borderColor="#e2e8f0"} />
              <button type="button" onClick={() => setShow(!show)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#94a3b8", display:"flex" }}>
                {show ? <EyeOff size={16}/> : <Eye size={16}/>}
              </button>
            </div>
          </div>
          <button type="submit" style={{ padding:"13px", borderRadius:12, border:"none", background:"#1D4ED8", color:"white", fontWeight:900, fontSize:15, cursor:"pointer", boxShadow:"0 4px 16px rgba(29,78,216,0.4)", marginTop:4 }}>
            Se connecter
          </button>
        </form>

        <p style={{ textAlign:"center", marginTop:24, fontSize:14, color:"#64748b", fontWeight:600 }}>
          Pas encore de compte ?{" "}
          <Link to="/signup" style={{ color:"#1D4ED8", fontWeight:900, textDecoration:"none" }}>S'inscrire</Link>
        </p>
      </div>
    </div>
  );
}