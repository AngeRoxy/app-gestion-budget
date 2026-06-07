import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { Menu, X } from "lucide-react";

export default function Layout() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"#f0f4ff" }}>
      {/* Desktop sidebar */}
      <div style={{ display:"none" }} className="lg-sidebar"><Sidebar /></div>
      <style>{`.lg-sidebar { display:flex; } @media(max-width:1023px){.lg-sidebar{display:none;}}`}</style>

      {/* Mobile overlay */}
      {open && (
        <div style={{ position:"fixed", inset:0, zIndex:50, display:"flex" }}>
          <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.5)" }} onClick={() => setOpen(false)} />
          <div style={{ position:"relative", zIndex:10 }}><Sidebar /></div>
          <button onClick={() => setOpen(false)} style={{ position:"absolute", top:12, right:12, zIndex:20, background:"white", border:"none", borderRadius:"50%", width:32, height:32, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}><X size={16} /></button>
        </div>
      )}

      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"auto" }}>
        {/* Mobile header */}
        <div style={{ background:"#1D4ED8", padding:"14px 16px", display:"flex", alignItems:"center", gap:12 }} className="mobile-header">
          <button onClick={() => setOpen(true)} style={{ background:"none", border:"none", color:"white", cursor:"pointer" }}><Menu size={22} /></button>
          <span style={{ fontWeight:900, fontSize:17, color:"white" }}>BudgetApp</span>
        </div>
        <style>{`.mobile-header{display:flex;}@media(min-width:1024px){.mobile-header{display:none;}}`}</style>

        <main style={{ flex:1, padding:"28px 24px" }} className="fadeIn">
          <Outlet />
        </main>
      </div>
    </div>
  );
}