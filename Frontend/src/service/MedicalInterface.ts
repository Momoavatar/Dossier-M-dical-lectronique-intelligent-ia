export interface MedicalHistory {
  medicalHistoryId :number;
  type: string;
  name: string;
  description: string;
  dateAntecedents?: string;
  treatments: string;
  medicalFileId: number;
  createdAt: string;
  updatedAt: string;
}

export interface MedicalCertificate{
  certificateId: number;
  certificateName: string;
  medicalOpinion: string;
  startDate: string;
  endDate: string;
  duration: number;
  notice: string;
  isSuitable: string;
  isSigned: boolean;
  createdAt: string;
  updatedAt: string;
  consultationId: number;
}

export interface MedicalImaging {
  medicalImagingId : number;
  type: string;
  label: string;
  createdAt: string;
  updatedAt: string;      
  consultationId: number;
}

export interface Orientation {
  orientationId : number;
  type: string;
  referenceStructure: string;
  recipient: string;
  reason: string
  orientationDate: string;
  observation: string;
  isSigned: boolean; 
  createdAt: string;
  updatedAt: string;
  consultationId: number;
}

export interface Prescription {
  prescriptionId: number;
  prescriptionDate: string;
  renseignement: string;
  createdAt: string;
  updatedAt: string;
  consultationId: number;
  Drug: Drug[];
}

export interface Drug{
  drugId: number;
  drugName: string;
  dosage: string;
  treatmentDuration: number;
  prescriptionId : number;
  medicationId: number | null;
}

export interface Medication {
  id: number;
  code: string;
  name: string;
  type: string;
}

export interface Disease {
  diseaseId: number;
  codeCim11: string;
  category: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Diagnostic {
  diagnosticId: number;  
  diseaseId: number;
  status: string;
  type: string;
  observation: string;
  diagnosticDate: string;
  createdAt: string;
  updatedAt: string;
  consultationId: number;
  disease: Disease;
}

export interface MedDocument {
  documentId: number;
  type: string;
  filePath: string;
  consultationId: number;
}

export interface Consultation {
  consultationId: number;
  reference: string;
  opinion: string;
  clinicalIntelligence: string;
  isSigned: boolean;
  patientNumberId: number;
  consultationDate: string; // ISO date
  createdAt: string;
  updatedAt: string;
  employee: Employee;
  MedicalImaging: MedicalImaging[];
  Orientation: Orientation[];
  Prescription: Prescription[];
  Diagnostic: Diagnostic[];
  Document: MedDocument[];
  MedicalCertificate: MedicalCertificate[];
  MedicalFile?: DossierMedical[];
}

export interface Employee {
  matricule: string;
  insuranceNumber: string;
  employeefirstname: string;
  employeename: string;
  sexe: "HOMME" | "FEMME";
  bloodtype: "A+"|"A-"|"B+"|"B-"|"AB+"|"AB-"|"O+"|"O-";
  birthday: string;
  birthplace: string;
  pregnancyStatus: boolean;
  Consultation: Consultation[];
}

export interface DossierMedical {
  medicalFileId: number;
  patientNumberId: number;
  commentaires: string;
  createdAt: string;
  updatedAt: string;
  lastVisitDateAt: string;
  employee: Employee;

  medicalHistory: MedicalHistory[];
}

export type Constantes = {
  constantId?: number;
  consultationId: number;
  constantTypeId: string;
  value: string;
  date?: string;
};

export interface AnnualVisit {
  visitId: number;
  medicalFileId: number;
  year: number;
  weight: string;
  hemoglobinLevel: string;
  bloodSugar: string;
  creatinineLevel: string;
  hemoglyquée: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  questionId: number;
  label: string;
  type: 'text' | 'number' | 'boolean' | 'choice' | 'multi_choice';
  default: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Answer {
  answerId: number;
  response: string | null;
  questionId: number;
  clinicalExaminationId: number;
  createdAt: string;
  question: Question;
}

export interface ClinicalExam {
  clinicalExaminationId: number;
  physicalExams: string;
  conclusions: string;
  examDate: string;
  updatedAt: string;
  consultationId: number;
  answers: Answer[];
}

export interface CreateAnswerInput {
  questionId: number;
  response?: string;
}

export interface CreateClinicalExamInput {
  consultationId: number;
  physicalExams: string;
  conclusions: string;
  answers: CreateAnswerInput[];
}

export interface BilanBiologique {
  assessmentId: number
  clinicalIntelligence: string
  test: string[]
  conclusion: string
  consultationId: number
  createdAt: string
  updatedAt: string
}

export interface MedicalOpinion {
  opinionId: number
  opinion: string
  consultationId: number
  createdAt?: string
  updatedAt?: string
}

export interface ClinicalIntelligence {
  clinicalIntelligenceId: number
  intelligence: string
  consultationId: number
  createdAt?: string
  updatedAt?: string
}