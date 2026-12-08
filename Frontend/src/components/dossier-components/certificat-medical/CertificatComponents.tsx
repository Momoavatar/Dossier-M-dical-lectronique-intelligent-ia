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
import { Plus, Pencil, Info, Trash, Printer } from "lucide-react";
import { DataGrid } from "@mui/x-data-grid";
import { useAuth } from "../../AuthContext";
import { useState, useEffect, useCallback } from "react";
import CertificateModal from "./CertificatModal";
import type { MedicalCertificate } from "../../../service/MedicalInterface";
import type { GridColDef } from "@mui/x-data-grid";
import api from "../../../api/Axios";

interface CertificateProps {
  onRefetch: (message: string) => void;
  consultationId: number;
}

// Fonction pour mapper les valeurs backend vers frontend
const mapBackendToFrontend = (backendValue: string): string => {
  switch (backendValue) {
    case "CERTIFICAT_MEDICAL":
      return "CERTIFICAT MEDICAL";
    case "VISITE_MEDICALE_APTITUDE":
      return "VISITE MEDICAL D'APTITUDE";
    default:
      return backendValue;
  }
};

const CertificateComponent = ({ consultationId, onRefetch }: CertificateProps) => {
  const { hasPermission } = useAuth();
  const [certificates, setCertificates] = useState<MedicalCertificate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "detail" | "delete" | null>(null);
  const [selectedCertificateId, setSelectedCertificateId] = useState<number | undefined>(undefined);

  const openModal = (mode: "create" | "edit" | "detail" | "delete", certificateId?: number) => {
    setModalMode(mode);
    setSelectedCertificateId(certificateId);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalMode(null);
    setSelectedCertificateId(undefined);
  };

  const fetchCertificates = useCallback(async () => {
    if (!consultationId) {
      setError("ID de consultation manquant");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const res = await api.get(`/medical-certificate/consultation/${consultationId}`);
      // Mapper les certificateName pour l'affichage
      const mappedCertificates = (res.data || []).map((cert: any) => ({
        ...cert,
        certificateName: mapBackendToFrontend(cert.certificateName)
      }));
      setCertificates(mappedCertificates);
    } catch (err: any) {
      console.error("Erreur lors du chargement des certificats:", err);
      
      if (err.response?.status === 404) {
        setError("Consultation introuvable");
      } else if (err.response?.status === 403) {
        setError("Accès non autorisé");
      } else {
        setError("Erreur lors du chargement des certificats médicaux");
      }
    } finally {
      setLoading(false);
    }
  }, [consultationId]);

  const downloadCertificate = async (certificateId: number) => {
    try {
      // Make the GET request, specifying the response should be treated as a 'blob'
      const response = await api.get(`/medical-certificate/${certificateId}/pdf`, {
        responseType: "blob",
      });

      const pdfBlob = new Blob([response.data], { type: "application/pdf" });

      const blobUrl = URL.createObjectURL(pdfBlob);

      window.open(blobUrl, "_blank");

      setTimeout(() => {
        URL.revokeObjectURL(blobUrl)
      }, 10000);

    } catch (error) {
      console.error("Error during the preview of the PDF file:", error);
    }
  };

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  const handleModalSuccess = useCallback(() => {
    fetchCertificates();
    let message = "";
    if (modalMode === "create") message = "Certificat médical créé avec succès.";
    else if (modalMode === "edit") message = "Certificat médical modifié avec succès.";
    else if (modalMode === "delete") message = "Certificat médical supprimé avec succès.";

    onRefetch(message);
    closeModal();
  }, [fetchCertificates, onRefetch, modalMode]);

  const certificatesColumns: GridColDef[] = [
    {
      field: "certificateName",
      headerName: "Type de Certificat",
      width: 200,
      flex: 1,
      renderCell: (params) => (
        <div title={params.value || "Aucun type"}>
          {params.value?.length > 50 
            ? `${params.value.substring(0, 50)}...` 
            : params.value || "N/A"}
        </div>
      ),
    },
    {
      field: "startDate",
      headerName: "Date début",
      width: 120,
      type: "date",
      valueGetter: (value) => (value ? new Date(value) : null),
      renderCell: (params) => {
        // Si c'est une visite médicale d'aptitude, ne rien afficher
        if (params.row.certificateName === "VISITE MEDICAL D'APTITUDE") {
          return <span></span>;
        }
        // Sinon afficher la date ou N/A
        return (
          <span>
            {params.value ? new Date(params.value).toLocaleDateString() : "N/A"}
          </span>
        );
      },
    },
    {
      field: "endDate",
      headerName: "Date fin",
      width: 120,
      type: "date",
      valueGetter: (value) => (value ? new Date(value) : null),
      renderCell: (params) => {
        // Si c'est une visite médicale d'aptitude, ne rien afficher
        if (params.row.certificateName === "VISITE MEDICAL D'APTITUDE") {
          return <span></span>;
        }
        // Sinon afficher la date ou N/A
        return (
          <span>
            {params.value ? new Date(params.value).toLocaleDateString() : "N/A"}
          </span>
        );
      },
    },
    {
      field: "duration",
      headerName: "Durée",
      width: 80,
      renderCell: (params) => {
        // Si c'est une visite médicale d'aptitude, ne rien afficher
        if (params.row.certificateName === "VISITE MEDICAL D'APTITUDE") {
          return <span></span>;
        }
        // Sinon afficher la durée
        return (
          <span>
            {params.value ? `${params.value} jour${params.value > 1 ? "s" : ""}` : "N/A"}
          </span>
        );
      },
    },
    {
      field: "medicalOpinion",
      headerName: "Opinion médicale",
      width: 200,
      flex: 1,
      renderCell: (params) => {
        // Si c'est une visite médicale d'aptitude, ne rien afficher
        if (params.row.certificateName === "VISITE MEDICAL D'APTITUDE") {
          return <span></span>;
        }
        // Sinon afficher l'opinion médicale
        return (
          <div title={params.value || "Aucune opinion"}>
            {params.value?.length > 50 
              ? `${params.value.substring(0, 50)}...` 
              : params.value || "N/A"}
          </div>
        );
      },
    },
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
      field: "createdAt",
      headerName: "Créé le",
      width: 120,
      type: "date",
      valueGetter: (value) => (value ? new Date(value) : null),
      renderCell: (params) => (
        <span>
          {params.value ? new Date(params.value).toLocaleDateString() : "N/A"}
        </span>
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
                onClick={() => openModal("detail", params.row.certificateId)}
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
                onClick={() => openModal("edit", params.row.certificateId)}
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
                onClick={() => openModal("delete", params.row.certificateId)}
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
                onClick={() => downloadCertificate(params.row.certificateId)}
              >
                <Printer size={20} />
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
          <Typography 
            variant="h5" 
            fontWeight={700} 
            color="primary.main" 
            display="flex" 
            alignItems="center" 
            gap={1}
          >
            <span role="img" aria-label="medical-certificate">📋</span> 
            Certificats Médicaux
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
              Créer un certificat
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
            border: "1px solid #e0e0e0" 
          }}
        >
          {error ? (
            <Alert severity="error" sx={{ m: 2 }}>
              {error}
              <Button 
                onClick={fetchCertificates} 
                sx={{ ml: 2 }}
                variant="outlined"
                size="small"
              >
                Réessayer
              </Button>
            </Alert>
          ) : loading ? (
            <Box display="flex" justifyContent="center" alignItems="center" py={4}>
              <CircularProgress/>
            </Box>
          ) : certificates.length > 0 ? (
            <DataGrid
              rows={certificates}
              columns={certificatesColumns}
              getRowId={(row) => row.certificateId}
              pageSizeOptions={[5, 10, 25]}
              initialState={{
                pagination: {
                  paginationModel: { page: 0, pageSize: 5 },
                },
                sorting: {
                  sortModel: [{ field: "createdAt", sort: "desc" }],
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
                Aucun certificat médical trouvé
              </Typography>
            </Box>
          )}
        </Paper>

        {/* Modal */}
        {modalMode && (
          <CertificateModal
            open={isModalOpen}
            onClose={closeModal}
            mode={modalMode}
            id={selectedCertificateId}
            consultationId={consultationId}
            onSuccess={handleModalSuccess}
          />
        )}
      </Box>
  );
};

export default CertificateComponent;