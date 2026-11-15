import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import PrivateRoute from "./components/Routes/PrivateRoute";
import PublicRoute from "./components/Routes/PublicRoute";
import { PermissionGuard } from "./components/Routes/PermissionGuard";
import AuthLoader from "./components/Routes/AuthLoader";

import { ScrollToTop } from "./components/common/ScrollToTop";

import AppLayout from "./layout/AppLayout";

import Home from "./pages/Dashboard/Home";
import SignIn from "./pages/AuthPages/SignIn";
import NotFound from "./pages/OtherPage/NotFound";

import UsuariosPage from "./pages/Usuarios/UsuariosPage";
import CreateUsuarioPage from "./pages/Usuarios/CreateUsuarioPage";
import EditUsuarioPage from "./pages/Usuarios/EditUsuarioPage";

import PerfilesPage from "./pages/Perfiles/PerfilesPage";
import CreatePerfilPage from "./pages/Perfiles/CreatePerfilPage";
import EditPerfilPage from "./pages/Perfiles/EditPerfilPage";

import PermisosPage from "./pages/Permisos/PermisosPage";
import CreatePermisoPage from "./pages/Permisos/CreatePermisoPage";
import EditPermisoPage from "./pages/Permisos/EditPermisoPage";

import { MODULOS } from "./utils/permissions";

export default function App() {
  return (
     <Router>
      <ScrollToTop />

      <AuthLoader />

      <Routes>
        {/* --- RUTAS PRIVADAS --- */}
        <Route
          element = {
            <PrivateRoute>
              <AppLayout />
            </PrivateRoute>
          }
        >
          {/* Accesible por cualquier usuario autenticado */}
          <Route index element={<Home />} />

          {/* Cada módulo exige su permiso: ver (listado), crear y editar */}
          <Route element={<PermissionGuard modulo={MODULOS.usuarios} />}>
            <Route path="usuarios" element={<UsuariosPage />} />
            <Route element={<PermissionGuard modulo={MODULOS.usuarios} action="create" />}>
              <Route path="usuarios/nuevo" element={<CreateUsuarioPage />} />
            </Route>
            <Route element={<PermissionGuard modulo={MODULOS.usuarios} action="update" />}>
              <Route path="usuarios/editar/:id" element={<EditUsuarioPage />} />
            </Route>
          </Route>

          <Route element={<PermissionGuard modulo={MODULOS.perfiles} />}>
            <Route path="perfiles" element={<PerfilesPage />} />
            <Route element={<PermissionGuard modulo={MODULOS.perfiles} action="create" />}>
              <Route path="perfiles/nuevo" element={<CreatePerfilPage />} />
            </Route>
            <Route element={<PermissionGuard modulo={MODULOS.perfiles} action="update" />}>
              <Route path="perfiles/editar/:id" element={<EditPerfilPage />} />
            </Route>
          </Route>

          <Route element={<PermissionGuard modulo={MODULOS.permisos} />}>
            <Route path="permisos" element={<PermisosPage />} />
            <Route element={<PermissionGuard modulo={MODULOS.permisos} action="create" />}>
              <Route path="permisos/nuevo" element={<CreatePermisoPage />} />
            </Route>
            <Route element={<PermissionGuard modulo={MODULOS.permisos} action="update" />}>
              <Route path="permisos/editar/:id" element={<EditPermisoPage />} />
            </Route>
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

        {/* Página 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  )
}
