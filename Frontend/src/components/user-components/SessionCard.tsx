import {
  Box,
  Typography,
  Stack,
  Card,
  CardContent,
  Chip,
  Tooltip,
  IconButton,
} from "@mui/material";
import {
  Eye,
  Shield,
  ShieldOff,
  Wifi,
  WifiOff,
  Calendar,
  MapPin,
  Monitor,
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

interface SessionCardProps {
    session: Session;
    handleViewDetails: (session: Session)=> void;
}

const SessionCard = ({ session, handleViewDetails }: SessionCardProps) => {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString("fr-FR", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        });
      };
    
      const getBrowserInfo = (browserString: string) => {
        if (browserString.includes("Chrome")) return "Chrome";
        if (browserString.includes("Firefox")) return "Firefox";
        if (browserString.includes("Safari")) return "Safari";
        if (browserString.includes("Edge")) return "Edge";
        if(browserString.includes("Postman")) return "Postman";
        return "Unknown";
      };
    
      const getOSInfo = (browserString: string) => {
        if (browserString.includes("Windows")) return "Windows";
        if (browserString.includes("Macintosh")) return "macOS";
        if (browserString.includes("Linux")) return "Linux";
        if (browserString.includes("Android")) return "Android";
        if (browserString.includes("iPhone") || browserString.includes("iPad"))
          return "iOS";
        return "Unknown";
      };
  return (
    <Card
      sx={{
        height: "100%",
        transition: "all 0.3s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: 2,
        },
      }}
    >
      <CardContent>
        <Stack spacing={2}>
          {/* Header with user info and status */}
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="flex-start"
          >
            <Box display="flex" alignItems="center" gap={2}>
              <Box>
                <Typography variant="body1" fontWeight={600} fontSize={18}>
                  {session.user.username}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {session.user.email}
                </Typography>
              </Box>
            </Box>
            <Stack direction="column" spacing={1}>
              <Chip
                icon={
                  session.isActive ? <Wifi size={12} /> : <WifiOff size={12} />
                }
                label={session.isActive ? "Actif" : "Inactif"}
                color={session.isActive ? "success" : "default"}
                size="small"
              />
              <Chip
                icon={
                  session.verified ? (
                    <Shield size={12} />
                  ) : (
                    <ShieldOff size={12} />
                  )
                }
                label={session.verified ? "Vérifié" : "Non vérifié"}
                color={session.verified ? "success" : "warning"}
                size="small"
              />
            </Stack>
          </Box>

          {/* Session details */}
          <Stack spacing={1}>
            <Box display="flex" alignItems="center" gap={1}>
              <Monitor size={16} color="#666" />
              <Typography variant="body2">
                {getBrowserInfo(session.browser)} sur{" "}
                {getOSInfo(session.browser)}
              </Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <MapPin size={16} color="#666" />
              <Typography variant="body2">{session.ipAddress}</Typography>
            </Box>
            <Box display="flex" alignItems="center" gap={1}>
              <Calendar size={16} color="#666" />
              <Typography variant="body2">
                {formatDate(session.createdAt)}
              </Typography>
            </Box>
          </Stack>

          {/* Actions */}
          <Box display="flex" justifyContent="flex-end" gap={1}>
            <Tooltip title="Voir les détails">
              <IconButton
                size="small"
                onClick={() => handleViewDetails(session)}
                color="primary"
              >
                <Eye size={16} />
              </IconButton>
            </Tooltip>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default SessionCard