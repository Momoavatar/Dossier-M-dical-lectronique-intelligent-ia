
import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import type { Audit } from "../../components/audit-components/audit.types";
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
  Pagination,
} from "@mui/material";
import {
  Search,
  Filter,
  RefreshCw,
  FileText,
} from "lucide-react";
import AuditDetailModal from "../../components/audit-components/AuditDetailModal";
import AuditCard from "../../components/audit-components/AuditCard";
import api from "../../api/Axios";

interface FilterOptions {
  search: string;
  level: string;
  dateRange: string;
}

const AuditPage = () => {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [filteredAudits, setFilteredAudits] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState<FilterOptions>({
    search: "",
    level: "all",
    dateRange: "all",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState<Audit | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const auditsPerPage = 10;

  const fetchAudits = async () => {
    try {
      setLoading(true);
      const response = await api.get('users/audit-logs')
      setAudits(response.data);
      setFilteredAudits(response.data);
    } catch (err) {
      setError("Erreur lors du chargement des audits");
      console.error("Error fetching audits:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudits();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [audits, filters]);

  const applyFilters = () => {
    let filtered = [...audits];

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (audit) =>
          audit.message.toLowerCase().includes(searchLower) ||
          audit.context.toLowerCase().includes(searchLower) ||
          audit.ipAddress.toLowerCase().includes(searchLower) ||
          String(audit.userId).toLowerCase().includes(searchLower)
      );
    }

    if (filters.level !== "all") {
      filtered = filtered.filter((audit) => audit.level === filters.level);
    }

    if (filters.dateRange !== "all") {
      const now = new Date();
      const daysAgo = parseInt(filters.dateRange);
      const cutoffDate = new Date(
        now.getTime() - daysAgo * 24 * 60 * 60 * 1000
      );

      filtered = filtered.filter(
        (audit) => new Date(audit.createdAt) >= cutoffDate
      );
    }

    setFilteredAudits(filtered);
    setCurrentPage(1);
  };

  const handleFilterChange = (key: keyof FilterOptions, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      level: "all",
      dateRange: "all",
    });
  };

  const handleViewDetails = (audit: Audit) => {
    setSelectedAudit(audit);
    setDetailModalOpen(true);
  };

  const handleCloseDetailModal = () => {
    setDetailModalOpen(false);
    setSelectedAudit(null);
  };

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value);
  };

  const indexOfLastAudit = currentPage * auditsPerPage;
  const indexOfFirstAudit = indexOfLastAudit - auditsPerPage;
  const currentAudits = filteredAudits.slice(indexOfFirstAudit, indexOfLastAudit);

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
          <FileText size={32} color="#1976d2" />
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Journaux d'audit
          </Typography>
        </Box>

        <Paper sx={{ p: 3, mb: 3 }}>
          <Stack spacing={2}>
            <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
              <TextField
                placeholder="Rechercher par message, contexte, IP ou ID utilisateur..."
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
                onClick={fetchAudits}
                disabled={loading}
              >
                Actualiser
              </Button>
            </Box>

            {showFilters && (
              <Box display="flex" gap={2} flexWrap="wrap" alignItems="center">
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Niveau</InputLabel>
                  <Select
                    value={filters.level}
                    onChange={(e) =>
                      handleFilterChange("level", e.target.value)
                    }
                    label="Niveau"
                  >
                    <MenuItem value="all">Tous</MenuItem>
                    <MenuItem value="info">Info</MenuItem>
                    <MenuItem value="warn">Avertissement</MenuItem>
                    <MenuItem value="error">Erreur</MenuItem>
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

        <Box mb={2}>
          <Typography variant="body1" color="text.secondary">
            {filteredAudits.length} enregistrement
            {filteredAudits.length !== 1 ? "s" : ""} trouvé
            {filteredAudits.length !== 1 ? "s" : ""}
            {filters.search && ` pour "${filters.search}"`}
          </Typography>
        </Box>

        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight={200}
          >
            <CircularProgress color="primary" />
          </Box>
        ) : currentAudits.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: "center" }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Aucun enregistrement trouvé
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {audits.length === 0
                ? "Aucun enregistrement d'audit n'a été créé pour le moment."
                : "Aucun enregistrement ne correspond aux critères de recherche."}
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {currentAudits.map((audit) => (
              <AuditCard key={audit.id} audit={audit} handleViewDetails={handleViewDetails} />
            ))}
          </Stack>
        )}

        {filteredAudits.length > auditsPerPage && (
            <Box display="flex" justifyContent="center" mt={3}>
                <Pagination
                count={Math.ceil(filteredAudits.length / auditsPerPage)}
                page={currentPage}
                onChange={handlePageChange}
                color="primary"
                />
            </Box>
        )}

        {selectedAudit && (
          <AuditDetailModal
            detailModalOpen={detailModalOpen}
            handleCloseDetailModal={handleCloseDetailModal}
            selectedAudit={selectedAudit}
          />
        )}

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

export default AuditPage;
