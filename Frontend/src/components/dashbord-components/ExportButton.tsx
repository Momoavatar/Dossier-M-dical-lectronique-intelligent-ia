import { useState } from "react";
import {
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
  CircularProgress,
  Box,
  Typography,
} from "@mui/material";
import {
  FileDown,
  Calendar,
  CalendarDays,
  ChevronDown,
} from "lucide-react";
import api from "../../api/Axios";

interface ExportButtonProps {
  className?: string;
}

const ExportButton = ({ className = "" }: ExportButtonProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [loading, setLoading] = useState(false);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const downloadReport = async (month?: number, year?: number) => {
    setLoading(true);
    handleClose();

    try {
      const params: any = {};
      if (month) params.month = month;
      if (year) params.year = year;

      const response = await api.get("/reports", {
        params,
        responseType: "blob",
      });

      // Créer un blob et télécharger le fichier
       const pdfBlob = new Blob([response.data], { type: "application/pdf" });
      const blobUrl = URL.createObjectURL(pdfBlob);
      window.open(blobUrl, "_blank");

      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 10000);

    } catch (error) {
      console.error("Erreur lors du téléchargement du rapport:", error);
      alert("Erreur lors du téléchargement du rapport. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const months = [
    { value: 1, label: "Janvier" },
    { value: 2, label: "Février" },
    { value: 3, label: "Mars" },
    { value: 4, label: "Avril" },
    { value: 5, label: "Mai" },
    { value: 6, label: "Juin" },
    { value: 7, label: "Juillet" },
    { value: 8, label: "Août" },
    { value: 9, label: "Septembre" },
    { value: 10, label: "Octobre" },
    { value: 11, label: "Novembre" },
    { value: 12, label: "Décembre" },
  ];

  return (
    <Box className={className}>
      <Button
        variant="contained"
        onClick={handleClick}
        disabled={loading}
        startIcon={loading ? <CircularProgress size={20} /> : <FileDown size={20} />}
        endIcon={!loading && <ChevronDown size={16} />}
        sx={{
          textTransform: "none",
          fontWeight: 600,
          px: 3,
          py: 1.5,
          borderRadius: 2,
          boxShadow: 2,
          "&:hover": {
            boxShadow: 4,
          },
        }}
      >
        {loading ? "Téléchargement..." : "Exporter le rapport"}
      </Button>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          elevation: 3,
          sx: {
            minWidth: 280,
            mt: 1,
            borderRadius: 2,
          },
        }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            PÉRIODE DE RAPPORT
          </Typography>
        </Box>

        <Divider />

        {/* Rapport du mois en cours */}
        <MenuItem
          onClick={() => downloadReport(currentMonth, currentYear)}
          sx={{ py: 1.5, px: 2 }}
        >
          <ListItemIcon>
            <Calendar size={20} />
          </ListItemIcon>
          <ListItemText
            primary="Mois en cours"
            secondary={`${months[currentMonth - 1].label} ${currentYear}`}
            primaryTypographyProps={{ fontWeight: 500 }}
          />
        </MenuItem>

        {/* Rapport de l'année en cours */}
        <MenuItem
          onClick={() => downloadReport(undefined, currentYear)}
          sx={{ py: 1.5, px: 2 }}
        >
          <ListItemIcon>
            <CalendarDays size={20} />
          </ListItemIcon>
          <ListItemText
            primary="Année en cours"
            secondary={`Janvier - Décembre ${currentYear}`}
            primaryTypographyProps={{ fontWeight: 500 }}
          />
        </MenuItem>

        <Divider sx={{ my: 1 }} />

        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            MOIS PRÉCÉDENTS
          </Typography>
        </Box>

        {/* Liste des 12 derniers mois */}
        {Array.from({ length: 12 }, (_, i) => {
          const date = new Date(currentYear, currentMonth - 1 - (i + 1), 1);
          const month = date.getMonth() + 1;
          const year = date.getFullYear();

          return (
            <MenuItem
              key={`${year}-${month}`}
              onClick={() => downloadReport(month, year)}
              sx={{ py: 1, px: 2, pl: 4 }}
            >
              <ListItemText
                primary={`${months[month - 1].label} ${year}`}
                primaryTypographyProps={{ fontSize: "0.9rem" }}
              />
            </MenuItem>
          );
        })}

        <Divider sx={{ my: 1 }} />

      </Menu>
    </Box>
  );
};

export default ExportButton;