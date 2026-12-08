import { useState, useCallback, useEffect } from "react";
import type { Diagnostic } from "../service/MedicalInterface";
import api from "../api/Axios";

interface NewDiagnosticRow {
  temporaryId: string;
  date: string;
  diseaseId: number | null;
  type: string;
  status: string;
  observation: string;
}

interface ValidationErrors {
  diseaseId?: string;
  status?: string;
  type?: string;
  observation?: string;
}

interface RowValidationErrors {
  [temporaryId: string]: ValidationErrors;
}

interface ExistingRowValidationErrors {
  [id: number]: ValidationErrors;
}

interface HooksProps {
  consultationId: number;
  onRefetch: (message: string) => void;
}

export const useDiagnostic = ({ consultationId, onRefetch }: HooksProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState< "detail" | "delete" | null>(null);
  const [selectedConsultationId, setSelectedConsultationId] = useState<number | undefined>(undefined);
  const [diagnostic, setDiagnostic] = useState<Diagnostic[]>([]);
  const [selectedDiagnostic, setSelectedDiagnostic] = useState<Diagnostic | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newRows, setNewRows] = useState<NewDiagnosticRow[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [editedData, setEditedData] = useState<Record<number, Partial<Diagnostic>>>({});
  const [newRowErrors, setNewRowErrors] = useState<RowValidationErrors>({});
  const [existingRowErrors, setExistingRowErrors] = useState<ExistingRowValidationErrors>({});
  const [error, setError] = useState<string | null>(null);

  const statusColorMap: Record<
    string,
    "default" | "primary" | "success" | "warning" | "error" | "info"
  > = {
    "En cours": "info",
    Guéri: "success",
    Chronique: "warning",
    Stable: "primary",
    Critique: "error",
    Rémission: "default",
    Autres: "default",
  };

  const openModal = (mode: "detail" | "delete", id?: number, diagnostic?: Diagnostic) => {
    setModalMode(mode);
    setSelectedConsultationId(id);
    setSelectedDiagnostic(diagnostic);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalMode(null);
    setSelectedConsultationId(undefined);
    setSelectedDiagnostic(undefined);
  };

  const validateNewRow = (row: NewDiagnosticRow): ValidationErrors => {
    const errors: ValidationErrors = {};
    if (!row.diseaseId) {
      errors.diseaseId = "La maladie est requise";
    }
    if (!row.status.trim()) {
      errors.status = "L'état est requis";
    }
    if (!row.type) {
      errors.type = "Le type est requis"
    }
    return errors;
  };

  const validateExistingRow = (diagnostic: Diagnostic, editedValues: Partial<Diagnostic>): ValidationErrors => {
    const errors: ValidationErrors = {};
    const diseaseId = editedValues.diseaseId ?? diagnostic.diseaseId;
    const status = editedValues.status ?? diagnostic.status;
    const type = editedValues.type ?? diagnostic.type;

    if (!diseaseId) {
      errors.diseaseId = "La maladie est requise";
    }
    if (!status.trim()) {
      errors.status = "L'état est requis";
    }
    if (!type) {
      errors.type = "Le type est requis"
    }
    return errors;
  };

  const validateAllRows = (): boolean => {
    let isValid = true;
    const newErrors: RowValidationErrors = {};
    const existingErrors: ExistingRowValidationErrors = {};

    newRows.forEach(row => {
      const errors = validateNewRow(row);
      if (Object.keys(errors).length > 0) {
        newErrors[row.temporaryId] = errors;
        isValid = false;
      }
    });

    diagnostic.forEach(diag => {
      const editedValues = editedData[diag.diagnosticId!];
      if (editedValues && Object.keys(editedValues).length > 0) {
        const errors = validateExistingRow(diag, editedValues);
        if (Object.keys(errors).length > 0) {
          existingErrors[diag.diagnosticId!] = errors;
          isValid = false;
        }
      }
    });

    setNewRowErrors(newErrors);
    setExistingRowErrors(existingErrors);
    return isValid;
  };

  const addRow = () => {
    const todayDate = new Date().toISOString().split('T')[0];
    const newRow: NewDiagnosticRow = {
      temporaryId: `temp-${Date.now()}`,
      date: todayDate,
      diseaseId: null,
      type: "",
      status: "",
      observation: ""
    };
    setNewRows([...newRows, newRow]);
  };

  const updateNewRow = (temporaryId: string, field: keyof NewDiagnosticRow, value: string | number | null) => {
    setNewRows(newRows.map(row => (row.temporaryId === temporaryId ? { ...row, [field]: value } : row)));
    if (newRowErrors[temporaryId]) {
      const updatedErrors = { ...newRowErrors[temporaryId] };
      delete updatedErrors[field as keyof ValidationErrors];
      if (Object.keys(updatedErrors).length === 0) {
        const newErrors = { ...newRowErrors };
        delete newErrors[temporaryId];
        setNewRowErrors(newErrors);
      } else {
        setNewRowErrors({ ...newRowErrors, [temporaryId]: updatedErrors });
      }
    }
  };

  const removeNewRow = (temporaryId: string) => {
    setNewRows(newRows.filter(row => row.temporaryId !== temporaryId));
    if (newRowErrors[temporaryId]) {
      const newErrors = { ...newRowErrors };
      delete newErrors[temporaryId];
      setNewRowErrors(newErrors);
    }
  };

  const updateExistingRow = (id: number, field: keyof Diagnostic, value: string | number | null) => {
    setEditedData(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
    if (existingRowErrors[id]) {
      const updatedErrors = { ...existingRowErrors[id] };
      delete updatedErrors[field as keyof ValidationErrors];
      if (Object.keys(updatedErrors).length === 0) {
        const newErrors = { ...existingRowErrors };
        delete newErrors[id];
        setExistingRowErrors(newErrors);
      } else {
        setExistingRowErrors({ ...existingRowErrors, [id]: updatedErrors });
      }
    }
  };

  const handleSaveAll = async () => {
    if (!validateAllRows()) {
      setError("Veuillez corriger les erreurs de validation avant de sauvegarder.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const promises: Promise<any>[] = [];

      for (const row of newRows) {
        if (!row.diseaseId && !row.status && !row.type) continue;
        promises.push(api.post('/diagnostic', {
          consultationId,
          diseaseId: Number(row.diseaseId),
          status: row.status,
          type: row.type,
          observation: row.observation,
          diagnosticDate: row.date ? new Date(row.date).toISOString() : new Date().toISOString(),
        }));
        
      }

      for (const [id, data] of Object.entries(editedData)) {
        const diag = diagnostic.find(d => d.diagnosticId === Number(id));
        if (!diag) continue;
        promises.push(api.patch(`/diagnostic/${id}`, {
          diseaseId: Number(data.diseaseId ?? diag.diseaseId),
          status: data.status ?? diag.status,
          type: data.type ?? diag.type,
          observation: data.observation ?? diag.observation,
          diagnosticDate: data.diagnosticDate ?? diag.diagnosticDate,
        }));
        
      }

      await Promise.all(promises);
      setNewRows([]);
      setEditedData([]);
      setNewRowErrors({});
      setExistingRowErrors({});
      await fetchDiagnostic();
      onRefetch("Modifications enregistrées avec succès.");
    } catch (error) {
      console.error(error);
      setError("Erreur lors de l'enregistrement des modifications.");
    } finally {
      setSaving(false);
    }
  };

  const toggleSelection = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    setSelectedIds(selectedIds.length === diagnostic.length ? [] : diagnostic.map(d => d.diagnosticId!).filter(Boolean));
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Voulez-vous supprimer ${selectedIds.length} diagnostique(s) ?`)) return;

    setSaving(true);
    setError(null);
    try {
      await Promise.all(selectedIds.map(id => api.delete(`/diagnostic/${id}`)));
      setSelectedIds([]);
      await fetchDiagnostic();
      onRefetch(`${selectedIds.length} diagnostique(s) supprimé(s) avec succès.`);
    } catch (err: any) {
      console.error(err);
      setError("Erreur lors de la suppression.");
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = newRows.length > 0 || Object.keys(editedData).length > 0;

  const fetchDiagnostic = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(
        `/diagnostic/consultation/${consultationId}`
      );
      setDiagnostic(response.data);
      setError(null);
    } catch (error) {
      console.error("Failed to fetch diagnostic:", error);
    } finally {
      setLoading(false);
      setError(null);
    }
  }, [consultationId]);

  useEffect(() => {
    if (consultationId) fetchDiagnostic();
  }, [consultationId, fetchDiagnostic]);

  const handleModalSuccess = useCallback(() => {
    fetchDiagnostic();
    let message = "";
    if (modalMode === "delete") message = "Diagnostique supprimé avec succès.";

    onRefetch(message);
    closeModal();
  }, [fetchDiagnostic, onRefetch, modalMode]);

  return {
    isModalOpen,
    modalMode,
    selectedConsultationId,
    diagnostic,
    selectedDiagnostic,
    loading,
    statusColorMap,
    openModal,
    closeModal,
    fetchDiagnostic,
    handleModalSuccess,
    actions: {
      addRow,
      updateNewRow,
      removeNewRow,
      updateExistingRow,
      handleSaveAll,
      toggleSelection,
      toggleSelectAll,
      handleDeleteSelected,
      openModal,
      closeModal,
      fetchDiagnostic,
    },
    newRows,
    editedData,
    selectedIds,
    saving,
    error,
    newRowErrors,
    existingRowErrors,
    hasChanges,
  };
};
