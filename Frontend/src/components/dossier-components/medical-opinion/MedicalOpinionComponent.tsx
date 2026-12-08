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
import { Printer, Save, X, Edit3 } from "lucide-react";
import {useState } from "react";
import api from "../../../api/Axios";
import type {
  Consultation,
} from "../../../service/MedicalInterface";

interface MedicalOpinionProps {
  onRefetch: (message: string)=> void;
  consultation: Consultation;
}

const MedicalOpinion = ({onRefetch, consultation}: MedicalOpinionProps) => {
  const [commentDialogOpen, setAvisDialogOpen] = useState(false);
  const [opinionText, setOpinionText] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);

  const handleEditComment = () => {
    setOpinionText(consultation?.opinion || "");
    setAvisDialogOpen(true);
  };

  const handleSaveComment = async () => {
    if (!consultation) return;

    try {
      setCommentLoading(true);
      await api.patch(`/consultation/${consultation?.consultationId}`, {
        opinion: opinionText,
      });

      setAvisDialogOpen(false);
      onRefetch("Avis modifié avec succes");
    } catch (error) {
      console.error("Erreur lors de la mise à jour du commentaire:", error);
    } finally {
      setCommentLoading(false);
    }
  };

  const handleCloseAvisDialog = () => {
    setAvisDialogOpen(false);
    setOpinionText("");
  };

  const handleOpinionDownload = async ()=> {
    try {
      // Make the GET request, specifying the response should be treated as a 'blob'
      const response = await api.get(`/consultation/opinion/${consultation?.consultationId}/pdf`, {
        responseType: "blob",
      });

      const pdfBlob = new Blob([response.data], { type: "application/pdf" });

      const blobUrl = URL.createObjectURL(pdfBlob);

      window.open(blobUrl, "_blank");

      setTimeout(() => {
        URL.revokeObjectURL(blobUrl)
      }, 10000);

    } catch (error) {
      console.error("Error during the preview of the PDF file:", error);
    }
  }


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
          💬 Avis sur le patient
        </Typography>
        <Box>
          <IconButton
            onClick={handleEditComment}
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
          <IconButton
            onClick={handleOpinionDownload}
            sx={{
              color: "secondary.main",
              "&:hover": {
                backgroundColor: "secondary.main",
                color: "white",
              },
            }}
          >
            <Printer size={20} />
          </IconButton>
        </Box>
      </Box>
      <Divider sx={{ mb: 2 }} />
      {consultation?.opinion ? (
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
            {consultation.opinion}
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
            Aucun commentaire ajouté. Cliquez sur l'icône d'édition pour ajouter
            un commentaire.
          </Typography>
        </Box>
      )}
    </Paper>
    <Dialog
          open={commentDialogOpen}
          onClose={handleCloseAvisDialog}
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
                Modifier les commentaires
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent>
            <TextField
              multiline
              rows={6}
              fullWidth
              value={opinionText}
              onChange={(e) => setOpinionText(e.target.value)}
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
              onClick={handleCloseAvisDialog}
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
              startIcon={
                commentLoading ? (
                  <CircularProgress size={16} />
                ) : (
                  <Save size={16} />
                )
              }
              sx={{ borderRadius: 2, ml: 1 }}
            >
              {commentLoading ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </DialogActions>
        </Dialog>
    </>
   
    
  );
};

export default MedicalOpinion;