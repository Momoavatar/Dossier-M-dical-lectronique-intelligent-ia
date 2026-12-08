import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
  Chip,
  Alert,
  Box,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../api/Axios";

type Role = {
  roleId: number;
  roleName: string;
  description: string;
  status: boolean;
  createdAt?: Date;
};

type Props = {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "toggle" ;
  id?: number;
  onSuccess?: () => void;
  onToggleStatus?: (id: number, currentStatus: boolean) => Promise<void>;
};

const RoleModal = ({ open, onClose, mode, id, onSuccess }: Props) => {
  const [form, setForm] = useState<Role>({
    roleId: 0,
    roleName: "",
    description: "",
    status: false,
    createdAt: undefined,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isDetail = mode === "detail";
  const isToggle = mode === "toggle";

  const fetchRole = async () => {
    if (id && (mode === "edit" || mode === "detail" || mode === "toggle")) {
      setLoading(true);
      try {
        const res = await api.get(`/roles/${id}`);
        setForm(res.data.data); 
      } catch (error) {
        setError("Erreur lors de la récupération du rôle.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      if (mode === "create") {
        await api.post("/roles", {
          roleName: form.roleName,
          description: form.description,
        });
      } else if (mode === "edit" && id) {
        await api.patch(`/roles/${id}`, {
          roleName: form.roleName,
          description: form.description,
        });
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      setError("Erreur lors de l'enregistrement du rôle.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!id) return;
    
    setLoading(true);
    setError("");
    
    try {
      // Toggle the current status
      const newStatus = !form.status;
      await api.patch(`/roles/${id}/status`, { status: newStatus });
      
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("Error toggling role status:", err);
      setError("Erreur lors du changement d'état du rôle.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setError("");
      if (mode === "create") {
        setForm({
          roleId: 0,
          roleName: "",
          description: "",
          status: false,
          createdAt: undefined,
        });
      } else {
        fetchRole();
      }
    }
  }, [open, mode, id]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "create" && "Créer un rôle"}
        {mode === "edit" && "Modifier un rôle"}
        {mode === "detail" && "Détails du rôle"}
        {mode === "toggle" && "Changer le status du role"}
      </DialogTitle>

      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {loading ? (
          <Box display="flex" justifyContent="center" my={4}>
            <CircularProgress />
          </Box>
        ) : isDetail ? (
          <Box mt={2}>
            <Stack spacing={2}>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Nom du rôle :</Typography>
                <Typography>{form.roleName}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Description :</Typography>
                <Typography>{form.description}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography fontWeight={600}>Statut :</Typography>
                <Chip
                  label={form.status ? "Actif" : "Inactif"}
                  color={form.status ? "success" : "error"}
                />
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Créé le :</Typography>
                <Typography>
                  {form?.createdAt
                    ? new Date(form.createdAt).toLocaleString()
                    : "Non disponible"}
                </Typography>
              </Box>
            </Stack>
          </Box>
        ) : isToggle ? (
          <Box mt={2}>
            <Typography variant="body1" mb={2}>
              <Alert severity="warning">"Es-tu sûr de vouloir {form.status ? "desactiver" : "activer"} le rôle <b>{form.roleName}</b> ?"</Alert>
            </Typography>
          </Box>
        ) : (
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              label="Nom du rôle"
              name="roleName"
              value={form.roleName}
              onChange={handleChange}
              disabled={loading}
            />
            <TextField
              fullWidth
              label="Description"
              name="description"
              value={form.description}
              onChange={handleChange}
              multiline
              rows={3}
              disabled={loading}
            />
          </Stack>
        )}
      </DialogContent>

      <DialogActions>
        {isToggle ? (
          <Stack direction="row" spacing={2}>
            <Button onClick={onClose} disabled={loading}>
              Annuler
            </Button>
            <Button 
              onClick={handleToggleStatus} 
              variant="contained" 
              color={form.status ? "error" : "success"}
              disabled={loading}
            >
              {loading ? <CircularProgress size={20} /> : "Confirmer"}
            </Button>
          </Stack>
        ) : (
          <>
            <Button onClick={onClose} disabled={loading}>
              Fermer
            </Button>
            {!isDetail && (
              <Button 
                onClick={handleSubmit} 
                variant="contained" 
                color="primary"
                disabled={loading}
              >
                {loading ? <CircularProgress size={20} /> : (mode === "create" ? "Créer" : "Modifier")}
              </Button>
            )}
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default RoleModal;