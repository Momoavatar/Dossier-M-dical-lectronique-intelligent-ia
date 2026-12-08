import {
  Typography,
  Button,
  Tooltip,
  Divider,
  Box,
  Paper,
  Alert,
  Chip,
  CircularProgress,
} from "@mui/material";
import { Plus, Pencil, Info, Trash, Download } from "lucide-react";
import { DataGrid } from "@mui/x-data-grid";
import { useAuth } from "../../AuthContext";
import { useState, useEffect, useCallback } from "react";
import OrientationModal from "./OrientationModal";
import type { Orientation } from "../../../service/MedicalInterface";
import type { GridColDef } from "@mui/x-data-grid";
import api from "../../../api/Axios";

interface OrientationProps {
  onRefetch: (message: string) => void;
  consultationId: number;
}

const OrientationComponent = ({ consultationId, onRefetch }: OrientationProps) => {
  const { hasPermission } = useAuth();
  const [orientations, setOrientations] = useState<Orientation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "detail" | "delete" | null>(null);
  const [selectedOrientationId, setSelectedOrientationId] = useState<number | undefined>(undefined);

  const openModal = (mode: "create" | "edit" | "detail" | "delete", orientationId?: number) => {
    setModalMode(mode);
    setSelectedOrientationId(orientationId);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalMode(null);
    setSelectedOrientationId(undefined);
  };

  const fetchOrientations = useCallback(async () => {
    if (!consultationId) {
      setError("ID de consultation manquant");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await api.get(`/orientation/consultation/${consultationId}`);
      setOrientations(res.data || []);
    } catch (err: any) {
      console.error("Erreur lors du chargement des orientations:", err);

      if (err.response?.status === 404) {
        setError("Consultation introuvable");
      } else if (err.response?.status === 403) {
        setError("Accès non autorisé");
      } else {
        setError("Erreur lors du chargement des orientations");
      }
    } finally {
      setLoading(false);
    }
  }, [consultationId]);

  const downloadOrientation = async (orientationId: number) => {
    try {
      const response = await api.get(`/orientation/${orientationId}/pdf`, {
        responseType: "blob",
      });

      const pdfBlob = new Blob([response.data], { type: "application/pdf" });
      const blobUrl = URL.createObjectURL(pdfBlob);
      window.open(blobUrl, "_blank");

      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    } catch (error) {
      console.error("Erreur lors du téléchargement du PDF:", error);
    }
  };

  useEffect(() => {
    fetchOrientations();
  }, [fetchOrientations]);

  const handleModalSuccess = useCallback(() => {
    fetchOrientations();
    let message = "";
    if (modalMode === "create") message = "Orientation créée avec succès.";
    else if (modalMode === "edit") message = "Orientation modifiée avec succès.";
    else if (modalMode === "delete") message = "Orientation supprimée avec succès.";

    onRefetch(message);
    closeModal();
  }, [fetchOrientations, onRefetch, modalMode]);

  const columns: GridColDef[] = [
    {
      field: "orientationDate",
      headerName: "Date",
      width: 120,
      renderCell: (params) => (
        <span>{new Date(params.value).toLocaleDateString()}</span>
      ),
    },
    { field: "type", headerName: "Type", width: 130 },
    { field: "referenceStructure", headerName: "Structure", width: 180 },
    { field: "recipient", headerName: "Destinataire", width: 180 },
    { field: "reason", headerName: "Motif", flex: 1 },
    {
      field: "isSigned",
      headerName: "Statut",
      width: 100,
      renderCell: (params) => (
        <Chip
          label={params.value ? "Signé" : "Non signé"}
          color={params.value ? "success" : "warning"}
          size="small"
          variant="outlined"
        />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 300,
      sortable: false,
      renderCell: (params) => (
        <div className="flex gap-2 align-middle">
          {hasPermission("view_consultation_details") && (
            <Tooltip title="Détails">
              <Button
                size="small"
                variant="text"
                color="primary"
                onClick={() => openModal("detail", params.row.orientationId)}
              >
                <Info size={20} />
              </Button>
            </Tooltip>
          )}
          {hasPermission("update_consultation") && (
            <Tooltip title="Modifier">
              <Button
                size="small"
                variant="text"
                color="warning"
                onClick={() => openModal("edit", params.row.orientationId)}
              >
                <Pencil size={20} />
              </Button>
            </Tooltip>
          )}
          {hasPermission("delete_consultation") && (
            <Tooltip title="Supprimer">
              <Button
                size="small"
                variant="text"
                color="error"
                onClick={() => openModal("delete", params.row.orientationId)}
              >
                <Trash size={20} />
              </Button>
            </Tooltip>
          )}
          {hasPermission("view_consultation_details") && (
            <Tooltip title="Télécharger PDF">
              <Button
                size="small"
                variant="text"
                color="secondary"
                onClick={() => downloadOrientation(params.row.orientationId)}
              >
                <Download size={20} />
              </Button>
            </Tooltip>
          )}
        </div>
      ),
    },
  ];

  return (
      <Box p={3}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Typography variant="h5" fontWeight={700} color="primary.main" display="flex" alignItems="center" gap={1}>
            <span role="img" aria-label="orientation">🏥</span> consultations spécialisées
          </Typography>
          {hasPermission("create_consultation") && (
            <Button
              startIcon={<Plus size={22} />}
              color="primary"
              variant="contained"
              sx={{ borderRadius: 2, boxShadow: 1, fontWeight: 600 }}
              onClick={() => openModal("create")}
              disabled={!consultationId}
            >
              Créer une orientation
            </Button>
          )}
        </Box>

        <Divider sx={{ mb: 2 }} />

        <Paper elevation={0} sx={{ p: 0, background: "#fff", borderRadius: 2, border: "1px solid #e0e0e0" }}>
          {error ? (
            <Alert severity="error" sx={{ m: 2 }}>
              {error}
              <Button onClick={fetchOrientations} sx={{ ml: 2 }} variant="outlined" size="small">
                Réessayer
              </Button>
            </Alert>
          ) : loading ? (
            <Box display="flex" justifyContent="center" alignItems="center" py={4}>
              <CircularProgress/>
            </Box>
          ) : orientations.length > 0 ? (
            <DataGrid
              rows={orientations}
              columns={columns}
              getRowId={(row) => row.orientationId}
              pageSizeOptions={[5, 10, 25]}
              initialState={{
                pagination: {
                  paginationModel: { page: 0, pageSize: 5 },
                },
                sorting: {
                  sortModel: [{ field: "orientationDate", sort: "desc" }],
                },
              }}
              disableRowSelectionOnClick
              autoHeight
              density="compact"
              sx={{
                background: "#fff",
                borderRadius: 2,
                border: "none",
                "& .MuiDataGrid-row:nth-of-type(even)": {
                  backgroundColor: "#f9fafb",
                },
                "& .MuiDataGrid-row:hover": {
                  backgroundColor: "#e3f2fd",
                },
                "& .MuiDataGrid-columnHeaders": {
                  background: "#f1f5f9",
                  fontWeight: 700,
                  fontSize: "1rem",
                },
                "& .MuiDataGrid-cell": {
                  fontSize: "0.98rem",
                },
              }}
            />
          ) : (
            <Box display="flex" flexDirection="column" alignItems="center" py={4}>
              <Typography align="center" color="text.secondary" fontSize={18} mb={2}>
                Aucune orientation médicale trouvée
              </Typography>
            </Box>
          )}
        </Paper>

        {modalMode && (
          <OrientationModal
            open={isModalOpen}
            onClose={closeModal}
            mode={modalMode}
            id={selectedOrientationId}
            consultationId={consultationId}
            onSuccess={handleModalSuccess}
          />
        )}
      </Box>
  );
};

export default OrientationComponent;
