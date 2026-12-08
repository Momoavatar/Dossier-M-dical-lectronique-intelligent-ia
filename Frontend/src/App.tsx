import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import Unauthorized from "./pages/UnAuthorize";
import HomeRedirect from "./components/HomeRedirect";
import HomeGestion from "./pages/gestion-utilisateur/HomeGestion";
import HomeGestionRole from "./pages/gestion-role/HomeGestionRole";
import HomeGestionEmployees from "./pages/gestion-employees/HomeGestionEmployees";
import { useEffect } from "react";
import { useGlobalSnackbar } from "./components/GlobalSnackBar";
import { registerSnackbarHandler } from "./api/Axios";
import PermissionPage from "./pages/gestion-role/PermissionManagement";
import DashBoardPage from "./pages/DashBoardPage";
import HomeGestionDossier from "./pages/gestion-dossier/HomeGestionDossier";
import MedicalDossierViewer from "./pages/gestion-dossier/Medical-viewer";
import ViewMoreConsultation from "./pages/gestion-dossier/ViewMoreConsultation";
import ConsultationListPage from "./pages/gestion-dossier/ConsultionListePage";
import UserDashboard from "./pages/UserDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import Settings from "./pages/Settings";
import SessionPage from "./pages/gestion-utilisateur/SessionPage";
import AuditPage from "./pages/gestion-utilisateur/AuditPage";

function App() {
  const { show } = useGlobalSnackbar();

  useEffect(() => {
    registerSnackbarHandler(show);
  }, [show]);
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />

        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorize" element={<Unauthorized />} />

        <Route
          path="/welcome"
          element={
            <UserDashboard/>
          }
        />

        <Route
          path="/dashboard"
          element={
              <ProtectedRoute allowedPermissions={['view_overview']}>
                <DashBoardPage />
              </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
              <ProtectedRoute allowedPermissions={['view_user_details']}>
                <HomeGestion />
              </ProtectedRoute>
          }
        />
        <Route
          path="/admin/roles"
          element={
            <ProtectedRoute allowedPermissions={['view_role_details']}>
              <HomeGestionRole />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/sessions"
          element={
            <ProtectedRoute allowedPermissions={['view_user_details']}>
              <SessionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/audit"
          element={
            <ProtectedRoute allowedPermissions={['view_user_details']}>
              <AuditPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/roles/:id/permission"
          element={
            <ProtectedRoute allowedPermissions={['view_role_details']}>
              <PermissionPage />
            </ProtectedRoute>
          }
        />
         <Route
          path="/admin/employees"
          element={
              <ProtectedRoute allowedPermissions={['view_employees']}>
                <HomeGestionEmployees />
              </ProtectedRoute>
          }
        />

        <Route
          path="/user/dossier"
          element={
          <ProtectedRoute allowedPermissions={['view_medical_file']}>
            <HomeGestionDossier />
          </ProtectedRoute>
        }
        />

        <Route 
          path="/user/dossier/:id" 
          element={
          <ProtectedRoute allowedPermissions={['view_medical_file_details']}>
            <MedicalDossierViewer />
            </ProtectedRoute>
          } 
        />

        <Route
          path="/user/consultation"
          element={
          <ProtectedRoute allowedPermissions={['view_consultation']}>
            <ConsultationListPage/>
          </ProtectedRoute>
          }
        >
        </Route>

        <Route
          path="/user/dossier/consultation/:reference"
          element={
            <ProtectedRoute allowedPermissions={['view_consultation_details']}>
              <ViewMoreConsultation />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute allowedPermissions={['view_settings']}>
              <Settings />
            </ProtectedRoute>
          }
        >

        </Route>


        {/* Catch-all route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
