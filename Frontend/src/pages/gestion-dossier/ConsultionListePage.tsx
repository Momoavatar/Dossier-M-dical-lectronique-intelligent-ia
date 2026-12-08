import Layout from "../../components/Layout";
import {
  Box,
  Typography,
  Button,
  Tooltip,
  Alert,
  CircularProgress,
} from "@mui/material";
import { Cross, Eye, Pencil, Info, Printer } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../api/Axios";
import ConsultationModal from "../../components/dossier-components/consultation/ConsultationModal";
import { useState, useCallback, useEffect } from "react";
import type { Consultation } from "../../service/MedicalInterface";
import type { GridColDef } from "@mui/x-data-grid";
import { DataGrid } from "@mui/x-data-grid";
import { useAuth } from "../../components/AuthContext";

export default function ConsultationListPage() {
  const { hasPermission } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<
    "edit" | "detail" | null
  >(null);
  const [selectedConsultationId, setSelectedConsultationId] = useState<
    number | undefined
  >(undefined);
  const [consultation, setConsultation] = useState<Consultation[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const openModal = (mode: "edit" | "detail", id?: number) => {
    setModalMode(mode);
    setSelectedConsultationId(id);
    setIsModalOpen(true);
  };

  const fetchConsultation = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/consultation`);
      // Transform consultations to flatten employee data
      const formatted = res.data.consultations.map((c: any) => ({
        ...c,
        employeefirstname: c.employee?.employeefirstname || "",
        employeename: c.employee?.employeename || "",
        employeeemail: c.employee?.email || "",
      }));

      setConsultation(formatted);
    } catch (error) {
      setError("Erreur lors du chargement des consultations");
    } finally {
      setLoading(false);
    }
  }, []);

  const downloadFiche = async (id: number) => {
    try {
      // Make the GET request, specifying the response should be treated as a 'blob'
      setLoading(true);
      const response = await api.get(`/consultation/${id}/pdf`, {
        responseType: "blob",
      });

      const pdfBlob = new Blob([response.data], { type: "application/pdf" });

      const blobUrl = URL.createObjectURL(pdfBlob);

      window.open(blobUrl, "_blank");

      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 10000);
    } catch (error) {
      console.error("Error downloading the PDF file:", error);
    }finally{
      setLoading(false);
    }
  };
  const consultationsColumns: GridColDef[] = [
    {
      field: "consultationDate",
      headerName: "Date",
      width: 160,
      type: "string",
      valueGetter: (value) => (value ? new Date(value).toDateString() : null),
    },
    {field: "reference", headerName: "Reference", width: 120, flex: 1},
    {
      field: "employeefirstname",
      headerName: "Prenom Patient",
      width: 100,
      flex: 1,
    },
    {
      field: "employeename",
      headerName: "Nom Patient",
      width: 100,
      flex: 1,
    },
    {
      field: "employeeemail",
      headerName: "Email Patient",
      width: 100,
      flex: 1,
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 300,
      sortable: false,
      renderCell: (params) => (
        <div className="flex gap-2 align-middle">
          {hasPermission("update_consultation") && (
            <div>
              <Tooltip title="Voir Plus">
                <Button
                  size="small"
                  variant="text"
                  color="primary"
                  onClick={() => {
                    navigate(
                      `/user/dossier/consultation/${params.row.consultationId}`
                    );
                  }}
                >
                  <Eye size={20} />
                </Button>
              </Tooltip>
            </div>
          )}
          {hasPermission("update_consultation") && (
            <div>
              <Tooltip title="Modifier">
                <Button
                  size="small"
                  variant="text"
                  color="warning"
                  onClick={() => {
                    openModal("edit", params.row.consultationId);
                  }}
                >
                  <Pencil size={20} />
                </Button>
              </Tooltip>
            </div>
          )}
          {hasPermission("view_consultation_details") && (
            <div>
              <Tooltip title="Detail">
                <Button
                  size="small"
                  variant="text"
                  color="info"
                  onClick={() => {
                    openModal("detail", params.row.consultationId);
                  }}
                >
                  <Info size={20} />
                </Button>
              </Tooltip>
            </div>
          )}
          {hasPermission("view_consultation_details") && (
            <div>
              <Tooltip title="Telecharger">
                <Button
                  size="small"
                  variant="text"
                  color="secondary"
                  onClick={() => {
                    downloadFiche(params.row.consultationId);
                  }}
                >
                  <Printer size={20} />
                </Button>
              </Tooltip>
            </div>
          )}
        </div>
      ),
    },
  ];

  useEffect(() => {
    fetchConsultation();
  }, []);
  return (
      <Layout>
        <Box>
          <Box
            sx={{
              background: "#f6f8fa",
              minHeight: "100vh",
              py: 4,
              borderRadius: 3,
            }}
          >
            <Box display="flex" alignItems="center" gap={2} mb={3} p={2}>
              <Cross size={32} color="#1976d2" />
              <Typography variant="h4" fontWeight={700} color="primary.main">
                Liste des consultations
              </Typography>
            </Box>
            <Box p={2}>
              {error ? (
                <Alert severity="error" sx={{ m: 2 }}>
                  {error}
                  <Button
                    onClick={fetchConsultation}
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
                  p={3}
                >
                  <CircularProgress/>
                </Box>
              ) : consultation && consultation.length > 0 ? (
                <DataGrid
                  rows={consultation ?? []}
                  columns={consultationsColumns}
                  getRowId={(row) => row.consultationId}
                  pageSizeOptions={[5, 10, 25]}
                  showToolbar= {true}
                  initialState={{
                    pagination: {
                      paginationModel: { page: 0, pageSize: 5 },
                    },
                    sorting: {
                      sortModel: [{ field: "consultationDate", sort: "desc" }],
                    },
                  }}
                  disableRowSelectionOnClick
                  autoHeight
                  density="compact"
                  sx={{
                    background: "#fff",
                    borderRadius: 2,
                    border: "none",
                    boxShadow: 0,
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
                <Typography
                  align="center"
                  color="text.secondary"
                  py={4}
                  fontSize={18}
                >
                  Aucune consultation trouvée
                </Typography>
              )}
            </Box>
            <ConsultationModal
              open={isModalOpen}
              onClose={() => {
                setIsModalOpen(false);
                setModalMode(null);
                setSelectedConsultationId(undefined);
              }}
              mode={modalMode!}
              id={selectedConsultationId}
              onSuccess={() => {
                fetchConsultation();
              }}
            />
          </Box>
        </Box>
      </Layout>
  );
}
