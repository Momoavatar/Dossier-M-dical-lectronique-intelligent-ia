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
  FormControlLabel,
  Checkbox,
  MenuItem
} from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../../api/Axios";

const TYPES = ["REFERENCE", "CONTRE-REFERENCE"];

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  consultationId?: number;
  onSuccess?: () => void;
}

type Orientation = {
  orientationId?: number;
  consultationId: number;
  type: "REFERENCE" | "CONTRE-REFERENCE" | "";
  referenceStructure: string;
  recipient: string;
  reason: string;
  observation: string;
  orientationDate: string;
  isSigned: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

const OrientationModal = ({ open, onClose, mode, id, consultationId, onSuccess }: Props) => {
  const [form, setForm] = useState<Orientation>({
    consultationId: consultationId || 0,
    type: "",
    referenceStructure: "",
    recipient: "",
    reason: "",
    observation: "",
    orientationDate: "",
    isSigned: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";

  const fetchOrientation = async () => {
    if (id && (mode === "edit" || isDetail || isDelete)) {
      setLoading(true);
      try {
        const res = await api.get(`/orientation/${id}`);
        const data = res.data;

        setForm({
          ...data,
          orientationDate: data.orientationDate.split("T")[0],
        });
      } catch (err) {
        console.error("Erreur lors du chargement:", err);
        setError("Erreur lors du chargement de l'orientation.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      if (!form.type || !form.referenceStructure || !form.recipient || !form.reason || !form.observation || !form.orientationDate) {
        setError("Tous les champs sont obligatoires.");
        return;
      }

      const payload = {
        ...form,
        orientationDate: new Date(form.orientationDate).toISOString(),
      };

      if (mode === "create") {
        await api.post("/orientation", payload);
      } else if (mode === "edit" && id) {
        await api.patch(`/orientation/${id}`, payload);
      } else if (mode === "delete" && id) {
        await api.delete(`/orientation/${id}`);
      }

      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError("Erreur lors de la soumission.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    setError("");

    if (mode === "create") {
      setForm({
        consultationId: consultationId || 0,
        type: "",
        referenceStructure: "",
        recipient: "",
        reason: "",
        observation: "",
        orientationDate: "",
        isSigned: false,
      });
    } else {
      fetchOrientation();
    }
  }, [open, mode, consultationId, id]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {mode === "create" && "Créer une orientation médicale"}
        {mode === "edit" && "Modifier une orientation médicale"}
        {mode === "detail" && "Détails de l'orientation médicale"}
        {mode === "delete" && "Supprimer une orientation médicale"}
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
                <Typography fontWeight={600}>Type :</Typography>
                <Typography sx={{ maxWidth: '60%', textAlign: 'right' }}>
                  {form.type || "N/A"}
                </Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Structure :</Typography>
                <Typography sx={{ maxWidth: '60%', textAlign: 'right' }}>
                  {form.referenceStructure || "N/A"}
                </Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Destinataire :</Typography>
                <Typography sx={{ maxWidth: '60%', textAlign: 'right' }}>
                  {form.recipient || "N/A"}
                </Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Motif :</Typography>
                <Typography sx={{ maxWidth: '60%', textAlign: 'right' }}>
                  {form.reason|| "N/A"}
                </Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Observation :</Typography>
                <Typography sx={{ maxWidth: '60%', textAlign: 'right' }}>
                  {form.observation || "N/A"}
                </Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Date :</Typography>
                <Typography sx={{ maxWidth: '60%', textAlign: 'right' }}>
                  {form.orientationDate || "N/A"}
                </Typography>
            </Box>
            <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Statut :</Typography>
                <Typography sx={{ maxWidth: '60%', textAlign: 'right' }}>
                  {form.isSigned ? "Signé" : "Non signé"}
                </Typography>
            </Box>
          </Stack>
        ) : isDelete ? (
          <Alert severity="warning">Confirmez-vous la suppression ? Cette action est irréversible.</Alert>
        ) : (
          <Stack spacing={2} mt={2}>
            <TextField select label="Type *" name="type" value={form.type} onChange={handleChange} fullWidth required >
              <MenuItem value="">-- Sélectionner --</MenuItem>
                {TYPES.map((s) => (
                  <MenuItem key={s} value={s}>{s}</MenuItem>
                ))}
            </TextField>
            <TextField label="Structure de référence *" name="referenceStructure" value={form.referenceStructure} onChange={handleChange} fullWidth required />
            <TextField label="Destinataire *" name="recipient" value={form.recipient} onChange={handleChange} fullWidth required />
            <TextField label="Motif *" name="reason" value={form.reason} onChange={handleChange} fullWidth required />
            <TextField label="Observation *" name="observation" value={form.observation} onChange={handleChange} fullWidth multiline rows={3} required />
            <TextField type="date" label="Date d'orientation *" name="orientationDate" value={form.orientationDate} onChange={handleChange} fullWidth InputLabelProps={{ shrink: true }} required />
            <FormControlLabel control={<Checkbox name="isSigned" checked={form.isSigned} onChange={handleChange} />} label="Orientation signée" />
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

export default OrientationModal;
