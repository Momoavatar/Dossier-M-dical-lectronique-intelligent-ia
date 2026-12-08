export const dossiersMock = {
  1: {
    idDossier: 1,
    numeroPatient: "EMP123456",
    dateDeCreation: "2024-06-15",
    dateDerniereVisite: "2025-06-10",
    consultations: [
      {
        idConsultation: 101,
        plainte: "Fatigue",
        symptomes: "Somnolence",
        diagnostic: "Anémie",
        traitementPrescrit: "Fer 3 mois",
        observation: "Bon suivi",
        besoin: "Suivi 2 semaines",
        dateConsultation: "2025-06-01",
        estSigne: true
      },
    {
        idConsultation: 102,
        plainte: "Maux de tête",
        symptomes: "Céphalées fréquentes",
        diagnostic: "Migraine",
        traitementPrescrit: "Paracétamol",
        observation: "Amélioration après traitement",
        besoin: "Contrôle 1 mois",
        dateConsultation: "2025-06-10",
        estSigne: false
    }
    ]
  },
  2: {
    idDossier: 2,
    numeroPatient: "EMP789000",
    dateDeCreation: "2024-04-12",
    dateDerniereVisite: "2025-06-01",
    consultations: [
        {
            idConsultation: 201,
            plainte: "Douleur abdominale",
            symptomes: "Crampes, nausées",
            diagnostic: "Gastro-entérite",
            traitementPrescrit: "Hydratation, repos",
            observation: "Symptômes en diminution",
            besoin: "Suivi si aggravation",
            dateConsultation: "2025-05-15",
            estSigne: true
        },
        {
            idConsultation: 202,
            plainte: "Toux persistante",
            symptomes: "Toux sèche, fatigue",
            diagnostic: "Bronchite",
            traitementPrescrit: "Sirop antitussif",
            observation: "A revoir si pas d'amélioration",
            besoin: "Contrôle 2 semaines",
            dateConsultation: "2025-05-25",
            estSigne: false
        },
        {
            idConsultation: 203,
            plainte: "Douleurs articulaires",
            symptomes: "Genoux douloureux",
            diagnostic: "Arthrose débutante",
            traitementPrescrit: "Paracétamol, exercices",
            observation: "Patient motivé",
            besoin: "Rééducation",
            dateConsultation: "2025-06-01",
            estSigne: true
        }
    ]
  }
}