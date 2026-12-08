import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../api/Axios";
import {
  Alert,
  Button,
  CircularProgress,
  Snackbar,
  Paper,
  Chip,
  Box,
  Typography,
  Stack,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  CardActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import type { SelectChangeEvent } from "@mui/material/Select";
import { Plus, Pencil, Info, Settings, Search, Filter, RefreshCw, UserCheck, UserMinus } from "lucide-react";
import RoleModal from "../../components/role-components/RoleModal";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../components/AuthContext";

interface Role {
  roleId: number;
  roleName: string;
  description: string;
  status: boolean;
}

const HomeGestionRole = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [filteredRoles, setFilteredRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [modalMode, setModalMode] = useState<
    "create" | "edit" | "detail" | "toggle" | null
  >(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const [filters, setFilters] = useState({ search: "", status: "all" });
  const [showFilters, setShowFilters] = useState(false);

  const fetchRoles = () => {
    setLoading(true);
    api
      .get("/roles")
      .then((res) => {
        setRoles(res.data);
        setFilteredRoles(res.data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setError("Erreur lors du chargement des rôles.");
      });
  };

  const openModal = (
    mode: "create" | "edit" | "detail" | "toggle",
    role?: Role
  ) => {
    setModalMode(mode);
    setSelectedRole(role || null);
  };

  const openPermission = (roleId: number) => {
    navigate(`/admin/roles/${roleId}/permission`);
  };

  const handleClose = () => {
    setModalMode(null);
    setSnackbarMessage("");
    setError("");
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const applyFilters = () => {
    let filtered = [...roles];
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(
        (role) =>
          role.roleName.toLowerCase().includes(searchTerm) ||
          role.description.toLowerCase().includes(searchTerm)
      );
    }
    if (filters.status !== "all") {
      filtered = filtered.filter(
        (role) => role.status === (filters.status === "active")
      );
    }
    setFilteredRoles(filtered.sort((a, b) => a.roleId - b.roleId));
  };

  useEffect(() => {
    applyFilters();
  }, [filters, roles]);

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | SelectChangeEvent<string>
  ) => {
    const { name, value } = e.target as HTMLInputElement;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({ search: "", status: "all" });
  };

  return (
    <Layout>
      <Box
        sx={{
          background: "#f6f8fa",
          minHeight: "100vh",
          py: 4,
          p: 2,
          borderRadius: 3,
        }}
      >
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <Settings size={32} color="#1976d2" />
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Gestion des rôles
          </Typography>
        </Box>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Stack spacing={2}>
            <Box display="flex" gap={2} flexWrap="wrap">
              <TextField
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Rechercher par nom ou description..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search size={20} />
                    </InputAdornment>
                  ),
                }}
                sx={{ flexGrow: 1, minWidth: 300 }}
              />
              <Button
                variant="outlined"
                startIcon={<Filter />}
                onClick={() => setShowFilters(!showFilters)}
              >
                Filtres
              </Button>
              <Button
                variant="outlined"
                startIcon={<RefreshCw />}
                onClick={fetchRoles}
                disabled={loading}
              >
                Actualiser
              </Button>
              {hasPermission("create_role") && (
                <Button
                  startIcon={<Plus />}
                  onClick={() => openModal("create")}
                  variant="contained"
                  color="primary"
                >
                  Ajouter un rôle
                </Button>
              )}
            </Box>
            {showFilters && (
              <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
                <FormControl size="small" sx={{ minWidth: 150 }}>
                  <InputLabel>Statut</InputLabel>
                  <Select
                    name="status"
                    value={filters.status}
                    onChange={handleFilterChange}
                    label="Statut"
                  >
                    <MenuItem value="all">Tous</MenuItem>
                    <MenuItem value="active">Actif</MenuItem>
                    <MenuItem value="inactive">Inactif</MenuItem>
                  </Select>
                </FormControl>
                <Button variant="text" onClick={clearFilters}>
                  Effacer
                </Button>
              </Box>
            )}
          </Stack>
        </Paper>

        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight={120}
          >
            <CircularProgress color="primary" />
          </Box>
        ) : (
          <Box
            display="flex"
            flexDirection="row"
            flexWrap="wrap"
            gap={3}
          >
            {filteredRoles.map((role) => (
              <Card key={role.roleId} sx={{ display: "flex", flexDirection: "column" }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Typography variant="h6" component="div">
                      {role.roleName}
                    </Typography>
                    <Chip
                      label={role.status ? "Actif" : "Inactif"}
                      color={role.status ? "success" : "error"}
                      size="small"
                    />
                  </Stack>
                  <Typography variant="body2" color="text.secondary">
                    {role.description}
                  </Typography>
                </CardContent>
                <CardActions sx={{ justifyContent: "flex-end" }}>
                  {hasPermission("update_role") && (
                    <Button size="small" onClick={() => openModal("edit", role)} startIcon={<Pencil size={16}/>}> 
                      Modifier
                    </Button>
                  )}
                  {hasPermission("view_role_details") && (
                    <Button size="small" onClick={() => openModal("detail", role)} startIcon={<Info size={16}/>}>
                      Détails
                    </Button>
                  )}
                  {hasPermission("update_role") && (
                     <Button size="small" color={role.status ? "error" : "success"} onClick={() => openModal("toggle", role)} startIcon={role.status ? <UserMinus size={14}/> : <UserCheck size={14}/>}>
                       {role.status ? "Désactiver" : "Activer"}
                     </Button>
                  )}
                  {hasPermission("update_role") && (
                    <Button size="small" onClick={() => openPermission(role.roleId)} startIcon={<Settings size={16}/>}>
                      Permissions
                    </Button>
                  )}
                </CardActions>
              </Card>
            ))}
          </Box>
        )}

        {modalMode && (
          <RoleModal
            open={!!modalMode}
            onClose={handleClose}
            mode={modalMode}
            id={selectedRole?.roleId || undefined}
            onSuccess={() => {
              fetchRoles();
              setSnackbarMessage("Opération terminée avec succès.");
            }}
          />
        )}

        <Snackbar
          open={!!snackbarMessage}
          autoHideDuration={4000}
          onClose={() => setSnackbarMessage("")}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert severity="success">{snackbarMessage}</Alert>
        </Snackbar>
        <Snackbar
          open={error.length > 0}
          onClose={() => setError("")}
          autoHideDuration={6000}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert severity="error">{error}</Alert>
        </Snackbar>
      </Box>
    </Layout>
  );
};

export default HomeGestionRole;