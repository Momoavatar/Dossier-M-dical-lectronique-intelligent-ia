import {
  Box,
  Typography,
  Stack,
  Paper,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import {
    Shield,
    ShieldOff,
    Wifi,
    WifiOff,
    User,
  } from "lucide-react";

interface SessionUser {
    userId: number;
    username: string;
    email: string;
    numeroTel: string;
    sexe: string;
    status: boolean;
    createdAt: string;
    updatedAt: string;
    roleId: number;
    failedLoginAttemps: number;
  }

interface Session {
    id: string;
    userId: number;
    isActive: boolean;
    verified: boolean;
    createdAt: string;
    ipAddress: string;
    browser: string;
    user: SessionUser;
}

interface SessionModalProps{
    detailModalOpen: boolean;
    handleCloseDetailModal: ()=> void;
    selectedSession: Session
}

const SessionDetailModal = ({ detailModalOpen, handleCloseDetailModal, selectedSession}: SessionModalProps) => {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString("fr-FR", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        });
      };
    return (
        <Dialog
      open={detailModalOpen}
      onClose={handleCloseDetailModal}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        <Stack direction="row" alignItems="center" gap={2}>
          <User size={24} />
          <Typography variant="h6">
            Détails de la session - {selectedSession?.user.username}
          </Typography>
        </Stack>
      </DialogTitle>
      <DialogContent>
        {selectedSession && (
          <Stack spacing={3}>
            {/* User Information */}
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom color="primary">
                Informations utilisateur
              </Typography>
              <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Nom d'utilisateur
                  </Typography>
                  <Typography variant="body1">{selectedSession.user.username}</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Email
                  </Typography>
                  <Typography variant="body1">{selectedSession.user.email}</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Téléphone
                  </Typography>
                  <Typography variant="body1">{selectedSession.user.numeroTel}</Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Sexe
                  </Typography>
                  <Typography variant="body1">{selectedSession.user.sexe}</Typography>
                </Box>
              </Box>
            </Paper>

            {/* Session Information */}
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom color="primary">
                Informations de session
              </Typography>
              <Box display="grid" gridTemplateColumns="1fr 1fr" gap={2}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    ID de session
                  </Typography>
                  <Typography variant="body1" sx={{ fontFamily: "monospace" }}>
                    {selectedSession.id}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Adresse IP
                  </Typography>
                  <Typography variant="body1">{selectedSession.ipAddress}</Typography>
                </Box>
                <Box sx={{ gridColumn: "1 / -1" }}>
                  <Typography variant="body2" color="text.secondary">
                    User Agent complet
                  </Typography>
                  <Typography variant="body1" sx={{ fontFamily: "monospace", fontSize: "0.875rem" }}>
                    {selectedSession.browser}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Date de création
                  </Typography>
                  <Typography variant="body1">
                    {formatDate(selectedSession.createdAt)}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Status
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <Chip
                      icon={selectedSession.isActive ? <Wifi size={14} /> : <WifiOff size={14} />}
                      label={selectedSession.isActive ? "Actif" : "Inactif"}
                      color={selectedSession.isActive ? "success" : "default"}
                      size="small"
                    />
                    <Chip
                      icon={selectedSession.verified ? <Shield size={14} /> : <ShieldOff size={14} />}
                      label={selectedSession.verified ? "Vérifié" : "Non vérifié"}
                      color={selectedSession.verified ? "success" : "warning"}
                      size="small"
                    />
                  </Stack>
                </Box>
              </Box>
            </Paper>
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleCloseDetailModal}>Fermer</Button>
      </DialogActions>
        </Dialog>
    )
};

export default SessionDetailModal;