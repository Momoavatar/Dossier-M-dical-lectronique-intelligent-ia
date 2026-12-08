import { useEffect, useState } from "react";
import api from "../../api/Axios";
import {
  Alert,
  Button,
  CircularProgress,
  Snackbar,
  Tooltip,
  Paper,
  Chip,
  Box,
  Typography,
  Stack,
  Switch,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef } from "@mui/x-data-grid";
import { Plus, Pencil, Info } from "lucide-react";
import QuestionModal from "../../components/settings-components/QuestionModal";
import { useAuth } from "../../components/AuthContext";

const QuestionSettings = () => {
  const { hasPermission } = useAuth();

  const columns: GridColDef[] = [
    { field: "questionId", headerName: "ID", width: 50 },
    { field: "label", headerName: "Nom", width: 200 },
    { field: "type", headerName: "Type", width: 120 },
     { field: "default", headerName: "Par défaut", width: 120, renderCell: (params) => (
      <Chip
        label={params.value ? "Oui" : "Non" }
        color={params.value ? "primary" : "default"}
      />
    ) 
    },
    {
      field: "isActive",
      headerName: "Status",
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value ? "Actif" : "Inactif"}
          color={params.value ? "success" : "error"}
        />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 220,
      sortable: false,
      renderCell: (params) => (
        <div className="flex gap-2 align-middle">
          {hasPermission("update_consultation") && (
            <Tooltip title="Modifier">
              <Button
                size="small"
                variant="text"
                color="warning"
                onClick={() => openModal("edit", params.row.questionId)}
              >
                <Pencil size={20} />
              </Button>
            </Tooltip>
          )}
          {hasPermission("view_consultation_details") && (
            <Tooltip title="Détail">
              <Button
                size="small"
                variant="text"
                color="info"
                onClick={() => openModal("detail", params.row.questionId)}
              >
                <Info size={20} />
              </Button>
            </Tooltip>
          )}
          {hasPermission("delete_consultation") && (
            <Tooltip title="Activer/Désactiver">
              <span>
                <Switch
                  checked={params.row.isActive}
                  onChange={() => switchControl(params.row.questionId)}
                />
              </span>
            </Tooltip>
          )}
        </div>
      ),
    },
  ];

  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalMode, setModalMode] = useState<
    "create" | "edit" | "detail" | "delete" | null
  >(null);
  const [modalQuestionId, setModalQuestionId] = useState<number | null>(null);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const paginationModel = { page: 0, pageSize: 5 };

  const openModal = (
    mode: "create" | "edit" | "detail" | "delete",
    id?: number
  ) => {
    setModalMode(mode);
    setModalQuestionId(id || null);
  };

  const handleClose = () => {
    setSnackbarMessage("");
    setError("");
  };

  const switchControl = async (id: number) => {
    openModal("delete", id);
  };

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await api.get("questionnaire/question?type=all");
      setQuestions(res.data);
    } catch {
      setError("Erreur lors du chargement des questions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  return (
    <Box>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        mb={3}
        justifyContent="flex-end"
      >
        {hasPermission("create_consultation") && (
          <Button
            startIcon={<Plus />}
            onClick={() => openModal("create")}
            variant="contained"
            color="primary"
            sx={{ borderRadius: 2, fontWeight: 500, minWidth: 180 }}
          >
            Ajouter une question
          </Button>
        )}
      </Stack>
      {loading ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight={120}
        >
          <CircularProgress color="primary" />
        </Box>
      ) : questions.length === 0 ? (
        <Typography
          align="center"
          color="text.secondary"
          py={4}
          fontSize={18}
        >
          Aucune question trouvée.
        </Typography>
      ) : (
        <Box mt={1}>
          <Paper>
            <DataGrid
              rows={questions}
              columns={columns}
              getRowId={(row) => row.questionId}
              initialState={{ pagination: { paginationModel } }}
              pageSizeOptions={[5, 10]}
              sx={{ border: 0 }}
              showToolbar
            />
          </Paper>
          <Snackbar
            open={!!snackbarMessage}
            onClose={handleClose}
            autoHideDuration={4000}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <Alert severity="success">{snackbarMessage}</Alert>
          </Snackbar>
          <Snackbar
            open={!!error}
            onClose={handleClose}
            autoHideDuration={6000}
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
          >
            <Alert severity="error">{error}</Alert>
          </Snackbar>
        </Box>
      )}
      {modalMode && (
        <QuestionModal
          open={!!modalMode}
          onClose={() => setModalMode(null)}
          mode={modalMode}
          id={modalQuestionId || undefined}
          onSuccess={() => {
            fetchQuestions();
            if (modalMode === "create")
              setSnackbarMessage("Question créée avec succès.");
            else if (modalMode === "edit")
              setSnackbarMessage("Question modifiée avec succès.");
            else if (modalMode === "delete")
              setSnackbarMessage("Statut de la question modifié avec succès.");
          }}
        />
      )}
    </Box>
  );
};

export default QuestionSettings;
