import { useState, useCallback } from "react";
import type { MedicalImaging } from "../service/MedicalInterface";
import api from "../api/Axios";
import { PDFDocument } from "pdf-lib";
import type { MedDocument } from "../service/MedicalInterface";


interface NewImageryRow {
    temporaryId: string;
    date: string;
    type: string;
    label: string;
}

interface ValidationErrors {
    clinicalIntelligence?: string;
    type?: string;
    label?: string;
}

interface RowValidationErrors {
    [temporaryId: string]: ValidationErrors;
}

interface ExistingRowValidationErrors {
    [id: number]: ValidationErrors;
}

interface HooksProps {
    consultationId: number;
    handleSnackbar: (message: string) => void;
}

export const useImagerieHooks = ({ consultationId, handleSnackbar }: HooksProps) => {

    const [examens, setExamens] = useState<MedicalImaging[]>([]);
    const [document, setDocument] = useState<MedDocument[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // Dynamic table states declaration
    const [saving, setSaving] = useState(false);
    const [newRows, setNewRows] = useState<NewImageryRow[]>([]);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [editedData, setEditedData] = useState<Record<number, Partial<MedicalImaging>>>({});
    const [newRowErrors, setNewRowErrors] = useState<RowValidationErrors>({});
    const [existingRowErrors, setExistingRowErrors] = useState<ExistingRowValidationErrors>({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<
        "detail" | "delete" | null
    >(null);
    const [selectedExamenId, setSelectedExamenId] = useState<number | undefined>(
        undefined
    );

    const openModal = (
        mode: "detail" | "delete",
        examenId?: number
    ) => {
        setModalMode(mode);
        setSelectedExamenId(examenId);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setModalMode(null);
        setSelectedExamenId(undefined);
    };

    const IMAGING_TYPES = [
        "RADIOGRAPHIE",
        "ECHOGRAPHIE",
        "SCANNER",
        "ANGIOSCANNER",
        "IRM"
    ];
    // Dynamic table states declaration

    // validation functions
    const validateNewRow = (row: NewImageryRow): ValidationErrors => {
        const errors: ValidationErrors = {};

        if (!row.type.trim()) {
            errors.type = "Le type d'examen est requis";
        }

        if (!row.label.trim()) {
            errors.label = "Le label est requis";
        }

        return errors;
    };

    const validateExistingRow = (exam: MedicalImaging, editedValues: Partial<MedicalImaging>): ValidationErrors => {
        const errors: ValidationErrors = {};
        const type = editedValues.type ?? exam.type;
        const label = editedValues.label ?? exam.label;

        if (!type.trim()) {
            errors.type = "Le type d'examen est requis";
        }

        if (!label.trim()) {
            errors.label = "Le label est requis";
        }

        return errors;
    };

    const validateAllRows = (): boolean => {
        let isValid = true;
        const newErrors: RowValidationErrors = {};
        const existingErrors: ExistingRowValidationErrors = {};

        // Validate new rows
        newRows.forEach(row => {
            const errors = validateNewRow(row);
            if (Object.keys(errors).length > 0) {
                newErrors[row.temporaryId] = errors;
                isValid = false;
            }
        });

        // Validate existing rows that have been edited
        examens.forEach(exam => {
            const editedValues = editedData[exam.medicalImagingId!];
            if (editedValues && Object.keys(editedValues).length > 0) {
                const errors = validateExistingRow(exam, editedValues);
                if (Object.keys(errors).length > 0) {
                    existingErrors[exam.medicalImagingId!] = errors;
                    isValid = false;
                }
            }
        });

        setNewRowErrors(newErrors);
        setExistingRowErrors(existingErrors);
        return isValid;
    };

    // Dynamic table mandatory methods

    const addRow = () => {
        const todayDate = new Date().toISOString().split('T')[0];
        const newRow: NewImageryRow = {
            temporaryId: `temp-${Date.now()}`,
            date: todayDate,
            type: "",
            label: ""
        };
        setNewRows([...newRows, newRow]);
    };

    const updateNewRow = (temporaryId: string, field: keyof NewImageryRow, value: string) => {
        setNewRows(newRows.map(row => (row.temporaryId === temporaryId ? { ...row, [field]: value } : row)));

        // Clear validation error for this field
        if (newRowErrors[temporaryId]) {
            const updatedErrors = { ...newRowErrors[temporaryId] };
            delete updatedErrors[field as keyof ValidationErrors];

            if (Object.keys(updatedErrors).length === 0) {
                const newErrors = { ...newRowErrors };
                delete newErrors[temporaryId];
                setNewRowErrors(newErrors);
            } else {
                setNewRowErrors({
                    ...newRowErrors,
                    [temporaryId]: updatedErrors
                });
            }
        }
    };

    const removeNewRow = (temporaryId: string) => {
        setNewRows(newRows.filter(row => row.temporaryId != temporaryId));
        // Remove validation errors for this row
        if (newRowErrors[temporaryId]) {
            const newErrors = { ...newRowErrors };
            delete newErrors[temporaryId];
            setNewRowErrors(newErrors);
        }
    }

    const updateExistingRow = (id: number, field: keyof MedicalImaging, value: string) => {
        setEditedData(prev => ({
            ...prev,
            [id]: { ...prev[id], [field]: value },
        }));

        // Clear validation error for this field
        if (existingRowErrors[id]) {
            const updatedErrors = { ...existingRowErrors[id] };
            delete updatedErrors[field as keyof ValidationErrors];

            if (Object.keys(updatedErrors).length === 0) {
                const newErrors = { ...existingRowErrors };
                delete newErrors[id];
                setExistingRowErrors(newErrors);
            } else {
                setExistingRowErrors({
                    ...existingRowErrors,
                    [id]: updatedErrors
                });
            }
        }
    };

    const fetchExamens = useCallback(async () => {
        if (!consultationId) {
            setError("ID de consultation manquant");
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const res = await api.get(`/exam/consultation/${consultationId}`);
            setExamens(res.data || []);
        } catch (err: any) {
            console.error("Erreur lors du chargement des examens:", err);

            if (err.response?.status === 404) {
                setError("Examen introuvable");
            } else if (err.response?.status === 403) {
                setError("Accès non autorisé");
            } else {
                setError("Erreur lors du chargement des examens");
            }
        } finally {
            setLoading(false);
        }
    }, [consultationId]);


    const handleSaveAll = async () => {
        // Validate all rows before saving
        if (!validateAllRows()) {
            setError("Veuillez corriger les erreurs de validation avant de sauvegarder.");
            return;
        }

        setSaving(true);
        setError("");

        try {
            const promises: Promise<any>[] = [];

            // Store the rows creation in a promise table
            for (const row of newRows) {
                if (!row.label && !row.type) continue;

                promises.push(api.post('/exam', {
                    consultationId: consultationId,
                    type: row.type,
                    label: row.label
                }));
            }

            // Store the rows for modification in the promise table

            for (const [id, data] of Object.entries(editedData)) {
                const imageries = examens.find(e => e.medicalImagingId === Number(id));
                if (!imageries) continue;

                promises.push(api.patch(`/exam/${id}`, {
                    consultationId,
                    type: data.type !== undefined ? data.type : imageries.type,
                    label: data.label !== undefined ? data.label : imageries.label,
                }));
            }

            // send all the request at one
            await Promise.all(promises);
            setNewRows([]);
            setEditedData([]);
            setNewRowErrors({});
            setExistingRowErrors({});
            await fetchExamens();
            handleSnackbar("Modifications enregistrées avec succès.");
        } catch (error) {
            console.error(error);
            setError("Erreur lors de l'enregistrement des modifications.");
        } finally {
            setSaving(false)
        }
    }

    const toggleSelection = (id: number) => {
        setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    };

    const toggleSelectAll = () => {
        setSelectedIds(selectedIds.length === examens.length ? [] : examens.map(e => e.medicalImagingId!).filter(Boolean));
    };

    const handleDeleteSelected = async () => {
        if (selectedIds.length === 0) return;
        if (!window.confirm(`Voulez-vous supprimer ${selectedIds.length} constante(s) ?`)) return;

        setSaving(true);
        setError(null);
        try {
            await Promise.all(selectedIds.map(id => api.delete(`/exam/${id}`)));
            setSelectedIds([]);
            await fetchExamens();
            handleSnackbar(`${selectedIds.length} constante(s) supprimée(s) avec succès.`);
        } catch (err: any) {
            console.error(err);
            setError("Erreur lors de la suppression.");
        } finally {
            setSaving(false);
        }
    };
    const hasChanges = newRows.length > 0 || Object.keys(editedData).length > 0;
    const downloadFicheImagerie = async (examIds: number[]) => {
        try {
            setSaving(true);

            // Create promises for all PDF requests
            const promises: Promise<any>[] = examIds.map(examId =>
                api.get(`/exam/${examId}/pdf`, {
                    responseType: "blob"
                })
            );

            // Wait for all requests to complete
            const responses = await Promise.all(promises);

            // Create a new PDF document to merge all PDFs
            const mergedPdf = await PDFDocument.create();

            // Process each PDF blob and merge them
            for (const response of responses) {
                try {
                    // Convert blob to array buffer
                    const arrayBuffer = await response.data.arrayBuffer();

                    // Load the PDF document
                    const pdfDoc = await PDFDocument.load(arrayBuffer);

                    // Copy all pages from the current PDF to the merged PDF
                    const pageIndices = pdfDoc.getPageIndices();
                    const copiedPages = await mergedPdf.copyPages(pdfDoc, pageIndices);

                    // Add each copied page to the merged PDF
                    copiedPages.forEach(page => mergedPdf.addPage(page));
                } catch (pdfError) {
                    console.error("Error processing individual PDF:", pdfError);
                    // Continue with other PDFs even if one fails
                }
            }

            // Generate the merged PDF as bytes
            const mergedPdfBytes = await mergedPdf.save();

            // Create blob from the merged PDF bytes
            const combinedPdfBlob = new Blob([new Uint8Array(mergedPdfBytes)], { type: "application/pdf" });

            // Create URL and open in new tab
            const blobUrl = URL.createObjectURL(combinedPdfBlob);
            window.open(blobUrl, "_blank");

            // Clean up the URL after 10 seconds
            setTimeout(() => {
                URL.revokeObjectURL(blobUrl);
            }, 10000);
        } catch (error) {
            console.error("Error during the preview of the PDF file:", error);
        } finally {
            setSaving(false);
        }
    };

    const downloadDocument = async (filename: string) => {
        try {
            // Make the GET request, specifying the response should be treated as a 'blob'
            const response = await api.get(`/upload-module/${filename}`, {
                responseType: "blob"
            });
            const pdfBlob = new Blob([response.data], {type: 'application/pdf'})

            // Create URL and open in new tab
            const blobUrl = URL.createObjectURL(pdfBlob);
            window.open(blobUrl, "_blank");

            // Clean up the URL after 10 seconds
            setTimeout(() => {
                URL.revokeObjectURL(blobUrl);
            }, 10000);
        } catch (error) {
            console.error("Error during the preview of the PDF file:", error);
        }
    };

    const deleteDocument = async (documentId: string) => {
        try{
            const response = await api.delete(`/upload-module/${documentId}`);
            await fetchExamens();
            await fetchDocument();
            handleSnackbar("Document supprimé succès.");
            return response.data;
        }catch (error){
            console.error(error);
        }
    }

    const fetchDocument = useCallback (async () =>{
        try {
            const response = await api.get(`/consultation/${consultationId}`);
            const consultation = response.data;
            const bilanDocument = consultation.Document.filter((d: MedDocument)=> d.type === "imagerie")
            setDocument(bilanDocument)
        }catch(error){
            console.error(error);
        }

    }, [consultationId]);
    return {
        actions: {
            addRow,
            updateNewRow,
            updateExistingRow,
            removeNewRow,
            setExistingRowErrors,
            validateNewRow,
            validateExistingRow,
            validateAllRows,
            handleSaveAll,
            toggleSelection,
            toggleSelectAll,
            handleDeleteSelected,
            setError,
            setSaving,
            setNewRows,
            setSelectedIds,
            setEditedData,
            setNewRowErrors,
            fetchExamens,
            downloadFicheImagerie,
            closeModal,
            openModal,
            downloadDocument,
            deleteDocument,
            fetchDocument,

        },
        examens,
        document,
        IMAGING_TYPES,
        selectedExamenId,
        modalMode,
        isModalOpen,
        loading,
        error,
        saving,
        newRows,
        selectedIds,
        editedData,
        newRowErrors,
        existingRowErrors,
        hasChanges,
    };

};

