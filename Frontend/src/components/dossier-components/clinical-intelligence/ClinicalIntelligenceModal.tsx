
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
import type { ClinicalIntelligence } from "../../../service/MedicalInterface";

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  consultationId?: number;
  onSuccess?: () => void;
}


const ClinicalIntelligenceModal = ({
  open,
  onClose,
  mode,
  id,
  consultationId,
  onSuccess,
}: Props) => {
  const [form, setForm] = useState<Partial<ClinicalIntelligence>>({
    consultationId: consultationId || 0,
    intelligence: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";

  const fetchIntelligence = async () => {
    if (id && (mode === "edit" || isDetail || isDelete)) {
      setLoading(true);
      try {
        const res = await api.get(`/clinical-intelligence/${id}`);
        const data = res.data ;
        setForm({
          clinicalIntelligenceId: id,
          consultationId: data.consultation.consultationId,
          intelligence: data.intelligence || "",
          createdAt: data.createdAt ? new Date(data.createdAt).toISOString() : undefined,
          updatedAt: data.updatedAt ? new Date(data.updatedAt).toISOString() : undefined,
        });
      } catch (err) {
        console.error("Erreur lors du chargement:", err);
        setError("Erreur lors du chargement des données du renseignement clinique.");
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
      if (!form.intelligence?.trim()) {
        setError("Veuillez saisir un renseignement clinique !");
        return;
      }

      const dataToSend = {
        consultationId: form.consultationId,
        intelligence: form.intelligence.trim(),
      };

      if (mode === "create") {
        await api.post("/clinical-intelligence", dataToSend);
      } else if (mode === "edit" && id) {
        await api.patch(`/clinical-intelligence/${id}`, dataToSend);
      } else if (mode === "delete" && id) {
        await api.delete(`/clinical-intelligence/${id}`);
      }

      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error("Erreur lors de la soumission:", err);

      if (err.response?.status === 409) {
        setError("Conflit : Données déjà existantes.");
      } else if (err.response?.status === 404) {
        setError("Renseignement clinique introuvable.");
      } else if (err.response?.status === 400) {
        setError("Données invalides. Veuillez vérifier vos informations.");
      } else {
        setError(
          mode === "create"
            ? "Erreur lors de la création du renseignement clinique."
            : mode === "edit"
            ? "Erreur lors de la modification du renseignement clinique."
            : "Erreur lors de la suppression du renseignement clinique."
        );
      }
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
        intelligence: "",
      });
    } else if (mode === "edit" || mode === "detail" || mode === "delete") {
      fetchIntelligence();
    }
  }, [open, mode, consultationId, id]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "create" && "Ajouter un renseignement clinique"}
        {mode === "edit" && "Modifier un renseignement clinique"}
        {mode === "detail" && "Détails du renseignement clinique"}
        {mode === "delete" && "Supprimer un renseignement clinique"}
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
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Renseignement :</Typography>
                <Typography sx={{ maxWidth: "70%", textAlign: "right" }}>
                  {form.intelligence || "N/A"}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Créé le :</Typography>
                <Typography>
                  {form.createdAt
                    ? new Date(form.createdAt).toLocaleString()
                    : "N/A"}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Modifié le :</Typography>
                <Typography>
                  {form.updatedAt
                    ? new Date(form.updatedAt).toLocaleString()
                    : "N/A"}
                </Typography>
              </Box>
            </Stack>
          </Box>
        ) : isDelete ? (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Êtes-vous sûr de vouloir supprimer ce renseignement clinique ? <br />
            Cette action est irréversible.
          </Alert>
        ) : (
          <div className="flex flex-col gap-4 mt-4">
            <TextField
              name="intelligence"
              label="Renseignement clinique *"
              value={form.intelligence }
              onChange={handleChange}
              fullWidth
              required
              multiline
              rows={6}
              placeholder="Saisir le renseignement clinique détaillé..."
              error={!form.intelligence?.trim() && error !== ""}
              helperText={
                !form.intelligence?.trim() && error !== ""
                  ? "Le renseignement clinique est obligatoire"
                  : ""
              }
            />
          </div>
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
            ) : mode === "create" ? (
              "Créer"
            ) : mode === "edit" ? (
              "Modifier"
            ) : (
              "Supprimer"
            )}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ClinicalIntelligenceModal;
