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
  Card,
  CardContent,
  CardActions
} from "@mui/material";
import type { SelectChangeEvent } from "@mui/material/Select";
import { Plus, BriefcaseBusiness, Search, Filter, RefreshCw, Pencil, UserCheck, UserMinus } from "lucide-react";
import EmployeeModal from "../../components/employees-components/EmployeesModal";
import { useAuth } from "../../components/AuthContext";
import EmployeeCardManagement from "../../components/employees-components/Employee-card-manage";

export interface Employee {
  patientNumberId: number;
  employeefirstname: string;
  employeename: string;
  email: string;
  home: string;
  telNumber: string;
  sexe: string;
  poste: string;
  department: string;
  pregnancyStatus: boolean;
  createdAt: Date;
  MedicalFile: any;
  status: boolean;
  type: "TITULAIRE" | "CANDIDAT_EMBAUCHE";
}

const HomeGestionEmployees = () => {
  const { hasPermission } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalMode, setModalMode] = useState<
    "create" | "edit" | "detail" | "delete" | null
  >(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(
    null
  );
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    department: "all",
  });
  const [showFilters, setShowFilters] = useState(false);

  const openModal = (
    mode: "create" | "edit" | "detail" | "delete",
    employee?: Employee
  ) => {
    setModalMode(mode);
    setSelectedEmployee(employee || null);
  };

  const handleClose = () => {
    setSnackbarMessage("");
    setError("");
  };

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const res = await api.get("/employees");
      setEmployees(res.data);
      setFilteredEmployees(res.data);
    } catch {
      setError("Erreur lors du chargement des employés.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const applyFilters = () => {
    let filtered = [...employees];

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(
        (emp) =>
          emp.employeefirstname.toLowerCase().includes(searchTerm) ||
          emp.employeename.toLowerCase().includes(searchTerm) ||
          emp.email.toLowerCase().includes(searchTerm) ||
          emp.poste.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.status !== "all") {
      filtered = filtered.filter(
        (emp) => emp.status === (filters.status === "active")
      );
    }

    if (filters.department !== "all") {
      filtered = filtered.filter((emp) => emp.department === filters.department);
    }

    setFilteredEmployees(filtered);
  };

  useEffect(() => {
    applyFilters();
  }, [filters, employees]);

  const handleTextChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (e: SelectChangeEvent<string>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name as string]: value as string }));
  };

  const clearFilters = () => {
    setFilters({ search: "", status: "all", department: "all" });
  };

  const departments = [...new Set(employees.map((emp) => emp.department))];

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
          <BriefcaseBusiness size={32} color="#1976d2" />
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Gestion des employés
          </Typography>
        </Box>

        <Paper sx={{ p: 2, mb: 3 }}>
          <Stack spacing={2}>
            <Box display="flex" gap={2} flexWrap="wrap">
              <TextField
                name="search"
                value={filters.search}
                onChange={handleTextChange}
                placeholder="Rechercher par nom, email, poste..."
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
                onClick={fetchEmployees}
                disabled={loading}
              >
                Actualiser
              </Button>
              {hasPermission("create_employees") && (
                <Button
                  startIcon={<Plus />}
                  onClick={() => openModal("create")}
                  variant="contained"
                  color="primary"
                >
                  Ajouter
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
                  <InputLabel>Département</InputLabel>
                  <Select
                    name="department"
                    value={filters.department}
                    onChange={handleSelectChange}
                    label="Département"
                  >
                    <MenuItem value="all">Tous</MenuItem>
                    {departments.map((dep) => (
                      <MenuItem key={dep} value={dep}>
                        {dep}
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
        ) : filteredEmployees.length === 0 ? (
          <Typography
            align="center"
            color="text.secondary"
            py={4}
            fontSize={18}
          >
            Aucun employé trouvé.
          </Typography>
        ) : (
          <Box
            display="flex"
            flexDirection="row"
            flexWrap="wrap"
            gap={3}
          >
            {filteredEmployees.map((employee) => (
              <Card>
                <CardContent>
                <EmployeeCardManagement employee={employee} onSelect={() => openModal("detail", employee)}/>
                </CardContent>
                <CardActions>
                  <Stack direction="row" spacing={1} justifyContent="center">
                    {hasPermission("update_employees") && (
                      <Button
                        size="small"
                        onClick={() => openModal("edit", employee)}
                        startIcon={<Pencil size={14}/>}
                      >
                       Modifier
                      </Button>
                    )}
                    {hasPermission("delete_employees") && (
                      <Button
                        size="small"
                        color={employee.status ? "error" : "success"}
                        onClick={() => openModal("delete", employee)}
                        startIcon={employee.status ? <UserMinus size={14}/> : <UserCheck size={14}/>}
                      >
                        {employee.status ? "Désactiver" : "Activer"}
                      </Button>
                    )}
                  </Stack>
                </CardActions>
              </Card>
            ))}
          </Box>
        )}

        <Snackbar
          open={!!snackbarMessage}
          onClose={handleClose}
          autoHideDuration={4000}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert severity="success">{snackbarMessage}</Alert>
        </Snackbar>
        <Snackbar
          open={!!error}
          onClose={handleClose}
          autoHideDuration={6000}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert severity="error">{error}</Alert>
        </Snackbar>

        {modalMode && (
          <EmployeeModal
            open={!!modalMode}
            onClose={() => setModalMode(null)}
            mode={modalMode}
            id={selectedEmployee?.patientNumberId || undefined}
            onSuccess={() => {
              fetchEmployees();
              if (modalMode === "create")
                setSnackbarMessage("Employé créé avec succès.");
              else if (modalMode === "edit")
                setSnackbarMessage("Employé modifié avec succès.");
              else if (modalMode === "delete")
                setSnackbarMessage("Statut Employé modifié avec succès.");
            }}
          />
        )}
      </Box>
    </Layout>
  );
};

export default HomeGestionEmployees;