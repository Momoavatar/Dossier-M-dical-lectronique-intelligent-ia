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
import ConstantTypeModal from "../../components/settings-components/ConstantTypeModal";
import { useAuth } from "../../components/AuthContext";

const ConstantTypeSettings = () => {
  const { hasPermission } = useAuth();

  const columns: GridColDef[] = [
    { field: "constantTypeId", headerName: "ID", width: 50 },
    { field: "name", headerName: "Nom", width: 200 },
    { field: "type", headerName: "Type", width: 120 },
    { field: "unit", headerName: "Unité", width: 100 },
    { field: "minValue", headerName: "Min", width: 80 },
    { field: "maxValue", headerName: "Max", width: 80 },
    { field: "isDefault", headerName: "Par défaut", width: 120, renderCell: (params) => (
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
                onClick={() => openModal("edit", params.row.constantTypeId)}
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
                onClick={() => openModal("detail", params.row.constantTypeId)}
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
                  onChange={() => switchControl(params.row.constantTypeId)}
                />
              </span>
            </Tooltip>
          )}
        </div>
      ),
    },
  ];

  const [constantTypes, setConstantTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalMode, setModalMode] = useState<
    "create" | "edit" | "detail" | "delete" | null
  >(null);
  const [modalConstantTypeId, setModalConstantTypeId] = useState<string | null>(null);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const paginationModel = { page: 0, pageSize: 5 };

  const openModal = (
    mode: "create" | "edit" | "detail" | "delete",
    id?: string
  ) => {
    setModalMode(mode);
    setModalConstantTypeId(id || null);
  };

  const handleClose = () => {
    setSnackbarMessage("");
    setError("");
  };

  const switchControl = async (id: string) => {
    openModal("delete", id);
  };

  const fetchConstantTypes = async () => {
    setLoading(true);
    try {
      const res = await api.get("constant/constant-type?type=all");
      setConstantTypes(res.data);
    } catch {
      setError("Erreur lors du chargement des types de constantes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConstantTypes();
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
            Ajouter un type de constante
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
      ) : constantTypes.length === 0 ? (
        <Typography
          align="center"
          color="text.secondary"
          py={4}
          fontSize={18}
        >
          Aucun type de constante trouvé.
        </Typography>
      ) : (
        <Box mt={1}>
          <Paper>
            <DataGrid
              rows={constantTypes}
              columns={columns}
              getRowId={(row) => row.constantTypeId}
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
        <ConstantTypeModal
          open={!!modalMode}
          onClose={() => setModalMode(null)}
          mode={modalMode}
          id={modalConstantTypeId || undefined}
          onSuccess={() => {
            fetchConstantTypes();
            if (modalMode === "create")
              setSnackbarMessage("Type de constante créé avec succès.");
            else if (modalMode === "edit")
              setSnackbarMessage("Type de constante modifié avec succès.");
            else if (modalMode === "delete")
              setSnackbarMessage("Statut du type de constante modifié avec succès.");
          }}
        />
      )}
    </Box>
  );
};

export default ConstantTypeSettings;
