import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Receipt, PlusCircle, BarChart2, User, LogOut } from "lucide-react";
import useAuthStore from "../store/authStore";

const nav = [
  { to: "/dashboard",    label: "Dashboard",    icon: LayoutDashboard },
  { to: "/depenses",     label: "Mes Dépenses", icon: Receipt },
  { to: "/add-depense",  label: "Ajouter",      icon: PlusCircle },
  { to: "/statistiques", label: "Statistiques", icon: BarChart2 },
  { to: "/profil",       label: "Profil",       icon: User },
];

export default function Sidebar() {
  const { logout, user } = useAuthStore();
  const navigate         = useNavigate();

  // Initiales de l'utilisateur
  const initials = user?.displayName
    ? user.displayName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  return (
    <aside style={{
      width: 240, minHeight: "100vh",
      background: "linear-gradient(180deg, #1D4ED8 0%, #1e3a8a 100%)",
      display: "flex", flexDirection: "column", flexShrink: 0,
    }}>

      {/* ── Logo ── */}
      <div style={{
        padding: "24px 20px",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        <div style={{
          background: "#FACC15", borderRadius: 12,
          width: 40, height: 40, display: "flex",
          alignItems: "center", justifyContent: "center",
          fontSize: 20, flexShrink: 0,
          boxShadow: "0 4px 12px rgba(250,204,21,0.4)",
        }}>
          💰
        </div>
        <div>
          <div style={{ fontWeight: 900, fontSize: 18, color: "white" }}>BudgetApp</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>Gérez vos finances</div>
        </div>
      </div>

      {/* ── Avatar utilisateur ── */}
      <div style={{
        padding: "18px 20px",
        background: "rgba(0,0,0,0.2)",
        display: "flex", alignItems: "center", gap: 12,
      }}>
        {/* Photo — se met à jour automatiquement depuis le store */}
        <div style={{
          width: 42, height: 42, borderRadius: "50%",
          background: "#FACC15",
          border: "2px solid rgba(250,204,21,0.5)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontWeight: 900, fontSize: 16, color: "#1D4ED8",
          overflow: "hidden", flexShrink: 0,
          boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
        }}>
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt="avatar"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              // Force le rechargement si l'URL change
              key={user.photoURL}
            />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        <div style={{ overflow: "hidden", flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 13, color: "white", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {user?.displayName || "Utilisateur"}
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.5)", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {user?.email}
          </div>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, padding: "16px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 14px", borderRadius: 12,
              fontWeight: 700, fontSize: 13, textDecoration: "none",
              transition: "all 0.15s",
              background:  isActive ? "#FACC15" : "transparent",
              color:       isActive ? "#1D4ED8" : "rgba(255,255,255,0.7)",
              boxShadow:   isActive ? "0 4px 12px rgba(250,204,21,0.3)" : "none",
            })}
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* ── Déconnexion ── */}
      <div style={{ padding: "16px 12px", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
        <button
          onClick={async () => { await logout(); navigate("/login"); }}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10,
            padding: "10px 14px", borderRadius: 12,
            background: "none", border: "none", cursor: "pointer",
            color: "#fca5a5", fontWeight: 700, fontSize: 13,
            transition: "all 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.15)"}
          onMouseLeave={e => e.currentTarget.style.background = "none"}
        >
          <LogOut size={16} />
          Se déconnecter
        </button>
      </div>

    </aside>
  );
}