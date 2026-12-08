import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Alert,
  Box
} from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../../api/Axios";

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  consultationId?: number; 
  onSuccess?: () => void;
}


const ConstantesModal = ({ open, onClose, mode, id, consultationId, onSuccess }: Props) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    
    try {
      if (mode === "delete" && id) {
        await api.delete(`/constant/${id}`);
      }
      
      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error("Erreur lors de la soumission:", err);
      
      if (err.response?.status === 409) {
        setError("Conflit : Données déjà existantes.");
      } else if (err.response?.status === 404) {
        setError("Consultation introuvable.");
      } else if (err.response?.status === 400) {
        setError("Données invalides. Veuillez vérifier vos informations.");
      } else {
        setError(
          mode === "create" 
            ? "Erreur lors de la création des constantes." 
            : mode === "edit" 
            ? "Erreur lors de la modification des constantes."
            : "Erreur lors de la suppression des constantes."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    setError("");
  }, [open, mode, consultationId, id]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "create" && "Ajouter des constantes"}
        {mode === "edit" && "Modifier des constantes"}
        {mode === "detail" && "Détails des constantes"}
        {mode === "delete" && "Supprimer des constantes"}
      </DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {loading ? (
          <Box className="flex justify-center my-10">
            <CircularProgress />
          </Box>
        ) : (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Êtes-vous sûr de vouloir supprimer cette mesure de constante ?
            <br />
            Cette action est irréversible.
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Annuler
        </Button>
        {mode !== "detail" && (
          <Button
            onClick={handleSubmit}
            variant="contained"
            color={mode === "delete" ? "error" : "primary"}
            disabled={loading}
          >
            {loading ? (
              <CircularProgress size={20} />
            ) : (
              mode === "create" ? "Créer" : mode === "edit" ? "Modifier" : "Supprimer"
            )}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ConstantesModal;
