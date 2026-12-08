import { useCallback, useEffect, useState } from "react";
import api from "../api/Axios";

interface Disease {
    diseaseId:     number;    
    codeCim11:     string ; 
    category:      string;
    name:          string;
    description:   string;
    createdAt:     string;
    updatedAt:     string;
}

export const useDiseaseSearch = () => {
    const [diseases, setDiseases] = useState<Disease[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fetchDiseases = useCallback(async(search?: string) => {
        try{    
            setLoading(true)
            const response = await api.get('/diseases', {
                params: {search}
            });
            setDiseases(response.data);
        }catch(error){
            setError("Une erreur s'est produite lors de la recuperation des maladies");
            console.error(error);
        }finally{
            setLoading(false)
        }

    },[]);

    const fetchDiseaseById = useCallback(
        async (id: number) => {
          const existing = diseases.find((d) => d.diseaseId === id);
          if (existing) return existing;
    
          try {
            const res = await api.get(`/diseases/${id}`);
            setDiseases((prev) => [...prev, res.data]);
            return res.data;
          } catch (err) {
            console.error("Error fetching disease by ID:", err);
            return null;
          }
        },
        [diseases]
      );
    useEffect(()=>{
        fetchDiseases();
    },[])

    return {diseases, loading, fetchDiseases, fetchDiseaseById ,error};
}