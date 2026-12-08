import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  MenuItem,
  TextField,
  CircularProgress,
  Typography,
  Alert,
  Stack,
  Box
} from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../../api/Axios";

const TYPES =["CHIRURGICAL","MEDICAL","FAMILIAL","OBSTETRICAL","TOXIQUE","ALLERGIES","AUTRES"];

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  medicalFileId?: number; 
  onSuccess?: () => void;
}

type Antecedent = {
  // medicalHistoryId?: number;
  medicalFileId: number;
  type: "CHIRURGICAL"|"MEDICAL"|"FAMILIAL"|"OBSTETRICAL"|"TOXIQUE"|"ALLERGIES"|"AUTRES"|"";
  name: string;
  description?: string;
  dateAntecedents?: string;
  treatments?: string;
  createdAt?: Date;
  updatedAt?: Date;
  customType?:string;
};

const AntecedentsModal = ({ open, onClose, mode, id, medicalFileId, onSuccess }: Props) => {
  const [form, setForm] = useState<Antecedent>({
    medicalFileId: medicalFileId || 0,
    type: "",
    name: "",
    description: "",
    dateAntecedents: "",
    treatments: "",
    customType: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";

  const fetchAntecedent = async () => {
    if (id && (mode === "edit" || isDetail || isDelete)) {
      setLoading(true);
      try {
        const res = await api.get(`/medical-histories/${id}`);
        setForm(res.data);
      } catch (err) {
        console.error("Erreur lors du chargement:", err);
        setError("Erreur lors du chargement des données de l'antécédent.");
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
      // Validation des champs obligatoires
      if (!form.name?.trim() || !form.type?.trim()) {
        setError("Le nom et le type sont obligatoires.");
        return;
      }

      // Préparer les données à envoyer
      const dataToSend = {
        medicalFileId: form.medicalFileId,
        type: form.type === "AUTRES" ? form.customType?.trim() || "AUTRES" : form.type.trim(),
        name: form.name.trim(),
        description: form.description?.trim() || "",
        dateAntecedents: form.dateAntecedents || null,
        treatments: form.treatments?.trim() || "",
      };

      if (mode === "create") {
        await api.post("/medical-histories", dataToSend);
      } else if (mode === "edit" && id) {
        await api.patch(`/medical-histories/${id}`, dataToSend);
      } else if (mode === "delete" && id) {
        await api.delete(`/medical-histories/${id}`);
      }
      
      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error("Erreur lors de la soumission:", err);
      
      if (err.response?.status === 409) {
        setError("Conflit : Données déjà existantes.");
      } else if (err.response?.status === 404) {
        setError("Dossier médical introuvable.");
      } else if (err.response?.status === 400) {
        setError("Données invalides. Veuillez vérifier vos informations.");
      } else {
        setError(
          mode === "create" 
            ? "Erreur lors de la création de l'antécédent." 
            : mode === "edit" 
            ? "Erreur lors de la modification de l'antécédent."
            : "Erreur lors de la suppression de l'antécédent."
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
        medicalFileId: medicalFileId || 0,
        type: "",
        name: "",
        description: "",
        dateAntecedents: "",
        treatments: "",
      });
    } else if (mode === "edit" || mode === "detail" || mode === "delete") {
      fetchAntecedent();
    }
  }, [open, mode, medicalFileId, id]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "create" && "Ajouter un antécédent"}
        {mode === "edit" && "Modifier un antécédent"}
        {mode === "detail" && "Détails de l'antécédent"}
        {mode === "delete" && "Supprimer un antécédent"}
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
                <Typography fontWeight={600}>Type :</Typography>
                <Typography>{form.type || "N/A"}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Nom :</Typography>
                <Typography>{form.name || "N/A"}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Description :</Typography>
                <Typography>{form.description || "N/A"}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Traitements :</Typography>
                <Typography>{form.treatments || "N/A"}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Date :</Typography>
                <Typography>
                  {
                  form.dateAntecedents 
                    ? new Date(form.dateAntecedents).toLocaleDateString() 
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
        ) : isDelete ? (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Êtes-vous sûr de vouloir supprimer <strong>{form.name}</strong> ?
            <br />
            Cette action est irréversible.
          </Alert>
        ) : (
          <div className="flex flex-col gap-4 mt-4">
            <TextField 
              select
              name="type" 
              label="Type *" 
              value={form.type} 
              onChange={handleChange} 
              fullWidth 
              required 
              error={!form.type?.trim() && error !== ""}
              helperText={!form.type?.trim() && error !== "" ? "Le type est obligatoire" : ""}
            >
              <MenuItem value="">-- Sélectionner --</MenuItem>
              {TYPES.map((s) => (
              <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}

            </TextField>

            {form.type === "AUTRES" && (
                <TextField 
                  name="customType"
                  label="Préciser le type"
                  value={form.customType}
                  onChange={handleChange}
                  fullWidth
                  required
                  error={!form.customType?.trim() && error !== ""}
                  helperText={!form.customType?.trim() && error !== "" ? "Le type personnalisé est requis" : ""}
                />
              )}
            <TextField 
              name="name" 
              label="Nom *" 
              value={form.name} 
              onChange={handleChange} 
              fullWidth 
              required 
              error={!form.name?.trim() && error !== ""}
              helperText={!form.name?.trim() && error !== "" ? "Le nom est obligatoire" : ""}
            />
            <TextField 
              name="description" 
              label="Description" 
              value={form.description} 
              onChange={handleChange} 
              fullWidth 
              multiline 
              rows={3} 
            />
            <TextField 
              name="treatments" 
              label="Traitements" 
              value={form.treatments} 
              onChange={handleChange} 
              fullWidth 
              multiline 
              rows={2} 
            />
            <TextField
              fullWidth
              name="dateAntecedents"
              label="Date"
              type="date"
              value={form.dateAntecedents}
              onChange={handleChange}
              InputLabelProps={{ shrink: true }}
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
            ) : (
              mode === "create" ? "Créer" : mode === "edit" ? "Modifier" : "Supprimer"
            )}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default AntecedentsModal;