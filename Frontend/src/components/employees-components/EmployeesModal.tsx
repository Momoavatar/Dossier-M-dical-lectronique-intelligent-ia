import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  CircularProgress,
  Typography,
  Alert,
  Stack,
  Box,
  Chip,
} from "@mui/material";
import { useEffect, useState } from "react";
import api from "../../api/Axios";

const SEXES = ["HOMME", "FEMME"];
const BLOODTYPES= ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const TYPES = ["TITULAIRE", "CANDIDAT_EMBAUCHE"];
const DEPARTMENTS= ["RH", "IT","FINANCE","MARKETING","VENTE"];

export type Employee = {
  patientNumberId?: number;
  matricule: string;
  employeefirstname: string;
  employeename: string;
  birthday: string;
  birthplace: string;
  email: string;
  home: string;
  telNumber: string;
  sexe: "HOMME" | "FEMME" | "";
  bloodtype: "A+"|"A-"|"B+"|"B-"|"AB+"|"AB-"|"O+"|"O-"|"";
  poste: string;
  department: "RH"|"IT"|"FINANCE"|"MARKETING"|"VENTE"|"";
  pregnancyStatus?: boolean;
  insuranceNumber: string;
  type: "TITULAIRE" | "CANDIDAT_EMBAUCHE" | "";
  status: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  MedicalFile?: any;
};

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  onSuccess?: () => void;
}

const EmployeeModal = ({ open, onClose, mode, id, onSuccess }: Props) => {
  const [form, setForm] = useState<Employee>({
    matricule: "",
    employeefirstname: "",
    employeename: "",
    birthday: "",
    birthplace: "",
    email: "",
    home: "",
    telNumber: "",
    sexe: "",
    bloodtype: "",
    poste: "",
    department: "",
    insuranceNumber: "",
    type: "",
    status: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";

  const fetchEmployee = async () => {
    if (id && (mode === "edit" || isDetail || isDelete)) {
      setLoading(true);
      try {
        const res = await api.get(`/employees/${id}`);
        setForm(res.data);
      } catch {
        setError("Erreur lors du chargement des données de l'employé.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "sexe") {
      setForm((prev) => ({
        ...prev,
        sexe: value as "HOMME" | "FEMME",
        pregnancyStatus: value === "FEMME" ? false : undefined,
      }));
    } else if (name === "pregnancyStatus") {
      setForm((prev) => ({
        ...prev,
        pregnancyStatus: value === "true",
      }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      if (mode === "create") {
        await api.post("/employees", {...form, birthday: new Date(form.birthday).toISOString()});
      } else if (mode === "edit" && id) {
        // extract the MedicalFile table t avoid internal server error response
        const {MedicalFile, ...payload} = form
        await api.patch(`/employees/${id}`, { ...payload, birthday: new Date(form.birthday).toISOString() });
      } else if (mode === "delete" && id) {
        await api.post(`/employees/toggle-status/${id}`);
      }
      onSuccess?.();
      onClose();
    } catch (err: any) {
      const errorMessage = err.response.data.message;
      setError(`${errorMessage}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchEmployee();
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {mode === "create" && "Ajouter un employé"}
        {mode === "edit" && "Modifier un employé"}
        {mode === "detail" && "Détails de l'employé"}
        {mode === "delete" && "Desactiver un employé"}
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
                <Typography fontWeight={600}>Matricule de l'employé :</Typography>
                <Typography>{form.matricule}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Prenom de l'employé :</Typography>
                <Typography>{form.employeefirstname}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Nom de l'employé :</Typography>
                <Typography>{form.employeename}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Date de naissance :</Typography>
                <Typography>
                  {form.birthday
                    ? form.birthday.split("T")[0]
                    : "N/D"}
                </Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Lieu de naissance :</Typography>
                <Typography>{form.birthplace}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Email de l'employé :</Typography>
                <Typography>{form.email}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Adresse de l'employé :</Typography>
                <Typography>{form.home}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Numero de telephone de l'employé :</Typography>
                <Typography>{form.telNumber}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Sexe de l'employé :</Typography>
                <Typography>{form.sexe}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Groupe Sanguin:</Typography>
                <Typography>{form.bloodtype ? form.bloodtype : 'N/D'}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Numero d'assurance de l'employé :</Typography>
                <Typography>{form.insuranceNumber ? form.insuranceNumber : 'N/D'}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Poste de l'employé :</Typography>
                <Typography>{form.poste}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Typography fontWeight={600}>Departement de l'employé :</Typography>
                <Typography>{form.department}</Typography>
              </Box>
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <Typography fontWeight={600}>Etat du compte :</Typography>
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
        ) : isDelete ? (
          <Alert severity="warning">
            Êtes-vous sûr de vouloir <b>{form.status ? "desactiver" : "activer"}</b>  <strong>{form.employeefirstname}{form.employeename}</strong> ? Cette action est irréversible.
          </Alert>
        ) : (
          <div className="flex flex-col gap-4 mt-2">
            <TextField label="Matricule" name="matricule" value={form.matricule} onChange={handleChange} fullWidth required />
            <TextField label="Prénom" name="employeefirstname" value={form.employeefirstname} onChange={handleChange} fullWidth required />
            <TextField label="Nom" name="employeename" value={form.employeename} onChange={handleChange} fullWidth required />
            <TextField fullWidth label="Date de naissance" type="date"  name="birthday" value={form.birthday} onChange={handleChange} InputLabelProps={{ shrink: true }} />
            <TextField label="Lieu de naissance" name="birthplace" value={form.birthplace} onChange={handleChange} fullWidth required />
            <TextField label="Email" name="email" value={form.email} onChange={handleChange} fullWidth required />
            <TextField label="Téléphone" name="telNumber" value={form.telNumber} onChange={handleChange} fullWidth required />
            <TextField label="Adresse" name="home" value={form.home} onChange={handleChange} fullWidth />
            <TextField label="Numero d'assurance" name="insuranceNumber" value={form.insuranceNumber} onChange={handleChange} fullWidth />
            <TextField select label="Sexe" name="sexe" value={form.sexe} onChange={handleChange} fullWidth required>
              <MenuItem value="">-- Sélectionner --</MenuItem>
              {SEXES.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </TextField>
            {form.sexe === "FEMME" && (
              <TextField
                label="Statut grossesse"
                name="pregnancyStatus"
                value={form.pregnancyStatus ? "true" : "false"}
                onChange={handleChange}
                fullWidth
                select
              >
                <MenuItem value="true">Enceinte</MenuItem>
                <MenuItem value="false">Non enceinte</MenuItem>
              </TextField>
            )}
             <TextField select label="Groupe Sanguin" name="bloodtype" value={form.bloodtype} onChange={handleChange} fullWidth >
              <MenuItem value="">-- Sélectionner --</MenuItem>
              {BLOODTYPES.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </TextField>
            <TextField label="Poste" name="poste" value={form.poste} onChange={handleChange} fullWidth required />
            <TextField select label="Departement" name="department" value={form.department} onChange={handleChange} fullWidth required>
              <MenuItem value="">-- Sélectionner --</MenuItem>
              {DEPARTMENTS.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </TextField>
            <TextField select label="Type de contrat" name="type" value={form.type} onChange={handleChange} fullWidth required>
              <MenuItem value="">-- Sélectionner --</MenuItem>
              {TYPES.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </TextField>
          </div>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fermer</Button>
        {mode !== "detail" && (
          <Button onClick={handleSubmit} variant="contained" color={(mode === "delete") ? (form.status) ? "error" : "success": "primary"}>
            {mode === "create" ? "Créer" : mode === "edit" ? "Modifier" : (form.status) ? "desactiver" : "activer"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default EmployeeModal;
