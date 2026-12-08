import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Box,
    Stack,
    Chip,
  } from "@mui/material";
  import {
    Info,
    AlertTriangle,
    Clock,
    User,
    Globe,
  } from "lucide-react";
import type { Audit } from "./audit.types";
  
  interface AuditDetailModalProps {
    detailModalOpen: boolean;
    handleCloseDetailModal: () => void;
    selectedAudit: Audit | null;
  }
  
  const AuditDetailModal = ({ detailModalOpen, handleCloseDetailModal, selectedAudit }: AuditDetailModalProps) => {
    if (!selectedAudit) return null;
  
    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleString("fr-FR", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    };
  
    return (
      <Dialog open={detailModalOpen} onClose={handleCloseDetailModal} maxWidth="md" fullWidth>
        <DialogTitle>
          <Stack direction="row" alignItems="center" gap={1}>
            {selectedAudit.level === "info" && <Info size={24} color="#1976d2" />}
            {selectedAudit.level === "warn" && <AlertTriangle size={24} color="#ffa726" />}
            {selectedAudit.level === "error" && <AlertTriangle size={24} color="#f44336" />}
            <Typography variant="h6">Détails de l'audit</Typography>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <Box>
              <Typography variant="subtitle1" fontWeight={600}>Message</Typography>
              <Typography variant="body1">{selectedAudit.message}</Typography>
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={600}>Contexte</Typography>
              <Typography variant="body1">{selectedAudit.context}</Typography>
            </Box>
            <Stack direction="row" spacing={2}>
                <Chip icon={<User size={16} />} label={`User ID: ${selectedAudit.userId}`} />
                <Chip icon={<Globe size={16} />} label={`IP: ${selectedAudit.ipAddress}`} />
                <Chip icon={<Clock size={16} />} label={`Durée: ${selectedAudit.duration}ms`} 
                      color={`${selectedAudit.duration < 100 ? 'success' : 'warning'}`} />
            </Stack>
            <Box>
                <Typography variant="subtitle1" fontWeight={600}>Navigateur</Typography>
                <Typography variant="body2" color="text.secondary">{selectedAudit.browser}</Typography>
            </Box>
            <Box>
                <Typography variant="subtitle1" fontWeight={600}>Date de création</Typography>
                <Typography variant="body2" color="text.secondary">{formatDate(selectedAudit.createdAt)}</Typography>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetailModal}>Fermer</Button>
        </DialogActions>
      </Dialog>
    );
  };
  
  export default AuditDetailModal;
