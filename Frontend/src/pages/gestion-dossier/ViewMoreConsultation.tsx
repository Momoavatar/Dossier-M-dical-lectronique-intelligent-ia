import {
  Card,
  Box,
  Tab,
  Typography,
  CircularProgress,
  Button,
  Snackbar,
  Alert,
  Paper,
  Divider,
  Table,
  TableCell,
  TableContainer,
  TableRow,
  TableBody,
} from "@mui/material";
import { TabContext, TabList, TabPanel } from "@mui/lab";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/Axios";
import type {
  Consultation,
} from "../../service/MedicalInterface";
import Layout from "../../components/Layout";
import { ArrowLeft, Folder, Stethoscope } from "lucide-react";
import DiagnosticComponent from "../../components/dossier-components/diagnostique/DiagnosticComponent";
import CertificateComponent from "../../components/dossier-components/certificat-medical/CertificatComponents";
import ExamenComponent from "../../components/dossier-components/ExamenComponent";
import ConstantesComponent from "../../components/dossier-components/constante/ConstantesComponent";
import OrientationComponent from "../../components/dossier-components/orientation/OrientationComponents";
import OrdonnanceComponent from "../../components/dossier-components/ordonnance/OrdonnanceComponent";
import ClinicalExamComponent from "../../components/dossier-components/clinical-exam/ClinicalExamComponent";
import MedicalOpinion from "../../components/dossier-components/medical-opinion/MedicalOpinionComponent";
import ClinicalIntelligence from "../../components/dossier-components/clinical-intelligence/ClinicalIntelligence";
import AntecedentsComponent from "../../components/dossier-components/antecedent/AntecedentsComponents";

const ViewMoreConsultation = () => {
  const [tabIndex, setTabIndex] = useState("1");
  const [consultation, setConsultation] = useState<Consultation | null>(null);
  const [loading, setLoading] = useState(false);
  const { reference } = useParams();
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [patientMedicalFileId, setPatientMedicalFileId] = useState<number>();
  const navigate = useNavigate();

  const fetchConsultation = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/consultation/${reference}`);
      setPatientMedicalFileId(response.data.employee.MedicalFile[0].medicalFileId)
      setConsultation(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
  const handleRefetch = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
    fetchConsultation();
  };

  const handleRefetchCertificate = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
    fetchConsultation();
  };

  const handleRefetchOrientation = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
    fetchConsultation();
  };

  const handleRefetchOrdonnance = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
    fetchConsultation();
  };

  const handleRefetchAvis = (message: string) => {
    setSnackbarMessage(message);
    setSnackbarOpen(true);
    fetchConsultation();
  };
  const handleTabChange = (_event: React.SyntheticEvent, tabIndex: string) => {
    setTabIndex(tabIndex);
  };

  useEffect(() => {
    fetchConsultation();
  }, [reference]);

  return (
    <Layout>
      <Box
        sx={{
          background: "#f6f8fa",
          minHeight: "100vh",
          py: 4,
          p: 2,
          borderRadius: 3,
        }}
      >
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <Stethoscope size={32} color="#1976d2" />
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Consultation {consultation?.reference}
          </Typography>
          <Box flexGrow={1} />
            <Button
                sx={{ borderRadius: 2, fontWeight: 400, boxShadow: 1 }}
                color="secondary"
                variant="contained"
                startIcon={<Folder />}
                onClick={() => navigate(`/user/dossier/${patientMedicalFileId}`)}
              >
                Voir le dossier
            </Button>
            <Button
              sx={{ borderRadius: 2, fontWeight: 400, boxShadow: 1 }}
              color="primary"
              variant="contained"
              startIcon={<ArrowLeft />}
              onClick={() => window.history.back()}
            >
              Retour
            </Button>
        </Box>
        <Paper
          elevation={2}
          sx={{ p: 3, borderRadius: 3, mb: 4, background: "#f9fafb" }}
        >
          <Typography
            variant="h6"
            fontWeight={400}
            color="primary.main"
            gutterBottom
          >
            📁 Informations générales du patient
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <TableContainer>
            <Table size="small">
              <TableBody>
                <TableRow>
                  <TableCell
                    sx={{ fontWeight: "bold", borderBottom: "none", py: 1 }}
                  >
                    Nom complet patient :
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: "bold", borderBottom: "none", py: 1 }}
                  >
                    Date de naissance :
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: "bold", borderBottom: "none", py: 1 }}
                  >
                    Lieu de naissance :
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: "bold", borderBottom: "none", py: 1 }}
                  >
                    Sexe :
                  </TableCell>
                  {consultation?.employee.sexe == "FEMME" && (
                    <TableCell
                      sx={{ fontWeight: "bold", borderBottom: "none", py: 1 }}
                    >
                      Enceinte :
                    </TableCell>
                  )}
                  <TableCell
                    sx={{ fontWeight: "bold", borderBottom: "none", py: 1 }}
                  >
                    Groupe Sanguin :
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: "bold", borderBottom: "none", py: 1 }}
                  >
                    Créé le :
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell sx={{ borderBottom: "none", py: 1 }}>
                    {`${consultation?.employee?.employeefirstname ?? ""} ${
                      consultation?.employee?.employeename ?? ""
                    }`}
                  </TableCell>
                  <TableCell sx={{ borderBottom: "none", py: 1 }}>
                    {consultation?.employee.birthday
                      ? new Date(
                          consultation.employee.birthday
                        ).toLocaleDateString("fr")
                      : ""}
                  </TableCell>
                  <TableCell sx={{ borderBottom: "none", py: 1 }}>
                    {consultation?.employee.birthplace}
                  </TableCell>
                  <TableCell sx={{ borderBottom: "none", py: 1 }}>
                    {consultation?.employee?.sexe}
                  </TableCell>
                  {consultation?.employee.sexe === "FEMME" && (
                    <TableCell sx={{ borderBottom: "none", py: 1 }}>
                      {consultation?.employee?.pregnancyStatus ? "Oui" : "Non"}
                    </TableCell>
                  )}
                  <TableCell sx={{ borderBottom: "none", py: 1 }}>
                    {consultation?.employee?.bloodtype}
                  </TableCell>
                  <TableCell sx={{ borderBottom: "none", py: 1 }}>
                    {consultation?.createdAt
                      ? new Date(consultation.createdAt).toLocaleDateString(
                          "fr"
                        )
                      : ""}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
        {loading ? (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight={120}
          >
            <CircularProgress size={36} />
          </Box>
        ) : (
          <Box>
            <Card sx={{ borderRadius: 3, boxShadow: 1 }}>
              <TabContext value={tabIndex}>
                <TabList
                  onChange={handleTabChange}
                  aria-label="Tab for section"
                  variant="scrollable"
                  scrollButtons="auto"
                  sx={{
                    ".MuiTab-root": {
                      fontWeight: 500,
                      fontSize: "1rem",
                      borderRadius: 2,
                      mx: 1,
                    },
                    ".Mui-selected": { color: "primary.main" },
                  }}
                >
                  <Tab label="Examen clinique" value="1" />
                  <Tab label="Antécédents" value="2" />
                  <Tab label="Constantes" value="3" />
                  <Tab label="Bilan paraclinique" value="4" />
                  <Tab label="Diagnostics" value="5" />
                  <Tab label="Presciption" value="6" />
                  <Tab label="consultations spécialisées" value="7" />
                  <Tab label="Certificats Medicaux" value="8" />
                </TabList>
                <TabPanel value="1" sx={{ px: 0, py: 2 }}>
                  <Typography
                    align="center"
                    color="text.secondary"
                    py={4}
                    fontSize={18}
                  >
                    {consultation && (
                      <ClinicalExamComponent
                        onRefetch={handleRefetch}
                        consultationId={consultation.consultationId}
                      />
                    )}
                  </Typography>
                </TabPanel>

                <TabPanel value="2" sx={{ px: 0, py: 2 }}>
                  <Typography
                    align="center"  
                    color="text.secondary"
                    py={4}
                    fontSize={18}
                  >
                    {patientMedicalFileId && (
                      <AntecedentsComponent 
                        id={patientMedicalFileId} 
                        onRefetch={handleRefetch} 
                      />
                    )}
                  </Typography>
                </TabPanel> 

                <TabPanel value="3" sx={{ px: 0, py: 2 }}>
                  <Typography
                    align="center"
                    color="text.secondary"
                    py={4}
                    fontSize={18}
                  >
                    {consultation && (
                      <ConstantesComponent
                        onRefetch={handleRefetch}
                        consultationId={consultation.consultationId}
                      />
                    )}
                  </Typography>
                </TabPanel>

                <TabPanel value="4" sx={{ px: 0, py: 2 }}>
                  <Typography
                    align="center"
                    color="text.secondary"
                    py={4}
                    fontSize={18}
                  >
                    {consultation && (
                      <ExamenComponent
                        onRefetch={handleRefetch}
                        consultationId={consultation.consultationId}
                      />
                    )}
                  </Typography>
                </TabPanel>
                <TabPanel value="5" sx={{ px: 0, py: 2 }}>
                  <Typography
                    align="center"
                    color="text.secondary"
                    py={4}
                    fontSize={18}
                  >
                    {consultation && (
                      <DiagnosticComponent
                        onRefetch={handleRefetch}
                        consultationId={consultation.consultationId}
                      />
                    )}
                  </Typography>
                </TabPanel>

                <TabPanel value="6" sx={{ px: 0, py: 2 }}>
                  <Typography
                    align="center"
                    color="text.secondary"
                    py={4}
                    fontSize={18}
                  >
                    {consultation && (
                      <OrdonnanceComponent
                        onRefetch={handleRefetchOrdonnance}
                        consultationId={consultation.consultationId}
                      />
                    )}
                  </Typography>
                </TabPanel>

                <TabPanel value="7" sx={{ px: 0, py: 2 }}>
                  <Typography
                    align="center"
                    color="text.secondary"
                    py={4}
                    fontSize={18}
                  >
                    {consultation && (
                      <OrientationComponent
                        onRefetch={handleRefetchOrientation}
                        consultationId={consultation.consultationId}
                      />
                    )}
                  </Typography>
                </TabPanel>
                <TabPanel value="8" sx={{ px: 0, py: 2 }}>
                  <Typography
                    align="center"
                    color="text.secondary"
                    py={4}
                    fontSize={18}
                  >
                    {reference && (
                      <CertificateComponent
                        onRefetch={handleRefetchCertificate}
                        consultationId={+reference}
                      />
                    )}
                  </Typography>
                </TabPanel>
              </TabContext>
            </Card>
            {consultation && <ClinicalIntelligence onRefetch={handleRefetchAvis} consultation={consultation}/>}
            {consultation && <MedicalOpinion onRefetch={handleRefetchAvis} consultation={consultation}/>}
          </Box>
        )}

        
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={3000}
          onClose={() => setSnackbarOpen(false)}
          anchorOrigin={{ vertical: "top", horizontal: "right" }}
          sx={{ mt: 8 }}
        >
          <Alert
            severity="success"
            sx={{ fontWeight: 600, fontSize: "1rem", borderRadius: 2 }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Box>
    </Layout>
  );
};

export default ViewMoreConsultation;
