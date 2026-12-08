import {
  Typography,
  Button,
  Tooltip,
  Divider,
  Box,
  Paper,
  Alert,
  CircularProgress
} from "@mui/material";
import { Plus, Pencil, Info, Eye, Printer } from "lucide-react";
import { DataGrid } from "@mui/x-data-grid";
import { useAuth } from "../../AuthContext";
import { useCallback, useEffect, useState } from "react";
import ConsultationModal from "./ConsultationModal";
import api from "../../../api/Axios";
import type { GridColDef } from "@mui/x-data-grid";
import { type Consultation } from "../../../service/MedicalInterface";
import { useNavigate } from "react-router-dom";

interface ConsultationProps {
  onRefetch: () => void;
  patientNumberId: number;
}

const ConsultationComponent = ({
  patientNumberId,
  onRefetch,
}: ConsultationProps) => {
  const { hasPermission } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"edit" | "detail" | null>(null);
  const [selectedConsultationId, setSelectedConsultationId] = useState<number | undefined>(undefined);
  const [consultation, setConsultation] = useState<Consultation[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const openModal = (mode:"edit" | "detail", id?: number) => {
    setModalMode(mode);
    setSelectedConsultationId(id);
    setIsModalOpen(true);
  };

  const handleCreateConsultation = useCallback(async ()=> {
    try{
      setLoading(true);
      const bodyToSend = {
        isSigned: false,
        patientNumberId: patientNumberId,
        consultationDate: new Date().toISOString()
      }
      const res = await api.post(`/consultation`, bodyToSend);
      const consultation = res.data;
      navigate(`/user/dossier/consultation/${consultation.consultationId}`);
    }catch(error){
      setError("Erreur lors de la creation de la consultation");
    }finally{
      setLoading(false);
    }
  }, [patientNumberId])

  const fetchConsultation = useCallback(async () => {
    try {
      if (!patientNumberId) {
        setError("No PatientNumberId id privided");
      }
      setLoading(true)
      const res = await api.get(`/consultation/patient/${patientNumberId}`);
      setConsultation(res.data);
    } catch (error) {
      setError("Erreur lors du chargement des consultations");
    }finally{
      setLoading(false)
    }
  }, [patientNumberId]);

  const downloadFiche = async (id: number) => {
    try {
      // Make the GET request, specifying the response should be treated as a 'blob'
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
    }
  };

  const consultationsColumns: GridColDef[] = [
    {
      field: "consultationDate",
      headerName: "Date",
      width: 170,
      type: "string",
      valueGetter: (value) => (value ? new Date(value).toDateString() : null),
    },
    { field: "reference", headerName: "Reference", width: 100, flex: 1 },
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
  }, [patientNumberId]);

  return (
      <Box p={3}>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          mb={2}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <Typography
              variant="h5"
              fontWeight={700}
              color="primary.main"
              display="flex"
              alignItems="center"
              gap={1}
            >
              <span role="img" aria-label="stethoscope">
                🩺
              </span>{" "}
              Consultations
            </Typography>
          </Box>
          {hasPermission("create_consultation") && (
            <Button
              startIcon={<Plus size={22} />}
              color="primary"
              variant="contained"
              sx={{ borderRadius: 2, boxShadow: 1, fontWeight: 600 }}
              onClick={handleCreateConsultation}
            >
              Ajouter une consultation
            </Button>
          )}
        </Box>
        <Divider sx={{ mb: 2 }} />
        <Paper
          elevation={0}
          sx={{
            p: 0,
            background: "#fff",
            borderRadius: 2,
            boxShadow: 0,
            border: "1px solid #e0e0e0",
          }}
        >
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
              py={4}
            >
              <CircularProgress/>
            </Box>
          ) : consultation && consultation.length > 0 ? (
            <DataGrid
              rows={consultation ?? []}
              columns={consultationsColumns}
              getRowId={(row) => row.consultationId}
              pageSizeOptions={[5, 10, 25]}
              initialState={{
                pagination: {
                  paginationModel: { page: 0, pageSize: 5 },
                },
                sorting: {
                  sortModel: [{ field: "consultationDate", sort: "asc" }],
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
        </Paper>
        <ConsultationModal
          open={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setModalMode(null);
            setSelectedConsultationId(undefined);
          }}
          mode={modalMode!}
          id={selectedConsultationId}
          patientNumberId={patientNumberId}
          onSuccess={onRefetch}
        />
      </Box>
  );
};

export default ConsultationComponent;
