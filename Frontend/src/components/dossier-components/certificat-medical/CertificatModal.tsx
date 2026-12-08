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
  InputAdornment,
  MenuItem,
} from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../../api/Axios";

const CERTIFICATENAME = ["CERTIFICAT MEDICAL","VISITE MEDICAL D'APTITUDE"];

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  consultationId?: number;
  onSuccess?: () => void;
}

type MedicalCertificate = {
  certificateId?: number;
  certificateName: "CERTIFICAT MEDICAL"|"VISITE MEDICAL D'APTITUDE"|"";
  medicalOpinion: string;
  startDate: string;
  endDate: string;
  duration: number;
  notice?: string;
  isSigned: boolean;
  isSuitable: boolean;
  consultationId: number;
  createdBy: string;
  createdAt?: Date;
  updatedAt?: Date;
};

// Fonction pour mapper les valeurs backend vers frontend
const mapBackendToFrontend = (backendValue: string): string => {
  switch (backendValue) {
    case "CERTIFICAT_MEDICAL":
      return "CERTIFICAT MEDICAL";
    case "VISITE_MEDICALE_APTITUDE":
      return "VISITE MEDICAL D'APTITUDE";
    default:
      return backendValue;
  }
};

// Fonction pour mapper les valeurs frontend vers backend
const mapFrontendToBackend = (frontendValue: string): string => {
  switch (frontendValue) {
    case "CERTIFICAT MEDICAL":
      return "CERTIFICAT_MEDICAL";
    case "VISITE MEDICAL D'APTITUDE":
      return "VISITE_MEDICALE_APTITUDE";
    default:
      return frontendValue;
  }
};

const CertificateModal = ({ open, onClose, mode, id, consultationId, onSuccess }: Props) => {
  const [form, setForm] = useState<Partial<MedicalCertificate>>({
    consultationId: consultationId || 0,
    certificateName: "",
    medicalOpinion: "",
    startDate: "",
    endDate: "",
    duration: 0,
    notice: "",
    isSuitable: true,
    isSigned: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";

  const fetchCertificate = async () => {
    if (id && (mode === "edit" || isDetail || isDelete)) {
      setLoading(true);
      try {
        const res = await api.get(`/medical-certificate/${id}`);
        const data = res.data;

        // Mapper la valeur backend vers frontend pour l'affichage
        const mappedCertificateName = mapBackendToFrontend(data.certificateName || "");

        setForm({
          certificateId: id,
          consultationId: data.consultation.consultationId,
          certificateName: mappedCertificateName as "CERTIFICAT MEDICAL"|"VISITE MEDICAL D'APTITUDE"|"",
          medicalOpinion: data.medicalOpinion || "",
          startDate: data.startDate ? new Date(data.startDate).toISOString().split('T')[0] : "",
          endDate: data.endDate ? new Date(data.endDate).toISOString().split('T')[0] : "",
          duration: data.duration || 0,
          notice: data.notice || "",
          isSuitable: data.isSuitable ?? true,
          isSigned: data.isSigned || false,
          createdBy: data.created_by,
          createdAt: data.createdAt ? new Date(data.createdAt) : undefined,
          updatedAt: data.updatedAt ? new Date(data.updatedAt) : undefined,
        });
      } catch (err) {
        console.error("Erreur lors du chargement:", err);
        setError("Erreur lors du chargement des données du certificat.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const { name, value, type, checked } = e.target;
    
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Calculer automatiquement la durée quand les dates changent
  useEffect(() => {
    if (form.startDate && form.endDate) {
      const start = new Date(form.startDate);
      const end = new Date(form.endDate);
      const diffTime = end.getTime() - start.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      
      if (diffDays > 0) {
        setForm(prev => ({ ...prev, duration: diffDays }));
      }
    }
  }, [form.startDate, form.endDate]);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      // Validation selon le type
      if (form.certificateName === "CERTIFICAT MEDICAL") {
        if (!form.medicalOpinion?.trim() || !form.startDate || !form.endDate || form.isSuitable === undefined) {
          setError("L'opinion médicale, la date de début, la date de fin et l'aptitude medical sont obligatoires.");
          return;
        }

        if (new Date(form.startDate) > new Date(form.endDate)) {
          setError("La date de début ne peut pas être postérieure à la date de fin.");
          return;
        }

        if ((form.duration ?? 0) <= 0) {
          setError("La durée doit être supérieure à 0.");
          return;
        }
      }

      if (!form.certificateName) {
        setError("Le type de certificat est obligatoire.");
        return;
      }

      // Préparer les données à envoyer en mappant vers le format backend
      const dataToSend: any = {
        consultationId: form.consultationId!,
        certificateName: mapFrontendToBackend(form.certificateName),
        notice: form.notice?.trim() || "",
        isSigned: form.isSigned,
      };

      if (form.certificateName === "CERTIFICAT MEDICAL") {
        dataToSend.medicalOpinion = form.medicalOpinion?.trim() || "";
        dataToSend.startDate = new Date(form.startDate!).toISOString();
        dataToSend.endDate = new Date(form.endDate!).toISOString();
        dataToSend.duration = form.duration ?? 0;
        dataToSend.isSuitable = form.isSuitable;
      }

      if (mode === "create") {
        await api.post("/medical-certificate", dataToSend);
      } else if (mode === "edit" && id) {
        await api.patch(`/medical-certificate/${id}`, dataToSend);
      } else if (mode === "delete" && id) {
        await api.delete(`/medical-certificate/${id}`);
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
            ? "Erreur lors de la création du certificat."
            : mode === "edit"
            ? "Erreur lors de la modification du certificat."
            : "Erreur lors de la suppression du certificat."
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
        certificateName: "",
        medicalOpinion: "",
        startDate: "",
        endDate: "",
        duration: 0,
        notice: "",
        isSuitable: true,
        isSigned: false,
      });
    } else if (mode === "edit" || mode === "detail" || mode === "delete") {
      fetchCertificate();
    }
  }, [open, mode, consultationId, id]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {mode === "create" && "Créer un certificat médical"}
        {mode === "edit" && "Modifier un certificat médical"}
        {mode === "detail" && "Détails du certificat médical"}
        {mode === "delete" && "Supprimer un certificat médical"}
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
                <Typography fontWeight={600}>Type de Certificat :</Typography>
                <Typography sx={{ maxWidth: '60%', textAlign: 'right' }}>
                  {form.certificateName || "N/A"}
                </Typography>
              </Box>
              {form.certificateName === "CERTIFICAT MEDICAL" && (
                <Box display="flex" justifyContent="space-between">
                  <Typography fontWeight={600}>Opinion médicale :</Typography>
                  <Typography sx={{ maxWidth: '60%', textAlign: 'right' }}>
                    {form.medicalOpinion || "N/A"}
                  </Typography>
                </Box>
              )}
              {form.certificateName === "CERTIFICAT MEDICAL" && (
                <>
                  <Box display="flex" justifyContent="space-between">
                    <Typography fontWeight={600}>Date de début :</Typography>
                    <Typography>
                      {form.startDate 
                        ? new Date(form.startDate).toLocaleDateString() 
                        : "N/A"}
                    </Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography fontWeight={600}>Date de fin :</Typography>
                    <Typography>
                      {form.endDate 
                        ? new Date(form.endDate).toLocaleDateString() 
                        : "N/A"}
                    </Typography>
                  </Box>
                  <Box display="flex" justifyContent="space-between">
                    <Typography fontWeight={600}>Durée :</Typography>
                    <Typography>{form.duration} jour(s)</Typography>
                  </Box>
                </>
              )}
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Conclusion :</Typography>
                <Typography sx={{ maxWidth: '60%', textAlign: 'right' }}>
                  {form.notice || "N/A"}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Aptitude medical :</Typography>
                <Typography color={form.isSuitable ? "success.main" : "warning.main"}>
                  {form.isSuitable ? "Apte" : "Inapte"}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Statut :</Typography>
                <Typography color={form.isSigned ? "success.main" : "warning.main"}>
                  {form.isSigned ? "Signé" : "Non signé"}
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
              <Box display="flex" justifyContent='space-between'>
                <Typography fontWeight={600}>Créé par docteur :</Typography>
                <Typography>
                  {form.createdBy?.split('.')[1]?.toUpperCase() || "N/A"}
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
            Êtes-vous sûr de vouloir supprimer ce certificat médical ?
            Cette action est irréversible.
          </Alert>
        ) : (
          <div className="flex flex-col gap-4 mt-4">
            <TextField 
              select
              name="certificateName" 
              label="Type de Certificat *" 
              value={form.certificateName} 
              onChange={handleChange} 
              fullWidth 
              required 
              error={!form.certificateName?.trim() && error !== ""}
              helperText={!form.certificateName?.trim() && error !== "" ? "Le type est obligatoire" : ""}
            >
              <MenuItem value="">-- Sélectionner --</MenuItem>
              {CERTIFICATENAME.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </TextField>

            {/* Champs pour CERTIFICAT MEDICAL */}
            {form.certificateName === "CERTIFICAT MEDICAL" && (
              <>
                <TextField 
                  name="medicalOpinion" 
                  label="Opinion médicale *" 
                  value={form.medicalOpinion} 
                  onChange={handleChange} 
                  fullWidth 
                  required 
                  multiline 
                  rows={4}
                />
                
                <div className="flex gap-4">
                  <TextField
                    fullWidth
                    name="startDate"
                    label="Date de début *"
                    type="date"
                    value={form.startDate}
                    onChange={handleChange}
                    InputLabelProps={{ shrink: true }}
                    required
                  />
                  
                  <TextField
                    fullWidth
                    name="endDate"
                    label="Date de fin *"
                    type="date"
                    value={form.endDate}
                    onChange={handleChange}
                    InputLabelProps={{ shrink: true }}
                    required
                  />
                </div>

                <TextField 
                  name="duration" 
                  label="Durée" 
                  type="number"
                  value={form.duration} 
                  onChange={handleChange} 
                  fullWidth 
                  InputProps={{
                    readOnly: true,
                    endAdornment: <InputAdornment position="end">jour(s)</InputAdornment>,
                  }}
                  required
                />

                <TextField 
                  name="notice" 
                  label="Conclusion *" 
                  value={form.notice} 
                  onChange={handleChange} 
                  fullWidth 
                  required 
                  multiline 
                  rows={4}
                />

                <TextField
                  select
                  name="isSuitable"
                  label="Aptitude médicale *"
                  value={form.isSuitable ? "true" : "false"}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      isSuitable: e.target.value === "true",
                    }))
                  }
                  fullWidth
                  required
                  helperText="Choisissez si le patient est apte ou non"
                >
                  <MenuItem value="true">Oui</MenuItem>
                  <MenuItem value="false">Non</MenuItem>
                </TextField>
              </>              
            )}

            {/* Champs pour VISITE MEDICAL D'APTITUDE */}
            {form.certificateName === "VISITE MEDICAL D'APTITUDE" && (
              <TextField 
                name="notice" 
                label="Conclusion *" 
                value={form.notice} 
                onChange={handleChange} 
                fullWidth 
                required 
                multiline 
                rows={4}
              />
            )}
            
            <FormControlLabel
              control={
                <Checkbox
                  name="isSigned"
                  checked={form.isSigned}
                  onChange={handleChange}
                  color="primary"
                />
              }
              label="Certificat signé"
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

export default CertificateModal;