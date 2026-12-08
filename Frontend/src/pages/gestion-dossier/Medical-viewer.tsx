import {
  Card,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Box,
  Tab,
  Paper,
  Divider,
  Snackbar,
  TextField,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableCell,
  TableContainer,
  TableRow,
  TableBody
} from "@mui/material";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import { ArrowLeft, BriefcaseMedical, Edit3, Save, X } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/Axios";
import Layout from "../../components/Layout";
import ConsultationComponent from "../../components/dossier-components/consultation/ConsultationComponent";
import type { DossierMedical } from "../../service/MedicalInterface";
import AnnualVisitComponent from "../../components/dossier-components/annual-visit/AnnualVisitComponent";

export default function MedicalDossierViewer() {
  const { id } = useParams();
  const [dossier, setDossier] = useState<DossierMedical | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tabIndex, setTabIndex] = useState("1");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  
  // États pour la gestion des commentaires
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);

  const handleTabChange = (_event: React.SyntheticEvent, tabIndex: string) => {
    setTabIndex(tabIndex);
  };

  const fetchDossier = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/medical-records/${id}`);
      setDossier(res.data);
    } catch {
      setError("Erreur lors du chargement du dossier.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const handleRefetch = () => {
    setSnackbarMessage("modification enregistrée avec succès");
    setSnackbarOpen(true);
    fetchDossier();
  };
 

  const handleEditComment = () => {
    setCommentText(dossier?.commentaires || "");
    setCommentDialogOpen(true);
  };

  const handleSaveComment = async () => {
    if (!dossier) return;

    try {
      setCommentLoading(true);
      await api.patch(`/medical-records/${id}`, {
        commentaires: commentText,
      });
      
      // Mise à jour locale du dossier
      setDossier(prev => prev ? { ...prev, commentaires: commentText } : null);
      setCommentDialogOpen(false);
      setSnackbarMessage("Commentaire mis à jour avec succès");
      setSnackbarOpen(true);
    } catch (error) {
      console.error("Erreur lors de la mise à jour du commentaire:", error);
      setError("Erreur lors de la mise à jour du commentaire");
    } finally {
      setCommentLoading(false);
    }
  };

  const handleCloseCommentDialog = () => {
    setCommentDialogOpen(false);
    setCommentText("");
  };

  useEffect(() => {
    if (id) fetchDossier();
  }, [id, fetchDossier]);

  return (
    <Layout>
      <Box sx={{ background: "#f6f8fa", minHeight: "100vh", py: 4, p:2, borderRadius:3 }}>
          <Box display="flex" alignItems="center" gap={2} mb={3}>
            <BriefcaseMedical size={32} color="#1976d2" />
            <Typography variant="h5" fontWeight={700} color="primary.main">
              Dossier Médical
            </Typography>
          </Box>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {loading ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              minHeight={120}
            >
              <CircularProgress size={36} />
            </Box>
          ) : (
            <>
              <Button
                sx={{ mb: 3, borderRadius: 2, fontWeight: 400, boxShadow: 1 }}
                color="primary"
                variant="contained"
                startIcon={<ArrowLeft />}
                onClick={() => window.history.back()}
              >
                Retour
              </Button>
              
              {/* Section Informations générales du dossier */}
              <Paper
                elevation={2}
                sx={{ p: 3, borderRadius: 3, mb: 4, background: "#f9fafb" }}
              >
                <Typography
                  variant="h6"
                  fontWeight={400}
                  color="primary.main"
                  gutterBottom
                >
                  📁 Informations générales du dossier
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <TableContainer>
                  <Table size="small">
                    <TableBody>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 'bold', borderBottom: 'none', py: 1 }}>Nom complet patient :</TableCell>
                        <TableCell sx={{ fontWeight: 'bold', borderBottom: 'none', py: 1 }}>Numero d'assurance :</TableCell>
                        <TableCell sx={{ fontWeight: 'bold', borderBottom: 'none', py: 1 }}>Date de naissance :</TableCell>
                        <TableCell sx={{ fontWeight: 'bold', borderBottom: 'none', py: 1 }}>Sexe :</TableCell>
                        {dossier?.employee.sexe == "FEMME" &&
                          <TableCell sx={{ fontWeight: 'bold', borderBottom: 'none', py: 1 }}>Enceinte :</TableCell>}
                        <TableCell sx={{ fontWeight: 'bold', borderBottom: 'none', py: 1 }}>Groupe Sanguin :</TableCell>
                        <TableCell sx={{ fontWeight: 'bold', borderBottom: 'none', py: 1 }}>Créé le :</TableCell>
                        <TableCell sx={{ fontWeight: 'bold', borderBottom: 'none', py: 1 }}>Dernière visite :</TableCell>

                        
                      </TableRow>
                      <TableRow>
                      <TableCell sx={{ borderBottom: 'none', py: 1 }}>
                          {`${dossier?.employee?.employeefirstname ?? ""} ${
                            dossier?.employee?.employeename ?? ""
                          }`}
                        </TableCell>
                        <TableCell sx={{ borderBottom: 'none', py: 1 }}>
                          {dossier?.employee.insuranceNumber ? dossier.employee.insuranceNumber : 'N/D'}
                        </TableCell>
                        <TableCell sx={{ borderBottom: 'none', py: 1 }}>
                          {dossier?.employee.birthday
                            ? new Date(dossier.employee.birthday).toLocaleDateString('fr')
                            : ""}
                        </TableCell>
                        <TableCell sx={{ borderBottom: 'none', py: 1 }}>
                          {dossier?.employee?.sexe}
                        </TableCell>
                        { dossier?.employee.sexe === "FEMME" && 
                        <TableCell sx={{ borderBottom: 'none', py: 1 }}>
                            {dossier?.employee?.pregnancyStatus ? "Oui" : "Non"}
                          </TableCell>
                        }
                        <TableCell sx={{ borderBottom: 'none', py: 1 }}>
                          {dossier?.employee?.bloodtype ? dossier.employee.bloodtype : 'N/D'}
                        </TableCell>
                        <TableCell sx={{ borderBottom: 'none', py: 1 }}>
                          {dossier?.createdAt
                            ? new Date(dossier.createdAt).toLocaleDateString('fr')
                            : ""}
                        </TableCell>
                        <TableCell sx={{ borderBottom: 'none', py: 1 }}>
                          {dossier?.lastVisitDateAt
                            ? new Date(dossier.lastVisitDateAt).toLocaleString('fr')
                            : "N/D"}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              </Paper>

              {/* Tabs pour les autres sections */}
              <Card sx={{ borderRadius: 3, boxShadow: 1 }}>
                <TabContext value={tabIndex}>
                  <Box
                    sx={{
                      borderBottom: 1,
                      borderColor: "divider",
                      px: 2,
                      pt: 2,
                    }}
                  >
                    <TabList
                      onChange={handleTabChange}
                      aria-label="Tab for section"
                      variant="scrollable"
                      scrollButtons="auto"
                      sx={{
                        ".MuiTab-root": {
                          fontWeight: 500,
                          fontSize: "1rem",
                          borderRadius: 2,
                          mx: 1,
                        },
                        ".Mui-selected": { color: "primary.main" },
                      }}
                    >
                      <Tab label="Consultations" value="1" />
                      <Tab label="Visites Annuelles" value="2" />
                    </TabList>
                  </Box>
                  <TabPanel value="1" sx={{ px: 0, py: 2 }}>
                    {dossier && (
                      <ConsultationComponent patientNumberId={dossier.patientNumberId} onRefetch={handleRefetch} />
                    )}
                  </TabPanel>
                  <TabPanel value="2" sx={{ px: 0, py: 2 }}>
                   { dossier?.medicalFileId && <AnnualVisitComponent dossierId={dossier?.medicalFileId} onRefetch={handleRefetch} />}
                  </TabPanel>
                </TabContext>
              </Card>
              {/* Section Commentaires */}
              <Paper
                elevation={2}
                sx={{ p: 3, borderRadius: 3, mt: 4, background: "#f9fafb" }}
              >
                <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                  <Typography
                    variant="h6"
                    fontWeight={400}
                    color="primary.main"
                  >
                    💬 Commentaires
                  </Typography>
                  <IconButton
                    onClick={handleEditComment}
                    sx={{ 
                      color: "primary.main",
                      "&:hover": { 
                        backgroundColor: "primary.main",
                        color: "white"
                      }
                    }}
                  >
                    <Edit3 size={20} />
                  </IconButton>
                </Box>
                <Divider sx={{ mb: 2 }} />
                {dossier?.commentaires ? (
                  <Box
                    sx={{
                      backgroundColor: "white",
                      p: 2,
                      borderRadius: 2,
                      border: "1px solid #e0e0e0",
                      minHeight: 60,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    <Typography variant="body1" color="text.primary">
                      {dossier.commentaires}
                    </Typography>
                  </Box>
                ) : (
                  <Box
                    sx={{
                      backgroundColor: "white",
                      p: 2,
                      borderRadius: 2,
                      border: "1px dashed #ccc",
                      minHeight: 60,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" fontStyle="italic">
                      Aucun commentaire ajouté. Cliquez sur l'icône d'édition pour ajouter un commentaire.
                    </Typography>
                  </Box>
                )}
              </Paper>
            </>
          )}
      </Box>

      {/* Dialog pour éditer les commentaires */}
      <Dialog
        open={commentDialogOpen}
        onClose={handleCloseCommentDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box display="flex" alignItems="center" gap={1}>
            <Edit3 size={24} color="#1976d2" />
            <Typography variant="h6" fontWeight={600}>
              Modifier les commentaires
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <TextField
            multiline
            rows={6}
            fullWidth
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Ajoutez vos commentaires sur le dossier médical..."
            variant="outlined"
            sx={{
              mt: 1,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleCloseCommentDialog}
            variant="contained"
            startIcon={<X size={16} />}
            sx={{ borderRadius: 2 }}
            color="error"
          >
            Annuler
          </Button>
          <Button
            onClick={handleSaveComment}
            variant="contained"
            disabled={commentLoading}
            startIcon={commentLoading ? <CircularProgress size={16} /> : <Save size={16} />}
            sx={{ borderRadius: 2, ml: 1 }}
          >
            {commentLoading ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar pour les notifications */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        sx={{ mt: 8 }}
      >
        <Alert
          severity="success"
          sx={{ fontWeight: 600, fontSize: "1rem", borderRadius: 2 }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Layout>
  );
}