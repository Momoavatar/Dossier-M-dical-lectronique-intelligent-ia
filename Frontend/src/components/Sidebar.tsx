import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Avatar,
  Divider,
  Collapse,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
} from "@mui/material";
import { yellow } from "@mui/material/colors";
import {
  Gauge,
  User,
  Users,
  LogOut,
  Menu,
  Stethoscope,
  ChevronDown,
  ChevronRight,
  BriefcaseBusiness,
  Cross,
  Settings,
  DoorOpenIcon,
  Siren
} from "lucide-react";
import { useAuth } from "./AuthContext";

interface MenuItem {
  id: string;
  title: string;
  icon?: React.ReactNode;
  path?: string;
  permission?: string;
  children?: MenuItem[];
}
const Sidebar = () => {
  const { email, roleName, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(() => {
    const storedValue = localStorage.getItem("collapsed");
    if (storedValue)
      return (storedValue == "true") ? true : false;
     
    return true;
  });
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
  const location = useLocation();
  const { hasPermission } = useAuth();
  const sideBarMenuItems: MenuItem[] = [
    {
      id: "dashboard",
      title: "Tableau de bord",
      icon: <Gauge />,
      path: "/dashboard",
      permission: "view_overview"
    },
    {
      id: "userRoleManagement",
      title: "Utilisateur et Roles",
      icon: <Users className="w-5 h-5 text-white" />,
      permission: "view_user",
      children: [
        {
          id: "userManagement",
          title: "Gestion des utilisateurs",
          path: "/admin/users",
          icon: <User className="w-5 h-5 text-white" />,
          permission: "view_user",
        },
        {
          id: "roleManagement",
          title: "Gestion des roles",
          path: "/admin/roles",
          icon: <Settings />,
          permission: "view_role",
        },
        {
          id: "sessionViewer",
          title: "Sessions utilisateur",
          path: "/admin/sessions",
          icon: <DoorOpenIcon/>,
          permission: "view_user_details"
        },
        {
          id: "auditLogViewer",
          title: "Audit Log",
          path: "/admin/audit",
          icon: <Siren/>,
          permission: "view_user_details"
        }
      ],
    },
    {
      id: "employeesManagement",
      title: "Gestion des employes",
      path: "/admin/employees",
      icon: <BriefcaseBusiness className="w-5 h-5 text-white" />,
      permission: "view_employees",
    },
    {
      id: "dossierManagement",
      title: "Dossier medical",
      path: "/user/dossier",
      icon: <Cross className="w-5 h-5 text-white" />,
      permission: "view_medical_file",
    },
    {
      id: "consultationListing",
      title: "Liste des consultations",
      path: "/user/consultation",
      icon: <Stethoscope className="w-5 h-5 text-white"/>,
      permission: "view_consultation_details"
    },
    {
      id: "settings",
      title: "Paramètres",
      path: "/settings",
      icon: <Settings className="w-5 h-5 text-white"/>,
      permission: "view_settings"
    }
  ];

  const toggleSidebar = () => setCollapsed(()=>{
    localStorage.setItem('collapsed', `${!collapsed}`)
    return !collapsed
  });
  const toggleMenu = (id: string) => {
    setOpenMenus((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  //  this function check if an item is active or not and return a boolean
  const isMenuActive = (item: MenuItem): boolean => {
    if (item.path && location.pathname.startsWith(item.path)) return true;
    if (item.children) {
      return item.children.some((child) => isMenuActive(child));
    }
    return false;
  };

  const displayName = (email: any, role: any) => {
    if (!email) return "";
    const [part1, part2] = email.split("@")[0].split(".");
    const capitalize = (str: string) =>
      str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";
    let name = "";
    if (part1 && part2) {
      name = `${capitalize(part1)} ${part2.toUpperCase()}`;
    } else {
      name = capitalize(part1 || "");
    }
    if (role === "MEDECIN") {
      name = `Dr ${name}`;
    }
    return name;
  };

  const displayRole = (role: any) => {
    switch (role) {
      case "ADMIN":
        return "Administrateur";
      case "RH":
        return "Ressource humaine";
      case "MEDECIN":
        return "Médecin";
      case "INFIRMIERE":
        return "Infirmier(e)";
      default:
        return role;
    }
  };

  const getVisibleMenuItems = (items: MenuItem[]): MenuItem[] => {
    return items.filter((item) => {
      if (!item.permission) return true;

      if (!hasPermission(item.permission)) return false;

      if (item.children) {
        item.children = getVisibleMenuItems(item.children);
        return item.children.length > 0 || item.path;
      }

      return true;
    });
  };

  return (
    <div
      className={`h-full overflow-y-auto bg-blue-900 text-white flex flex-col justify-between transition-all duration-300 ${
        collapsed ? "w-20" : "w-64 "
      }`}
    >
      <div className="p-4">
        <button
          onClick={toggleSidebar}
          className={`text-white hover:text-yellow-300 mb-4 hover:cursor-pointer flex ${
            collapsed ? "justify-center" : "justify-start"
          } w-full`}
        >
          <Menu />
        </button>

        {!collapsed && (
          <>
            <div className="text-xl font-bold text-center mb-3 flex flex-row justify-between ">
              <a href="/welcome">
                <h1>Portail Medical</h1>
              </a>
              <Stethoscope />
            </div>
            <Divider
              variant="middle"
              style={{ backgroundColor: yellow[400] }}
            />
          </>
        )}

        <nav className="mt-4 space-y-2">
          {getVisibleMenuItems(sideBarMenuItems).map((item) => {
            const isOpen = openMenus[item.id] ?? isMenuActive(item); // open if toggled or path active
            const active = isMenuActive(item);

            if (item.children && item.children.length > 0) {
              return (
                <div key={item.id}>
                  <List component="nav" aria-labelledby="nested-list-subheader">
                    <ListItemButton
                      onClick={() => {
                        toggleMenu(item.id)
                        if (collapsed)
                          toggleSidebar()
                      }}
                      className={`rounded text-sm ${
                        active ? "bg-blue-600" : "bg-blue-800 hover:bg-blue-700"
                      }`}
                    >
                      <ListItemIcon>{item.icon}</ListItemIcon>
                      {!collapsed && <ListItemText primary={item.title} />}
                      {!collapsed &&
                        (isOpen ? <ChevronDown /> : <ChevronRight />)}
                    </ListItemButton>

                    <Collapse in={isOpen} timeout="auto" unmountOnExit>
                      <List component="div" disablePadding >
                        {item.children.map((sub) => {
                          const subActive = isMenuActive(sub);
                          return (
                            <Link
                              key={sub.id}
                              to={sub.path || "#"}
                              className={`flex items-center gap-2 p-2 pl-10 text-sm ${
                                subActive ? "bg-blue-700" : "hover:bg-blue-700"
                              }`}
                            >
                              {!collapsed && sub.icon && (
                                <span className="mr-2">{sub.icon}</span>
                              )}
                              {!collapsed && sub.title}
                            </Link>
                          );
                        })}
                      </List>
                    </Collapse>
                  </List>
                </div>
              );
            }

            const itemActive = isMenuActive(item);

            return (
              <Link
                key={item.id}
                to={item.path || "#"}
                className={`flex items-center gap-8 p-4 rounded text-sm ${
                  itemActive ? "bg-blue-600" : "bg-blue-900 hover:bg-blue-700"
                }`}
              >
                <div>{item.icon}</div>
                <div>{!collapsed && item.title}</div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer section */}
      <div
        className={`p-4 w-full ${
          collapsed ? "flex flex-col items-center" : ""
        }`}
      >
        <Divider variant="middle" style={{ backgroundColor: yellow[300] }} />
        <List component="nav" aria-labelledby="nested-list-subheader">
        </List>
        <div
          className={`flex items-center mt-4 gap-2 ${
            collapsed ? "flex-col" : ""
          }`}
        >
          <Avatar
            sx={{ color: "black", bgcolor: yellow[400], width: 32, height: 32 }}
          >
            {email?.charAt(0).toUpperCase()}
          </Avatar>
          {!collapsed && (
            <div className="flex flex-col">
              <p className="text-sm">{displayName(email, roleName)}</p>
              <p className="text-sm text-yellow-300">{displayRole(roleName)}</p>
            </div>
          )}
        </div>

        <button
          onClick={logout}
          className={`mt-2 flex items-center gap-2 bg-yellow-400 text-blue-800 px-3 py-1 rounded hover:cursor-pointer hover:bg-yellow-500 text-sm ${
            collapsed ? "justify-center w-full" : ""
          }`}
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && "Déconnexion"}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
