import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, updateProfile, onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config";

// ── Convertit un fichier image en base64 ─────────────────────────
const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result); // "data:image/jpeg;base64,..."
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

// ── Compresse une image base64 (max 200x200px, qualité 0.7) ─────
const compressBase64 = (base64, maxSize = 200, quality = 0.7) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ratio  = Math.min(maxSize / img.width, maxSize / img.height, 1);
      canvas.width  = img.width  * ratio;
      canvas.height = img.height * ratio;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.src = base64;
  });

const useAuthStore = create(
  persist(
    (set, get) => ({
      user:    null,
      loading: true,
      error:   null,

      initAuth: () => {
        const unsub = onAuthStateChanged(auth, async (fu) => {
          if (fu) {
            const cached = get().user;
            if (cached?.uid === fu.uid) { set({ loading: false }); return; }
            try {
              const snap = await getDoc(doc(db, "users", fu.uid));
              set({
                user: {
                  uid:         fu.uid,
                  email:       fu.email,
                  displayName: fu.displayName,
                  photoURL:    fu.photoURL,
                  ...(snap.exists() ? snap.data() : {}),
                },
                loading: false, error: null,
              });
            } catch {
              set({
                user: { uid: fu.uid, email: fu.email, displayName: fu.displayName, photoURL: fu.photoURL },
                loading: false,
              });
            }
          } else {
            set({ user: null, loading: false });
          }
        });
        return unsub;
      },

      signup: async (email, password, name) => {
        set({ error: null });
        try {
          const c = await createUserWithEmailAndPassword(auth, email, password);
          await updateProfile(c.user, { displayName: name });
          try {
            await setDoc(doc(db, "users", c.user.uid), {
              displayName: name, email, photoURL: "", createdAt: new Date().toISOString(),
            });
          } catch {}
          set({ user: { uid: c.user.uid, email, displayName: name, photoURL: "" }, error: null });
        } catch (e) { set({ error: e.message }); throw e; }
      },

      login: async (email, password) => {
        set({ error: null });
        try {
          const c = await signInWithEmailAndPassword(auth, email, password);
          set({
            user: { uid: c.user.uid, email: c.user.email, displayName: c.user.displayName, photoURL: c.user.photoURL },
            error: null, loading: false,
          });
          // Charger les données Firestore (photo base64 incluse) en arrière-plan
          getDoc(doc(db, "users", c.user.uid))
            .then(s => { if (s.exists()) set(st => ({ user: { ...st.user, ...s.data() } })); })
            .catch(() => {});
        } catch (e) { set({ error: e.message }); throw e; }
      },

      logout: async () => {
        try { await signOut(auth); } finally { set({ user: null, loading: false }); }
      },

      // ── Mise à jour profil SANS Firebase Storage ─────────────────
      updateUserProfile: async ({ displayName, email, photoFile }) => {
        const { user } = get();
        set({ error: null });

        try {
          let photoURL = user.photoURL || "";

          // Si une nouvelle photo est fournie → on la convertit en base64
          if (photoFile) {
            const raw        = await fileToBase64(photoFile);
            photoURL         = await compressBase64(raw, 200, 0.75);
            // La photo base64 est maintenant une string commençant par "data:image/..."
          }

          // Mise à jour Firebase Auth (displayName seulement — Auth ne supporte pas base64 pour photoURL)
          await updateProfile(auth.currentUser, { displayName });

          // Mise à jour Firestore avec la photo base64
          const userData = {
            displayName,
            email:    email || user.email,
            photoURL, // stockée en base64 dans Firestore
          };

          try {
            await updateDoc(doc(db, "users", user.uid), userData);
          } catch {
            // Si le doc n'existe pas encore
            await setDoc(doc(db, "users", user.uid), {
              ...userData,
              createdAt: new Date().toISOString(),
            });
          }

          // Mise à jour du store Zustand → sidebar + profil se mettent à jour instantanément
          set({
            user: {
              ...user,
              displayName,
              email:    email || user.email,
              photoURL, // base64 stockée aussi dans le store persisté (localStorage)
            },
          });

        } catch (e) {
          set({ error: e.message });
          throw e;
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name:       "auth-store",
      partialize: s => ({ user: s.user }), // persiste l'user (photo incluse) dans localStorage
    }
  )
);

export default useAuthStore;