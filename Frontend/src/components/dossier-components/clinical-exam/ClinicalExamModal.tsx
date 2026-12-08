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
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Divider,
  Chip
} from "@mui/material";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ClinicalExam, Question } from "../../../service/MedicalInterface";
import api from "../../../api/Axios";

interface Props {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit" | "detail" | "delete";
  id?: number;
  consultationId?: number;
  onSuccess?: () => void;
}

interface QuestionAnswer {
  questionId: number;
  response: string;
  answerId?: number;
}

const ClinicalExamModal = ({ open, onClose, mode, id, consultationId, onSuccess }: Props) => {
  const [form, setForm] = useState<Partial<ClinicalExam>>({
    clinicalExaminationId: 0,
    consultationId: consultationId || 0,
    physicalExams: "",
    conclusions: "",
    answers: []
  });

  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionAnswers, setQuestionAnswers] = useState<QuestionAnswer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isDetail = mode === "detail";
  const isDelete = mode === "delete";

  // Fetch available questions
  const fetchQuestions = async () => {
    try {
      const res = await api.get("/questionnaire/question");
      setQuestions(res.data || []);
    } catch (err) {
      console.error("Erreur lors du chargement des questions:", err);
    }
  };

  const fetchExamen = async () => {
    if (id && (mode === "edit" || isDetail || isDelete)) {
      setLoading(true);
      try {
        const res = await api.get(`/clinicalExam/${id}`);
        setForm(res.data);
        
        // Convert answers to questionAnswers format
        if (res.data.answers) {
          const converted = res.data.answers.map((ans: any) => ({
            answerId: ans.answerId,
            questionId: ans.questionId,
            response: ans.response || ""
          }));
          setQuestionAnswers(converted);
        }
      } catch (err) {
        console.error("Erreur lors du chargement:", err);
        setError("Erreur lors du chargement des données de l'examen.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const addQuestionAnswer = () => {
    setQuestionAnswers([...questionAnswers, { questionId: 0, response: "" }]);
  };

  const removeQuestionAnswer = (index: number) => {
    setQuestionAnswers(questionAnswers.filter((_, i) => i !== index));
  };

  const updateQuestionAnswer = (index: number, field: keyof QuestionAnswer, value: any) => {
    const updated = [...questionAnswers];
    updated[index] = { ...updated[index], [field]: value };
    setQuestionAnswers(updated);
  };

  const getQuestionById = (questionId: number): Question | undefined => {
    return questions.find(q => q.questionId === questionId);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      if (!form.physicalExams?.trim() || !form.conclusions?.trim()) {
        setError("Les champs 'Examen Physique' et 'Conclusions' sont obligatoires.");
        setLoading(false);
        return;
      }

      if (questionAnswers.length === 0) {
        setError("Veuillez ajouter au moins une question/réponse.");
        setLoading(false);
        return;
      }

      // Validate all questions are selected and answered
      for (let i = 0; i < questionAnswers.length; i++) {
        if (!questionAnswers[i].questionId) {
          setError(`Veuillez sélectionner une question pour la ligne ${i + 1}.`);
          setLoading(false);
          return;
        }
        const question = getQuestionById(questionAnswers[i].questionId);
        if (question?.type === "boolean" && !questionAnswers[i].response) {
          setError(`Veuillez sélectionner une réponse (Oui/Non) pour "${question.label}".`);
          setLoading(false);
          return;
        }
      }

      const dataToSend = {
        consultationId: form.consultationId,
        physicalExams: form.physicalExams,
        conclusions: form.conclusions,
        answers: questionAnswers.map(qa => ({
          questionId: qa.questionId,
          response: qa.response || null,
          answerId: qa.answerId 
        }))
      };

      if (mode === "create") {
        await api.post("/clinicalExam", dataToSend);
      } else if (mode === "edit" && id) {
        await api.patch(`/clinicalExam/${id}`, dataToSend);
      } else if (mode === "delete" && id) {
        await api.delete(`/clinicalExam/${id}`);
      }

      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error("Erreur lors de la soumission:", err);

      if (err.response?.status === 409) {
        setError("Conflit : Données déjà existantes.");
      } else if (err.response?.status === 404) {
        setError("Examen introuvable.");
      } else if (err.response?.status === 400) {
        setError("Données invalides. Veuillez vérifier vos informations.");
      } else {
        setError(
          mode === "create"
            ? "Erreur lors de la création de l'examen."
            : mode === "edit"
            ? "Erreur lors de la modification de l'examen."
            : "Erreur lors de la suppression de l'examen."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    setError("");
    fetchQuestions();

    if (mode === "create") {
      setForm({
        clinicalExaminationId: 0,
        consultationId: consultationId || 0,
        physicalExams: "",
        conclusions: "",
        answers: []
      });
      setQuestionAnswers([]);
    } else if (mode === "edit" || mode === "detail" || mode === "delete") {
      fetchExamen();
    }
  }, [open, mode, consultationId, id]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {mode === "create" && "Ajouter un examen clinique"}
        {mode === "edit" && "Modifier un examen clinique"}
        {mode === "detail" && "Détails de l'examen clinique"}
        {mode === "delete" && "Supprimer un examen clinique"}
      </DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box className="flex justify-center my-10">
            <CircularProgress />
          </Box>
        ) : isDetail ? (
          <Box mt={2}>
            <Stack spacing={3}>
              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom color="primary">
                  Questions / Réponses
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {form.answers && form.answers.length > 0 ? (
                  <Stack spacing={2}>
                    {form.answers.map((answer, index) => (
                      <Box 
                        key={answer.answerId} 
                        sx={{ 
                          p: 2, 
                          bgcolor: '#f5f5f5', 
                          borderRadius: 2,
                          border: '1px solid #e0e0e0'
                        }}
                      >
                        <Typography fontWeight={600} color="text.primary" gutterBottom>
                          Question {index + 1}: {answer.question.label}
                        </Typography>
                        {/* <Typography color="text.secondary">
                          <strong>Type:</strong> {answer.question.type === 'boolean' ? 'Oui/Non' : 'Texte libre'}
                        </Typography> */}
                        <Typography color="text.secondary">
                          <strong>Réponse:</strong> {answer.response || "Aucune réponse"}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Typography color="text.secondary">Aucune question/réponse</Typography>
                )}
              </Box>

              <Divider />

              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom color="primary">
                  Examen Physique
                </Typography>
                <Typography color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>
                  {form.physicalExams || "N/A"}
                </Typography>
              </Box>

              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom color="primary">
                  Conclusions
                </Typography>
                <Typography color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>
                  {form.conclusions || "N/A"}
                </Typography>
              </Box>

              <Box>
                <Typography variant="h6" fontWeight={600} gutterBottom color="primary">
                  Date d'examen
                </Typography>
                <Typography color="text.secondary">
                  {form.examDate
                    ? new Date(form.examDate).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    : "N/A"}
                </Typography>
              </Box>
            </Stack>
          </Box>
        ) : isDelete ? (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Êtes-vous sûr de vouloir supprimer l'examen du{" "}
            <strong>
              {form.examDate ? new Date(form.examDate).toLocaleString('fr-FR') : ""}
            </strong>{" "}
            ?
            <br />
            Cette action est irréversible.
          </Alert>
        ) : (
          <div className="flex flex-col gap-4 mt-4">
            {/* Questions/Réponses Section */}
            <Box>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight={600}>
                  Questions / Réponses
                </Typography>
                <Button
                  startIcon={<Plus size={18} />}
                  onClick={addQuestionAnswer}
                  variant="outlined"
                  size="small"
                >
                  Ajouter une question
                </Button>
              </Box>

              <Stack spacing={2}>
                {questionAnswers.map((qa, index) => {
                  const selectedQuestion = getQuestionById(qa.questionId);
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
                        <FormControl fullWidth size="small">
                          <InputLabel>Question *</InputLabel>
                          <Select
                            value={qa.questionId || ""}
                            onChange={(e) =>
                              updateQuestionAnswer(index, "questionId", Number(e.target.value))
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
                                  label={q.type === 'boolean' ? 'Oui/Non' : 'Texte'} 
                                  size="small" 
                                  sx={{ ml: 1 }}
                                />
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>

                        {qa.questionId > 0 && (
                          isBooleanType ? (
                            <FormControl fullWidth size="small">
                              <InputLabel>Réponse *</InputLabel>
                              <Select
                                value={qa.response || ""}
                                onChange={(e) =>
                                  updateQuestionAnswer(index, "response", e.target.value)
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
                                updateQuestionAnswer(index, "response", e.target.value)
                              }
                              multiline
                              rows={2}
                            />
                          )
                        )}

                        <IconButton
                          onClick={() => removeQuestionAnswer(index)}
                          color="error"
                          size="small"
                        >
                          <Trash2 size={18} />
                        </IconButton>
                      </Box>
                    </Box>
                  );
                })}
              </Stack>

              {questionAnswers.length === 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Aucune question ajoutée. Cliquez sur "Ajouter une question" pour commencer.
                </Alert>
              )}
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Physical Exams */}
            <TextField
              name="physicalExams"
              label="Examen Physique *"
              value={form.physicalExams || ""}
              onChange={handleChange}
              fullWidth
              required
              multiline
              rows={3}
              error={!form.physicalExams?.trim() && error !== ""}
              helperText={
                !form.physicalExams?.trim() && error !== ""
                  ? "Le champ est obligatoire"
                  : ""
              }
            />

            {/* Conclusions */}
            <TextField
              name="conclusions"
              label="Conclusions *"
              value={form.conclusions || ""}
              onChange={handleChange}
              fullWidth
              required
              multiline
              rows={3}
              error={!form.conclusions?.trim() && error !== ""}
              helperText={
                !form.conclusions?.trim() && error !== ""
                  ? "Le champ est obligatoire"
                  : ""
              }
            />
          </div>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Annuler
        </Button>
        {mode !== "detail" && (
          <Button
            onClick={handleSubmit}
            variant="contained"
            color={mode === "delete" ? "error" : "primary"}
            disabled={loading}
          >
            {loading ? (
              <CircularProgress size={20} />
            ) : mode === "create" ? (
              "Enregistrer"
            ) : mode === "edit" ? (
              "Modifier"
            ) : (
              "Supprimer"
            )}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ClinicalExamModal;