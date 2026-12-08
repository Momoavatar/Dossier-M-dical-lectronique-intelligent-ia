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
  Select,
  MenuItem,
} from "@mui/material";
import { Plus, CheckCircle , Info, Trash2 } from "lucide-react";
import { useAuth } from "../../AuthContext";
import { useState, useEffect, useCallback } from "react";
import AntecedentsModal from "./AntecedentsModal";
import { useAntecedent } from "../../../hooks/Antecedent-hooks";

interface MedicalHistoryProps {
  onRefetch: (message: string) => void;
  id: number;
}

const AntecedentsComponent = ({ id, onRefetch }: MedicalHistoryProps) => {
  const { hasPermission } = useAuth();
  const {antecedents,loading, error, saving, newRows, selectedIds, editedData, actions} = useAntecedent({id, onRefetch});

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"detail" | "delete" | null>(null);
  const [selectedAntecedentId, setSelectedAntecedentId] = useState<number | undefined>(undefined);

  const openModal = (mode: "detail" | "delete", antecedentId?: number) => {
    setModalMode(mode);
    setSelectedAntecedentId(antecedentId);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalMode(null);
    setSelectedAntecedentId(undefined);
  };


  useEffect(() => {
    actions.fetchAntecedents();
  }, [actions.fetchAntecedents]);

  const handleModalSuccess = useCallback(() => {
    actions.fetchAntecedents();
    let message = "";
    if (modalMode === "delete") message = "Antécédent supprimé avec succès.";

    onRefetch(message); 
    closeModal();
  }, [actions.fetchAntecedents, onRefetch, modalMode]);

  

  const hasChanges = newRows.length > 0 || Object.keys(editedData).length > 0;  
  return (
    <Box p={3}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h5" fontWeight={700} color="primary.main" display="flex" alignItems="center" gap={1}>
          📖 Antécédents Médicaux
          </Typography>
          <Box display="flex" gap={1}>
            {hasPermission("create_consultation") && (
              <Tooltip title="Ajouter une ligne">
                <IconButton color="primary" onClick={actions.addNewRow}>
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

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Paper sx={{ p: 2, borderRadius: 2, border: "1px solid #e0e0e0" }}>
          {loading ? (
            <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
          ) : (
            <>
              {/* Table Header */}
              <Box display="grid" gridTemplateColumns="50px 120px 1fr 1fr 1fr 1fr 80px" gap={1} p={1} bgcolor="#f1f5f9" borderRadius={1} fontWeight={700}>
                <Checkbox checked={selectedIds.length === antecedents.length && antecedents.length > 0} indeterminate={selectedIds.length > 0 && selectedIds.length < antecedents.length} onChange={actions.toggleSelectAll} />
                <Typography>Date</Typography>
                <Typography>Type</Typography>
                <Typography>Nom</Typography>
                <Typography>Description</Typography>
                <Typography>Traitements</Typography>
                <Typography>Actions</Typography>
              </Box>

              {/* Nouvelles lignes */}
              {newRows.map(row => (
                <Box key={row.tempId} display="grid" gridTemplateColumns="50px 120px 1fr 1fr 1fr 1fr 80px" gap={1} p={1} mb={1} bgcolor="#e8f5e9" borderRadius={1} alignItems="center">
                  <Box />
                  <TextField type="date" size="small" value={row.dateAntecedents} onChange={(e) => actions.updateNewRow(row.tempId, "dateAntecedents", e.target.value)} fullWidth />
                  <Select
                    size="small"
                    value={row.type}
                    onChange={(e) => actions.updateNewRow(row.tempId, "type", e.target.value)}
                    fullWidth
                  >
                    <MenuItem value="">-- Choisir --</MenuItem>
                    <MenuItem value="CHIRURGICAL">CHIRURGICAL</MenuItem>
                    <MenuItem value="MEDICAL">MEDICAL</MenuItem>
                    <MenuItem value="FAMILIAL">FAMILIAL</MenuItem>
                    <MenuItem value="OBSTETRICAL">OBSTETRICAL</MenuItem>
                    <MenuItem value="TOXIQUE">TOXIQUE</MenuItem>
                    <MenuItem value="ALLERGIES">ALLERGIES</MenuItem>
                    <MenuItem value="AUTRES">AUTRES</MenuItem>
                  </Select>                  
                  <TextField size="small" value={row.name} onChange={(e) => actions.updateNewRow(row.tempId, "name", e.target.value)} fullWidth />
                  <TextField size="small" value={row.description} onChange={(e) => actions.updateNewRow(row.tempId, "description", e.target.value)} fullWidth />
                  <TextField size="small" value={row.treatments} onChange={(e) => actions.updateNewRow(row.tempId, "treatments", e.target.value)} fullWidth />
                  <IconButton size="small" color="error" onClick={() => actions.removeNewRow(row.tempId)}><Trash2 size={18} /></IconButton>
                </Box>
              ))}

              {/* Lignes existantes */}
              {antecedents.map(antecedent => {
                const isSelected = selectedIds.includes(antecedent.medicalHistoryId!);
                const editedValues = editedData[antecedent.medicalHistoryId!] || {};

                return (
                  <Box key={antecedent.medicalHistoryId} display="grid" gridTemplateColumns="50px 120px 1fr 1fr 1fr 1fr 80px" gap={1} p={1} mb={1} bgcolor={isSelected ? "#e3f2fd" : "#fff"} borderRadius={1} alignItems="center">
                    <Checkbox checked={isSelected} onChange={() => actions.toggleSelection(antecedent.medicalHistoryId!)} />
                    <TextField
                      type="date"
                      size="small"
                      value={
                        editedValues.dateAntecedents ??
                        (antecedent.dateAntecedents
                          ? new Date(antecedent.dateAntecedents).toISOString().split("T")[0]
                          : "")
                      }
                      onChange={(e) =>
                        actions.updateExistingRow(antecedent.medicalHistoryId!, "dateAntecedents", e.target.value)
                      }
                      fullWidth
                    />
                    <Select
                      size="small"
                      value={editedValues.type ?? antecedent.type}
                      onChange={(e) => actions.updateExistingRow(antecedent.medicalHistoryId!, "type", e.target.value)}
                      fullWidth
                    >
                      <MenuItem value="">-- Choisir --</MenuItem>
                      <MenuItem value="CHIRURGICAL">CHIRURGICAL</MenuItem>
                      <MenuItem value="MEDICAL">MEDICAL</MenuItem>
                      <MenuItem value="FAMILIAL">FAMILIAL</MenuItem>
                      <MenuItem value="OBSTETRICAL">OBSTETRICAL</MenuItem>
                      <MenuItem value="TOXIQUE">TOXIQUE</MenuItem>
                      <MenuItem value="ALLERGIES">ALLERGIES</MenuItem>
                      <MenuItem value="AUTRES">AUTRES</MenuItem>
                    </Select>
                    <TextField size="small" value={editedValues.name ?? antecedent.name} onChange={e => actions.updateExistingRow(antecedent.medicalHistoryId!, "name", e.target.value)} fullWidth />
                    <TextField size="small" value={editedValues.description ?? antecedent.description} onChange={e => actions.updateExistingRow(antecedent.medicalHistoryId!, "description", e.target.value)} fullWidth />
                    <TextField size="small" value={editedValues.treatments ?? antecedent.treatments} onChange={e => actions.updateExistingRow(antecedent.medicalHistoryId!, "treatments", e.target.value)} fullWidth />
                    <Box display="flex" gap={1}>
                      <Tooltip title="Détails"><IconButton size="small" color="primary" onClick={() => openModal("detail", antecedent.medicalHistoryId)}><Info size={18} /></IconButton></Tooltip>
                    </Box>
                  </Box>
                );
              })}
              {antecedents.length === 0 && newRows.length === 0 && (
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                py={6}
              >
                <Typography align="center" color="text.secondary" fontSize={16}>
                  Aucun antecedent. Cliquez sur le bouton + pour
                  ajouter des antecedents.
                </Typography>
              </Box>
            )}
            </>
          )}
        </Paper>

      {/* Modal */}
      {isModalOpen && modalMode && (
        <AntecedentsModal
          open={isModalOpen}
          mode={modalMode}
          id={selectedAntecedentId}
          onClose={closeModal}
          onSuccess={handleModalSuccess}
        />
      )}
    </Box>
  );
};

export default AntecedentsComponent;