import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Alert,
  Box,
  Stack,
  Typography,
  Chip,
} from "@mui/material";
import { useState } from "react";
import api from "../../../api/Axios";
import type { Diagnostic } from "../../../service/MedicalInterface";

type Props = {
  open: boolean;
  onClose: () => void;
  mode: "detail" | "delete";
  id?: number;
  onSuccess?: () => void;
  diagnostic?: Diagnostic;
};

const DiagnosticModal = ({
  open,
  onClose,
  mode,
  id,
  onSuccess,
  diagnostic,
}: Props) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";

  const statusColorMap: Record<
    string,
    "default" | "primary" | "success" | "warning" | "error" | "info"
  > = {
    "En cours": "info",
    Guéri: "success",
    Chronique: "warning",
    Stable: "primary",
    Critique: "error",
    Rémission: "default",
    Autres: "default",
  };

  const handleDelete = async () => {
    if (!id) return;
    try {
      setLoading(true);
      await api.delete(`/diagnostic/${id}`);
      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError("Erreur lors de la suppression du diagnostic.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {isDetail ? "Détails du diagnostic" : "Supprimer le diagnostic"}
      </DialogTitle>

      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box display="flex" justifyContent="center" my={4}>
            <CircularProgress />
          </Box>
        ) : isDetail ? (
          <Box mt={2}>
            <Stack spacing={2}>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Code CMI:</Typography>
                <Typography>
                  {diagnostic?.disease?.codeCim11 ?? "N/D"}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Maladie :</Typography>
                <Typography>
                  {diagnostic?.disease?.name ?? "N/D"}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Description de la maladie :</Typography>
                <Typography>
                  {diagnostic?.disease?.description ?? "N/D"}
                </Typography>
              </Box>

              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Statut :</Typography>
                {diagnostic?.status ? (
                  <Chip
                    label={diagnostic.status}
                    color={statusColorMap[diagnostic.status] || "default"}
                    size="small"
                  />
                ) : (
                  <Typography>N/D</Typography>
                )}
              </Box>

              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Type :</Typography>
                {diagnostic?.type ? (
                  <Chip
                    label={diagnostic.type}
                    size="small"
                  />
                ) : (
                  <Typography>N/D</Typography>
                )}
              </Box>

              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Observation :</Typography>
                <Typography>
                  {diagnostic?.observation.trim() == '' ? "N/D": diagnostic?.observation.trim()}
                </Typography>
              </Box>

              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Date du diagnostic :</Typography>
                <Typography>
                  {diagnostic?.diagnosticDate
                    ? new Date(diagnostic.diagnosticDate).toLocaleDateString("fr-FR")
                    : "N/D"}
                </Typography>
              </Box>
            </Stack>
          </Box>
        ) : (
          <Alert severity="warning">
            Êtes-vous sûr de vouloir supprimer ce diagnostic du{" "}
            <strong>
              {diagnostic?.diagnosticDate
                ? new Date(diagnostic.diagnosticDate).toLocaleString("fr")
                : "N/D"}
            </strong>{" "}
            ? Cette action est irréversible.
          </Alert>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
        {isDelete && (
          <Button
            onClick={handleDelete}
            variant="contained"
            color="error"
            disabled={loading}
          >
            Supprimer
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default DiagnosticModal;
