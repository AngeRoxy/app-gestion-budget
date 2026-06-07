// src/App.jsx
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import useAuthStore from "./store/authStore";
import Layout from "./components/Layout";
import PrivateRoute from "./components/PrivateRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Depenses from "./pages/Depenses";
import AddDepense from "./pages/AddDepense";
import Statistiques from "./pages/Statistiques";
import Profil from "./pages/Profil";

export default function App() {
    const { initAuth } = useAuthStore();

    // Lance le listener Firebase Auth au démarrage
    useEffect(() => {
        const unsubscribe = initAuth();
        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, []);

    return (
        <BrowserRouter>
            <Routes>

                {/* Routes publiques */}
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />

                {/* Routes privées — layout avec sidebar */}
                <Route
                    path="/"
                    element={
                        <PrivateRoute>
                            <Layout />
                        </PrivateRoute>
                    }
                >
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="depenses" element={<Depenses />} />
                    <Route path="add-depense" element={<AddDepense />} />
                    <Route path="statistiques" element={<Statistiques />} />
                    <Route path="profil" element={<Profil />} />
                </Route>

                {/* Toute autre URL → dashboard */}
                <Route path="*" element={<Navigate to="/dashboard" replace />} />

            </Routes>
        </BrowserRouter>
    );
}