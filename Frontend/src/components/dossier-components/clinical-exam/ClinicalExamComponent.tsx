import {
  Typography,
  Divider,
  Box,
  Alert,
  Tabs,
  Tab,
  TextField,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  CircularProgress,
  Tooltip,
  Chip,
} from "@mui/material";
import { Plus, Trash2, CheckCircle } from "lucide-react";
import { useAuth } from "../../AuthContext";
import { useEffect } from "react";
import { useClinicalExam } from "../../../hooks/ClinicalExam-hooks";

interface ClinicalExamenProps {
  onRefetch: (message: string) => void;
  consultationId: number;
}

const ClinicalExamComponent = ({ consultationId, onRefetch }: ClinicalExamenProps) => {
  const { hasPermission } = useAuth();
  const { activeTab, initialLoading, saving, error, successMessage,
    questionAnswers, questions, physicalExams, conclusions, actions} = useClinicalExam({consultationId, onRefetch})

  // Initial load
  useEffect(() => {
    const loadData = async () => {
      actions.setInitialLoading(true);
      const availableQuestions = await actions.fetchQuestions();
      await actions.fetchClinicalExam(availableQuestions);
      actions.setInitialLoading(false);
    };
    loadData();
  }, [consultationId]);

  const canEdit = hasPermission("create_consultation") || hasPermission("update_consultation");

  if (initialLoading) {
    return (
        <Box display="flex" justifyContent="center" alignItems="center" py={4}>
          <CircularProgress />
          <Typography ml={2}>Chargement de l'examen clinique...</Typography>
        </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        <Typography
          variant="h5"
          fontWeight={700}
          color="primary.main"
          display="flex"
          alignItems="center"
          gap={1}
        >
          <span role="img" aria-label="examen">🩺</span>
          Examen Clinique
        </Typography>
        {canEdit && (
          <Tooltip title={saving ? "Enregistrement en cours..." : "Valider l'examen"}>
            <span>
              <IconButton
                color="success"
                onClick={actions.handleSave}
                disabled={saving || !consultationId}
                sx={{
                  bgcolor: saving ? 'grey.300' : 'success.main',
                  color: 'white',
                  '&:hover': {
                    bgcolor: 'success.dark',
                  },
                  '&.Mui-disabled': {
                    bgcolor: 'grey.300',
                    color: 'grey.500',
                  },
                }}
              >
                {saving ? <CircularProgress size={24} color="inherit" /> : <CheckCircle size={24} />}
              </IconButton>
            </span>
          </Tooltip>
        )}
      </Box>

      <Divider sx={{ mb: 2 }} />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => actions.setError(null)}>
          {error}
        </Alert>
      )}

      {successMessage && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => actions.setSuccessMessage(null)}>
          {successMessage}
        </Alert>
      )}

      {/* Tabs for Questionnaire and Physical Exams */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3 }}>
        <Tabs value={activeTab} onChange={(_, newValue) => actions.setActiveTab(newValue)}>
          <Tab label="Questionnaires" />
          <Tab label="Examen Physique" />
        </Tabs>
      </Box>

      {/* Tab Panel 0: Questionnaires */}
      {activeTab === 0 && (
        <Box>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6" fontWeight={600}>
              Questions / Réponses
            </Typography>
            {canEdit && (
              <Tooltip title="Ajouter une question">
                <IconButton
                  onClick={actions.addQuestionAnswer}
                  color="primary"
                  size="small"
                  sx={{
                    border: '1px solid',
                    borderColor: 'primary.main',
                  }}
                >
                  <Plus size={18} />
                </IconButton>
              </Tooltip>
            )}
          </Box>

          <Stack spacing={2}>
            {questionAnswers.map((qa, index) => {
              const selectedQuestion = actions.getQuestionById(qa.questionId);
              const isBooleanType = selectedQuestion?.type === "boolean";

              return (
                <Box
                  key={index}
                  sx={{
                    p: 2,
                    border: "1px solid #e0e0e0",
                    borderRadius: 2,
                    bgcolor: "#fafafa",
                  }}
                >
                  <Box display="flex" gap={2} alignItems="flex-start">
                    <FormControl fullWidth size="small" disabled={!canEdit}>
                      <InputLabel>Question *</InputLabel>
                      <Select
                        value={qa.questionId || ""}
                        onChange={(e) =>
                          actions.updateQuestionId(index, Number(e.target.value))
                        }
                        label="Question *"
                      >
                        <MenuItem value="">
                          <em>Sélectionner une question</em>
                        </MenuItem>
                        {questions.map((q) => (
                          <MenuItem key={q.questionId} value={q.questionId}>
                            {q.label}
                            <Chip
                              label={q.type === "boolean" ? "Oui/Non" : "Texte"}
                              size="small"
                              sx={{ ml: 1 }}
                            />
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    {qa.questionId > 0 && (
                      isBooleanType ? (
                        <FormControl fullWidth size="small" disabled={!canEdit}>
                          <InputLabel>Réponse *</InputLabel>
                          <Select
                            value={qa.response || ""}
                            onChange={(e) =>
                              actions.updateResponse(index, e.target.value)
                            }
                            label="Réponse *"
                          >
                            <MenuItem value="">
                              <em>Sélectionner</em>
                            </MenuItem>
                            <MenuItem value="Oui">Oui</MenuItem>
                            <MenuItem value="Non">Non</MenuItem>
                          </Select>
                        </FormControl>
                      ) : (
                        <TextField
                          fullWidth
                          size="small"
                          label="Réponse"
                          value={qa.response || ""}
                          onChange={(e) =>
                            actions.updateResponse(index, e.target.value)
                          }
                          multiline
                          rows={2}
                          disabled={!canEdit}
                        />
                      )
                    )}

                    {canEdit && (
                      <IconButton
                        onClick={() => actions.removeQuestionAnswer(index)}
                        color="error"
                        size="small"
                      >
                        <Trash2 size={18} />
                      </IconButton>
                    )}
                  </Box>
                </Box>
              );
            })}
          </Stack>

          {questionAnswers.length === 0 && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Aucune question ajoutée. Cliquez sur le bouton "+" pour ajouter une question.
            </Alert>
          )}
        </Box>
      )}

      {/* Tab Panel 1: Physical Exams */}
      {activeTab === 1 && (
        <Box>
          <TextField
            name="physicalExams"
            label="Examen Physique *"
            value={physicalExams}
            onChange={(e) => actions.setPhysicalExams(e.target.value)}
            fullWidth
            required
            multiline
            rows={8}
            disabled={!canEdit}
            error={!physicalExams.trim() && error !== null}
            helperText={
              !physicalExams.trim() && error !== null
                ? "Le champ est obligatoire"
                : ""
            }
          />
        </Box>
      )}

      {/* Conclusions Section (Always visible below tabs) */}
      <Box mt={4}>
        <Divider sx={{ mb: 3 }} />
        <Typography variant="h6" fontWeight={600} mb={2}>
          Conclusions
        </Typography>
        <TextField
          name="conclusions"
          label="Conclusions *"
          value={conclusions}
          onChange={(e) => actions.setConclusions(e.target.value)}
          fullWidth
          required
          multiline
          rows={5}
          disabled={!canEdit}
          error={!conclusions.trim() && error !== null}
          helperText={
            !conclusions.trim() && error !== null ? "Le champ est obligatoire" : ""
          }
        />
      </Box>
    </Box>
  );
};

export default ClinicalExamComponent;