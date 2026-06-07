import { useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import useAuthStore from "../store/authStore";
import useDepensesStore from "../store/depensesStore";

export default function Statistiques() {
  const { user } = useAuthStore();
  const { loading, fetchDepenses, depenses, categories, getDepenses5DerniersMois, getTotalGeneral } = useDepensesStore();

  useEffect(() => { if (user?.uid) fetchDepenses(user.uid); }, [user?.uid]);

  const data5  = getDepenses5DerniersMois();
  const total  = getTotalGeneral();
  const cats   = categories.map(c => ({
    ...c,
    value: depenses.filter(d=>d.categorie===c.label).reduce((a,d)=>a+Number(d.montant),0)
  })).filter(c=>c.value>0).sort((a,b)=>b.value-a.value);

  const box = { background:"white",borderRadius:20,border:"1px solid #e2e8f0",padding:"22px",marginBottom:20 };
  const ttip = { borderRadius:12,border:"none",boxShadow:"0 4px 20px rgba(0,0,0,0.12)",fontFamily:"Nunito",fontWeight:700 };

  if (loading) return (
    <div style={{ display:"flex",justifyContent:"center",alignItems:"center",minHeight:"60vh" }}>
      <div style={{ width:48,height:48,border:"4px solid #e2e8f0",borderTop:"4px solid #1D4ED8",borderRadius:"50%" }} className="spin" />
    </div>
  );

  return (
    <div className="fadeIn">
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontWeight:900,fontSize:26,color:"#1e293b",margin:0 }}>Statistiques</h1>
        <p style={{ color:"#64748b",fontWeight:600,fontSize:13,marginTop:4 }}>Analyse de vos habitudes de dépenses</p>
      </div>

      {/* Barres 5 mois */}
      <div style={box}>
        <h2 style={{ fontWeight:900,fontSize:16,color:"#1e293b",marginBottom:18 }}>📈 Évolution sur 5 mois</h2>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data5} margin={{ top:0,right:8,left:0,bottom:0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9"/>
            <XAxis dataKey="label" tick={{ fontSize:12,fontWeight:700,fill:"#64748b" }}/>
            <YAxis tick={{ fontSize:11,fill:"#94a3b8" }}/>
            <Tooltip formatter={v=>[`${Number(v).toLocaleString("fr-FR")} FCFA`,"Total"]} contentStyle={ttip}/>
            <Bar dataKey="total" fill="#1D4ED8" radius={[8,8,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie + Barres */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:18 }}>
        <div style={box}>
          <h2 style={{ fontWeight:900,fontSize:16,color:"#1e293b",marginBottom:18 }}>🥧 Répartition</h2>
          {cats.length===0 ? (
            <p style={{ textAlign:"center",color:"#94a3b8",fontWeight:700,padding:"40px 0" }}>Aucune donnée</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={cats} cx="50%" cy="50%" outerRadius={100} dataKey="value"
                  label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={true}>
                  {cats.map((c,i)=><Cell key={i} fill={c.color}/>)}
                </Pie>
                <Tooltip formatter={v=>[`${Number(v).toLocaleString("fr-FR")} FCFA`]} contentStyle={ttip}/>
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div style={box}>
          <h2 style={{ fontWeight:900,fontSize:16,color:"#1e293b",marginBottom:18 }}>🏆 Top catégories</h2>
          {cats.length===0 ? (
            <p style={{ textAlign:"center",color:"#94a3b8",fontWeight:700,padding:"40px 0" }}>Aucune donnée</p>
          ) : (
            <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
              {cats.map(cat => {
                const pct = total>0?(cat.value/total)*100:0;
                return (
                  <div key={cat.label}>
                    <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6 }}>
                      <div style={{ display:"flex",alignItems:"center",gap:8 }}>
                        <span style={{ fontSize:18 }}>{cat.icon}</span>
                        <span style={{ fontWeight:800,fontSize:13,color:"#1e293b" }}>{cat.label}</span>
                      </div>
                      <div style={{ textAlign:"right" }}>
                        <span style={{ fontWeight:900,fontSize:13,color:"#1D4ED8" }}>{cat.value.toLocaleString("fr-FR")} FCFA</span>
                        <span style={{ fontSize:11,color:"#94a3b8",fontWeight:700,marginLeft:6 }}>{pct.toFixed(1)}%</span>
                      </div>
                    </div>
                    <div style={{ background:"#f1f5f9",borderRadius:8,height:8 }}>
                      <div style={{ height:8,borderRadius:8,background:cat.color,width:`${pct}%`,transition:"width 0.6s ease" }}/>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}