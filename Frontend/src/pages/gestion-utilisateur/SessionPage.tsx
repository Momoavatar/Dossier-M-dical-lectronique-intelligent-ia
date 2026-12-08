import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import api from "../../api/Axios";
import {
  Alert,
  Box,
  Typography,
  Stack,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Button,
  CircularProgress,
  Snackbar,
} from "@mui/material";
import {
  Search,
  Filter,
  RefreshCw,
  DoorOpen,
} from "lucide-react";
import SessionDetailModal from "../../components/user-components/SessionDetailModal";
import SessionCard from "../../components/user-components/SessionCard";

// Types based on the JSON structure
interface SessionUser {
  userId: number;
  username: string;
  email: string;
  numeroTel: string;
  sexe: string;
  status: boolean;
  createdAt: string;
  updatedAt: string;
  roleId: number;
  failedLoginAttemps: number;
}

interface Session {
  id: string;
  userId: number;
  isActive: boolean;
  verified: boolean;
  createdAt: string;
  ipAddress: string;
  browser: string;
  user: SessionUser;
}

interface FilterOptions {
  search: string;
  status: string;
  verified: string;
  dateRange: string;
}

const SessionPage = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState<FilterOptions>({
    search: "",
    status: "all",
    verified: "all",
    dateRange: "all",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const response = await api.get("users/session-info");
      setSessions(response.data);
      setFilteredSessions(response.data);
    } catch (err) {
      setError("Erreur lors du chargement des sessions");
      console.error("Error fetching sessions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [sessions, filters]);

  const applyFilters = () => {
    let filtered = [...sessions];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (session) =>
          session.user.username.toLowerCase().includes(searchLower) ||
          session.user.email.toLowerCase().includes(searchLower) ||
          session.ipAddress.toLowerCase().includes(searchLower) ||
          session.browser.toLowerCase().includes(searchLower)
      );
    }

    // Status filter
    if (filters.status !== "all") {
      filtered = filtered.filter(
        (session) => session.isActive === (filters.status === "active")
      );
    }

    // Verified filter
    if (filters.verified !== "all") {
      filtered = filtered.filter(
        (session) => session.verified === (filters.verified === "true")
      );
    }

    // Date range filter
    if (filters.dateRange !== "all") {
      const now = new Date();
      const daysAgo = parseInt(filters.dateRange);
      const cutoffDate = new Date(
        now.getTime() - daysAgo * 24 * 60 * 60 * 1000
      );

      filtered = filtered.filter(
        (session) => new Date(session.createdAt) >= cutoffDate
      );
    }

    setFilteredSessions(filtered);
  };

  const handleFilterChange = (key: keyof FilterOptions, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      status: "all",
      verified: "all",
      dateRange: "all",
    });
  };

  const handleViewDetails = (session: Session) => {
    setSelectedSession(session);
    setDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setDetailModalOpen(false);
    setSelectedSession(null);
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
          overflow: "auto",
        }}
      >
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <DoorOpen size={32} color="#1976d2" />
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Gestion des sessions
          </Typography>
        </Box>

        {/* Search and Filters */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Stack spacing={2}>
            <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
              <TextField
                placeholder="Rechercher par nom, email, IP ou navigateur..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                sx={{ minWidth: 300, flexGrow: 1 }}
                InputProps={{
                  startAdornment: (
                    <Search size={20} style={{ marginRight: 8 }} />
                  ),
                }}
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
                onClick={fetchSessions}
                disabled={loading}
              >
                Actualiser
              </Button>
            </Box>

            {showFilters && (
              <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={filters.status}
                    onChange={(e) =>
                      handleFilterChange("status", e.target.value)
                    }
                    label="Status"
                  >
                    <MenuItem value="all">Tous</MenuItem>
                    <MenuItem value="active">Actif</MenuItem>
                    <MenuItem value="inactive">Inactif</MenuItem>
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Vérification</InputLabel>
                  <Select
                    value={filters.verified}
                    onChange={(e) =>
                      handleFilterChange("verified", e.target.value)
                    }
                    label="Vérification"
                  >
                    <MenuItem value="all">Tous</MenuItem>
                    <MenuItem value="verified">Vérifié</MenuItem>
                    <MenuItem value="unverified">Non vérifié</MenuItem>
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Période</InputLabel>
                  <Select
                    value={filters.dateRange}
                    onChange={(e) =>
                      handleFilterChange("dateRange", e.target.value)
                    }
                    label="Période"
                  >
                    <MenuItem value="all">Toutes</MenuItem>
                    <MenuItem value="1">Aujourd'hui</MenuItem>
                    <MenuItem value="7">7 derniers jours</MenuItem>
                    <MenuItem value="30">30 derniers jours</MenuItem>
                    <MenuItem value="90">3 derniers mois</MenuItem>
                  </Select>
                </FormControl>

                <Button variant="text" onClick={clearFilters}>
                  Effacer les filtres
                </Button>
              </Box>
            )}
          </Stack>
        </Paper>

        {/* Results Summary */}
        <Box mb={2}>
          <Typography variant="body1" color="text.secondary">
            {filteredSessions.length} session
            {filteredSessions.length !== 1 ? "s" : ""} trouvée
            {filteredSessions.length !== 1 ? "s" : ""}
            {filters.search && ` pour "${filters.search}"`}
          </Typography>
        </Box>

        {/* Loading State */}
        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight={200}
          >
            <CircularProgress color="primary" />
          </Box>
        ) : filteredSessions.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: "center" }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Aucune session trouvée
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {sessions.length === 0
                ? "Aucune session n'a été créée pour le moment."
                : "Aucune session ne correspond aux critères de recherche."}
            </Typography>
          </Paper>
        ) : (
          /* Sessions Grid */
          <Box
            display="grid"
            gridTemplateColumns="repeat(auto-fill, minmax(350px, 1fr))"
            gap={3}
          >
            {filteredSessions.map((session) => (
              <SessionCard session={session} handleViewDetails={handleViewDetails}/>
            ))}
          </Box>
        )}

        {/* Detail Modal */}
        {selectedSession && (
          <SessionDetailModal
            detailModalOpen={detailModalOpen}
            handleCloseDetailModal={handleCloseDetailModal}
            selectedSession={selectedSession}
          />
        )}

        {/* Error Snackbar */}
        <Snackbar
          open={!!error}
          onClose={() => setError("")}
          autoHideDuration={6000}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
        >
          <Alert severity="error" onClose={() => setError("")}>
            {error}
          </Alert>
        </Snackbar>
      </Box>
    </Layout>
  );
};

export default SessionPage;
