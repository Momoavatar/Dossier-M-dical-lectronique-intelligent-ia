import { useEffect, useState } from "react";
import {
  Box,
  Alert,
  CardContent,
  CircularProgress,
  Typography,
  Card,
  Stack,
  Button
} from "@mui/material";
import { ArrowLeft } from "lucide-react";
import api from "../../api/Axios";
import { useParams } from "react-router-dom";
import Layout from "../../components/Layout";
import { Settings } from "lucide-react";

interface ModulePermissions {
  [moduleName: string]: Array<{
    actionId: number;
    actionName: string;
  }>;
}

const PermissionPage = () => {
  const [allPermissions, setAllPermissions] = useState<ModulePermissions>({});
  const [assignedActions, setAssignedActions] = useState<number[]>([]);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [loadingActionIds, setLoadingActionIds] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [lastModifiedAt, setLastModifiedAt] = useState<Date | null>(null);
  const [roleName, setRoleName] = useState<string>("");
  const { id } = useParams();

  const fetchPermissions = async () => {
    setGlobalLoading(true);
    try {
      const [allPermRes, rolePermRes] = await Promise.all([
        api.get("/roles/permissions/all"),
        api.get(`/roles/${id}/permissions`),
      ]);
      setAllPermissions(allPermRes.data.data);

      const assigned = Object.values(rolePermRes.data.data.permissionsByModule)
        .flat()
        .map((p: any) => p.actionId);

      setAssignedActions(assigned);
    } catch (err) {
      setError("Erreur lors du chargement des permissions.");
    } finally {
      setGlobalLoading(false);
    }
  };

  const fetchRoleName = async () => {
    try {
      const res = await api.get(`/roles/${id}`);
      setRoleName(res.data.data.roleName);
    } catch (err) {
      setRoleName("");
    }
  };

  useEffect(() => {
    fetchPermissions();
    fetchRoleName();
  }, [id]);

  const handleToggle = async (actionId: number, isAssigned: boolean) => {
    setLoadingActionIds((prev) => [...prev, actionId]);
    try {
      if (isAssigned) {
        await api.post(`/roles/${id}/permissions/revoke`, {
          actionIds: [actionId],
        });
        setAssignedActions((prev) => prev.filter((id) => id !== actionId));
      } else {
        await api.post(`/roles/${id}/permissions/assign`, {
          actionIds: [actionId],
        });
        setAssignedActions((prev) => [...prev, actionId]);
      }
      setLastModifiedAt(new Date());
    } catch (err) {
      setError("Erreur lors de la mise à jour des permissions.");
    } finally {
      setLoadingActionIds((prev) => prev.filter((id) => id !== actionId));
    }
  };

  return (
    <Layout>
      <Box sx={{ background: "#f6f8fa", minHeight: "100vh", py: 4, p: 2 }}>
        <Box display="flex" alignItems="center" gap={2} mb={3}>
          <Settings size={32} color="#1976d2" />
          <Typography variant="h4" fontWeight={700} color="primary.main">
            Gestion des Permissions du rôle{" "}
            {roleName ? roleName.toLowerCase() : ""}
          </Typography>
          <Box flexGrow={1} />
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

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {lastModifiedAt && (
          <Typography
            variant="body2"
            color="success.main"
            sx={{ fontStyle: "italic", mb: 3 }}
          >
            Dernière modification réussie à{" "}
            {lastModifiedAt.toLocaleTimeString()}
          </Typography>
        )}

        {globalLoading ? (
          <Box display="flex" justifyContent="center" my={6}>
            <CircularProgress />
          </Box>
        ) : (
          <Stack direction="row" flexWrap="wrap" spacing={3} useFlexGap>
            {Object.keys(allPermissions).map((module) => (
              <Box
                key={module}
                flexBasis={{ xs: "100%", sm: "48%", md: "31%" }}
                flexGrow={1}
                minWidth={280}
                mb={3}
              >
                <Card sx={{ height: "100%", borderRadius: 3, boxShadow: 2 }}>
                  <CardContent>
                    <Typography variant="h6" color="primary" gutterBottom>
                      {module}
                    </Typography>
                    {allPermissions[module].map((perm) => {
                      const isAssigned = assignedActions.includes(
                        perm.actionId
                      );
                      const isLoading = loadingActionIds.includes(
                        perm.actionId
                      );

                      return (
                        <Box
                          key={perm.actionId}
                          display="flex"
                          alignItems="center"
                          justifyContent="space-between"
                          py={1}
                        >
                          <Typography variant="body2">
                            {perm.actionName}
                          </Typography>
                          <Box display="flex" alignItems="center" gap={1}>
                            {isAssigned ? (
                              <Button
                                variant="contained"
                                color="error"
                                size="small"
                                onClick={() => handleToggle(perm.actionId, true)}
                                disabled={isLoading}
                              >
                                Retirer
                              </Button>
                            ) : (
                              <Button
                                variant="contained"
                                color="success"
                                size="small"
                                onClick={() => handleToggle(perm.actionId, false)}
                                disabled={isLoading}
                              >
                                Attribuer
                              </Button>
                            )}
                            {isLoading && (
                              <CircularProgress size={16} color="primary" />
                            )}
                          </Box>
                        </Box>
                      );
                    })}
                  </CardContent>
                </Card>
              </Box>
            ))}
          </Stack>
        )}
      </Box>
    </Layout>
  );
};

export default PermissionPage;
