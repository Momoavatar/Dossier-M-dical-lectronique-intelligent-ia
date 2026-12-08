import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Box, Typography, Paper, IconButton, CircularProgress } from "@mui/material";
import { Trash, FileText } from "lucide-react";
import api from "../../../api/Axios";

interface Document {
  documentId?: number;
  filename: string;
  originalname: string;
  path: string;
  uploading?: boolean;
}

interface Props {
  consultationId: number;
  onUploadSuccess: (doc: Document) => void;
}

const BilanUpload = ({ consultationId, onUploadSuccess }: Props) => {
  const [files, setFiles] = useState<Document[]>([]);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    acceptedFiles.forEach(async (file) => {
      const tempDoc: Document = {
        filename: file.name,
        originalname: file.name,
        path: "",
        uploading: true,
      };
      setFiles((prev) => [...prev, tempDoc]);
  
      // FormData correct
      const formData = new FormData();
      formData.append("file", file); 
      formData.append("type", "bilan");
      formData.append("consultation_id", consultationId.toString());
      
      try {
        const { data } = await api.post("/upload-module/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
  
        setFiles((prev) =>
          prev.map((f) =>
            f.filename === file.name ? { ...data, uploading: false } : f
          )
        );
  
        onUploadSuccess(data);
      } catch (error) {
        console.error(error);
        setFiles((prev) => prev.filter((f) => f.filename !== file.name));
      }
    });
  }, [consultationId, onUploadSuccess]);
  

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [] },
  });

  return (
    <Box mb={3}>
      <Paper
        {...getRootProps()}
        sx={{
          p: 3,
          border: "2px dashed #1976d2",
          textAlign: "center",
          cursor: "pointer",
          bgcolor: isDragActive ? "#e3f2fd" : "transparent",
        }}
      >
        <input {...getInputProps()} />
        {isDragActive ? (
          <Typography>Déposez le fichier ici...</Typography>
        ) : (
          <Typography>Glissez & déposez un PDF ou cliquez pour sélectionner</Typography>
        )}
      </Paper>

      {/* Affichage des fichiers uploadés */}
      <Box mt={2} display="flex" flexDirection="column" gap={1}>
        {files.map((file) => (
          <Box
            key={file.filename}
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            p={1}
            bgcolor="#f5f5f5"
            borderRadius={1}
          >
            <Box display="flex" alignItems="center" gap={1}>
              <FileText size={20} />
              <Typography>{file.originalname}</Typography>
              {file.uploading && <CircularProgress size={16} sx={{ ml: 1 }} />}
            </Box>
            {!file.uploading && (
              <Box>
                <a
                  href={`/api-med/v1/upload-module/medical-files/${file.filename}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ marginRight: 8 }}
                >
                  Télécharger
                </a>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => setFiles((prev) => prev.filter((f) => f.filename !== file.filename))}
                >
                  <Trash size={16} />
                </IconButton>
              </Box>
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default BilanUpload;
