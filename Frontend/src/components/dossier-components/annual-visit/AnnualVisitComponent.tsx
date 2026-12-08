import {
  Typography,
  IconButton,
  Tooltip,
  TextField,
  Divider,
  Box,
  CircularProgress,
  Paper,
  Alert,
  Select,
  MenuItem,
  Button,
  Checkbox,
  Pagination
} from "@mui/material";
import { CheckCircle, Info, Trash2, Printer } from "lucide-react";
import { useAuth } from "../../AuthContext";
import { useState, useEffect, useCallback } from "react";
import AnnualVisitModal from "./AnnualVisitModal";
import api from "../../../api/Axios";
import type { AnnualVisit } from "../../../service/MedicalInterface";
import { PDFDocument } from "pdf-lib";

interface AnnualVisitProps {
  onRefetch: (message: string) => void;
  dossierId: number;
}

const AnnualVisitComponent = ({ dossierId, onRefetch }: AnnualVisitProps) => {
  const { hasPermission } = useAuth();
  const [annualVisits, setAnnualVisits] = useState<AnnualVisit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedVisits, setSelectedVisits] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const VISITS_PER_PAGE = 2;

  const [newVisit, setNewVisit] = useState({
    year: new Date().getFullYear(),
    weight: "",
    hemoglobinLevel: "",
    bloodSugar: "",
    creatinineLevel: "",
    hemoglyquée: "",
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"detail" | "delete" | null>(null);
  const [selectedVisitId, setSelectedVisitId] = useState<number | undefined>(undefined);

  const openModal = (mode: "detail" | "delete", visitId?: number) => {
    setModalMode(mode);
    setSelectedVisitId(visitId);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalMode(null);
    setSelectedVisitId(undefined);
  };

  const fetchAnnualVisits = useCallback(async () => {
    if (!dossierId) {
      setError("ID de dossier manquant");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const res = await api.get(`/medical-visit/dossier/${dossierId}`);
      setAnnualVisits(res.data || []);
    } catch (err: any) {
      console.error("Erreur lors du chargement des visites annuelles:", err);
      
      if (err.response?.status === 404) {
        setError("Dossier introuvable");
      } else if (err.response?.status === 403) {
        setError("Accès non autorisé");
      } else {
        setError("Erreur lors du chargement des visites annuelles");
      }
    } finally {
      setLoading(false);
    }
  }, [dossierId]);

  useEffect(() => {
    fetchAnnualVisits();
  }, [fetchAnnualVisits]);

  const handleModalSuccess = useCallback(() => {
    fetchAnnualVisits();
    let message = "";
    if (modalMode === "delete") message = "Visite annuelle supprimée avec succès.";

    onRefetch(message);
    closeModal();
  }, [fetchAnnualVisits, onRefetch, modalMode]);

  const downloadVisitFiche = async (visitsId: number[]) => {
    try {
            setSaving(true);

            // Create promises for all PDF requests
            const promises: Promise<any>[] = visitsId.map(visitId =>
              api.get(`/medical-visit/${visitId}/pdf`, {
                responseType: "blob",
              })
            );

            // Wait for all requests to complete
            const responses = await Promise.all(promises);

            // Create a new PDF document to merge all PDFs
            const mergedPdf = await PDFDocument.create();

            // Process each PDF blob and merge them
            for (const response of responses) {
                try {
                    // Convert blob to array buffer
                    const arrayBuffer = await response.data.arrayBuffer();

                    // Load the PDF document
                    const pdfDoc = await PDFDocument.load(arrayBuffer);

                    // Copy all pages from the current PDF to the merged PDF
                    const pageIndices = pdfDoc.getPageIndices();
                    const copiedPages = await mergedPdf.copyPages(pdfDoc, pageIndices);

                    // Add each copied page to the merged PDF
                    copiedPages.forEach(page => mergedPdf.addPage(page));
                } catch (pdfError) {
                    console.error("Error processing individual PDF:", pdfError);
                    // Continue with other PDFs even if one fails
                }
            }

            // Generate the merged PDF as bytes
            const mergedPdfBytes = await mergedPdf.save();

            // Create blob from the merged PDF bytes
            const combinedPdfBlob = new Blob([new Uint8Array(mergedPdfBytes)], { type: "application/pdf" });

            // Create URL and open in new tab
            const blobUrl = URL.createObjectURL(combinedPdfBlob);
            window.open(blobUrl, "_blank");

            // Clean up the URL after 10 seconds
            setTimeout(() => {
                URL.revokeObjectURL(blobUrl);
            }, 10000);
        } catch (error) {
            console.error("Error during the preview of the PDF file:", error);
        } finally {
            setSaving(false);
        }
  };

  // Générer une liste d'années (20 ans dans le passé jusqu'à l'année prochaine)
  const generateYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear + 1; i >= currentYear - 10; i--) {
      years.push(i);
    }
    return years;
  };

  const handleNewVisitChange = (field: keyof typeof newVisit, value: string | number) => {
    setNewVisit(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveNewVisit = async () => {
    if (!newVisit.weight.trim() && !newVisit.hemoglobinLevel.trim() && !newVisit.bloodSugar.trim() && !newVisit.creatinineLevel.trim()) {
      setError("Veuillez remplir au moins un champ.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const dataToSend = {
        medicalFileId: dossierId,
        ...newVisit,
      };

      await api.post("/medical-visit", dataToSend);

      setNewVisit({
        year: new Date().getFullYear(),
        weight: "",
        hemoglobinLevel: "",
        bloodSugar: "",
        creatinineLevel: "",
        hemoglyquée: "",
      });

      await fetchAnnualVisits();
      onRefetch("Visite annuelle enregistrée avec succès.");
    } catch (err: any) {
      console.error("Erreur lors de l'enregistrement:", err);
      setError("Erreur lors de l'enregistrement de la visite.");
    } finally {
      setSaving(false);
    }
  };

  const totalVisit = annualVisits.length;
  const totalPages = Math.ceil(totalVisit / VISITS_PER_PAGE);
  const paginatedVisits = annualVisits.slice(
    (currentPage! - 1) * VISITS_PER_PAGE,
    currentPage! * VISITS_PER_PAGE
  );

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value);
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const allVisitIds = annualVisits.map((visit) => visit.visitId!);
      setSelectedVisits(allVisitIds);
    } else {
      setSelectedVisits([]);
    }
  };

  const handleSelectVisit = (
    event: React.ChangeEvent<HTMLInputElement>,
    visitId: number
  ) => {
    if (event.target.checked) {
      setSelectedVisits((prev) => [...prev, visitId]);
    } else {
      setSelectedVisits((prev) => prev.filter((id) => id !== visitId));
    }
  };

  const groupedVisits = paginatedVisits.reduce((acc, visit) => {
    const year = visit.year;
    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push(visit);
    return acc;
  }, {} as Record<string, AnnualVisit[]>);

  return (
    <Box p={3}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography 
            variant="h5" 
            fontWeight={700} 
            color="primary.main" 
            display="flex" 
            alignItems="center" 
            gap={1}
          >
            <span role="img" aria-label="annual-visit">🗓️</span>
            Visites Annuelles
          </Typography>
          <Box display="flex" gap={1}>
            {hasPermission("view_consultation_details") && (
                <Tooltip title="Generer les fiches d'imageries">
                <IconButton color="secondary" onClick={() => downloadVisitFiche(selectedVisits)} disabled={saving || selectedVisits.length === 0}>
                  {saving ? <CircularProgress size={20} /> : <Printer size={20} />}
                </IconButton>
              </Tooltip>
              )}
          </Box>
        </Box>

        <Divider sx={{ mb: 3 }} />

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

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
                  Nouvelle Visite Annuelle
                </Typography>
                <Paper sx={{ p: 2, boxShadow: 2 }}>
                  <Box display="flex" flexDirection="column" gap={2}>
                    <Select
                      size="small"
                      value={newVisit.year}
                      onChange={(e) => handleNewVisitChange("year", Number(e.target.value))}
                      fullWidth
                    >
                      {generateYearOptions().map(year => (
                        <MenuItem key={year} value={year}>{year}</MenuItem>
                      ))}
                    </Select>
                    <TextField
                      label="Poids (kg)"
                      size="small"
                      type="number"
                      value={newVisit.weight}
                      onChange={(e) => handleNewVisitChange("weight", e.target.value)}
                      fullWidth
                    />
                    <TextField
                      label="Hémoglobine (mg/dl)"
                      size="small"
                      type="number"
                      value={newVisit.hemoglobinLevel}
                      onChange={(e) => handleNewVisitChange("hemoglobinLevel", e.target.value)}
                      fullWidth
                    />
                    <TextField
                      label="Glycémie (mg/dl)"
                      size="small"
                      type="number"
                      value={newVisit.bloodSugar}
                      onChange={(e) => handleNewVisitChange("bloodSugar", e.target.value)}
                      fullWidth
                    />
                    <TextField
                      label="Créatinine (mg/dl)"
                      size="small"
                      type="number"
                      value={newVisit.creatinineLevel}
                      onChange={(e) => handleNewVisitChange("creatinineLevel", e.target.value)}
                      fullWidth
                    />
                    <TextField
                      label="Hémoglobine glyquée (%)"
                      size="small"  
                      type="number"
                      value={newVisit.hemoglyquée}
                      onChange={(e) => handleNewVisitChange("hemoglyquée", e.target.value)}
                      fullWidth
                    />
                  </Box>
                  <Box display="flex" justifyContent="center" mt={2}>
                    <Button
                      variant="contained"
                      color="primary"
                      startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <CheckCircle size={20} />}
                      onClick={handleSaveNewVisit}
                      disabled={saving}
                      size="large"
                    >
                      Enregistrer
                    </Button>
                  </Box>
                </Paper>
              </Box>
            )}

            {/* Liste des visites existantes */}
            <Box flex={1}>
              <Typography variant="h6" fontWeight={600} mb={2} color="primary">
                Historique des Visites
              </Typography>
              {annualVisits.length === 0 ? (
                <Paper sx={{ p: 3, textAlign: "center", bgcolor: "#f9fafb" }}>
                  <Typography color="text.secondary">
                    Aucune visite annuelle enregistrée
                  </Typography>
                </Paper>
              ) : (
                <Box display="flex" flexDirection="column" gap={2}>
                  <Paper sx={{ p: 2, boxShadow: 2 }}>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography
                      variant="subtitle2"
                      color="primary"
                      fontWeight={600}
                    >
                      <Checkbox
                        onChange={handleSelectAll}
                        checked={
                          selectedVisits.length === annualVisits.length &&
                          annualVisits.length > 0
                        }
                      />
                      Tout sélectionner
                    </Typography>
                  </Box>
                </Paper>

                  {Object.entries(groupedVisits).map(([year, visits]) => (
                    <Paper key={year} sx={{ p: 2, boxShadow: 2 }}>
                      <Typography variant="subtitle2" color="primary" fontWeight={600} mb={1}>
                        📅 Année {year}
                      </Typography>
                      <Divider sx={{ mb: 1 }} />
                      {visits.map((visit) => (
                        <Box key={visit.visitId} display="flex" justifyContent="space-between" alignItems="center" py={0.5}>
                          <Checkbox
                          checked={selectedVisits.includes(visit.visitId!)}
                          onChange={(e) => handleSelectVisit(e, visit.visitId!)}
                        />
                          <Typography variant="body2">
                            - Poids: {visit.weight || "N/A"} kg, 
                            Hémoglobine: {visit.hemoglobinLevel || "N/A"} mg/dl, 
                            Glycémie: {visit.bloodSugar || "N/A"} mg/dl, 
                            Créatinine: {visit.creatinineLevel || "N/A"} mg/dl,
                            Hémoglyquée: {visit.hemoglyquée || "N/A"} %
                          </Typography>
                          <Box>
                            <Tooltip title="Détails">
                              <IconButton size="small" color="primary" onClick={() => openModal("detail", visit.visitId)}>
                                <Info size={18} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Supprimer">
                              <IconButton size="small" color="error" onClick={() => openModal("delete", visit.visitId)}>
                                <Trash2 size={18} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>
                      ))}
                    </Paper>
                  ))}

                  {totalPages > 1 && (
                    <Box display="flex" justifyContent="center" mt={2}>
                      <Pagination
                        count={totalPages}
                        page={currentPage}
                        onChange={handlePageChange}
                        color="primary"
                        size="medium"
                        shape="rounded"
                      />
                    </Box>
                  )}
                </Box>
              )}
            </Box>
          </Box>
        )}

      {/* Modal pour détails uniquement */}
      {isModalOpen && modalMode && (
        <AnnualVisitModal
          open={isModalOpen}
          mode={modalMode}
          id={selectedVisitId}
          dossierId={dossierId}
          onClose={closeModal}
          onSuccess={handleModalSuccess}
        />
      )}
    </Box>
  );
};

export default AnnualVisitComponent;