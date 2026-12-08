import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../api/Axios";
import {
  Alert,
  Button,
  CircularProgress,
  Snackbar,
  Paper,
  Box,
  Typography,
  Stack,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CardActions,
  Card,
  CardContent
} from "@mui/material";
import type { SelectChangeEvent } from "@mui/material/Select";
import { Plus, User as UserIcon, Search, Filter, RefreshCw, Pencil, Info, UserCheck, UserMinus } from "lucide-react";
import UserModal from "../../components/user-components/UserModal";
import { useAuth } from "../../components/AuthContext";
import UserCard from "../../components/user-components/UserCard";

type User = {
  userId: number;
  username: string;
  email: string;
  numeroTel: string;
  sexe: string;
  status: boolean;
  role: {
    roleName: string;
  };
  roleName: string;
};

const HomeGestion = () => {
  const { hasPermission } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [modalMode, setModalMode] = useState<
    "create" | "edit" | "detail" | "delete" | null
  >(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [filters, setFilters] = useState({ search: "", status: "all", role: "all" });
  const [showFilters, setShowFilters] = useState(false);

  const openModal = (mode: "create" | "edit" | "detail" | "delete", user?: User) => {
    setModalMode(mode);
    setSelectedUser(user || null);
  };

  const handleClose = () => {
    setSnackbarMessage("");
    setError("");
  };

  const fetchUsers = () => {
    setLoading(true);
    api
      .get(`/users`)
      .then((res) => {
        const data = res.data.map((user: any) => ({
          ...user,
          roleName: user.role?.roleName ?? "N/A",
        }));
        setUsers(data);
        setFilteredUsers(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setError("Erreur lors du chargement des utilisateurs.");
      });
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const applyFilters = () => {
    let filtered = [...users];
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(
        (user) =>
          user.username.toLowerCase().includes(searchTerm) ||
          user.email.toLowerCase().includes(searchTerm)
      );
    }
    if (filters.status !== "all") {
      filtered = filtered.filter(
        (user) => user.status === (filters.status === "active")
      );
    }
    if (filters.role !== "all") {
      filtered = filtered.filter((user) => user.roleName === filters.role);
    }
    setFilteredUsers(filtered);
  };

  useEffect(() => {
    applyFilters();
  }, [filters, users]);

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name as string]: value }));
  };

  const handleSelectChange = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name as string]: value }));
  };

  const clearFilters = () => {
    setFilters({ search: "", status: "all", role: "all" });
  };

  const roles = [...new Set(users.map((user) => user.roleName))];

  return (
    <Layout>
      <Box
        sx={{
          background: "#f6f8fa",
          minHeight: "100vh",
          py: 4,
          p: 2,
          borderRadius: 3,
          overflow: "auto",
        }}
      >
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <UserIcon size={32} color="#1976d2" />
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Gestion des utilisateurs
          </Typography>
        </Box>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Stack spacing={2}>
            <Box display="flex" gap={2} flexWrap="wrap">
              <TextField
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
                placeholder="Rechercher par nom ou email..."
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
                onClick={fetchUsers}
                disabled={loading}
              >
                Actualiser
              </Button>
              {hasPermission("create_user") && (
                <Button
                  startIcon={<Plus />}
                  onClick={() => openModal("create")}
                  variant="contained"
                  color="primary"
                >
                  Ajouter un utilisateur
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
                    onChange={handleSelectChange}
                    label="Statut"
                  >
                    <MenuItem value="all">Tous</MenuItem>
                    <MenuItem value="active">Actif</MenuItem>
                    <MenuItem value="inactive">Inactif</MenuItem>
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ minWidth: 150 }}>
                  <InputLabel>Rôle</InputLabel>
                  <Select
                    name="role"
                    value={filters.role}
                    onChange={handleSelectChange}
                    label="Rôle"
                  >
                    <MenuItem value="all">Tous</MenuItem>
                    {roles.map((role) => (
                      <MenuItem key={role} value={role}>
                        {role}
                      </MenuItem>
                    ))}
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
        ) : filteredUsers.length === 0 ? (
          <Typography
            align="center"
            color="text.secondary"
            py={4}
            fontSize={18}
          >
            Aucun utilisateur trouvé.
          </Typography>
        ) : (
          <Box
            display="flex"
            flexDirection="row"
            flexWrap="wrap"
            gap={3}
          >
            {filteredUsers.map((user) => (
              <Card >
                <CardContent>
                  <UserCard user={user} />
                </CardContent>
                <CardActions sx={{ justifyContent: "flex-end" }}>
                  {hasPermission("update_user") && (
                    <Button size="small" onClick={() => openModal("edit", user)} startIcon={<Pencil size={16}/>}>
                      Modifier
                    </Button>
                  )}
                  {hasPermission("view_user_details") && (
                    <Button size="small" onClick={() => openModal("detail", user)} startIcon={<Info size={16}/>}>
                      Détails
                    </Button>
                  )}
                  {hasPermission("delete_user") && (
                    <Button
                      size="small"
                      color={user.status ? "error" : "success"}
                      onClick={() => openModal("delete", user)}
                      startIcon={user.status ? <UserMinus size={14}/> : <UserCheck size={14}/>}
                    >
                      {user.status ? "Désactiver" : "Activer"}
                    </Button>
                  )}
                </CardActions>
              </Card>
            ))}
          </Box>
        )}

        {modalMode && (
          <UserModal
            open={!!modalMode}
            onClose={() => setModalMode(null)}
            mode={modalMode}
            id={selectedUser?.userId || undefined}
            onSuccess={() => {
              fetchUsers();
              if (modalMode === "create")
                setSnackbarMessage("Utilisateur créé avec succès.");
              else if (modalMode === "edit")
                setSnackbarMessage("Utilisateur modifié avec succès.");
              else if (modalMode === "delete")
                setSnackbarMessage("Statut utilisateur modifié avec succès.");
            }}
          />
        )}

        <Snackbar
          open={!!snackbarMessage}
          autoHideDuration={4000}
          onClose={handleClose}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert severity="success">{snackbarMessage}</Alert>
        </Snackbar>
        <Snackbar
          open={error.length > 0}
          onClose={handleClose}
          autoHideDuration={6000}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert severity="error">{error}</Alert>
        </Snackbar>
      </Box>
    </Layout>
  );
};

export default HomeGestion;