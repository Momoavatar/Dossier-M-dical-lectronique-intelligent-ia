import {
  Typography,
  Button,
  Tooltip,
  Divider,
  Box,
  CircularProgress,
  Checkbox,
  TextField,
  MenuItem,
  IconButton,
  Alert,
  Autocomplete,
  debounce
} from "@mui/material";
import { Plus, Info, Trash, CheckCircle, Trash2 } from "lucide-react";
import { useAuth } from "../../AuthContext";
import DiagnosticModal from "./DiagnosticModal";
import { useDiagnostic } from "../../../hooks/Diagnostic-hooks";
import { useDiseaseSearch } from "../../../hooks/Disease-hooks";
import { useCallback, useEffect, } from "react";
import type { Disease } from "../../../service/MedicalInterface";

interface DiagnosticProps {
  onRefetch: (message: string) => void;
  consultationId: number;
}

const DiagnosticComponent = ({ consultationId, onRefetch }: DiagnosticProps) => {
  const { hasPermission } = useAuth();
  const {
    isModalOpen,
    modalMode,
    selectedConsultationId,
    diagnostic,
    selectedDiagnostic,
    loading,
    statusColorMap,
    openModal,
    closeModal,
    handleModalSuccess,
    fetchDiagnostic,
    actions,
    newRows,
    editedData,
    selectedIds,
    saving,
    error,
    newRowErrors,
    existingRowErrors,
    hasChanges,
  } = useDiagnostic({ consultationId, onRefetch });

  const {
    diseases,
    loading: diseaseLoading,
    fetchDiseases,
    fetchDiseaseById,
  } = useDiseaseSearch();

  const DIAGNOSTIC_TYPE = ["PRINCIPAL", "SECONDAIRE", "DIFFERENTIEL"];

  // Debounce disease search (avoid API spam)
  const handleSearchDisease = useCallback(
    debounce((value: string) => {
      fetchDiseases(value);
    }, 400),
    [fetchDiseases]
  );

  // Auto-fetch missing diseases for existing diagnostics
  useEffect(() => {
    const missingIds = diagnostic
      .map((d) => d.diseaseId)
      .filter((id) => id && !diseases.some((d: Disease) => d.diseaseId === id));

    if (missingIds.length > 0) {
      missingIds.forEach((id) => fetchDiseaseById(id));
    }
  }, [diagnostic, diseases, fetchDiseaseById]);

  return (
    <Box p={3}>
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        mb={2}
      >
        <Typography variant="h5" fontWeight={700} color="primary.main">
          🔬 Diagnostics
        </Typography>
        <Box display="flex" gap={1}>
          {hasPermission("create_consultation") && (
            <Tooltip title="Ajouter une ligne">
              <IconButton color="primary" onClick={actions.addRow}>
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
                {saving ? <CircularProgress size={20} /> : <CheckCircle size={20} />}
              </IconButton>
            </Tooltip>
          )}
          {hasPermission("delete_consultation") && (
            <Tooltip title="Supprimer les diagnostiques sélectionnés">
              <IconButton
                color="error"
                onClick={actions.handleDeleteSelected}
                disabled={selectedIds.length === 0 || saving}
              >
                <Trash2 size={20} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* Error or loading */}
      {error ? (
        <Alert severity="error" sx={{ m: 2 }}>
          {error}
          <Button
            onClick={fetchDiagnostic}
            sx={{ ml: 2 }}
            variant="outlined"
            size="small"
          >
            Réessayer
          </Button>
        </Alert>
      ) : loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Table header */}
          <Box
            display="grid"
            gridTemplateColumns="50px 120px 1fr 1fr 1fr 1fr 80px"
            gap={1}
            p={1}
            bgcolor="#f1f5f9"
            borderRadius={1}
            fontWeight={700}
          >
            <Checkbox
              checked={
                selectedIds.length === diagnostic.length && diagnostic.length > 0
              }
              indeterminate={
                selectedIds.length > 0 &&
                selectedIds.length < diagnostic.length
              }
              onChange={actions.toggleSelectAll}
            />
            <Typography>Date</Typography>
            <Typography>Maladie</Typography>
            <Typography>État</Typography>
            <Typography>Type</Typography>
            <Typography>Observation</Typography>
            <Typography>Actions</Typography>
          </Box>

          {/* New Rows */}
          {newRows.map((row) => {
            const rowErrors = newRowErrors[row.temporaryId] || {};
            return (
              <Box
                key={row.temporaryId}
                display="grid"
                gridTemplateColumns="50px 120px 1fr 1fr 1fr 1fr 80px"
                gap={1}
                p={1}
                mb={1}
                bgcolor="#e8f5e9"
                borderRadius={1}
                alignItems="center"
              >
                <Box />
                <TextField size="medium" value={row.date} disabled fullWidth />
                <Autocomplete
                  size="medium"
                  loading={diseaseLoading}
                  options={diseases}
                  getOptionLabel={(d) => `${d.codeCim11} - ${d.name}`}
                  value={
                    diseases.find((d: Disease) => d.diseaseId === row.diseaseId) || null
                  }
                  onInputChange={(_e, value, reason) => {
                    if (reason === "input") handleSearchDisease(value);
                  }}
                  onChange={(_e, newValue) =>
                    actions.updateNewRow(
                      row.temporaryId,
                      "diseaseId",
                      newValue?.diseaseId ?? null
                    )
                  }
                  noOptionsText={
                    diseaseLoading ? "Recherche..." : "Aucun résultat trouvé"
                  }
                  fullWidth
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Maladie"
                      error={!!rowErrors.diseaseId}
                      helperText={rowErrors.diseaseId}
                      required
                    />
                  )}
                />
                <TextField
                  select
                  size="medium"
                  name="status"
                  value={row.status}
                  onChange={(e) =>
                    actions.updateNewRow(
                      row.temporaryId,
                      "status",
                      e.target.value
                    )
                  }
                  fullWidth
                  error={!!rowErrors.status}
                  helperText={rowErrors.status}
                  required
                >
                  <MenuItem value="">--- Sélectionner un état ---</MenuItem>
                  {Object.keys(statusColorMap).map((status) => (
                    <MenuItem key={status} value={status}>
                      {status}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  size="medium"
                  name="type"
                  value={row.type}
                  onChange={(e) =>
                    actions.updateNewRow(row.temporaryId, "type", e.target.value)
                  }
                  fullWidth
                  error={!!rowErrors.type}
                  helperText={rowErrors.type}
                  required
                >
                  <MenuItem value="">--- Sélectionner un type ---</MenuItem>
                  {DIAGNOSTIC_TYPE.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  size="medium"
                  value={row.observation}
                  onChange={(e) =>
                    actions.updateNewRow(
                      row.temporaryId,
                      "observation",
                      e.target.value
                    )
                  }
                  fullWidth
                  error={!!rowErrors.observation}
                  helperText={rowErrors.observation}
                  required
                />
                <Tooltip title="Supprimer">
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => actions.removeNewRow(row.temporaryId)}
                  >
                    <Trash size={18} />
                  </IconButton>
                </Tooltip>
              </Box>
            );
          })}

          {/* Existing Rows */}
          {diagnostic.map((diag) => {
            const isSelected = selectedIds.includes(diag.diagnosticId!);
            const editedValues = editedData[diag.diagnosticId!] || {};
            const rowErrors = existingRowErrors[diag.diagnosticId!] || {};
            const hasEdits = Object.keys(editedValues).length > 0;
            
            // Get the current diseaseId (edited or original)
            const currentDiseaseId = editedValues.diseaseId !== undefined 
              ? editedValues.diseaseId 
              : diag.diseaseId;

            return (
              <Box
                key={diag.diagnosticId}
                display="grid"
                gridTemplateColumns="50px 120px 1fr 1fr 1fr 1fr 80px"
                gap={1}
                p={1}
                mb={1}
                bgcolor={isSelected ? "#e3f2fd" : "#fff"}
                borderRadius={1}
                alignItems="center"
              >
                <Checkbox
                  checked={isSelected}
                  onChange={() => actions.toggleSelection(diag.diagnosticId!)}
                />
                <TextField
                  size="medium"
                  value={
                    diag.diagnosticDate
                      ? new Date(diag.diagnosticDate).toLocaleDateString()
                      : "N/A"
                  }
                  disabled
                  fullWidth
                />
                <Autocomplete
                  size="medium"
                  loading={diseaseLoading}
                  options={diseases}
                  getOptionLabel={(d) => `${d.codeCim11} - ${d.name}`}
                  value={
                    currentDiseaseId
                      ? diseases.find((d: Disease) => d.diseaseId === currentDiseaseId) || null
                      : null
                  }
                  onInputChange={(_e, value, reason) => {
                    if (reason === "input") handleSearchDisease(value);
                  }}
                  onChange={(_e, newValue) =>
                    actions.updateExistingRow(
                      diag.diagnosticId,
                      "diseaseId",
                      newValue?.diseaseId ?? null
                    )
                  }
                  isOptionEqualToValue={(option, value) => 
                    option.diseaseId === value?.diseaseId
                  }
                  noOptionsText={
                    diseaseLoading ? "Recherche..." : "Aucun résultat trouvé"
                  }
                  fullWidth
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      error={hasEdits && !!rowErrors.diseaseId}
                      helperText={hasEdits ? rowErrors.diseaseId : undefined}
                      required={hasEdits}
                    />
                  )}
                />
                <TextField
                  select
                  name="status"
                  onChange={(e) =>
                    actions.updateExistingRow(
                      diag.diagnosticId,
                      "status",
                      e.target.value
                    )
                  }
                  value={editedValues.status ?? diag.status}
                  fullWidth
                  error={hasEdits && !!rowErrors.status}
                  helperText={hasEdits ? rowErrors.status : undefined}
                  required={hasEdits}
                >
                  <MenuItem value="">--- Sélectionner un état ---</MenuItem>
                  {Object.keys(statusColorMap).map((status) => (
                    <MenuItem key={status} value={status}>
                      {status}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  select
                  name="type"
                  value={editedValues.type ?? diag.type}
                  onChange={(e) =>
                    actions.updateExistingRow(
                      diag.diagnosticId,
                      "type",
                      e.target.value
                    )
                  }
                  fullWidth
                  error={hasEdits && !!rowErrors.type}
                  helperText={hasEdits ? rowErrors.type : undefined}
                  required={hasEdits}
                >
                  <MenuItem value="">--- Sélectionner un type ---</MenuItem>
                  {DIAGNOSTIC_TYPE.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type}
                    </MenuItem>
                  ))}
                </TextField>
                <TextField
                  size="medium"
                  value={editedValues.observation ?? diag.observation}
                  onChange={(e) =>
                    actions.updateExistingRow(
                      diag.diagnosticId,
                      "observation",
                      e.target.value
                    )
                  }
                  fullWidth
                  error={hasEdits && !!rowErrors.observation}
                  helperText={hasEdits ? rowErrors.observation : undefined}
                  required={hasEdits}
                />
                <Tooltip title="Détails">
                  <IconButton
                    size="medium"
                    color="primary"
                    onClick={() =>
                      openModal("detail", diag.diagnosticId, diag)
                    }
                  >
                    <Info size={18} />
                  </IconButton>
                </Tooltip>
              </Box>
            );
          })}

            {diagnostic.length === 0 && newRows.length === 0 && (
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                py={6}
              >
                <Typography align="center" color="text.secondary" fontSize={16}>
                  Aucun diagnostic disponible. Cliquez sur le bouton + pour
                  ajouter des diagnostics.
                </Typography>
              </Box>
            )}
        </>
      )}

      <DiagnosticModal
        open={isModalOpen}
        onClose={closeModal}
        mode={modalMode!}
        id={selectedConsultationId}
        onSuccess={handleModalSuccess}
        diagnostic={selectedDiagnostic}
      />
    </Box>
  );
};

export default DiagnosticComponent;