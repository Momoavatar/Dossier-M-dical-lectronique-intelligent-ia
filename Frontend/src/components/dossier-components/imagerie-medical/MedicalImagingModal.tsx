import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Typography,
  Alert,
  Stack,
  Box
} from "@mui/material";
import { useEffect, useState } from "react";
import type { MedicalImaging } from "../../../service/MedicalInterface";
import api from "../../../api/Axios";

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  consultationId?: number; 
  onSuccess?: () => void;
}

const ExamenModal = ({ open, onClose, mode, id, consultationId }: Props) => {
  const [form, setForm] = useState<Partial<MedicalImaging>>({
    medicalImagingId: 0,
    consultationId: consultationId || 0,
    type: "",
    label: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";

  const fetchExamen = async () => {
    if (id && (mode === "edit" || isDetail || isDelete)) {
      setLoading(true);
      try {
        const res = await api.get(`/exam/${id}`);
        setForm(res.data);
      } catch (err) {
        console.error("Erreur lors du chargement:", err);
        setError("Erreur lors du chargement des données de l'examen.");
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!open) return;

    setError("");
    if (mode === "edit" || mode === "detail" || mode === "delete") {
      fetchExamen();
    }
  }, [open, mode, consultationId, id]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "detail" && "Détails de l'examen"}
        {mode === "delete" && "Supprimer un examen"}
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
        ) : isDetail ? (
          <Box mt={2}>
            <Stack spacing={2}>
              <Typography>
                Examens demandés
              </Typography>
              <hr/>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}> Type d'examen:</Typography>
                <Typography>{form.type || "N/A"}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}> Intitulé:</Typography>
                <Typography>{form.label || "N/A"}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Date :</Typography>
                <Typography>
                  {
                  form.createdAt 
                    ? new Date(form.createdAt).toLocaleDateString('fr') 
                    : "N/A"
                }
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Créé le :</Typography>
                <Typography>
                  {
                  form.createdAt 
                    ? new Date(form.createdAt).toLocaleString() 
                    : "N/A"
                }
                </Typography>
              </Box>
            </Stack>
          </Box>
        ) : (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Êtes-vous sûr de vouloir supprimer l'examen du <strong>{form.createdAt ? new Date(form.createdAt).toLocaleString(): ""}</strong> ?
            <br />
            Cette action est irréversible.
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExamenModal;
