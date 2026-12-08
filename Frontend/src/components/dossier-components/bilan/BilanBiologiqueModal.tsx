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
import { useEffect, useState } from "react";
import api from "../../../api/Axios";
import type { BilanBiologique } from "../../../service/MedicalInterface";

type Props = {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  onSuccess?: () => void;
  consultationId?: number;
};

const BiologicalAssessmentModal = ({
  open,
  onClose,
  mode,
  id,
  consultationId,
}: Props) => {
  const [form, setForm] = useState<Partial<BilanBiologique>>({
    clinicalIntelligence: "",
    test: [],
    consultationId,
  });
  const [consultationIntelligence, setConsultationIntelligence] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isDetail = mode === "detail";

  const fetchAssessment = async () => {
    if (id && (mode === "edit" || mode === "detail" || mode === "delete")) {
      setLoading(true);
      try {
        const res = await api.get(`/biological-assessments/${id}`);
        setForm(res.data);
      } catch (err) {
        setError("Erreur lors du chargement du bilan biologique.");
      } finally {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!open) return;

    if (mode === "create") {
      setForm({
        clinicalIntelligence: "",
        test: [],
        consultationId,
      });
    } else if (mode === "edit" || mode === "detail" || mode === "delete") {
      fetchAssessment();
    }

    setError("");
  }, [open, mode, consultationId]);

  const fetchConsultationIntelligence = async () => {
    if (!consultationId) return;
    try {
      const res = await api.get(`/consultation/${consultationId}`);
      setConsultationIntelligence(res.data?.clinicalIntelligence || "");
    } catch (err) {
      console.error("Erreur lors du chargement du renseignement clinique :", err);
    }
  };

  useEffect(() => {
    if (!open) return;

    if (mode === "create") {
      setForm({
        clinicalIntelligence: "",
        test: [],
        consultationId,
      });
    } else if (mode === "edit" || mode === "detail" || mode === "delete") {
      fetchAssessment();
    }

    fetchConsultationIntelligence();

    setError("");
  }, [open, mode, consultationId]);



  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "detail" && "Détails du Bilan Biologique"}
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
                <Typography fontWeight={600}>
                  Hypotheses Diagnostiques :
                </Typography>
                <Typography>{form.clinicalIntelligence || consultationIntelligence || "N/D"}</Typography>
              </Box>
              <Box display="flex" flexDirection="column">
                <Typography fontWeight={600}>Tests :</Typography>
                <Box display="flex" flexWrap="wrap" gap={1}>
                  {form.test?.length
                    ? form.test.map((t, idx) => <Chip key={idx} label={t} />)
                    : "N/D"}
                </Box>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Créé le :</Typography>
                <Typography>
                  {form.createdAt
                    ? new Date(form.createdAt).toLocaleString("fr")
                    : "N/D"}
                </Typography>
              </Box>
            </Stack>
          </Box>
        ) : (
          <Alert severity="warning">
            Êtes-vous sûr de vouloir supprimer ce bilan biologique ? Cette
            action est irréversible.
          </Alert>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
      </DialogActions>
    </Dialog>
  );
};

export default BiologicalAssessmentModal;
