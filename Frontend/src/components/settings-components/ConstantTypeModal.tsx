import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
  Typography,
  Alert,
  Stack,
  Box,
  Chip,
  MenuItem,
  Switch,
} from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../api/Axios";

export type ConstantType = {
  constantTypeId?: string;
  name: string;
  type: string;
  unit: string;
  minValue?: number;
  maxValue?: number;
  isDefault: boolean;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
};

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: string;
  onSuccess?: () => void;
}
const CONSTANT_TYPES = ["number", "string", "boolean"];

const ConstantTypeModal = ({ open, onClose, mode, id, onSuccess }: Props) => {
  const [form, setForm] = useState<ConstantType>({
    name: "",
    type: "",
    unit: "",
    isDefault: false,
    isActive: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";

  const fetchConstantType = async () => {
    if (id && (mode === "edit" || isDetail || isDelete)) {
      setLoading(true);
      try {
        const res = await api.get(`constant/constant-type/${id}`);
        setForm(res.data);
      } catch {
        setError("Erreur lors du chargement des données du type de constante.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      if (mode === "create") {
        await api.post("constant/constant-type", {
          ...form,
          minValue: Number(form.minValue),
          maxValue: Number(form.maxValue)
        });
      } else if (mode === "edit" && id) {
        await api.patch(`constant/constant-type/${id}`, form);
      } else if(mode === "delete" && id) {
        await api.post(`constant/constant-type/toggle-status/${id}`)
      }
      
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setError("Une erreur s'est produite lors de la soumission.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchConstantType();
    } else {
      setForm({
        name: "",
        type: "",
        unit: "",
        isDefault: false,
        isActive: true,
      });
      setError("");
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "create" && "Ajouter un type de constante"}
        {mode === "edit" && "Modifier un type de constante"}
        {mode === "detail" && "Détails du type de constante"}
        {mode === "delete" && "Désactiver un type de constante"}
      </DialogTitle>
      <DialogContent>
        {error && <Alert severity="error">{error}</Alert>}
        {loading ? (
          <Box className="flex justify-center my-10">
            <CircularProgress />
          </Box>
        ) : isDetail ? (
          <Box mt={2}>
            <Stack spacing={2}>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Nom :</Typography>
                <Typography>{form.name}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Type :</Typography>
                <Typography>{form.type}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Unité :</Typography>
                <Typography>{form.unit}</Typography>
              </Box>
              {form.minValue && (
                <Box display="flex" justifyContent="space-between">
                  <Typography fontWeight={600}>Valeur minimale :</Typography>
                  <Typography>{form.minValue}</Typography>
                </Box>
              )}
              {form.maxValue && (
                <Box display="flex" justifyContent="space-between">
                  <Typography fontWeight={600}>Valeur maximale :</Typography>
                  <Typography>{form.maxValue}</Typography>
                </Box>
              )}
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Par défaut :</Typography>
                <Typography>{form.isDefault ? "Oui" : "Non"}</Typography>
              </Box>
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography fontWeight={600}>Status :</Typography>
                <Chip
                  label={form.isActive ? "Actif" : "Inactif"}
                  color={form.isActive ? "success" : "error"}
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
        ) : isDelete ? (
          <Alert severity="warning">
            Êtes-vous sûr de vouloir{" "}
            <b>{form.isActive ? "désactiver" : "activer"}</b>{" "}
            <strong>{form.name}</strong> ?
          </Alert>
        ) : (
          <div className="flex flex-col gap-4 mt-2">
            <TextField
              label="Nom"
              name="name"
              value={form.name}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              label="Type"
              name="type"
              select
              value={form.type}
              onChange={handleChange}
              fullWidth
              required
            >
              <MenuItem value="">Selectionner un type</MenuItem>
              {CONSTANT_TYPES.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="Unité"
              name="unit"
              value={form.unit}
              onChange={handleChange}
              fullWidth
              required
            />
            {form.type === "number" && (
              <>
                <TextField
                  label="Valeur minimale"
                  name="minValue"
                  type="number"
                  value={form.minValue}
                  onChange={handleChange}
                  fullWidth
                />
                <TextField
                  label="Valeur maximale"
                  name="maxValue"
                  type="number"
                  value={form.maxValue}
                  onChange={handleChange}
                  fullWidth
                />
              </>
            )}
            <Box display="flex" alignItems="center">
              <Typography>Par défaut:</Typography>
              <Switch
                name="isDefault"
                checked={form.isDefault}
                onChange={handleSwitchChange}
              />
            </Box>
          </div>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
        {mode !== "detail" && (
          <Button
            onClick={handleSubmit}
            variant="contained"
            color={
              mode === "delete"
                ? form.isActive
                  ? "error"
                  : "success"
                : "primary"
            }
          >
            {mode === "create"
              ? "Créer"
              : mode === "edit"
              ? "Modifier"
              : form.isActive
              ? "Désactiver"
              : "Activer"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ConstantTypeModal;
