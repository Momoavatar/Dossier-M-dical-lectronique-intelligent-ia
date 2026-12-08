import { useState } from "react";
import api from "../api/Axios";
import type { ClinicalExam, Question } from "../service/MedicalInterface";

interface useClinicalExamProps {
    consultationId: number;
    onRefetch: (message: string) => void;
}

interface QuestionAnswer {
    answerId?: number;
    questionId: number;
    response: string;
  }

export const useClinicalExam = ({consultationId, onRefetch}: useClinicalExamProps) => {
  const [activeTab, setActiveTab] = useState(0);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Data states
  const [clinicalExam, setClinicalExam] = useState<ClinicalExam | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionAnswers, setQuestionAnswers] = useState<QuestionAnswer[]>([]);
  const [physicalExams, setPhysicalExams] = useState("");
  const [conclusions, setConclusions] = useState("");

  // Fetch all available questions
  const fetchQuestions = async () => {
    try {
      const res = await api.get("/questionnaire/question");
      const activeQuestions = (res.data || []).filter((q: Question) => q.isActive);
      setQuestions(activeQuestions);
      return activeQuestions;
    } catch (err) {
      console.error("Erreur lors du chargement des questions:", err);
      setError("Impossible de charger les questions");
      return [];
    }
  };

  // Fetch existing clinical exam for this consultation
  const fetchClinicalExam = async (availableQuestions: Question[]) => {
    try {
      const res = await api.get(`/clinicalExam/consultation/${consultationId}`);
      const exams = res.data || [];
      
      if (exams.length > 0) {
        // Get the most recent exam
        const latestExam = exams[0];
        setClinicalExam(latestExam);
        setPhysicalExams(latestExam.physicalExams || "");
        setConclusions(latestExam.conclusions || "");
        
        if (latestExam.answers && latestExam.answers.length > 0) {
          const converted = latestExam.answers.map((ans: any) => ({
            answerId: ans.answerId,
            questionId: ans.questionId,
            response: ans.response || "",
          }));
          setQuestionAnswers(converted);
        } else {
          // Si pas de réponses, initialiser avec les questions par défaut
          const defaultQuestions = availableQuestions
            .filter((q: Question) => q.default)
            .map((q: Question) => ({
              questionId: q.questionId,
              response: "",
            }));
          setQuestionAnswers(defaultQuestions);
        }
      } else {
        // No exam exists, initialize with default questions
        const defaultQuestions = availableQuestions
          .filter((q: Question) => q.default)
          .map((q: Question) => ({
            questionId: q.questionId,
            response: "",
          }));
        setQuestionAnswers(defaultQuestions);
      }
    } catch (err: any) {
      console.error("Erreur lors du chargement de l'examen clinique:", err);
      if (err.response?.status === 404) {
        // No exam exists, initialize with default questions
        const defaultQuestions = availableQuestions
          .filter((q: Question) => q.default)
          .slice(0, 5)
          .map((q: Question) => ({
            questionId: q.questionId,
            response: "",
          }));
        setQuestionAnswers(defaultQuestions);
      } else {
        setError("Erreur lors du chargement de l'examen clinique");
      }
    }
  };

  const addQuestionAnswer = () => {
    setQuestionAnswers([...questionAnswers, { questionId: 0, response: "" }]);
  };

  const removeQuestionAnswer = (index: number) => {
    setQuestionAnswers(questionAnswers.filter((_, i) => i !== index));
  };

  const updateQuestionId = (index: number, questionId: number) => {
    const updated = [...questionAnswers];
    updated[index] = { ...updated[index], questionId, response: "" };
    setQuestionAnswers(updated);
  };

  const updateResponse = (index: number, response: string) => {
    const updated = [...questionAnswers];
    updated[index] = { ...updated[index], response };
    setQuestionAnswers(updated);
  };

  const getQuestionById = (questionId: number): Question | undefined => {
    return questions.find(q => q.questionId === questionId);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      // Validation
      if (!physicalExams.trim()) {
        setError("Le champ 'Examen Physique' est obligatoire.");
        setActiveTab(1);
        setSaving(false);
        return;
      }

      if (!conclusions.trim()) {
        setError("Le champ 'Conclusions' est obligatoire.");
        setSaving(false);
        return;
      }

      // Filter only questions that have been answered
      const validAnswers = questionAnswers.filter(qa => {
        if (!qa.questionId) return false;
        const question = getQuestionById(qa.questionId);
        // For boolean questions, response is required
        if (question?.type === "boolean" && !qa.response) return false;
        return true;
      });

      if (validAnswers.length === 0) {
        setError("Veuillez répondre à au moins une question.");
        setActiveTab(0);
        setSaving(false);
        return;
      }

      // Check if any boolean question is missing response
      for (const qa of validAnswers) {
        const question = getQuestionById(qa.questionId);
        if (question?.type === "boolean" && !qa.response) {
          setError(`Veuillez sélectionner une réponse (Oui/Non) pour "${question.label}".`);
          setActiveTab(0);
          setSaving(false);
          return;
        }
      }

      const dataToSend = {
        consultationId,
        physicalExams,
        conclusions,
        answers: validAnswers.map(qa => ({
          questionId: qa.questionId,
          response: qa.response || null,
          answerId: qa.answerId,
        })),
      };

      if (clinicalExam) {
        // Update existing
        const response = await api.patch(`/clinicalExam/${clinicalExam.clinicalExaminationId}`, dataToSend);
      
        if (response.data.clinicalExam) {
          setClinicalExam(response.data.clinicalExam);
          
          if (response.data.clinicalExam.answers) {
            const updated = response.data.clinicalExam.answers.map((ans: any) => ({
              answerId: ans.answerId,
              questionId: ans.questionId,
              response: ans.response || "",
            }));
            setQuestionAnswers(updated);
          }
        }
        
        setSuccessMessage("Examen clinique modifié avec succès");
        onRefetch("Examen modifié avec succès");
      } else {
        // Create new
        const response = await api.post("/clinicalExam", dataToSend);
        
        if (response.data.clinicalExam) {
          setClinicalExam(response.data.clinicalExam);
          
          if (response.data.clinicalExam.answers) {
            const created = response.data.clinicalExam.answers.map((ans: any) => ({
              answerId: ans.answerId,
              questionId: ans.questionId,
              response: ans.response || "",
            }));
            setQuestionAnswers(created);
          }
        }
        
        setSuccessMessage("Examen clinique créé avec succès");
        onRefetch("Examen créé avec succès");
      }
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      console.error("Erreur lors de la sauvegarde:", err);

      if (err.response?.status === 409) {
        setError("Conflit : Données déjà existantes.");
      } else if (err.response?.status === 404) {
        setError("Consultation introuvable.");
      } else if (err.response?.status === 400) {
        setError("Données invalides. Veuillez vérifier vos informations.");
      } else {
        setError("Erreur lors de la sauvegarde de l'examen clinique.");
      }
    } finally {
      setSaving(false);
    }
  };

  return {
    activeTab, initialLoading, saving, error, successMessage, clinicalExam,
    questionAnswers, questions, physicalExams, conclusions,
    actions: {
        setError,
        setSuccessMessage,
        setInitialLoading,
        setActiveTab,
        setPhysicalExams,
        setConclusions,
        fetchClinicalExam,
        fetchQuestions,
        addQuestionAnswer,
        removeQuestionAnswer,
        updateQuestionId,
        updateResponse,
        handleSave,
        getQuestionById,
    }
  }
};