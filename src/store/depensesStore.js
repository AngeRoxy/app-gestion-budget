import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  collection, addDoc, getDocs, deleteDoc, updateDoc,
  doc, query, where, orderBy, Timestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";

const useDepensesStore = create(
  persist(
    (set, get) => ({
      depenses:   [],
      loading:    false,
      error:      null,
      lastUserId: null,
      solde:      0,

      // ── Budgets par catégorie ─────────────────────────────────
      // { "Alimentation": 50000, "Transport": 20000, ... }
      budgets: {},

      categories: [
        { label: "Alimentation", icon: "🍔", color: "#f59e0b" },
        { label: "Transport",    icon: "🚗", color: "#3b82f6" },
        { label: "Logement",     icon: "🏠", color: "#8b5cf6" },
        { label: "Santé",        icon: "💊", color: "#ef4444" },
        { label: "Loisirs",      icon: "🎮", color: "#10b981" },
        { label: "Shopping",     icon: "🛍️", color: "#ec4899" },
        { label: "Éducation",    icon: "📚", color: "#06b6d4" },
        { label: "Autre",        icon: "💰", color: "#64748b" },
      ],

      setSolde: (montant) => set({ solde: Number(montant) }),

      // Définir ou mettre à jour le budget d'une catégorie
      setBudgetCategorie: (categorie, montant) => {
        const { budgets } = get();
        set({ budgets: { ...budgets, [categorie]: Number(montant) } });
      },

      // Supprimer le budget d'une catégorie
      removeBudgetCategorie: (categorie) => {
        const { budgets } = get();
        const newBudgets = { ...budgets };
        delete newBudgets[categorie];
        set({ budgets: newBudgets });
      },

      // Calcul dépensé par catégorie (mois courant)
      getDepenseParCategorieMoisActuel: (categorie) => {
        const { depenses } = get();
        const debut = startOfMonth(new Date());
        const fin   = endOfMonth(new Date());
        return depenses
          .filter(d => {
            const dd = new Date(d.date);
            return d.categorie === categorie && dd >= debut && dd <= fin;
          })
          .reduce((a, d) => a + Number(d.montant), 0);
      },

      // Stats budget pour toutes les catégories
      getBudgetStats: () => {
        const { budgets, categories } = get();
        return categories
          .filter(cat => budgets[cat.label] > 0)
          .map(cat => {
            const budget   = budgets[cat.label] || 0;
            const depense  = get().getDepenseParCategorieMoisActuel(cat.label);
            const restant  = budget - depense;
            const pct      = budget > 0 ? Math.min((depense / budget) * 100, 100) : 0;
            const statut   = pct >= 100 ? "dépassé" : pct >= 80 ? "critique" : pct >= 50 ? "attention" : "ok";
            return { ...cat, budget, depense, restant, pct, statut };
          });
      },

      fetchDepenses: async (userId, force = false) => {
        const { lastUserId, loading } = get();
        if (!force && lastUserId === userId) return;
        if (loading) return;
        set({ loading: true, error: null });
        try {
          const q    = query(
            collection(db, "depenses"),
            where("userId", "==", userId),
            orderBy("date", "desc")
          );
          const snap = await getDocs(q);
          set({
            depenses: snap.docs.map(d => ({
              id: d.id, ...d.data(),
              date: d.data().date?.toDate ? d.data().date.toDate().toISOString() : d.data().date,
            })),
            loading: false, lastUserId: userId,
          });
        } catch (e) { set({ error: e.message, loading: false }); }
      },

      addDepense: async (userId, dep) => {
        try {
          const ref2 = await addDoc(collection(db, "depenses"), {
            ...dep, userId,
            date:      Timestamp.fromDate(new Date(dep.date)),
            createdAt: Timestamp.now(),
          });
          set(s => ({
            depenses: [{ id: ref2.id, ...dep, userId, date: new Date(dep.date).toISOString() }, ...s.depenses],
          }));
        } catch (e) { set({ error: e.message }); throw e; }
      },

      updateDepense: async (depenseId, updates) => {
        try {
          await updateDoc(doc(db, "depenses", depenseId), {
            ...updates, date: Timestamp.fromDate(new Date(updates.date)),
          });
          set(s => ({
            depenses: s.depenses.map(d =>
              d.id === depenseId
                ? { ...d, ...updates, date: new Date(updates.date).toISOString() }
                : d
            ),
          }));
        } catch (e) { set({ error: e.message }); throw e; }
      },

      deleteDepense: async (id) => {
        try {
          await deleteDoc(doc(db, "depenses", id));
          set(s => ({ depenses: s.depenses.filter(d => d.id !== id) }));
        } catch (e) { set({ error: e.message }); }
      },

      getDepenses5DerniersMois: () => {
        const { depenses } = get();
        return Array.from({ length: 5 }, (_, i) => {
          const d = subMonths(new Date(), 4 - i);
          return {
            label: format(d, "MMM yy"),
            total: depenses
              .filter(x => { const dd = new Date(x.date); return dd >= startOfMonth(d) && dd <= endOfMonth(d); })
              .reduce((a, x) => a + Number(x.montant), 0),
          };
        });
      },

      getDepensesParJour: () => {
        const { depenses } = get();
        const grouped = {};
        depenses
          .filter(d => { const dd = new Date(d.date); return dd >= startOfMonth(new Date()) && dd <= endOfMonth(new Date()); })
          .forEach(d => {
            const k = format(new Date(d.date), "dd/MM/yyyy");
            if (!grouped[k]) grouped[k] = { date: k, total: 0, items: [] };
            grouped[k].total += Number(d.montant);
            grouped[k].items.push(d);
          });
        return Object.values(grouped);
      },

      getDepensesParMois: () => {
        const { depenses } = get();
        const grouped = {};
        depenses
          .filter(d => new Date(d.date).getFullYear() === new Date().getFullYear())
          .forEach(d => {
            const k = format(new Date(d.date), "MMMM yyyy");
            if (!grouped[k]) grouped[k] = { mois: k, total: 0, items: [] };
            grouped[k].total += Number(d.montant);
            grouped[k].items.push(d);
          });
        return Object.values(grouped);
      },

      getDepensesParAnnee: () => {
        const { depenses } = get();
        const grouped = {};
        depenses.forEach(d => {
          const k = new Date(d.date).getFullYear().toString();
          if (!grouped[k]) grouped[k] = { annee: k, total: 0, items: [] };
          grouped[k].total += Number(d.montant);
          grouped[k].items.push(d);
        });
        return Object.values(grouped).sort((a, b) => b.annee - a.annee);
      },

      getTotalGeneral: () =>
        get().depenses.reduce((a, d) => a + Number(d.montant), 0),

      resetDepenses: () =>
        set({ depenses: [], lastUserId: null, loading: false, error: null }),

      clearError: () => set({ error: null }),
    }),
    {
      name:       "depenses-store",
      partialize: s => ({
        depenses:   s.depenses,
        lastUserId: s.lastUserId,
        solde:      s.solde,
        budgets:    s.budgets,
      }),
    }
  )
);

export default useDepensesStore;