import {
  Typography,
  IconButton,
  Tooltip,
  TextField,
  Checkbox,
  Divider,
  Box,
  CircularProgress,
  Paper,
  Alert,
  Autocomplete,
  Dialog,
  DialogContent,
  DialogActions,
  DialogTitle,
  Button
} from "@mui/material";
import { Plus, CheckCircle, Trash2, Printer, Edit3, X, Save } from "lucide-react";
import { useAuth } from "../../AuthContext";
import { useEffect, useState } from "react";
import type { Medication } from "../../../service/MedicalInterface";
import { useOrdonnance } from "../../../hooks/Ordonnance-hooks";

interface OrdonnanceProps {
  onRefetch: (message: string) => void;
  consultationId: number;
}

const OrdonnanceComponent = ({
  consultationId,
  onRefetch,
}: OrdonnanceProps) => {
  const { hasPermission } = useAuth();
  const [intelligenceDialogOpen, setIntelligenceDialogOpen] = useState(false);
  const {
    drugs,
    prescriptionId,
    presciptionComment,
    commentLoading,
    loading,
    error,
    saving,
    medicationOptions,
    medicationLoading,
    newRows,
    selectedIds,
    newRowErrors,
    editedData,
    existingRowErrors,
    actions,
  } = useOrdonnance({ consultationId, onRefetch });
  const handleIntelligenceDialogClose = () => {
    setIntelligenceDialogOpen(false);
  }

  useEffect(() => {
    const missingIds = drugs
      .map((d) => d.medicationId)
      .filter(
        (id) => id && !medicationOptions.some((m: Medication) => m.id === id)
      );
    if (missingIds.length > 0) {
      missingIds.forEach((id) => actions.fetchMissingMedication(id as number));
    }
  }, [drugs, medicationOptions]);

  useEffect(() => {
    actions.fetchOrdonnances();
    actions.fetchMedicationOptions();
  }, [actions.fetchOrdonnances, actions.fetchMedicationOptions]);

  const hasChanges = newRows.length > 0 || Object.keys(editedData).length > 0 ;

  return (
    <Box p={3}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography
          variant="h5"
          fontWeight={700}
          color="primary.main"
          display="flex"
          alignItems="center"
          gap={1}
        >
          💊 Prescription
        </Typography>
        <Box display="flex" gap={1}>
          {hasPermission("create_consultation") && (
            <Tooltip title="Ajouter un médicament">
              <IconButton color="primary" onClick={actions.addNewRow}>
                <Plus size={20} />
              </IconButton>
            </Tooltip>
          )}
          {hasChanges && (
            <Tooltip title="Valider les modifications">
              <IconButton
                color="success"
                onClick={actions.handleSaveAll}
                disabled={saving}
              >
                {saving ? (
                  <CircularProgress size={20} />
                ) : (
                  <CheckCircle size={20} />
                )}
              </IconButton>
            </Tooltip>
          )}
          {hasPermission("delete_consultation") && (
            <Tooltip title="Supprimer les médicaments sélectionnés">
              <IconButton
                color="error"
                onClick={actions.handleDeleteSelected}
                disabled={selectedIds.length === 0 || saving}
              >
                <Trash2 size={20} />
              </IconButton>
            </Tooltip>
          )}
          {hasPermission("view_consultation_details") && prescriptionId && (
            <Tooltip title="Télécharger l'ordonnance PDF">
              <IconButton
                color="secondary"
                onClick={actions.downloadOrdonnance}
              >
                <Printer size={20} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Paper sx={{ p: 2, borderRadius: 2, border: "1px solid #e0e0e0" }}>
        {loading ? (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Box
              display="grid"
              gridTemplateColumns="50px 2fr 2fr 1fr 80px"
              gap={1}
              p={1}
              bgcolor="#f1f5f9"
              borderRadius={1}
              fontWeight={700}
            >
              <Checkbox
                checked={
                  selectedIds.length === drugs.length && drugs.length > 0
                }
                indeterminate={
                  selectedIds.length > 0 && selectedIds.length < drugs.length
                }
                onChange={actions.toggleSelectAll}
              />
              <Typography>Médicament</Typography>
              <Typography>Posologie</Typography>
              <Typography>Durée (jours)</Typography>
              <Typography>Actions</Typography>
            </Box>

            {newRows.map((row) => {
              const rowErrors = newRowErrors[row.tempId] || {};
              return (
                <Box
                  key={row.tempId}
                  display="grid"
                  gridTemplateColumns="50px 2fr 2fr 1fr 80px"
                  gap={1}
                  p={1}
                  mb={1}
                  bgcolor="#e8f5e9"
                  borderRadius={1}
                  alignItems="center"
                >
                  <Box />
                  <Autocomplete
                    size="small"
                    options={medicationOptions}
                    getOptionLabel={(m) => `${m.code} - ${m.name}`}
                    loading={medicationLoading}
                    value={
                      row.medicationId
                        ? medicationOptions.find(
                            (m: Medication) => m.id === row.medicationId
                          ) || null
                        : null
                    }
                    onChange={(_event, newValue) => {
                      actions.updateNewRow(row.tempId, {
                        drugName: newValue ? newValue.name : "",
                        medicationId: newValue ? newValue.id : null,
                      });
                    }}
                    onInputChange={(_e, value, reason) => {
                      if (reason === "input")
                        actions.handleMedicationSearch(value);
                    }}
                    isOptionEqualToValue={(option, value) =>
                      option.id === value?.id
                    }
                    noOptionsText={
                      medicationLoading
                        ? "Recherche..."
                        : "Aucun résultat trouvé"
                    }
                    fullWidth
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Médicament"
                        placeholder="Nom du médicament"
                        error={!!rowErrors.drugName}
                        helperText={rowErrors.drugName}
                        required
                      />
                    )}
                  />
                  <TextField
                    size="small"
                    placeholder="Ex: 1 comprimé 3x/jour"
                    value={row.dosage}
                    onChange={(e) =>
                      actions.updateNewRow(row.tempId, {
                        dosage: e.target.value,
                      })
                    }
                    fullWidth
                    error={!!rowErrors.dosage}
                    helperText={rowErrors.dosage}
                    required
                  />
                  <TextField
                    type="number"
                    size="small"
                    value={row.treatmentDuration}
                    onChange={(e) =>
                      actions.updateNewRow(row.tempId, {
                        treatmentDuration: parseInt(e.target.value) || 1,
                      })
                    }
                    inputProps={{ min: 1 }}
                    fullWidth
                    error={!!rowErrors.treatmentDuration}
                    helperText={rowErrors.treatmentDuration}
                    required
                  />
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => actions.removeNewRow(row.tempId)}
                  >
                    <Trash2 size={18} />
                  </IconButton>
                </Box>
              );
            })}

            {drugs.map((drug) => {
              const isSelected = selectedIds.includes(drug.drugId);
              const editedValues = editedData[drug.drugId] || {};
              const rowErrors = existingRowErrors[drug.drugId] || {};
              const hasEdits = Object.keys(editedValues).length > 0;
              const currentValue =
                medicationOptions.find((m) => m.id === drug.medicationId) ||
                (editedValues.medicationId ? { id: editedValues.medicationId, name: editedValues.drugName || "", code: "" } : null);

              return (
                <Box
                  key={drug.drugId}
                  display="grid"
                  gridTemplateColumns="50px 2fr 2fr 1fr 80px"
                  gap={1}
                  p={1}
                  mb={1}
                  bgcolor={isSelected ? "#e3f2fd" : "#fff"}
                  borderRadius={1}
                  alignItems="center"
                >
                  <Checkbox
                    checked={isSelected}
                    onChange={() => actions.toggleSelection(drug.drugId)}
                  />
                  <Autocomplete
                    size="small"
                    options={medicationOptions}
                    getOptionLabel={(m) => `${m.code ? m.code + " - " : ""}${m.name}`}
                    loading={medicationLoading}
                    value={currentValue}
                    onChange={(_event, newValue) => {
                      actions.updateExistingRow(drug.drugId, {
                        medicationId: newValue ? newValue.id : null,
                        drugName: newValue ? newValue.name : "",
                      });
                    }}
                    onInputChange={(_event, value, reason) => {
                      if (reason === "input") actions.handleMedicationSearch(value);
                    }}
                    isOptionEqualToValue={(option, value) => option.id === value?.id}
                    noOptionsText={medicationLoading ? "Recherche..." : "Aucun résultat trouvé"}
                    fullWidth
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Médicament"
                        placeholder="Nom du médicament"
                        error={hasEdits && !!rowErrors.drugName}
                        helperText={hasEdits ? rowErrors.drugName : undefined}
                        required={hasEdits}
                      />
                    )}
                  />

                  <TextField
                    size="small"
                    value={editedValues.dosage ?? drug.dosage}
                    onChange={(e) =>
                      actions.updateExistingRow(drug.drugId, {
                        dosage: e.target.value,
                      })
                    }
                    fullWidth
                    error={hasEdits && !!rowErrors.dosage}
                    helperText={hasEdits ? rowErrors.dosage : undefined}
                    required={hasEdits}
                  />
                  <TextField
                    type="number"
                    size="small"
                    value={
                      editedValues.treatmentDuration ?? drug.treatmentDuration
                    }
                    onChange={(e) =>
                      actions.updateExistingRow(drug.drugId, {
                        treatmentDuration: parseInt(e.target.value) || 1,
                      })
                    }
                    inputProps={{ min: 1 }}
                    fullWidth
                    error={hasEdits && !!rowErrors.treatmentDuration}
                    helperText={
                      hasEdits ? rowErrors.treatmentDuration : undefined
                    }
                    required={hasEdits}
                  />
                <Box />
              </Box>
              );
            })}

            {drugs.length === 0 && newRows.length === 0 && (
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                py={6}
              >
                <Typography align="center" color="text.secondary" fontSize={16}>
                  Aucun médicament prescrit. Cliquez sur le bouton + pour
                  ajouter des médicaments.
                </Typography>
              </Box>
            )}
            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                    <Typography
                      variant="h6"
                      fontWeight={400}
                      color="primary.main"
                    >
                      💬 Renseignement sur l'ordonnance
                    </Typography>
                    <IconButton
                      onClick={()=> setIntelligenceDialogOpen(true)}
                      disabled={newRows.length === 0 && drugs.length === 0 }
                      sx={{ 
                        color: "primary.main",
                        "&:hover": { 
                          backgroundColor: "primary.main",
                          color: "white"
                        }
                      }}
                    >
                      {commentLoading ? <CircularProgress size={20} /> :<Edit3 size={20} />}
                    </IconButton>
                  </Box>
                  <Divider sx={{ mb: 2 }} />
                  {presciptionComment ? (
                    <Box
                      sx={{
                        backgroundColor: "white",
                        p: 2,
                        borderRadius: 2,
                        border: "1px solid #e0e0e0",
                        minHeight: 60,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      <Typography variant="body1" color="text.primary">
                        {presciptionComment}
                      </Typography>
                    </Box>
                  ) : (
                    <Box
                      sx={{
                        backgroundColor: "white",
                        p: 2,
                        borderRadius: 2,
                        border: "1px dashed #ccc",
                        minHeight: 60,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Typography variant="body2" color="text.secondary" fontStyle="italic">
                        Aucun commentaire ajouté. Cliquez sur l'icône d'édition pour ajouter un commentaire.
                      </Typography>
                    </Box>
                  )}
          </>
        )}
        <Dialog
        open={intelligenceDialogOpen}
        onClose={handleIntelligenceDialogClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 3 }
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box display="flex" alignItems="center" gap={1}>
            <Edit3 size={24} color="#1976d2" />
            <Typography variant="h6" fontWeight={600}>
              Modifier les commentaires
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <TextField
            multiline
            rows={6}
            fullWidth
            value={presciptionComment}
            onChange={(e) => actions.setPresciptionComment(e.target.value)}
            placeholder="Ajoutez vos commentaires sur le dossier médical..."
            variant="outlined"
            sx={{
              mt: 1,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button
            onClick={handleIntelligenceDialogClose}
            variant="contained"
            startIcon={<X size={16} />}
            sx={{ borderRadius: 2 }}
            color="error"
          >
            Annuler
          </Button>
          <Button
            onClick={drugs.length > 0 ? actions.handleIntelligenceUpdate : handleIntelligenceDialogClose}
            variant="contained"
            startIcon={<Save size={16} />}
            sx={{ borderRadius: 2, ml: 1 }}
          >
            Enregistrer
          </Button>
        </DialogActions>
      </Dialog>

      </Paper>
    </Box>
  );
};

export default OrdonnanceComponent;
