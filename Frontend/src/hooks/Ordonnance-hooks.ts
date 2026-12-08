import { useState, useCallback } from "react";
import api from "../api/Axios";
import type { Prescription, Drug, Medication } from "../service/MedicalInterface";
import {debounce} from "@mui/material";
interface useOrdonnanceProps {
    consultationId: number;
    onRefetch: (message: string) => void;
}

interface NewDrugRow {
    tempId: string;
    drugName: string;
    dosage: string;
    treatmentDuration: number;
    medicationId?: number | null;
  }

export const useOrdonnance = ({consultationId, onRefetch}: useOrdonnanceProps)=> {
    const [drugs, setDrugs] = useState<Drug[]>([]);
    const [prescriptionId, setPrescriptionId] = useState<number | null>(null);
    const [presciptionComment, setPresciptionComment] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [medicationOptions, setMedicationOptions] = useState<Medication[]>([]);
    const [medicationLoading, setMedicationLoading] = useState(false);
    const [commentLoading, setCommentLoading] = useState(false);

    const [newRows, setNewRows] = useState<NewDrugRow[]>([]);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [editedData, setEditedData] = useState<Record<number, Partial<Drug>>>({});
    const [newRowErrors, setNewRowErrors] = useState<Record<string, Record<string, string>>>({});
    const [existingRowErrors, setExistingRowErrors] = useState<Record<number, Record<string, string>>>({});

    const fetchOrdonnances = useCallback(async () => {
        if (!consultationId) {
          setError("ID de consultation manquant");
          return;
        }
    
        try {
          setLoading(true);
          setError(null);
          
          const res = await api.get(`/ordonnance/consultation/${consultationId}`);
          const ordonnances: Prescription[] = res.data || [];
          
          if (ordonnances.length > 0) {
            const firstOrdonnance = ordonnances[0];
            setPresciptionComment(firstOrdonnance.renseignement)
            setPrescriptionId(firstOrdonnance.prescriptionId);
            setDrugs(firstOrdonnance.Drug || []);
          } else {
            setPrescriptionId(null);
            setDrugs([]);
          }
        } catch (err: any) {
          console.error("Erreur lors du chargement des ordonnances:", err);
          
          if (err.response?.status === 404) {
            setError("Ordonnance introuvable");
            setPrescriptionId(null);
            setDrugs([]);
          } else if (err.response?.status === 403) {
            setError("Accès non autorisé");
          } else {
            setError("Erreur lors du chargement des ordonnances");
          }
        } finally {
          setLoading(false);
        }
      }, [consultationId]);
    
      const fetchMedicationOptions = useCallback(async (value?: string) => {
        try {
          setMedicationLoading(true);
          const response = await api.get('/medicament/search', {
            params: { "search": value }
          });
          setMedicationOptions(response.data);
        } catch (err) {
          console.error(err);
        } finally {
          setMedicationLoading(false);
        }
      }, []);
    
      const fetchMissingMedication = useCallback(async (medicationId: number) => {
        try {
          if (medicationOptions.find(m => m.id === medicationId)) {
            return;
          }
    
          const response = await api.get(`/medicament/reference/${medicationId}`);
          const medication = response.data;
    
          setMedicationOptions(prev => {
            const exists = prev.find(m => m.id === medication.id);
            if (exists) return prev;
            return [...prev, medication];
          });
        } catch (err) {
          console.error(`Erreur lors du chargement du médicament ${medicationId}:`, err);
        }
      }, []);

      const validateExistingRow = (drug: Drug, editedValues: Partial<Drug>): Record<string, string> => {
        const errors: Record<string, string> = {};
        const currentValues = { ...drug, ...editedValues };
        
        if (!currentValues.medicationId && !currentValues.drugName?.trim()) {
          errors.drugName = "Le médicament est requis";
        }
        
        if (!currentValues.dosage?.trim()) {
          errors.dosage = "La posologie est requise";
        }
        
        if (!currentValues.treatmentDuration || currentValues.treatmentDuration <= 0) {
          errors.treatmentDuration = "La durée doit être supérieure à 0";
        }
        
        return errors;
      };

      const validateNewRow = (row: NewDrugRow): Record<string, string> => {
        const errors: Record<string, string> = {};
        
        if (!row.medicationId && !row.drugName.trim()) {
          errors.drugName = "Le médicament est requis";
        }
        
        if (!row.dosage.trim()) {
          errors.dosage = "La posologie est requise";
        }
        
        if (!row.treatmentDuration || row.treatmentDuration <= 0) {
          errors.treatmentDuration = "La durée doit être supérieure à 0";
        }
        
        return errors;
      };
    
      const addNewRow = () => {
        setNewRows([
          ...newRows,
          { 
            tempId: `temp-${Date.now()}`, 
            drugName: "", 
            dosage: "", 
            treatmentDuration: 1,
            medicationId: null
          },
        ]);
      };
    
      const updateNewRow = (tempId: string, updates: Partial<NewDrugRow>) => {
        setNewRows(newRows.map(row => (row.tempId === tempId ? { ...row, ...updates } : row)));
        setNewRowErrors(prev => {
          const updated = { ...prev };
          delete updated[tempId];
          return updated;
        });
      };
    
      const removeNewRow = (tempId: string) => {
        setNewRows(newRows.filter(row => row.tempId !== tempId));
        setNewRowErrors(prev => {
          const updated = { ...prev };
          delete updated[tempId];
          return updated;
        });
      };
    
      const updateExistingRow = (id: number, updates: Partial<Drug>) => {
        setEditedData(prev => ({
          ...prev,
          [id]: { ...prev[id], ...updates },
        }));
        setExistingRowErrors(prev => {
          const updated = { ...prev };
          delete updated[id];
          return updated;
        });
      };
    
      const handleSaveAll = async () => {
        setSaving(true);
        setError(null);
        setNewRowErrors({});
        setExistingRowErrors({});
    
        try {
          const newRowValidationErrors: Record<string, Record<string, string>> = {};
          newRows.forEach(row => {
            const errors = validateNewRow(row);
            if (Object.keys(errors).length > 0) {
              newRowValidationErrors[row.tempId] = errors;
            }
          });
    
          const existingRowValidationErrors: Record<number, Record<string, string>> = {};
          Object.entries(editedData).forEach(([id, data]) => {
            const drug = drugs.find(d => d.drugId === Number(id));
            if (drug) {
              const errors = validateExistingRow(drug, data);
              if (Object.keys(errors).length > 0) {
                existingRowValidationErrors[Number(id)] = errors;
              }
            }
          });
    
          if (Object.keys(newRowValidationErrors).length > 0 || Object.keys(existingRowValidationErrors).length > 0) {
            setNewRowErrors(newRowValidationErrors);
            setExistingRowErrors(existingRowValidationErrors);
            setError("Veuillez corriger les erreurs avant de sauvegarder.");
            setSaving(false);
            return;
          }
    
          if (!prescriptionId && newRows.length > 0) {
            const validNewRows = newRows.filter(
              row => (row.medicationId || row.drugName.trim()) && 
                     row.dosage.trim() && 
                     row.treatmentDuration > 0
            );
    
            if (validNewRows.length === 0) {
              setError("Veuillez remplir au moins un médicament valide.");
              setSaving(false);
              return;
            }
    
            const dataToSend = {
              ordonnance: {
                consultationId: consultationId,
                renseignement: presciptionComment,
                prescriptionDate: new Date().toISOString()
              },
              drugs: validNewRows.map(row => ({
                drugName: row.drugName.trim() || undefined,
                dosage: row.dosage.trim(),
                treatmentDuration: row.treatmentDuration,
                medicationId: row.medicationId || undefined
              }))
            };
    
            await api.post("/ordonnance/full", dataToSend);
            setNewRows([]);
            await fetchOrdonnances();
            onRefetch("Ordonnance créée avec succès.");
            setSaving(false);
            return;
          }
    
          const promises: Promise<any>[] = [];
    
          for (const row of newRows) {
            if (!(row.medicationId || row.drugName.trim()) || 
                !row.dosage.trim() || 
                row.treatmentDuration <= 0) {
              continue;
            }
    
            const dataToSend = {
              prescriptionId: prescriptionId,
              drugName: row.drugName.trim() || undefined,
              dosage: row.dosage.trim(),
              treatmentDuration: row.treatmentDuration,
              medicationId: row.medicationId || undefined
            };
    
            promises.push(api.post("/medicament", dataToSend));
          }
    
          for (const [id, data] of Object.entries(editedData)) {
            const drug = drugs.find((d) => d.drugId === Number(id));
            if (!drug) continue;
    
            const dataToSend = {
              drugName: data.drugName ?? drug.drugName,
              dosage: data.dosage ?? drug.dosage,
              treatmentDuration: data.treatmentDuration ?? drug.treatmentDuration,
              medicationId: data.medicationId !== undefined ? data.medicationId : drug.medicationId
            };
            
            promises.push(api.patch(`/medicament/${id}`, dataToSend));
          }
    
          await Promise.all(promises);
          setNewRows([]);
          setEditedData({});
    
          await fetchOrdonnances();
          onRefetch("Modifications enregistrées avec succès.");
        } catch (err: any) {
          console.error("Erreur lors de l'enregistrement:", err);
          setError("Erreur lors de l'enregistrement des modifications.");
        } finally {
          setSaving(false);
        }
      };
    
      const toggleSelection = (id: number) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
      };
    
      const toggleSelectAll = () => {
        setSelectedIds(selectedIds.length === drugs.length ? [] : drugs.map(d => d.drugId).filter(Boolean));
      };
    
      const handleDeleteSelected = async () => {
        if (selectedIds.length === 0) return;
        if (!window.confirm(`Voulez-vous supprimer ${selectedIds.length} médicament(s) ?`)) return;
    
        setSaving(true);
        setError(null);
        try {
          await Promise.all(selectedIds.map(id => api.delete(`/medicament/${id}`)));
          setSelectedIds([]);
          await fetchOrdonnances();
          onRefetch(`${selectedIds.length} médicament(s) supprimé(s) avec succès.`);
        } catch (err: any) {
          console.error(err);
          setError("Erreur lors de la suppression.");
        } finally {
          setSaving(false);
        }
      };
    
      const handleMedicationSearch = useCallback(
        debounce((value) => {
          if (value && value.trim().length > 0) {
            fetchMedicationOptions(value);
          }
        }, 700),
        [fetchMedicationOptions]
      );
    
      const downloadOrdonnance = async () => {
        if (!prescriptionId) {
          setError("Aucune ordonnance à télécharger");
          return;
        }
    
        try {
          const response = await api.get(`/ordonnance/${prescriptionId}/pdf`, {
            responseType: "blob",
          });
    
          const pdfBlob = new Blob([response.data], { type: "application/pdf" });
          const blobUrl = URL.createObjectURL(pdfBlob);
          window.open(blobUrl, "_blank");
    
          setTimeout(() => {
            URL.revokeObjectURL(blobUrl);
          }, 10000);
        } catch (error) {
          console.error("Erreur lors de la génération du PDF:", error);
          setError("Erreur lors de la génération du PDF");
        }
    };
    
    const handleIntelligenceUpdate = async () => {
      try {
        setCommentLoading(true)
        await api.patch(`/ordonnance/${prescriptionId}`, {
          renseignement: presciptionComment
        });
        onRefetch('Commentaire modifié avec succés');
      } catch(error){
        setError("Erreur lors de l'enregistrement du commentaire");
      } finally {
        setCommentLoading(false);
      }
    }

    return {
        drugs, prescriptionId, loading, error, saving, medicationOptions,
        medicationLoading, newRows, selectedIds, newRowErrors, editedData, existingRowErrors,
        presciptionComment, commentLoading,
        actions: {
            setNewRows,
            setCommentLoading,
            setPresciptionComment,
            setSelectedIds,
            fetchMedicationOptions,
            fetchMissingMedication,
            fetchOrdonnances,
            validateNewRow,
            validateExistingRow,
            addNewRow,
            removeNewRow,
            updateExistingRow,
            updateNewRow,
            handleSaveAll,
            toggleSelectAll,
            toggleSelection,
            handleDeleteSelected,
            handleMedicationSearch,
            downloadOrdonnance,
            handleIntelligenceUpdate
        }

    }
};