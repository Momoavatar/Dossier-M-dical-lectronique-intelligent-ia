import { createContext, useState, useContext, useEffect } from "react";
import type { ReactNode } from "react";
import api from "../api/Axios";

interface Permissions {
  actionId: number;
  actionName: string;
}

interface AuthContextTypes {
  email: string | null;
  roleId: string | null;
  roleName: string | null;
  permissions: Permissions[];
  hasPermission: (actionName: string) => boolean;
  login: (email: string, roleId: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextTypes | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [email, setEmail] = useState<string | null>(() =>
    localStorage.getItem("email")
  );
  const [roleId, setRoleId] = useState<string | null>(() =>
    localStorage.getItem("roleId")
  );
  const [permissions, setPermissions] = useState<Permissions[]>(() => {
    const storedPermissions = localStorage.getItem("permissions");
    return storedPermissions ? JSON.parse(storedPermissions) : [];
  });
  const [roleName, setRoleName] = useState<string | null>(() =>
    localStorage.getItem("roleName")
  );

  const login = (email: string, roleId: string) => {
    setEmail(email);
    setRoleId(roleId);

    localStorage.setItem("email", email);
    localStorage.setItem("roleId", roleId);
  };

  const logout = async () => {
    setEmail(null);
    setRoleId(null);
    setPermissions([]);
    localStorage.removeItem("email");
    localStorage.removeItem("roleId");
    localStorage.removeItem("roleName");
    await api.post('/auth/logout');
    window.location.href = "/login";
  };

  const hasPermission = (actionName: string): boolean => {
    return permissions.some((perm) => perm.actionName === actionName);
  };

  const fetchPermissions = async (roleId: string) => {
    try {
      const res = await api.get(`/roles/${roleId}`);
      const fetchedRoleName = res.data.data.roleName;
      setRoleName(fetchedRoleName);
      localStorage.setItem("roleName", fetchedRoleName);
      /* 
        * get permission and store them in localstore to ensure that after a reload there is no 
        unexpected unAuthorize page redirection
      
      */
      const perms = res.data.data.RoleAction.map((ra: any) => ra.action);
      setPermissions(perms);
      localStorage.setItem("permissions", JSON.stringify(perms));
    } catch (err) {
      console.error("Failed to fetch permissions", err);
      setRoleName(null);
      setPermissions([]);
      localStorage.removeItem("roleName");
      localStorage.removeItem("permissions");
    }
  };

  useEffect(() => {
    if (roleId) {
      fetchPermissions(roleId);
    }
  }, [roleId]);

  return (
    <AuthContext.Provider
      value={{
        email,
        roleId,
        roleName,
        permissions,
        hasPermission,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextTypes => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
