import { Box, Typography, Paper, Tooltip,IconButton } from "@mui/material";
import { FileText, Trash, Download } from "lucide-react";
import type { MedDocument } from "../../service/MedicalInterface";

interface DocumentCardProps {
  documents: MedDocument[];
  onDownload: (filename: string) => void;
  onDeleteDocument: (filename: string) => void;
}

const DocumentCard = ({ documents, onDownload, onDeleteDocument }: DocumentCardProps) => {
  return (
    <Paper sx={{ p: 2, mb: 2, borderRadius: 2 }}>
      <Box display="flex" gap={1} mt={2} flexWrap="wrap">
        {documents.map((doc) => (
          <Paper
            key={doc.documentId}
            variant="outlined"
            sx={{ display: "flex", alignItems: "center", gap: 1, p: 1, borderRadius: 1 }}
          >
            <FileText size={20} />
            <Typography noWrap>{`${doc.type} - ${doc.filePath.substring(0, 6)}.pdf`}</Typography>
              <>
                <IconButton>
                    <Tooltip title="Telecharger le fichier">
                      <Download size={16} onClick={()=> onDownload(doc.filePath)}/>
                    </Tooltip>
                </IconButton>
                <IconButton size="small" color="error" onClick={() => onDeleteDocument(String(doc.documentId))}>
                  <Trash size={16} />
                </IconButton>
              </>
          </Paper>
        ))}
      </Box>
    </Paper>
  );
};

export default DocumentCard;
