import { useCallback, useEffect, useState } from "react";
import api from "../api/Axios";
import type { Medication } from "../service/MedicalInterface";

export const useMedicationSearch = () => {
  const [medication, setMedication] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Récupère la liste des médicaments selon une recherche optionnelle
  const fetchMedication = useCallback(async (search?: string) => {
    try {
      setLoading(true);
      const response = await api.get("/medicament/search", {
        params: { search },
      });
      setMedication(response.data);
    } catch (error) {
      setError("Une erreur s'est produite lors de la récupération des médicaments.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Récupère un médicament précis par son ID (utile quand il n’est pas inclus dans les 50 premiers résultats)
  const fetchMedicationById = useCallback(async (id: number) => {
    let existing: Medication | undefined;

    // Vérifie si le médicament est déjà présent dans l’état local
    setMedication((prev) => {
      existing = prev.find((m) => m.id === id);
      return prev;
    });

    if (existing) return existing;

    // Si le médicament n’existe pas encore, on le récupère depuis l’API
    try {
      const res = await api.get(`/medicament/reference/${id}`);
      setMedication((prev) => [...prev, res.data]);
      return res.data;
    } catch (err) {
      console.error("Erreur lors de la récupération du médicament par ID :", err);
      return null;
    }
  }, []);

  // Charge automatiquement une première liste de médicaments au montage du composant
  useEffect(() => {
    fetchMedication();
  }, [fetchMedication]);

  return { medication, loading, fetchMedication, fetchMedicationById, error };
};