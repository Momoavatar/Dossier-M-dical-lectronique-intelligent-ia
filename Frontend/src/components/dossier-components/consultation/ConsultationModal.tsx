import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
  Chip,
  Alert,
  FormControlLabel,
  Checkbox,
  Box,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../../api/Axios";
import type { Consultation } from "../../../service/MedicalInterface";


type Props = {
  open: boolean;
  onClose: () => void;
  mode: "edit" | "detail";
  id?: number;
  onSuccess?: () => void;
  patientNumberId?: number;
};

const ConsultationModal = ({
  open,
  onClose,
  mode,
  id,
  onSuccess,
  patientNumberId,
}: Props) => {
  const [form, setForm] = useState<Partial<Consultation>>({
    consultationId: 0,
    patientNumberId: 0,
    reference: "",
    isSigned: false,
    consultationDate: "",
    createdAt: "",
    updatedAt: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isDetail = mode === "detail";

  const fetchConsultation = async () => {
    if (id && (mode === "edit" || mode === "detail")) {
      setLoading(true);
      try {
        const res = await api.get(`/consultation/${id}`);
        setForm(res.data);
      } catch (err) {
        setError("Erreur lors du chargement de la consultation.");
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
    try {
      if (
        !form.consultationDate
      ) {
        setError("Tous les champs obligatoires doivent être remplis.");
        return;
      }

      if (mode === "edit" && id) {
        await api.patch(`/consultation/${id}`, {
          ...form,
          consultationDate: new Date(form.consultationDate).toISOString(),
        });
      }
      onSuccess?.();
      onClose();
    } catch (err: any) {
      if (err.response?.status === 409) {
        setError("Conflit : Données déjà existantes.");
        return;
      }
      setError("Erreur lors de l'enregistrement de la consultation.");
      console.error(err);
    }
  };

  useEffect(() => {
    if (!open) return;

  if (mode === "edit" || mode === "detail") {
      fetchConsultation();
    }

    setError("");
  }, [open, mode, patientNumberId]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "edit" && "Modifier une consultation"}
        {mode === "detail" && "Détails de la consultation"}
      </DialogTitle>

      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {loading ? (
          <Box display="flex" justifyContent="center" my={4}>
            <CircularProgress />
          </Box>
        ) : isDetail ? (
          <Box mt={2}>
            <Stack spacing={2}>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Reference :</Typography>
                <Typography>{form.reference ? form.reference : "N/D"}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography fontWeight={600}>Signée :</Typography>
                <Chip
                  label={form.isSigned ? "Oui" : "Non"}
                  color={form.isSigned ? "success" : "error"}
                />
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Date consultation :</Typography>
                <Typography>{form.consultationDate ? new Date(form.consultationDate).toLocaleString() : "N/D"}</Typography>
              </Box>
            </Stack>
          </Box>
        ) : (
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              label="Date de consultation"
              type="datetime-local"
              name="consultationDate"
              value={form.consultationDate}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
            />
            <FormControlLabel
              control={
                <Checkbox
                  checked={form.isSigned}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, isSigned: e.target.checked }))
                  }
                />
              }
              label="Signée"
            />
          </Stack>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
        {!isDetail && (
          <Button onClick={handleSubmit} variant="contained" color="primary">
            {mode === "edit" && "Modifier"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ConsultationModal;
