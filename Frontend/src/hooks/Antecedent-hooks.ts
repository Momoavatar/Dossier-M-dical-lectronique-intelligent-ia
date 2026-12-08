import { useState, useCallback } from "react";
import type { MedicalHistory } from "../service/MedicalInterface";
import api from "../api/Axios";

interface UseAntecedentProps {
    id: number,
    onRefetch: (message: string) => void;
}
interface NewAntecedentRow {
    tempId: string;
    dateAntecedents: string;
    type: string;
    name: string;
    description: string;
    treatments: string;
}

export const useAntecedent = ({ id, onRefetch }: UseAntecedentProps) => {
    const [antecedents, setAntecedents] = useState<MedicalHistory[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const [newRows, setNewRows] = useState<NewAntecedentRow[]>([]);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [editedData, setEditedData] = useState<Record<number, Partial<MedicalHistory>>>({});

    const addNewRow = () => {
        setNewRows([
            ...newRows,
            { tempId: `temp-${Date.now()}`, dateAntecedents: "", type: "", name: "", description: "", treatments: "" },
        ]);
    };

    const updateNewRow = (tempId: string, field: keyof NewAntecedentRow, value: string) => {
        setNewRows(newRows.map(row => (row.tempId === tempId ? { ...row, [field]: value } : row)));
    };

    const removeNewRow = (tempId: string) => {
        setNewRows(newRows.filter(row => row.tempId !== tempId));
    };

    const updateExistingRow = (id: number, field: keyof MedicalHistory, value: string) => {
        setEditedData(prev => ({
            ...prev,
            [id]: { ...prev[id], [field]: value },
        }));
    };

    const handleSaveAll = async () => {
        setSaving(true);
        setError(null);

        try {
            const promises: Promise<any>[] = [];

            // Créer les nouvelles lignes
            for (const row of newRows) {
                if (!row.type.trim() && !row.name.trim() && !row.description.trim() && !row.treatments.trim() && !row.dateAntecedents) {
                    continue;
                }

                const dataToSend = {
                    medicalFileId: id,
                    type: row.type,
                    name: row.name,
                    description: row.description,
                    treatments: row.treatments
                };

                if (row.dateAntecedents) {
                    Object.assign(dataToSend, { dateAntecedents: row.dateAntecedents });
                }

                promises.push(api.post("/medical-histories", dataToSend));
            }

            // Mettre à jour les lignes modifiées
            for (const [id, data] of Object.entries(editedData)) {
                const antecedent = antecedents.find((e) => e.medicalHistoryId === Number(id));
                if (!antecedent) continue;

                const dataToSend = {
                    type: data.type ?? antecedent.type,
                    name: data.name ?? antecedent.name,
                    description: data.description ?? antecedent.description,
                    treatments: data.treatments ?? antecedent.treatments,
                };
                if (data.dateAntecedents !== undefined) {
                    Object.assign(dataToSend, { dateAntecedents: data.dateAntecedents });
                }

                promises.push(api.patch(`/medical-histories/${id}`, dataToSend));
            }

            await Promise.all(promises);

            setNewRows([]);
            setEditedData([]);

            await fetchAntecedents();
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
        setSelectedIds(selectedIds.length === antecedents.length ? [] : antecedents.map(c => c.medicalHistoryId!).filter(Boolean));
    };

    const handleDeleteSelected = async () => {
        if (selectedIds.length === 0) return;
        if (!window.confirm(`Voulez-vous supprimer ${selectedIds.length} antecedent(s) ?`)) return;

        setSaving(true);
        setError(null);
        try {
            await Promise.all(selectedIds.map(id => api.delete(`/medical-histories/${id}`)));
            setSelectedIds([]);
            await fetchAntecedents();
            onRefetch(`${selectedIds.length} constante(s) supprimée(s) avec succès.`);
        } catch (err: any) {
            console.error(err);
            setError("Erreur lors de la suppression.");
        } finally {
            setSaving(false);
        }
    };


    const fetchAntecedents = useCallback(async () => {
        if (!id) {
            setError("ID du dossier médical manquant");
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const res = await api.get(`/medical-histories/medical-file/${id}`);
            setAntecedents(res.data || []);
        } catch (err: any) {
            console.error("Erreur lors du chargement des antécédents:", err);

            if (err.response?.status === 404) {
                setError("Dossier médical introuvable");
            } else if (err.response?.status === 403) {
                setError("Accès non autorisé");
            } else {
                setError("Erreur lors du chargement des antécédents");
            }
        } finally {
            setLoading(false);
        }
    }, [id]);

    return {
        antecedents,loading, error, saving, newRows, selectedIds, editedData,
        actions: {
            setNewRows,
            setEditedData,
            setSelectedIds,
            addNewRow,
            updateExistingRow,
            updateNewRow,
            removeNewRow,
            handleDeleteSelected,
            handleSaveAll,
            toggleSelectAll,
            toggleSelection,
            fetchAntecedents,
            
        }
    }
}