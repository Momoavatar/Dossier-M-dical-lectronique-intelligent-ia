import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  CircularProgress,
  Chip,
  Alert,
  Box,
  Stack,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../api/Axios";

type User = {
  username: string;
  email: string;
  numeroTel: string;
  sexe: string;
  status: boolean;
  roleId?: number;
  role: {
    roleName: string;
  };
  createdAt?: Date;
};

type Role = {
  roleId: number;
  roleName: string;
  status: boolean;
};

type Props = {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  onSuccess?: () => void;
};

const UserModal = ({ open, onClose, mode, id, onSuccess }: Props) => {
  const [form, setForm] = useState<User>({
    username: "",
    email: "",
    numeroTel: "",
    sexe: "",
    status: false,
    roleId: 0,
    role: {
      roleName: "",
    },
    createdAt: undefined,
  });
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isDetail = mode === "detail";
  const isDelete = mode === "delete";

  const fetchUser = async () => {
    if (id && (mode === "edit" || mode === "detail" || mode === "delete")) {
      setLoading(true);
      try {
        const res = await api.get(`/users/${id}`);
        setForm(res.data);
      } finally {
        setLoading(false);
      }
    }
  };

  const fetchRole = async () => {
    try {
      const res = await api.get("/roles/active");
      setRoles(res.data);
    } catch (err) {
      setError("Une erreur s'est produite durant la recuparation des roles");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      [name]: name === "roleId" ? parseInt(value) : value,
    }));
  };

  const handleSubmit = async () => {
    try {
      if (mode === "create") {
        await api.post("/users", form);
      } else if (mode === "edit" && id) {
        await api.patch(`/users/${id}`, {
          email: form.email,
          username: form.username,
          numeroTel: form.numeroTel,
          sexe: form.sexe,
          roleId: form.roleId,
        });
      }
      else if (mode === "delete"){
        await api.post(`/users/toggle-status/${id}`);
      }
      onSuccess?.();
      onClose();
    } catch (err: any) {
      if (err.response?.status == 409) {
        setError("Email ou nom d'utilisateur deja utilisé.");
        return;
      }
      setError(
        "Une erreur s'est produite. Veuillez verifier les champs saisis!"
      );
      console.error(err);
    }
  };

  useEffect(() => {
    if (open) {
      fetchUser();
      fetchRole();
    }
  }, [open]);


  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "create" && "Ajouter un utilisateur"}
        {mode === "edit" && "Modifier un utilisateur"}
        {mode === "detail" && "Détails de l'utilisateur"}
        {mode === "delete" && "Desactiver le compte utilisateur"}
      </DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {loading ? (
          <Box display="flex" justifyContent="center" my={4}>
            <CircularProgress />
          </Box>
        ) : isDetail ? (
          <Box mt={2}>
            <Typography variant="h6" gutterBottom>Informations personnelles</Typography>
            <Stack spacing={2}>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Nom d'utilisateur :</Typography>
                <Typography>{form.username}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Email :</Typography>
                <Typography>{form.email}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Téléphone :</Typography>
                <Typography>{form.numeroTel}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Sexe :</Typography>
                <Typography>{form.sexe === "HOMME" ? "Homme" : "Femme"}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography fontWeight={600}>Etat du compte :</Typography>
                <Chip
                  label={form.status ? "Actif" : "Inactif"}
                  color={form.status ? "success" : "error"}
                />
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Rôle :</Typography>
                <Typography>
                  {{
                    INFIRMIERE: "Infirmier",
                    MEDECIN: "Médecin",
                    RH: "RH",
                    ADMIN: "Admin",
                  }[form.role.roleName] || form.role.roleName}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Cree le :</Typography>
                <Typography>
                  {form.createdAt
                    ? new Date(form.createdAt).toLocaleString()
                    : ""}
                </Typography>
              </Box>
            </Stack>
          </Box>
        ) : isDelete ?
          (
          <Alert severity="warning">
            Êtes-vous sûr de vouloir <b>{form.status ? "desactiver" : "activer"}</b> le compte <strong>{form.username}</strong> ?
          </Alert>
        ) :
          (
          <Stack spacing={2} mt={1}>
            <TextField
              fullWidth
              label="Nom d'utilisateur"
              name="username"
              value={form.username}
              onChange={handleChange}
            />
            <TextField
              fullWidth
              label="Email"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
            <TextField
              fullWidth
              label="Téléphone"
              name="numeroTel"
              value={form.numeroTel}
              onChange={handleChange}
            />
            <TextField
              select
              fullWidth
              label="Sexe"
              name="sexe"
              value={form.sexe}
              onChange={handleChange}
              required
            >
              <MenuItem value="">Sélectionner le sexe</MenuItem>
              <MenuItem value="HOMME">Homme</MenuItem>
              <MenuItem value="FEMME">Femme</MenuItem>
            </TextField>
            <TextField
              select
              fullWidth
              label="Rôle"
              name="roleId"
              value={form.roleId === 0 ? "" : form.roleId}
              onChange={handleChange}
              required
            >
              <MenuItem value="">Sélectionner le rôle</MenuItem>
              {roles &&
                roles.map((role: Role) => {
                  return (
                    <MenuItem value={role.roleId}>{role.roleName}</MenuItem>
                  );
                })}
            </TextField>
          </Stack>
        )
        }
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
        {!isDetail && (
          <Button onClick={handleSubmit} variant="contained" color={(mode === "delete") ? (form.status) ? "error" : "success" : "primary"}>
            {mode === "create" ? "Créer" : mode === "edit" ? "Modifier" : (form.status) ? "desactiver" : "activer"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default UserModal;
