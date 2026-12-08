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
  Chip,
  MenuItem,
} from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../api/Axios";

export type Question = {
  id?: number;
  label: string;
  type: string;
  default: boolean;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  onSuccess?: () => void;
}
const QUESTION_TYPES = [
  "boolean",
  "number",
  "text"
]

const QuestionModal = ({ open, onClose, mode, id, onSuccess }: Props) => {
  const [form, setForm] = useState<Question>({
    label: "",
    type: "",
    default: false,
    isActive: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";


  const fetchQuestion = async () => {
    if (id && (mode === "edit" || isDetail || isDelete)) {
      setLoading(true);
      try {
        const res = await api.get(`questionnaire/question/${id}`);
        setForm(res.data);
      } catch {
        setError("Erreur lors du chargement des données de la question.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      if (mode === "create") {
        await api.post("questionnaire/question", form);
      } else if (mode === "edit" && id) {
        await api.patch(`questionnaire/question/${id}`, form);
      } else if (mode === "delete" && id) {
        await api.post(`questionnaire/question/toggle-status/${id}`);
      }
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setError("Une erreur s'est produite lors de la soumission.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchQuestion();
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "create" && "Ajouter une question"}
        {mode === "edit" && "Modifier une question"}
        {mode === "detail" && "Détails de la question"}
        {mode === "delete" && "Désactiver une question"}
      </DialogTitle>
      <DialogContent>
        {error && <Alert severity="error">{error}</Alert>}
        {loading ? (
          <Box className="flex justify-center my-10">
            <CircularProgress />
          </Box>
        ) : isDetail ? (
          <Box mt={2}>
            <Stack spacing={2}>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Nom de la question :</Typography>
                <Typography>{form.label}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Question par défaut :</Typography>
                <Typography>{form.default ? "Vrai" : "Faux"}</Typography>
              </Box>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography fontWeight={600}>État de la question :</Typography>
                <Chip
                  label={form.isActive ? "Actif" : "Inactif"}
                  color={form.isActive ? "success" : "error"}
                />
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Créé le :</Typography>
                <Typography>
                  {form?.createdAt
                    ? new Date(form.createdAt).toLocaleString()
                    : "Non disponible"}
                </Typography>
              </Box>
            </Stack>
          </Box>
        ) : isDelete ? (
          <Alert severity="warning">
            Êtes-vous sûr de vouloir{" "}
            <b>{form.isActive ? "désactiver" : "activer"}</b>{" "}
            <strong>{form.label}</strong> ?
          </Alert>
        ) : (
          <div className="flex flex-col gap-4 mt-2">
            <TextField
              label="Nom"
              name="label"
              value={form.label}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Par défaut"
              name="default"
              select
              value={form.default ? "true" : "false"}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, default: e.target.value === "true" }))
              }
              fullWidth
              required
            >
              <MenuItem value="true">Vrai</MenuItem>
              <MenuItem value="false">Faux</MenuItem>
            </TextField>
            <TextField label="Type" name="type" select value={form.type} onChange={handleChange} fullWidth required>
              <MenuItem>Selectionner un type</MenuItem>
              {QUESTION_TYPES.map((s)=>(
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </TextField>
          </div>
          
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
        {mode !== "detail" && (
          <Button
            onClick={handleSubmit}
            variant="contained"
            color={
              mode === "delete" ? (form.isActive ? "error" : "success") : "primary"
            }
          >
            {mode === "create"
              ? "Créer"
              : mode === "edit"
              ? "Modifier"
              : form.isActive
              ? "Désactiver"
              : "Activer"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default QuestionModal;
