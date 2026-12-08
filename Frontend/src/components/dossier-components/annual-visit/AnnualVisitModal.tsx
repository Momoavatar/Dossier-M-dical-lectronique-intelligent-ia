import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
  Typography,
  Alert,
  Stack,
  Box,
} from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../../api/Axios";
import type { AnnualVisit } from "../../../service/MedicalInterface";

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  dossierId?: number;
  onSuccess?: () => void;
}

const AnnualVisitModal = ({ open, onClose, mode, id, dossierId, onSuccess }: Props) => {
  const [form, setForm] = useState<Partial<AnnualVisit>>({
    medicalFileId: dossierId || 0,
    year: new Date().getFullYear(),
    weight: "",
    hemoglobinLevel: "",
    bloodSugar: "",
    creatinineLevel: "",
    hemoglyquée: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";

  const fetchAnnualVisit = async () => {
    if (id && (mode === "edit" || isDetail || isDelete)) {
      setLoading(true);
      try {
        const res = await api.get(`/medical-visit/${id}`);
        const data = res.data;

        setForm(data);
      } catch (err) {
        console.error("Erreur lors du chargement:", err);
        setError("Erreur lors du chargement des données de la visite annuelle.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      if (!form.year ||!form.weight || !form.hemoglobinLevel || !form.bloodSugar || !form.creatinineLevel) {
        setError("Tous les champs sont obligatoires.");
        return;
      }

      const dataToSend = {
        medicalFileId: form.medicalFileId,
        year: form.year,
        weight: form.weight,
        hemoglobinLevel: form.hemoglobinLevel,
        bloodSugar: form.bloodSugar,
        creatinineLevel: form.creatinineLevel,
        hemoglyquée: form.hemoglyquée,
      };

      if (mode === "create") {
        await api.post("/medical-visit", dataToSend);
      } else if (mode === "edit" && id) {
        await api.patch(`/medical-visit/${id}`, dataToSend);
      } else if (mode === "delete" && id) {
        await api.delete(`/medical-visit/${id}`);
      }

      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error("Erreur lors de la soumission:", err);
      setError("Erreur lors de la soumission des données.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    setError("");

    if (mode === "create") {
      setForm({
        medicalFileId: dossierId || 0,
        year: new Date().getFullYear(),
        weight: "",
        hemoglobinLevel: "",
        bloodSugar: "",
        creatinineLevel: "",
        hemoglyquée: "",
      });
    } else {
      fetchAnnualVisit();
    }
  }, [open, mode, dossierId, id]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "create" && "Créer une visite annuelle"}
        {mode === "edit" && "Modifier une visite annuelle"}
        {mode === "detail" && "Détails de la visite annuelle"}
        {mode === "delete" && "Supprimer la visite annuelle"}
      </DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {loading ? (
          <Box className="flex justify-center my-10">
            <CircularProgress />
          </Box>
        ) : isDetail ? (
          <Stack spacing={2} mt={2}>
            <Box display="flex" justifyContent="space-between">
              <Typography fontWeight={600}>Annee de visite:</Typography>
              <Typography>{form.year}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography fontWeight={600}>Poids:</Typography>
              <Typography>{form.weight} kg</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography fontWeight={600}>Taux d'hemoglobine:</Typography>
              <Typography>{form.hemoglobinLevel} cm</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography fontWeight={600}>Glycemie:</Typography>
              <Typography>{form.bloodSugar} mg/dl</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography fontWeight={600}>Taux de creatinine:</Typography>
              <Typography>{form.creatinineLevel} mg/dl</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography fontWeight={600}>Hémoglobine glyquée:</Typography>
              <Typography>{form.hemoglyquée} %</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
              <Typography fontWeight={600}>Effectuée le:</Typography>
              <Typography>{form.createdAt ? new Date(form.createdAt).toLocaleDateString('fr'): 'N/A'}</Typography>
            </Box>
          </Stack>
        ) : isDelete ? (
          <Alert severity="warning">Confirmez-vous la suppression ?</Alert>
        ) : (
          <Stack spacing={2} mt={2}>
            <TextField label="Année de visite" type="number" name="year" value={form.year} onChange={handleChange} fullWidth required />
            <TextField label="Poids (kg)" type="number" name="weight" value={form.weight} onChange={handleChange} fullWidth required />
            <TextField label="Taux d'hemoglobine (mg/dl)" type="number" name="hemoglobinLevel" value={form.hemoglobinLevel} onChange={handleChange} fullWidth required />
            <TextField label="Glycemie (mg/dl)" type="number" name="bloodSugar" value={form.bloodSugar} onChange={handleChange} fullWidth required />
            <TextField label="Taux de creatinine (mg/dl)" name="creatinineLevel" value={form.creatinineLevel} onChange={handleChange} fullWidth required />
            <TextField label="Hémoglobine glyquée (%)" name="hemoglyquée" value={form.hemoglyquée} onChange={handleChange} fullWidth required />
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>Annuler</Button>
        {mode !== "detail" && (
          <Button onClick={handleSubmit} variant="contained" color={mode === "delete" ? "error" : "primary"} disabled={loading}>
            {loading ? <CircularProgress size={20} /> : mode === "create" ? "Créer" : mode === "edit" ? "Modifier" : "Supprimer"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default AnnualVisitModal;
