import { useState, useCallback } from "react";
import api from "../api/Axios";
import type { BilanBiologique, MedDocument } from "../service/MedicalInterface";
import { PDFDocument } from "pdf-lib";


interface NewBiologicAssesmentRow {
    temporaryId: string;
    date: string;
    test: string[]
}

interface ValidationErrors {
    clinicalIntelligence?: string;
    test?: string;
}

interface RowValidationErrors {
    [temporaryId: string]: ValidationErrors;
}

interface useBilanProps {
    consultationId: number,
    handleSnackbar: (message: string) => void
}

export const useBilan = ({ consultationId, handleSnackbar }: useBilanProps) => {
    const [bilan, setBilan] = useState<BilanBiologique[]>([]);
    const [document, setDocument] = useState<MedDocument[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const PREDIFINED_TEST = [
        " NFS",
        " TP/TCA",
        " GSRH",
        " SODIUM",
        " POTASSIUM",
        " UREE",
        " GLYCEMIE A JEUN",
        " CREATINE",
        " PROTIDES",
        " TEST D'EMMEL",
        " CALCIUM",
        " PHOSPHORE",
        " MAGNESIUM",
        " BILIRUBINE T/C",
        " CHOLESTROL TOTAL/HDL/LDL",
        " ASSAT/ALAT",
        " ECBU",
        " PSA",
        " WIDAL",
        " ASLO",
        " GOUTTE EPAISSE",
        " SEROLOGIES",
        " PCR",
    ];

    // Dynamic table states declaration
    const [saving, setSaving] = useState(false);
    const [newRows, setNewRows] = useState<NewBiologicAssesmentRow[]>([]);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [editedData, setEditedData] = useState<
        Record<number, Partial<BilanBiologique>>
    >({});
    const [newRowErrors, setNewRowErrors] = useState<RowValidationErrors>({});
    // Dynamic table states declaration

    // validation functions
    const validateNewRow = (row: NewBiologicAssesmentRow): ValidationErrors => {
        const errors: ValidationErrors = {};

        if (row.test.length === 0) {
            errors.test = "Au moins un test doit etre choisis";
        }

        return errors;
    };

    const validateAllRows = (): boolean => {
        let isValid = true;
        const newErrors: RowValidationErrors = {};

        // Validate new rows
        newRows.forEach((row) => {
            const errors = validateNewRow(row);
            if (Object.keys(errors).length > 0) {
                newErrors[row.temporaryId] = errors;
                isValid = false;
            }
        });

        setNewRowErrors(newErrors);
        return isValid;
    };

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<
        "create" | "edit" | "detail" | "delete" | null
    >(null);
    const [selecteBilanId, setSelecteBilanId] = useState<number | undefined>(
        undefined
    );

    // Dynamic table mandatory methods

    const addRow = () => {
        const todayDate = new Date().toISOString().split("T")[0];
        const newRow: NewBiologicAssesmentRow = {
            temporaryId: `temp-${Date.now()}`,
            date: todayDate,
            test: [],
        };
        setNewRows([...newRows, newRow]);
    };

    const updateNewRow = (
        temporaryId: string,
        field: keyof NewBiologicAssesmentRow,
        value: string | string[]
    ) => {
        setNewRows(
            newRows.map((row) =>
                row.temporaryId === temporaryId ? { ...row, [field]: value } : row
            )
        );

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
                    [temporaryId]: updatedErrors,
                });
            }
        }
    };

    const removeNewRow = (temporaryId: string) => {
        setNewRows(newRows.filter((row) => row.temporaryId != temporaryId));
        // Remove validation errors for this row
        if (newRowErrors[temporaryId]) {
            const newErrors = { ...newRowErrors };
            delete newErrors[temporaryId];
            setNewRowErrors(newErrors);
        }
    };

    const handleSaveAll = async () => {
        // Validate all rows before saving
        if (!validateAllRows()) {
            setError(
                "Veuillez corriger les erreurs de validation avant de sauvegarder."
            );
            return;
        }

        setSaving(true);
        setError("");

        try {
            const promises: Promise<any>[] = [];

            // Store the rows creation in a promise table
            for (const row of newRows) {
                if (!row.test ) continue;

                promises.push(
                    api.post("/biological-assessments", {
                        consultationId: consultationId,
                        test: row.test,
                    })
                );
            }

            // Store the rows for modification in the promise table

            for (const [id, data] of Object.entries(editedData)) {
                const imageries = bilan.find((b) => b.assessmentId === Number(id));
                if (!imageries) continue;

                promises.push(
                    api.patch(`/biological-assessments/${id}`, {
                        consultationId,
                        clinicalIntelligence:
                            data.clinicalIntelligence !== undefined
                                ? data.clinicalIntelligence
                                : imageries.clinicalIntelligence,
                        test: data.test !== undefined ? data.test : imageries.test,
                    })
                );
            }

            // send all the request at one
            await Promise.all(promises);
            setNewRows([]);
            setEditedData({});
            setNewRowErrors({});
            await fetchBilan();
            handleSnackbar("Modifications enregistrées avec succès.");
        } catch (error) {
            console.error(error);
            setError("Erreur lors de l'enregistrement des modifications.");
        } finally {
            setSaving(false);
        }
    };

    const updateExistingRow = (
        assessmentId: number,
        field: keyof BilanBiologique,
        value: any
    ) => {
        setEditedData((prev) => ({
            ...prev,
            [assessmentId]: {
                ...prev[assessmentId],
                [field]: value,
            },
        }));
    };

    const toggleSelectAll = () => {
        setSelectedIds(
            selectedIds.length === bilan.length
                ? []
                : bilan.map((b) => b.assessmentId!).filter(Boolean)
        );
    };

    const handleDeleteSelected = async () => {
        if (selectedIds.length === 0) return;
        if (
            !window.confirm(`Voulez-vous supprimer ${selectedIds.length} bilan(s) ?`)
        )
            return;

        setSaving(true);
        setError(null);
        try {
            await Promise.all(
                selectedIds.map((id) => api.delete(`/biological-assessments/${id}`))
            );
            setSelectedIds([]);
            await fetchBilan();
            handleSnackbar(`${selectedIds.length} bilan(s) supprimée(s) avec succès.`);
        } catch (err: any) {
            console.error(err);
            setError("Erreur lors de la suppression.");
        } finally {
            setSaving(false);
        }
    };
    const hasChanges = newRows.length > 0 || Object.keys(editedData).length > 0;

    // Dynamic table mandatory methods (END)

    // modal methods
    const openModal = (
        mode: "create" | "edit" | "detail" | "delete",
        antecedentId?: number
    ) => {
        setModalMode(mode);
        setSelecteBilanId(antecedentId);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setModalMode(null);
        setSelecteBilanId(undefined);
    };

    const fetchBilan = useCallback(async () => {
        if (!consultationId) {
            setError("ID de la consultation manquant");
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const res = await api.get(
                `/biological-assessments/consultation/${consultationId}`
            );
            setBilan(res.data || []);
        } catch (err: any) {
            console.error("Erreur lors du chargement des bilan biologiques:", err);

            if (err.response?.status === 404) {
                setError("Dossier médical introuvable");
            } else if (err.response?.status === 403) {
                setError("Accès non autorisé");
            } else {
                setError("Erreur lors du chargement des bilan biologiques");
            }
        } finally {
            setLoading(false);
        }
    }, [consultationId]);

    const downloadAssesments = async (assessmentId: number[]) => {
        try {
            // Make the GET request, specifying the response should be treated as a 'blob'
            const promises: Promise<any>[] = [];

            assessmentId.map((id) => {
                promises.push(
                    api.get(`biological-assessments/${id}/pdf`, {
                        responseType: "blob",
                    })
                );
            });

            const responses = await Promise.all(promises);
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
                    copiedPages.forEach((page) => mergedPdf.addPage(page));
                } catch (pdfError) {
                    console.error("Error processing individual PDF:", pdfError);
                    // Continue with other PDFs even if one fails
                }
            }

            // Generate the merged PDF as bytes
            const mergedPdfBytes = await mergedPdf.save();

            // Create blob from the merged PDF bytes
            const combinedPdfBlob = new Blob([new Uint8Array(mergedPdfBytes)], {
                type: "application/pdf",
            });

            // Create URL and open in new tab
            const blobUrl = URL.createObjectURL(combinedPdfBlob);
            window.open(blobUrl, "_blank");

            // Clean up the URL after 10 seconds
            setTimeout(() => {
                URL.revokeObjectURL(blobUrl);
            }, 10000);
        } catch (error) {
            console.error("Error during the preview of the PDF file:", error);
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
            await fetchBilan();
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
            const bilanDocument = consultation.Document.filter((d: MedDocument)=> d.type === "bilan")
            setDocument(bilanDocument)
        }catch(error){
            console.error(error);
        }

    }, [consultationId]);

    return {
        actions: {
            addRow,
            updateNewRow,
            removeNewRow,
            validateNewRow,
            validateAllRows,
            handleSaveAll,
            toggleSelectAll,
            handleDeleteSelected,
            setError,
            setSaving,
            setNewRows,
            setSelectedIds,
            setEditedData,
            updateExistingRow,
            setNewRowErrors,
            fetchBilan,
            downloadAssesments,
            closeModal,
            openModal,
            fetchDocument,
            downloadDocument,
            deleteDocument
        },
        bilan,
        document,
        PREDIFINED_TEST,
        selecteBilanId,
        modalMode,
        isModalOpen,
        loading,
        error,
        saving,
        newRows,
        selectedIds,
        editedData,
        newRowErrors,
        hasChanges,
    }
};