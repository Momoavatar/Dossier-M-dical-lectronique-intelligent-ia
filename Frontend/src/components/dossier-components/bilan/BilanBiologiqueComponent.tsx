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
  IconButton,
  CircularProgress,
  Autocomplete,
  Chip,
} from "@mui/material";
import { Plus, Info, Trash, Trash2, CheckCircle, Printer } from "lucide-react";
import { useAuth } from "../../AuthContext";
import { useEffect } from "react";
import BiologicalAssessmentModal from "./BilanBiologiqueModal";
import { useBilan } from "../../../hooks/Bilan-hooks";
import BilanUpload from "./BilanUpload";
import DocumentCard from "../DocumentCard";
interface BilanBiologiqueProps {
  onRefetch: (message: string) => void;
  consultationId: number;
}

const BilanBiologiqueComponent = ({consultationId, onRefetch,}
  : BilanBiologiqueProps) => {
  const { hasPermission } = useAuth();
  const {bilan, document ,saving, selectedIds, newRows, modalMode, isModalOpen , PREDIFINED_TEST ,hasChanges, 
    error, loading, selecteBilanId ,actions, editedData} = useBilan({consultationId, handleSnackbar: onRefetch})

  useEffect(() => {
    actions.fetchBilan();
    actions.fetchDocument();
  }, [actions.fetchDocument, actions.fetchBilan]);

  return (
      <Box p={3}>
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
            <span role="img" aria-label="medical-history">
              🧬
            </span>
            Bilans Biologiques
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
                  {saving ? (
                    <CircularProgress size={20} />
                  ) : (
                    <CheckCircle size={20} />
                  )}
                </IconButton>
              </Tooltip>
            )}
            {hasPermission("view_consultation_details") && (
              <Tooltip title="Generer les fiches d'imageries">
                <IconButton
                  color="secondary"
                  onClick={() => actions.downloadAssesments(selectedIds)}
                  disabled={saving || selectedIds.length == 0}
                >
                  {saving ? (
                    <CircularProgress size={20} />
                  ) : (
                    <Printer size={20} />
                  )}
                </IconButton>
              </Tooltip>
            )}
            {hasPermission("delete_consultation") && (
              <Tooltip title="Supprimer les constantes sélectionnées">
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
                onClick={actions.fetchBilan}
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
              <BilanUpload
                consultationId={consultationId}
                onUploadSuccess={(_doc: any) => {
                  actions.fetchBilan();
                  onRefetch("Fichier uploadé avec succès");
                }}
              />
                <DocumentCard
                  documents={document}
                  onDownload={actions.downloadDocument}
                  onDeleteDocument={actions.deleteDocument}
                />

              <Box
                display="grid"
                gridTemplateColumns="50px 200px 1fr 80px"
                gap={1}
                p={1}
                bgcolor="#f1f5f9"
                borderRadius={1}
                fontWeight={700}
              >
                <Checkbox
                  checked={
                    selectedIds.length === bilan.length && bilan.length > 0
                  }
                  indeterminate={
                    selectedIds.length > 0 && selectedIds.length < bilan.length
                  }
                  onChange={actions.toggleSelectAll}
                />
                <Typography>Date</Typography>
                <Typography>Test Demandés</Typography>
                <Typography>Actions</Typography>
              </Box>
              {/* new line */}
              {newRows.map((row) => {
                return (
                  <Box
                    key={row.temporaryId}
                    display="grid"
                    gridTemplateColumns="50px 200px 1fr 80px"
                    gap={1}
                    p={1}
                    mb={1}
                    bgcolor="#e8f5e9"
                    borderRadius={1}
                    alignItems="center"
                  >
                    <Box />
                    <TextField
                      size="medium"
                      value={row.date}
                      disabled
                      fullWidth
                    />
                    <Autocomplete
                      multiple
                      options={PREDIFINED_TEST}
                      value={row.test || []}
                      onChange={(_, newValue: string[]) =>
                        actions.updateNewRow(row.temporaryId, "test", newValue)
                      }
                      renderValue={(
                        value: readonly string[],
                        getTagProps: any
                      ) =>
                        value.map((option: string, index: number) => (
                          <Chip
                            key={option}
                            variant="filled"
                            size="medium"
                            label={option}
                            sx={{
                              backgroundColor: '#e3f2fd',
                              color: '#1565c0',
                              fontWeight: 500,
                              border: '1px solid #bbdefb',
                              '&:hover': {
                                backgroundColor: '#bbdefb',
                                transform: 'translateY(-1px)',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                              },
                              transition: 'all 0.2s ease-in-out',
                              margin: '2px',
                              '& .MuiChip-deleteIcon': {
                                color: '#1565c0',
                                '&:hover': {
                                  color: '#d32f2f',
                                }
                              }
                            }}
                            {...getTagProps({ index })}
                          />
                        ))
                      }
                      renderInput={(params: any) => (
                        <TextField
                          {...params}
                          label="Tests Biologiques *"
                          placeholder="Sélectionner ou ajouter un test"
                          size="medium"
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#1976d2',
                              },
                              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: '#1976d2',
                                borderWidth: 2,
                              },
                            },
                            '& .MuiInputLabel-root': {
                              color: '#666',
                              '&.Mui-focused': {
                                color: '#1976d2',
                              },
                            },
                          }}
                        />
                      )}
                    />
                    <Box display="flex" justifyContent="center">
                      <Tooltip title="Supprimer">
                        <IconButton
                          size="medium"
                          color="error"
                          onClick={() => actions.removeNewRow(row.temporaryId)}
                        >
                          <Trash size={18} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                );
              })}
              {/* Display existing bilan rows */}
              {bilan.map((assessment) => {
                const rowEdits = editedData[assessment.assessmentId!] || {};
                return (
                  <Box
                    key={assessment.assessmentId}
                    display="grid"
                    gridTemplateColumns="50px 200px 1fr 120px"
                    gap={1}
                    p={1}
                    mb={1}
                    bgcolor="#fff"
                    borderRadius={1}
                    alignItems="center"
                    border="1px solid #e0e0e0"
                  >
                    <Checkbox
                      checked={selectedIds.includes(assessment.assessmentId!)}
                      onChange={() =>
                        actions.setSelectedIds((prev) =>
                          prev.includes(assessment.assessmentId!)
                            ? prev.filter((id) => id !== assessment.assessmentId)
                            : [...prev, assessment.assessmentId!]
                        )
                      }
                    />
                    <TextField
                      size="medium"
                      value={assessment.createdAt
                        ? new Date(assessment.createdAt).toLocaleDateString()
                        : "N/A"}
                      disabled
                      fullWidth
                    />
                    {hasPermission("update_consultation") ? (
                      <Autocomplete
                        multiple
                        options={PREDIFINED_TEST}
                        value={(rowEdits.test as string[] | undefined) ?? (assessment.test || [])}
                        onChange={(_, newValue: string[]) =>
                          actions.updateExistingRow(
                            assessment.assessmentId!,
                            "test",
                            newValue
                          )
                        }
                        renderValue={(
                          value: readonly string[],
                          getTagProps: any
                        ) =>
                          value.map((option: string, index: number) => (
                            <Chip
                              key={option}
                              variant="filled"
                              size="medium"
                              label={option}
                              sx={{
                                backgroundColor: '#e8f5e9',
                                color: '#2e7d32',
                                fontWeight: 500,
                                border: '1px solid #c8e6c9',
                                '&:hover': {
                                  backgroundColor: '#c8e6c9',
                                  transform: 'translateY(-1px)',
                                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                },
                                transition: 'all 0.2s ease-in-out',
                                margin: '2px',
                                '& .MuiChip-deleteIcon': {
                                  color: '#2e7d32',
                                  '&:hover': {
                                    color: '#d32f2f',
                                  }
                                }
                              }}
                              {...getTagProps({ index })}
                            />
                          ))
                        }
                        renderInput={(params: any) => (
                          <TextField
                            {...params}
                            label="Tests Biologiques"
                            placeholder="Sélectionner ou ajouter un test"
                            size="medium"
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: 2,
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                  borderColor: '#1976d2',
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                  borderColor: '#1976d2',
                                  borderWidth: 2,
                                },
                              },
                              '& .MuiInputLabel-root': {
                                color: '#666',
                                '&.Mui-focused': {
                                  color: '#1976d2',
                                },
                              },
                            }}
                          />
                        )}
                      />
                    ) : (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {assessment.test && assessment.test.length > 0 ? (
                          assessment.test.map((test: string, index: number) => (
                            <Chip
                              key={index}
                              variant="outlined"
                              size="medium"
                              label={test}
                              sx={{
                                backgroundColor: '#f3e5f5',
                                color: '#7b1fa2',
                                borderColor: '#ce93d8',
                                fontWeight: 500,
                                fontSize: '0.75rem',
                              }}
                            />
                          ))
                        ) : (
                          <Typography color="text.secondary" variant="body2" sx={{ fontStyle: 'italic' }}>
                            Aucun test sélectionné
                          </Typography>
                        )}
                      </Box>
                    )}
                    <Box display="flex" justifyContent="center" gap={1}>
                      <Tooltip title="Détails">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() =>
                            actions.openModal("detail", assessment.assessmentId)
                          }
                        >
                          <Info size={18} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                );
              })}
              {bilan.length === 0 && newRows.length === 0 && (
                <Box
                  display="flex"
                  flexDirection="column"
                  alignItems="center"
                  py={6}
                >
                  <Typography align="center" color="text.secondary" fontSize={16}>
                    Aucun bilan biologique disponible. Cliquez sur le bouton + pour
                    ajouter des bilans.
                  </Typography>
                </Box>
              )}
            </>
          )}
        </Paper>
        {/* Modal */}
        {modalMode && (
          <BiologicalAssessmentModal
            open={isModalOpen}
            onClose={actions.closeModal}
            mode={modalMode}
            id={selecteBilanId}
            consultationId={consultationId}
          />
        )}
      </Box>
  );
};

export default BilanBiologiqueComponent;
