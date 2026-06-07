import { Navigate } from "react-router-dom";
import useAuthStore from "../store/authStore";

export default function PrivateRoute({ children }) {
  const { user, loading } = useAuthStore();
  if (loading) return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"#1D4ED8", flexDirection:"column", gap:20 }}>
      <div style={{ fontSize:48 }} className="pulse">💰</div>
      <div style={{ width:44,height:44,border:"4px solid rgba(255,255,255,0.2)",borderTop:"4px solid #FACC15",borderRadius:"50%" }} className="spin" />
      <p style={{ color:"white",fontWeight:800,fontSize:16 }}>Chargement...</p>
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
}