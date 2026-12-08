
import {
  Box,
  Typography,
  Paper,
  Divider,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Button,
  CircularProgress
} from "@mui/material";
import { Save, X, Edit3 } from "lucide-react";
import {useState } from "react";
import api from "../../../api/Axios";
import type {
  Consultation,
} from "../../../service/MedicalInterface";

interface ClinicalIntelligenceProps {
  onRefetch: (message: string)=> void;
  consultation: Consultation;
}

const ClinicalIntelligence = ({onRefetch, consultation}: ClinicalIntelligenceProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [intelligenceText, setIntelligenceText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleEdit = () => {
    setIntelligenceText(consultation?.clinicalIntelligence || "");
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!consultation) return;

    try {
      setLoading(true);
      await api.patch(`/consultation/${consultation?.consultationId}`, {
        clinicalIntelligence: intelligenceText,
      });

      setDialogOpen(false);
      onRefetch("Renseignement clinique modifié avec succès");
    } catch (error) {
      console.error("Erreur lors de la mise à jour du renseignement clinique:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setIntelligenceText("");
  };

  return (
    <>
     <Paper
      elevation={2}
      sx={{ p: 3, borderRadius: 3, mb: 4, background: "#f9fafb", mt: 4 }}
    >
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        mb={2}
      >
        <Typography variant="h6" fontWeight={400} color="primary.main">
          Hypotheses diagnostiques
        </Typography>
        <Box>
          <IconButton
            onClick={handleEdit}
            sx={{
              color: "primary.main",
              "&:hover": {
                backgroundColor: "primary.main",
                color: "white",
              },
            }}
          >
            <Edit3 size={20} />
          </IconButton>
        </Box>
      </Box>
      <Divider sx={{ mb: 2 }} />
      {consultation?.clinicalIntelligence ? (
        <Box
          sx={{
            backgroundColor: "white",
            p: 2,
            mt: 3,
            borderRadius: 2,
            border: "1px solid #e0e0e0",
            minHeight: 60,
            whiteSpace: "pre-wrap",
          }}
        >
          <Typography variant="body1" color="text.primary">
            {consultation.clinicalIntelligence}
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
            Aucun renseignement clinique ajouté. Cliquez sur l'icône d'édition pour ajouter un renseignement.
          </Typography>
        </Box>
      )}
    </Paper>
    <Dialog
          open={dialogOpen}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 3 },
          }}
        >
          <DialogTitle sx={{ pb: 1 }}>
            <Box display="flex" alignItems="center" gap={1}>
              <Edit3 size={24} color="#1976d2" />
              <Typography variant="h6" fontWeight={600}>
                Modifier le renseignement clinique
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent>
            <TextField
              multiline
              rows={6}
              fullWidth
              value={intelligenceText}
              onChange={(e) => setIntelligenceText(e.target.value)}
              placeholder="Ajoutez vos renseignements cliniques..."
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
              onClick={handleCloseDialog}
              variant="contained"
              startIcon={<X size={16} />}
              sx={{ borderRadius: 2 }}
              color="error"
            >
              Annuler
            </Button>
            <Button
              onClick={handleSave}
              variant="contained"
              disabled={loading}
              startIcon={
                loading ? (
                  <CircularProgress size={16} />
                ) : (
                  <Save size={16} />
                )
              }
              sx={{ borderRadius: 2, ml: 1 }}
            >
              {loading ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </DialogActions>
        </Dialog>
    </>
   
    
  );
};

export default ClinicalIntelligence;
