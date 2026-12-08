import { Typography, Stack, Chip, Avatar, Box } from "@mui/material";

interface User {
  userId: number;
  username: string;
  email: string;
  numeroTel: string;
  sexe: string;
  status: boolean;
  role: {
    roleName: string;
  };
}

interface UserCardProps {
  user: User;
}

const UserCard = ({ user }: UserCardProps) => {
  return (
        <Stack spacing={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar>{user.username.charAt(0)}</Avatar>
            <Box>
              <Typography variant="h6">{user.username}</Typography>
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
            </Box>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2">Statut:</Typography>
            <Chip
              label={user.status ? "Actif" : "Inactif"}
              color={user.status ? "success" : "error"}
              size="small"
            />
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2">Rôle:</Typography>
            <Typography variant="body2" fontWeight="bold">{user.role.roleName}</Typography>
          </Stack>
          <Typography variant="body2">Téléphone: {user.numeroTel}</Typography>
          <Typography variant="body2">Sexe: {user.sexe}</Typography>
        </Stack>
  );
};

export default UserCard;
