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
    Info,
    AlertTriangle,
    Clock,
    User,
    Globe,
    Monitor
  } from "lucide-react";
import type { Audit } from "./audit.types";
  
  interface AuditCardProps {
    audit: Audit;
    handleViewDetails: (audit: Audit) => void;
  }
  
  const AuditCard = ({ audit, handleViewDetails }: AuditCardProps) => {
    const getBrowserInfo = (browserString: string) => {
      if (browserString.includes("Chrome")) return "Chrome";
      if (browserString.includes("Firefox")) return "Firefox";
      if (browserString.includes("Safari")) return "Safari";
      if (browserString.includes("Edge")) return "Edge";
      if(browserString.includes("Postman")) return "Postman";
      return "Unknown";
    };
    return (
      <Card
        sx={{
          width: '100%',
          transition: "all 0.3s ease",
          "&:hover": {
            transform: "translateY(-4px)",
            boxShadow: 2,
          },
        }}
      >
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center">
            {/* Icon and Level */}
            <Box display="flex" alignItems="center" gap={1}>
              {audit.level === "info" && <Info size={24} color="#1976d2" />}
              {audit.level === "warn" && <AlertTriangle size={24} color="#ffa726" />}
              {audit.level === "error" && <AlertTriangle size={24} color="#f44336" />}
            </Box>
  
            {/* Main Info */}
            <Stack flexGrow={1} spacing={0.5}>
              <Typography variant="body1" fontWeight={600}>
                {audit.message}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {audit.context}
              </Typography>
            </Stack>
  
            {/* Details */}
            <Stack direction="row" spacing={2} alignItems="center">
            <Chip icon={<Clock size={16} />} label={`Durée: ${audit.duration}ms`} 
                      color={`${audit.duration < 100 ? 'success' : 'warning'}`} size="small"/>
              <Chip label={`${getBrowserInfo(audit.browser)}`} icon={<Monitor size={14}/>} size="small"/>
              <Chip label={audit.ipAddress} icon={<Globe size={14} />} size="small" />
              <Chip label={`User ID: ${audit.userId}`} icon={<User size={14} />} size="small" />
            </Stack>
  
            {/* Actions */}
            <Box>
              <Tooltip title="Voir les détails">
                <IconButton
                  size="small"
                  onClick={() => handleViewDetails(audit)}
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
  
  export default AuditCard;
