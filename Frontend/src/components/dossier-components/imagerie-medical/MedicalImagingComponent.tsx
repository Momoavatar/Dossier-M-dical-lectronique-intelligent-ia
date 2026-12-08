import {
  Typography,
  Button,
  Tooltip,
  Divider,
  Box,
  Paper,
  Alert,
  Checkbox,
  TextField,
  MenuItem,
  IconButton,
  CircularProgress,
} from "@mui/material";
import { Plus, Info, Trash ,Trash2, CheckCircle, Printer } from "lucide-react";
import { useAuth } from "../../AuthContext";
import {useEffect } from "react";
import MedicalImagingModal from "./MedicalImagingModal";
import { TabPanel } from "@mui/lab";
import {useImagerieHooks} from "../../../hooks/Imagerie-hooks";
import MedicalUpload from "./MedicalImagingUpload";
import DocumentCard from "../DocumentCard";

interface ExamenProps {
  onRefetch: (message: string) => void;
  consultationId: number;
}

const MedicalImagingComponent = ({ consultationId, onRefetch }: ExamenProps) => {
  const { hasPermission } = useAuth();
  const {newRows, examens, document, saving, selectedIds, editedData, hasChanges, 
    error, loading, actions, newRowErrors, existingRowErrors,
    isModalOpen, modalMode, IMAGING_TYPES, selectedExamenId
  } = useImagerieHooks({ consultationId, handleSnackbar: onRefetch })

  


  useEffect(() => {
    actions.fetchExamens();
    actions.fetchDocument();
  }, [actions.fetchExamens]);

  return (
    <Box p={3}>
      <TabPanel value="1" sx={{ px: 0, py: 1 }}>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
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
              <span role="img" aria-label="examen">
              📷
              </span>
              Imagerie médicale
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
                  <IconButton color="success" onClick={actions.handleSaveAll} disabled={saving}>
                    {saving ? <CircularProgress size={20} /> : <CheckCircle size={20} />}
                  </IconButton>
                </Tooltip>
              )}
              {hasPermission("view_consultation_details") && (
                <Tooltip title="Generer les fiches d'imageries">
                <IconButton color="secondary" onClick={() => actions.downloadFicheImagerie(selectedIds)} disabled={saving || (selectedIds.length == 0)}>
                  {saving ? <CircularProgress size={20} /> : <Printer size={20} />}
                </IconButton>
              </Tooltip>
              )}
              {hasPermission("delete_consultation") && (
                <Tooltip title="Supprimer les constantes sélectionnées">
                  <IconButton color="error" onClick={actions.handleDeleteSelected} disabled={selectedIds.length === 0 || saving}>
                    <Trash2 size={20} />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Paper
            elevation={0}
            sx={{
              p: 0,
              background: "#fff",
              borderRadius: 2,
              border: "1px solid #e0e0e0",
            }}
          >
            {error ? (
              <Alert severity="error" sx={{ m: 2 }}>
                {error}
                <Button
                  onClick={actions.fetchExamens}
                  sx={{ ml: 2 }}
                  variant="outlined"
                  size="small"
                >
                  Réessayer
                </Button>
              </Alert>
            ) : loading ? (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                py={4}
              >
                <CircularProgress/>
              </Box>
            ) : (
              <>

              <MedicalUpload
                consultationId={consultationId}
                onUploadSuccess={(_doc: any) => {
                  actions.fetchExamens();
                  onRefetch("Fichier uploadé avec succès");
                }}
              />
                <DocumentCard
                  documents={document}
                  onDownload={actions.downloadDocument}
                  onDeleteDocument={actions.deleteDocument}
                />

                <Box display="grid" gridTemplateColumns="50px 120px 1fr 1fr 1fr 80px" gap={1} p={1} bgcolor="#f1f5f9" borderRadius={1} fontWeight={700}>
                  <Checkbox checked={selectedIds.length === examens.length && examens.length > 0} indeterminate={selectedIds.length > 0 && selectedIds.length < examens.length} onChange={actions.toggleSelectAll}/>
                  <Typography>Date</Typography>
                  <Typography>Type</Typography>
                  <Typography>Label</Typography>
                  <Typography>Actions</Typography>
                </Box>

                {/* new line */}

                {
                  newRows.map(row => {
                    const rowErrors = newRowErrors[row.temporaryId] || {};
                    return (
                      <Box key={row.temporaryId} display="grid" gridTemplateColumns="50px 120px 1fr 1fr 1fr 80px" gap={1} p={1} mb={1} bgcolor="#e8f5e9" borderRadius={1} alignItems="center">
                        <Box/>
                        <TextField size="medium" value={row.date} disabled fullWidth/>
                        <TextField
                          size="medium" 
                          select 
                          name="type" 
                          value={row.type} 
                          onChange={(e)=> actions.updateNewRow(row.temporaryId, "type", e.target.value)} 
                          fullWidth
                          error={!!rowErrors.type}
                          helperText={rowErrors.type}
                          required
                        >
                          <MenuItem value="">--- Selectionner un type d'examen ---</MenuItem>
                          {IMAGING_TYPES.map(type => (
                            <MenuItem key={type} value={type}>{type}</MenuItem>
                          ))}
                        </TextField>
                        <TextField 
                          size="medium" 
                          value={row.label} 
                          onChange={(e)=> actions.updateNewRow(row.temporaryId, "label", e.target.value)} 
                          fullWidth
                          error={!!rowErrors.label}
                          helperText={rowErrors.label}
                          required
                        />
                        <Tooltip title="Supprimer">
                          <IconButton size="small" color="error" onClick={() => actions.removeNewRow(row.temporaryId)}>
                            <Trash size={18} />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    )
                  })
                }

                {/* existing records */}
                {examens.map(exam => {
                  const isSelected = selectedIds.includes(exam.medicalImagingId!);
                  const editedValues = editedData[exam.medicalImagingId!] || {};
                  const rowErrors = existingRowErrors[exam.medicalImagingId!] || {};
                  const hasEdits = Object.keys(editedValues).length > 0;
                  
                  return (
                    <Box key={exam.medicalImagingId} display="grid" gridTemplateColumns="50px 120px 1fr 1fr 1fr 80px" gap={1} p={1} mb={1} bgcolor={isSelected ? "#e3f2fd" : "#fff"} borderRadius={1} alignItems="center">
                      <Checkbox checked={isSelected} onChange={()=> actions.toggleSelection(exam.medicalImagingId!)}/>
                      <TextField size="medium" value={exam.createdAt ? new Date(exam.createdAt).toLocaleDateString() : "N/A"} disabled fullWidth/>
                      <TextField 
                        select 
                        size="medium"
                        name="type" 
                        value={editedValues.type ?? exam.type} 
                        onChange={(e)=> actions.updateExistingRow(exam.medicalImagingId, "type", e.target.value)} 
                        fullWidth
                        error={hasEdits && !!rowErrors.type}
                        helperText={hasEdits ? rowErrors.type : undefined}
                        required={hasEdits}
                      >
                        <MenuItem value="">--- Selectionner un type d'examen ---</MenuItem>
                        {IMAGING_TYPES.map(type => (
                          <MenuItem key={type} value={type}>{type}</MenuItem>
                        ))}
                      </TextField>
                      <TextField 
                        size="medium" 
                        value={editedValues.label ?? exam.label} 
                        onChange={(e)=> actions.updateExistingRow(exam.medicalImagingId, "label", e.target.value)} 
                        fullWidth
                        error={hasEdits && !!rowErrors.label}
                        helperText={hasEdits ? rowErrors.label : undefined}
                        required={hasEdits}
                      />
                      <Tooltip title="Détails"><IconButton size="small" color="primary" onClick={() => actions.openModal("detail", exam.medicalImagingId)}><Info size={18} /></IconButton></Tooltip>
                    </Box>
                  )
                })}
                {examens.length === 0 && newRows.length === 0 && (
                  <Box
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    py={6}
                  >
                    <Typography align="center" color="text.secondary" fontSize={16}>
                      Aucun examen demandé. Cliquez sur le bouton + pour
                      ajouter des examens.
                    </Typography>
                  </Box>
                )}
              </>
            )
            }
          </Paper>
          {/* Modal */}
      </TabPanel>
      {modalMode && (
        <MedicalImagingModal
          open={isModalOpen}
          onClose={actions.closeModal}
          mode={modalMode}
          id={selectedExamenId}
          consultationId={consultationId}
        />
      )}
    </Box>
  );
};

export default MedicalImagingComponent;
