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
  IconButton,
  Divider,
  Paper,
  Chip
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import { useEffect, useState } from "react";
import api from "../../../api/Axios";

// Interfaces
export interface Prescription {
  prescriptionId: number;
  prescriptionDate: string;
  createdAt: string;
  updatedAt: string;
  consultationId: number;
  Drug: Drug[];
}

export interface Drug {
  drugId: number;
  drugName: string;
  dosage: string;
  treatmentDuration: number;
  prescriptionId: number;
}

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  consultationId?: number;
  onSuccess?: () => void;
}

type DrugForm = {
  drugName: string;
  dosage: string;
  treatmentDuration: number;
};

type OrdonnanceForm = {
  prescriptionDate: string;
  consultationId: number;
  drugs: DrugForm[];
};

const OrdonnanceModal = ({ open, onClose, mode, id, consultationId, onSuccess }: Props) => {
  const [form, setForm] = useState<OrdonnanceForm>({
    prescriptionDate: new Date().toISOString().split('T')[0],
    consultationId: consultationId || 0,
    drugs: [{ drugName: "", dosage: "", treatmentDuration: 1 }]
  });

  const [originalData, setOriginalData] = useState<Prescription | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";
  const isEdit = mode === "edit";
  const isCreate = mode === "create";

  const fetchOrdonnance = async () => {
    if (id && (isEdit || isDetail || isDelete)) {
      setLoading(true);
      try {
        const res = await api.get(`/ordonnance/${id}`);
        const data = res.data;
        
        setOriginalData(data);
        
        setForm({
          prescriptionDate: data.prescriptionDate 
            ? new Date(data.prescriptionDate).toISOString().split('T')[0] 
            : "",
          consultationId: data.consultationId,
          drugs: data.Drug.map((drug: Drug) => ({
            drugName: drug.drugName,
            dosage: drug.dosage,
            treatmentDuration: drug.treatmentDuration
          }))
        });
      } catch (err) {
        console.error("Erreur lors du chargement:", err);
        setError("Erreur lors du chargement des données de l'ordonnance.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleOrdonnanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const { name, value } = e.target;
    
    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDrugChange = (index: number, field: keyof DrugForm, value: string | number) => {
    setError("");
    setForm(prev => ({
      ...prev,
      drugs: prev.drugs.map((drug, i) => 
        i === index ? { ...drug, [field]: value } : drug
      )
    }));
  };

  const addDrug = () => {
    setForm(prev => ({
      ...prev,
      drugs: [...prev.drugs, { drugName: "", dosage: "", treatmentDuration: 1 }]
    }));
  };

  const removeDrug = (index: number) => {
    if (form.drugs.length > 1) {
      setForm(prev => ({
        ...prev,
        drugs: prev.drugs.filter((_, i) => i !== index)
      }));
    }
  };

  const validateForm = () => {
    if (!form.prescriptionDate) {
      setError("La date de prescription est obligatoire.");
      return false;
    }

    if (form.drugs.length === 0) {
      setError("Au moins un médicament est requis.");
      return false;
    }

    for (let i = 0; i < form.drugs.length; i++) {
      const drug = form.drugs[i];
      if (!drug.drugName.trim()) {
        setError(`Le nom du médicament ${i + 1} est obligatoire.`);
        return false;
      }
      if (!drug.dosage.trim()) {
        setError(`La posologie du médicament ${i + 1} est obligatoire.`);
        return false;
      }
      if (drug.treatmentDuration <= 0) {
        setError(`La durée de traitement du médicament ${i + 1} doit être supérieure à 0.`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    
    try {
      if (isCreate) {
        const dataToSend = {
          ordonnance: {
            consultationId: form.consultationId,
            prescriptionDate: new Date(form.prescriptionDate).toISOString()
          },
          drugs: form.drugs.map(drug => ({
            drugName: drug.drugName.trim(),
            dosage: drug.dosage.trim(),
            treatmentDuration: drug.treatmentDuration
          }))
        };
        
        await api.post("/ordonnance/full", dataToSend);
      } else if (isEdit && id) {
        const dataToSend = {
          ordonnance: {
            consultationId: form.consultationId,
            prescriptionDate: new Date(form.prescriptionDate).toISOString()
          },
          drugs: form.drugs.map(drug => ({
            drugName: drug.drugName.trim(),
            dosage: drug.dosage.trim(),
            treatmentDuration: drug.treatmentDuration
          }))
        };
        
        await api.patch(`/ordonnance/full/${id}`, dataToSend);
      } else if (isDelete && id) {
        await api.delete(`/ordonnance/${id}`);
      }
      
      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error("Erreur lors de la soumission:", err);
      
      if (err.response?.status === 409) {
        setError("Conflit : Données déjà existantes.");
      } else if (err.response?.status === 404) {
        setError("Consultation ou ordonnance introuvable.");
      } else if (err.response?.status === 400) {
        setError("Données invalides. Veuillez vérifier vos informations.");
      } else {
        setError(
          isCreate 
            ? "Erreur lors de la création de l'ordonnance." 
            : isEdit 
            ? "Erreur lors de la modification de l'ordonnance."
            : "Erreur lors de la suppression de l'ordonnance."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    setError("");
    
    if (isCreate) {
      setForm({
        prescriptionDate: new Date().toISOString().split('T')[0],
        consultationId: consultationId || 0,
        drugs: [{ drugName: "", dosage: "", treatmentDuration: 1 }]
      });
    } else if (isEdit || isDetail || isDelete) {
      fetchOrdonnance();
    }
  }, [open, mode, consultationId, id]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {isCreate && "Créer une ordonnance"}
        {isEdit && "Modifier une ordonnance"}
        {isDetail && "Détails de l'ordonnance"}
        {isDelete && "Supprimer une ordonnance"}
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
                <Typography fontWeight={600}>Date de prescription :</Typography>
                <Typography>
                  {originalData?.prescriptionDate 
                    ? new Date(originalData.prescriptionDate).toLocaleDateString() 
                    : "N/A"}
                </Typography>
              </Box>
              
              <Divider />
              
              <Typography variant="h6" fontWeight={600} color="primary">
                Médicaments prescrits
              </Typography>
              
              {originalData?.Drug && originalData.Drug.length > 0 ? (
                <Stack spacing={2}>
                  {originalData.Drug.map((drug, index) => (
                    <Paper key={drug.drugId} elevation={1} sx={{ p: 2 }}>
                      <Stack spacing={1}>
                        <Typography variant="subtitle1" fontWeight={600}>
                          #{index + 1} - {drug.drugName}
                        </Typography>
                        <Box display="flex" gap={2} flexWrap="wrap">
                          <Chip 
                            label={`Posologie: ${drug.dosage}`} 
                            variant="outlined" 
                            color="primary" 
                          />
                          <Chip 
                            label={`Durée: ${drug.treatmentDuration} jour(s)`} 
                            variant="outlined" 
                            color="secondary" 
                          />
                        </Box>
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Alert severity="info">Aucun médicament prescrit.</Alert>
              )}
              
              <Divider />
              
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Créée le :</Typography>
                <Typography>
                  {originalData?.createdAt 
                    ? new Date(originalData.createdAt).toLocaleString() 
                    : "N/A"}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Modifiée le :</Typography>
                <Typography>
                  {originalData?.updatedAt 
                    ? new Date(originalData.updatedAt).toLocaleString() 
                    : "N/A"}
                </Typography>
              </Box>
            </Stack>
          </Box>
        ) : isDelete ? (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Êtes-vous sûr de vouloir supprimer cette ordonnance ?
            Cette action supprimera également tous les médicaments associés.
            Cette action est irréversible.
          </Alert>
        ) : (
          <div className="flex flex-col gap-4 mt-4">
            {/* Informations de l'ordonnance */}
            <Typography variant="h6" color="primary" fontWeight={600}>
              Informations sur la prescription
            </Typography>
            
            <TextField
              name="prescriptionDate"
              label="Date de prescription *"
              type="date"
              value={form.prescriptionDate}
              onChange={handleOrdonnanceChange}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
              error={!form.prescriptionDate && error !== ""}
              helperText={!form.prescriptionDate && error !== "" ? "La date de prescription est obligatoire" : ""}
            />

            <Divider />

            {/* Section Médicaments */}
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h6" color="primary" fontWeight={600}>
                Médicaments
              </Typography>
              {!isEdit && (
                <Button
                  startIcon={<Add />}
                  onClick={addDrug}
                  variant="outlined"
                  size="small"
                >
                  Ajouter un médicament
                </Button>
              )}
            </Box>

            {form.drugs.map((drug, index) => (
              <Paper key={index} elevation={1} sx={{ p: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="subtitle1" fontWeight={600}>
                    Médicament #{index + 1}
                  </Typography>
                  {form.drugs.length > 1 && !isEdit && (
                    <IconButton
                      onClick={() => removeDrug(index)}
                      color="error"
                      size="small"
                    >
                      <Delete />
                    </IconButton>
                  )}
                </Box>
                
                <Stack spacing={2}>
                  <TextField
                    label="Nom du médicament *"
                    value={drug.drugName}
                    onChange={(e) => handleDrugChange(index, 'drugName', e.target.value)}
                    fullWidth
                    required
                    error={!drug.drugName.trim() && error !== ""}
                  />
                  
                  <TextField
                    label="Posologie *"
                    value={drug.dosage}
                    onChange={(e) => handleDrugChange(index, 'dosage', e.target.value)}
                    fullWidth
                    required
                    placeholder="Ex: 1 comprimé 3 fois par jour"
                    error={!drug.dosage.trim() && error !== ""}
                  />
                  
                  <TextField
                    label="Durée de traitement (jours) *"
                    type="number"
                    value={drug.treatmentDuration}
                    onChange={(e) => handleDrugChange(index, 'treatmentDuration', parseInt(e.target.value) || 0)}
                    fullWidth
                    required
                    inputProps={{ min: 0 }}
                    error={drug.treatmentDuration <= 0 && error !== ""}
                  />
                </Stack>
              </Paper>
            ))}

            {isEdit && (
              <Alert severity="info" sx={{ mt: 2 }}>
                <Typography variant="body2">
                  <strong>Mode modification :</strong> Vous pouvez uniquement modifier les informations des médicaments existants.
                  Pour ajouter ou supprimer des médicaments, créez une nouvelle ordonnance.
                </Typography>
              </Alert>
            )}
          </div>
        )}
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Annuler
        </Button>
        {!isDetail && (
          <Button
            onClick={handleSubmit}
            variant="contained"
            color={isDelete ? "error" : "primary"}
            disabled={loading}
          >
            {loading ? (
              <CircularProgress size={20} />
            ) : (
              isCreate ? "Créer l'ordonnance" : 
              isEdit ? "Modifier" : 
              "Supprimer"
            )}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default OrdonnanceModal;