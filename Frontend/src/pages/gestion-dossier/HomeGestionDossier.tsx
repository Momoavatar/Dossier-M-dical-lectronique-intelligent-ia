import { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import EmployeeCard from "../../components/employees-components/Employee-card";
import {
  TextField,
  CircularProgress,
  Box,
  Typography,
  Stack,
  Snackbar,
  Alert,
  Pagination
} from "@mui/material";
import { Cross } from "lucide-react";
import api from "../../api/Axios";
import { useNavigate } from "react-router-dom";
import type { DossierMedical } from "../../service/MedicalInterface";

type Employee = {
  patientNumberId: number;
  employeefirstname: string;
  employeename: string;
  email: string;
  home: string;
  telNumber: string;
  sexe: string;
  poste: string;
  department: string;
  pregnancyStatus: Boolean;
  createdAt: Date;
  MedicalFile: any;
};

export default function HomeGestionDossier() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [shouldAnimateUp, setShouldAnimateUp] = useState(false);
  const [openSnackBar, setOpenSnackBar] = useState(false);
  const [error, setError] = useState("");
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const navigate = useNavigate();

  const fetchEmployee = async (query?: string) => {
    setLoading(true);
    try {
      const response = await api.get("/medical-records", {
        params: query ? { search: query } : {},
      });
      const mapped = response.data.map((dossier: DossierMedical) => ({
        patientNumberId: dossier.patientNumberId,
        createdAt: dossier.createdAt,
        updatedAt: dossier.updatedAt,
        lastVisitDateAt: dossier.lastVisitDateAt,
        MedicalFile: [
          {
            medicalFileId: dossier.medicalFileId,
            lastVisitDateAt: dossier.lastVisitDateAt,
            createdAt: dossier.createdAt,
            updatedAt: dossier.updatedAt,
          },
        ],
        ...dossier.employee,
      }));

      setEmployees(mapped);
      setShouldAnimateUp(mapped.length > 0);
      setCurrentPage(1); // Reset to first page on new search
    } catch (error) {
      setError("Une erreur est survenu lors de la recherche");
      setOpenSnackBar(true);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectEmployee = (employee: Employee) => {
    setLoading(true);
    navigate(`/user/dossier/${employee.MedicalFile[0].medicalFileId}`);
  };

  // Calculate pagination values
  const totalPages = Math.ceil(employees.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentEmployees = employees.slice(startIndex, endIndex);

  const handlePageChange = (_event: React.ChangeEvent<unknown>, value: number) => {
    setCurrentPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Fetch employees on initial page load
  useEffect(() => {
    fetchEmployee();
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm.trim()) {
        fetchEmployee(searchTerm.trim());
      } else {
        if (searchTerm === "") {
          fetchEmployee();
        }
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleSearch = () => {
    if (searchTerm.trim()) {
      fetchEmployee(searchTerm.trim());
    }
  };

  const onSearch = searchTerm.trim() !== "";

  return (
    <Layout>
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
            Gestion des dossiers médicaux
          </Typography>
        </Box>
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          mb={3}
          flexDirection="column"
        >
          <Stack
            direction={{ xs: "column" }}
            spacing={2}
            sx={{ width: "100%", maxWidth: "700px" }}
          >
            <div
              className={`w-full flex justify-center transition-all duration-500 ${
                shouldAnimateUp ? "animate-float-up" : "h-[70vh] items-center"
              }`}
            >
              <TextField
                className="ease-in-out"
                label="🔍 Rechercher un patient"
                fullWidth
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                  if (e.key === "Escape") setSearchTerm("");
                }}
                size="medium"
                sx={{ background: "#f9fafb", borderRadius: 2 }}
              />
            </div>
          </Stack>
        </Box>

        {loading && (
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            minHeight={120}
          >
            <CircularProgress size={36} />
          </Box>
        )}

        {!loading && onSearch && employees.length === 0 && (
          <div className="animate-fade-in">
            <Typography
              align="center"
              color="text.secondary"
              py={4}
              fontSize={18}
            >
              0 patient trouvé.
            </Typography>
          </div>
        )}

        {!loading && employees.length > 0 && (
          <>
            <Box
              display="flex"
              flexDirection="column"
              alignItems="center"
              justifyContent="center"
              gap={2}
              maxWidth={700}
              overflow="auto"
              mt={1}
              mx="auto"
            >
              {currentEmployees.map((emp) => (
                <div key={emp.patientNumberId} className="mt-4 w-full">
                  <EmployeeCard employee={emp} onSelect={handleSelectEmployee} />
                </div>
              ))}
            </Box>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                mt={4}
                mb={2}
              >
                <Stack spacing={2} alignItems="center">
                  <Pagination
                    count={totalPages}
                    page={currentPage}
                    onChange={handlePageChange}
                    color="primary"
                    size="large"
                    showFirstButton
                    showLastButton
                  />
                  <Typography variant="body2" color="text.secondary">
                    Affichage {startIndex + 1}-{Math.min(endIndex, employees.length)} sur {employees.length} patients
                  </Typography>
                </Stack>
              </Box>
            )}
          </>
        )}
      </Box>
      <Snackbar
        open={openSnackBar}
        autoHideDuration={4000}
        onClose={() => setOpenSnackBar(false)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          severity="error"
          onClose={() => setOpenSnackBar(false)}
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Layout>
  );
}