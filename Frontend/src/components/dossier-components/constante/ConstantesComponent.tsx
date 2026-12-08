import {
  Typography,
  IconButton,
  Tooltip,
  TextField,
  Divider,
  Box,
  CircularProgress,
  Alert,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import { CheckCircle, Trash2 } from "lucide-react";
import { useAuth } from "../../AuthContext";
import { useState, useEffect, useCallback } from "react";
import api from "../../../api/Axios";
import type { Constantes } from "../../../service/MedicalInterface";
import ConstantesModal from "./ConstantesModal";

interface ConstantesProps {
  onRefetch: (message: string) => void;
  consultationId: number;
}

interface ConstantType {
  constantTypeId: string;
  name: string;
  unit: string;
  description?: string;
}

const ConstantesComponent = ({
  consultationId,
  onRefetch,
}: ConstantesProps) => {
  const { hasPermission } = useAuth();

  const [constantes, setConstantes] = useState<Constantes[]>([]);
  const [constantTypes, setConstantTypes] = useState<ConstantType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"detail" | "delete" | null>(null);
  const [selectedConstanteId, setSelectedConstanteId] = useState<number | undefined>(undefined);
  
  const openModal = (mode: "detail" | "delete", constanteId?: number) => {
    setModalMode(mode);
    setSelectedConstanteId(constanteId);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalMode(null);
    setSelectedConstanteId(undefined);
  };


  // État pour les nouvelles constantes - un objet par type
  const [newConstantes, setNewConstantes] = useState<Record<string, string>>(
    {}
  );

  const fetchConstantTypes = useCallback(async () => {
    try {
      const res = await api.get("constant/constant-type");
      setConstantTypes(res.data || []);
    } catch (err: any) {
      console.error("Erreur lors du chargement des types de constantes:", err);
    }
  }, []);

  const fetchConstantes = useCallback(async () => {
    if (!consultationId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/constant/consultation/${consultationId}`);
      setConstantes(res.data || []);
    } catch (err: any) {
      console.error(err);
      setError("Erreur lors du chargement des constantes.");
    } finally {
      setLoading(false);
    }
  }, [consultationId]);

  const handleModalSuccess = useCallback(() => {
    fetchConstantes();
    if (modalMode === "delete") onRefetch("Constante supprimée avec succès.");
    closeModal();
  }, [fetchConstantes, modalMode, onRefetch]);

  useEffect(() => {
    fetchConstantTypes();
    fetchConstantes();
  }, [fetchConstantTypes, fetchConstantes]);

  const handleInputChange = (constantTypeId: string, value: string) => {
    setNewConstantes((prev) => ({ ...prev, [constantTypeId]: value }));
  };

  const handleSave = async () => {
    // Filtrer uniquement les constantes avec des valeurs
    const constantesToSave = Object.entries(newConstantes)
      .filter(([_, value]) => value.trim() !== "")
      .map(([constantTypeId, value]) => ({
        constantTypeId,
        value,
        consultationId,
      }));

    if (constantesToSave.length === 0) {
      setError("Veuillez remplir au moins une constante.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      // Enregistrer toutes les constantes en parallèle
      await Promise.all(
        constantesToSave.map((data) => api.post("/constant", data))
      );

      // Réinitialiser le formulaire
      setNewConstantes({});

      await fetchConstantes();
      onRefetch(
        `${constantesToSave.length} constante(s) enregistrée(s) avec succès.`
      );
    } catch (err: any) {
      console.error(err);
      setError("Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    openModal("delete", id)
  };

  // Grouper les constantes par date
  const groupedConstantes = constantes.reduce((acc, constante) => {
    const dateKey = constante.date
      ? new Date(constante.date).toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Date non spécifiée";

    if (!acc[dateKey]) {
      acc[dateKey] = [];
    }
    acc[dateKey].push(constante);
    return acc;
  }, {} as Record<string, Constantes[]>);

  return (
    <Box p={2}>
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        p={2}
      >
        <Typography
          variant="h5"
          fontWeight={700}
          color="primary.main"
          display="flex"
          alignItems="center"
          gap={1}
        >
          🌡️ Constantes Vitales
        </Typography>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <Box display="flex" gap={3} flexDirection={{ xs: "column", md: "row" }}>
          {/* Formulaire d'ajout */}
          {hasPermission("create_consultation") && (
            <Box flex={1}>
              <Typography variant="h6" fontWeight={600} mb={2} color="primary">
                Nouvelle Constante
              </Typography>
              <TableContainer component={Paper} sx={{ boxShadow: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#f1f5f9" }}>
                      <TableCell sx={{ fontWeight: 700, width: "50%" }}>
                        Nom de la constante
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, width: "30%" }}>
                        Valeur
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, width: "20%" }}>
                        Unité
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {constantTypes.length > 0 ? (
                      constantTypes.map((type) => (
                        <TableRow key={type.constantTypeId}>
                          <TableCell>
                            <Tooltip title={type.description || ""} arrow>
                              <span>{type.name}</span>
                            </Tooltip>
                          </TableCell>
                          <TableCell>
                            <TextField
                              size="small"
                              type="text"
                              value={newConstantes[type.constantTypeId] || ""}
                              onChange={(e) =>
                                handleInputChange(
                                  type.constantTypeId,
                                  e.target.value
                                )
                              }
                              fullWidth
                              placeholder="Entrer la valeur"
                            />
                          </TableCell>
                          <TableCell>{type.unit}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <Alert severity="warning">
                          Veuillez configurer les types de constantes
                        </Alert>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box display="flex" justifyContent="center" mt={2}>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <CheckCircle size={20} />}
                  onClick={handleSave}
                  disabled={saving}
                  size="large"
                >
                  Enregistrer
                </Button>
              </Box>
            </Box>
          )}

          {/* Liste des constantes existantes */}
          <Box flex={1}>
            <Typography variant="h6" fontWeight={600} mb={2} color="primary">
              Historique des Constantes
            </Typography>
            {constantes.length === 0 ? (
              <Paper sx={{ p: 3, textAlign: "center", bgcolor: "#f9fafb" }}>
                <Typography color="text.secondary">
                  Aucune constante enregistrée
                </Typography>
              </Paper>
            ) : (
              <Box display="flex" flexDirection="column" gap={2}>
                {Object.entries(groupedConstantes).map(
                  ([date, constantesGroup]) => (
                    <Paper key={date} sx={{ p: 2, boxShadow: 2 }}>
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        mb={1}
                      >
                        <Typography
                          variant="subtitle2"
                          color="primary"
                          fontWeight={600}
                        >
                          📅 {date}
                        </Typography>
                      </Box>
                      <Divider sx={{ mb: 1 }} />
                      <Box display="grid" gridTemplateColumns="1fr 1fr" gap={1}>
                        {constantesGroup.map((constante) => {
                          const type = constantTypes.find(
                            (t) => t.constantTypeId === constante.constantTypeId
                          );
                          return (
                            <Box
                              key={constante.constantId}
                              display="flex"
                              alignItems="center"
                              gap={1}
                            >
                              <Typography variant="body2">
                                <strong>{type?.name || "Constante"}:</strong>{" "}
                                {constante.value} {type?.unit || ""}
                              </Typography>
                              {hasPermission("delete_consultation") && (
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() =>
                                    handleDelete(constante.constantId!)
                                  }
                                  disabled={saving}
                                  sx={{ ml: "auto" }}
                                >
                                  <Trash2 size={14} />
                                </IconButton>
                              )}
                            </Box>
                          );
                        })}
                      </Box>
                    </Paper>
                  )
                )}
              </Box>
            )}
          </Box>
        </Box>
      )}
      {/* Modal */}
      {isModalOpen && modalMode && (
        <ConstantesModal
          open={isModalOpen}
          mode={modalMode}
          id={selectedConstanteId}
          onClose={closeModal}
          onSuccess={handleModalSuccess}
        />
      )}
    </Box>
  );
};

export default ConstantesComponent;
