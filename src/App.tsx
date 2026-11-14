import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import PrivateRoute from "./components/Routes/PrivateRoute";; 
import PublicRoute from "./components/Routes/PublicRoute"; 
import { RoleGuard } from "./components/Routes/RoleGuard";
import AuthLoader from "./components/Routes/AuthLoader";

import { ScrollToTop } from "./components/common/ScrollToTop";

import AppLayout from "./layout/AppLayout";

import HolaSistema from "./pages/Welcome/HolaSistema";
import Home from "./pages/Dashboard/Home";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";



export default function App() {
  return (
     <Router>
      <ScrollToTop />

      <AuthLoader />

      <Routes>
        {/* --- PÁGINA PRINCIPAL (pública) --- */}
        <Route path="/" element={<HolaSistema />} />

        {/* --- RUTAS PRIVADAS --- */}
        <Route
          element = {
            <PrivateRoute>
              <AppLayout />
            </PrivateRoute>
          }
        >
          {/* 1. Rutas accesibles por CUALQUIER usuario autenticado */}
          <Route path="dashboard" element={<Home />} />

          {/* 2. Sub-bloque protegido: Solo para ADMINISTRADORES */}
          <Route element={<RoleGuard allowedRoles={["administrador"]} />}>
            {/* Futuras rutas de administrador */}
          </Route>

        </Route>

        {/* --- RUTAS PÚBLICAS --- */}
        <Route
          path="/signin"
          element={
            <PublicRoute>
              <SignIn />
            </PublicRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicRoute>
              <SignUp />
            </PublicRoute>
          }
        />

        {/* Página 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  )
}
