import { Vendor, Assessment, Question, QuestionnaireResponse } from '@/types/tprm';

const STORAGE_KEYS = {
  VENDORS: 'trustguard_vendors',
  ASSESSMENTS: 'trustguard_assessments',
  QUESTIONS: 'trustguard_questions',
} as const;

// Local Storage Helpers
const getFromStorage = <T>(key: string): T[] => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Error reading ${key} from storage:`, error);
    return [];
  }
};

const saveToStorage = <T>(key: string, data: T[]): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving ${key} to storage:`, error);
  }
};

// Initialize with mock data if storage is empty
const initializeStorage = () => {
  if (!localStorage.getItem(STORAGE_KEYS.VENDORS)) {
    import('@/data/mockData').then(({ mockVendors, mockAssessments, mockQuestions }) => {
      saveToStorage(STORAGE_KEYS.VENDORS, mockVendors);
      saveToStorage(STORAGE_KEYS.ASSESSMENTS, mockAssessments);
      saveToStorage(STORAGE_KEYS.QUESTIONS, mockQuestions);
    });
  }
};

// Initialize on first import
initializeStorage();

// Vendor API
export const vendorApi = {
  getAll: (): Vendor[] => {
    return getFromStorage<Vendor>(STORAGE_KEYS.VENDORS);
  },

  getById: (id: string): Vendor | undefined => {
    const vendors = getFromStorage<Vendor>(STORAGE_KEYS.VENDORS);
    return vendors.find(v => v.id === id);
  },

  create: (vendorData: Omit<Vendor, 'id' | 'lastAssessment' | 'riskScore' | 'riskLevel'>): Vendor => {
    const vendors = getFromStorage<Vendor>(STORAGE_KEYS.VENDORS);
    const newVendor: Vendor = {
      ...vendorData,
      id: `vendor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      lastAssessment: new Date().toISOString().split('T')[0],
      riskScore: 50, // Default medium risk until questionnaire is completed
      riskLevel: 'medium',
    };
    
    const updatedVendors = [...vendors, newVendor];
    saveToStorage(STORAGE_KEYS.VENDORS, updatedVendors);
    return newVendor;
  },

  update: (id: string, updates: Partial<Vendor>): Vendor | null => {
    const vendors = getFromStorage<Vendor>(STORAGE_KEYS.VENDORS);
    const index = vendors.findIndex(v => v.id === id);
    
    if (index === -1) return null;
    
    const updatedVendor = { ...vendors[index], ...updates };
    const updatedVendors = [...vendors];
    updatedVendors[index] = updatedVendor;
    
    saveToStorage(STORAGE_KEYS.VENDORS, updatedVendors);
    return updatedVendor;
  },

  delete: (id: string): boolean => {
    const vendors = getFromStorage<Vendor>(STORAGE_KEYS.VENDORS);
    const filteredVendors = vendors.filter(v => v.id !== id);
    
    if (filteredVendors.length === vendors.length) return false;
    
    saveToStorage(STORAGE_KEYS.VENDORS, filteredVendors);
    
    // Also delete related assessments
    const assessments = getFromStorage<Assessment>(STORAGE_KEYS.ASSESSMENTS);
    const filteredAssessments = assessments.filter(a => a.vendorId !== id);
    saveToStorage(STORAGE_KEYS.ASSESSMENTS, filteredAssessments);
    
    return true;
  },

  updateRiskFromAssessment: (vendorId: string, assessment: Assessment): boolean => {
    const vendors = getFromStorage<Vendor>(STORAGE_KEYS.VENDORS);
    const vendorIndex = vendors.findIndex(v => v.id === vendorId);
    
    if (vendorIndex === -1) return false;
    
    // Update vendor with assessment results
    vendors[vendorIndex] = {
      ...vendors[vendorIndex],
      riskScore: assessment.overallScore,
      riskLevel: assessment.riskLevel,
      lastAssessment: assessment.submittedAt || assessment.createdAt,
    };
    
    saveToStorage(STORAGE_KEYS.VENDORS, vendors);
    return true;
  },
};

// Assessment API
export const assessmentApi = {
  getAll: (): Assessment[] => {
    return getFromStorage<Assessment>(STORAGE_KEYS.ASSESSMENTS);
  },

  getById: (id: string): Assessment | undefined => {
    const assessments = getFromStorage<Assessment>(STORAGE_KEYS.ASSESSMENTS);
    return assessments.find(a => a.id === id);
  },

  getByVendorId: (vendorId: string): Assessment[] => {
    const assessments = getFromStorage<Assessment>(STORAGE_KEYS.ASSESSMENTS);
    return assessments.filter(a => a.vendorId === vendorId);
  },

  create: (assessmentData: Omit<Assessment, 'id' | 'createdAt'>): Assessment => {
    const assessments = getFromStorage<Assessment>(STORAGE_KEYS.ASSESSMENTS);
    const newAssessment: Assessment = {
      ...assessmentData,
      id: `assessment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    
    const updatedAssessments = [...assessments, newAssessment];
    saveToStorage(STORAGE_KEYS.ASSESSMENTS, updatedAssessments);
    return newAssessment;
  },

  update: (id: string, updates: Partial<Assessment>): Assessment | null => {
    const assessments = getFromStorage<Assessment>(STORAGE_KEYS.ASSESSMENTS);
    const index = assessments.findIndex(a => a.id === id);
    
    if (index === -1) return null;
    
    const updatedAssessment = { ...assessments[index], ...updates };
    const updatedAssessments = [...assessments];
    updatedAssessments[index] = updatedAssessment;
    
    saveToStorage(STORAGE_KEYS.ASSESSMENTS, updatedAssessments);
    
    // If assessment is submitted, update vendor risk
    if (updates.status === 'submitted' && updatedAssessment.overallScore > 0) {
      vendorApi.updateRiskFromAssessment(updatedAssessment.vendorId, updatedAssessment);
    }
    
    return updatedAssessment;
  },

  delete: (id: string): boolean => {
    const assessments = getFromStorage<Assessment>(STORAGE_KEYS.ASSESSMENTS);
    const filteredAssessments = assessments.filter(a => a.id !== id);
    
    if (filteredAssessments.length === assessments.length) return false;
    
    saveToStorage(STORAGE_KEYS.ASSESSMENTS, filteredAssessments);
    return true;
  },
};

// Question API
export const questionApi = {
  getAll: (): Question[] => {
    return getFromStorage<Question>(STORAGE_KEYS.QUESTIONS);
  },

  getById: (id: string): Question | undefined => {
    const questions = getFromStorage<Question>(STORAGE_KEYS.QUESTIONS);
    return questions.find(q => q.id === id);
  },

  create: (questionData: Omit<Question, 'id'>): Question => {
    const questions = getFromStorage<Question>(STORAGE_KEYS.QUESTIONS);
    const newQuestion: Question = {
      ...questionData,
      id: `question_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
    
    const updatedQuestions = [...questions, newQuestion];
    saveToStorage(STORAGE_KEYS.QUESTIONS, updatedQuestions);
    return newQuestion;
  },

  update: (id: string, updates: Partial<Question>): Question | null => {
    const questions = getFromStorage<Question>(STORAGE_KEYS.QUESTIONS);
    const index = questions.findIndex(q => q.id === id);
    
    if (index === -1) return null;
    
    const updatedQuestion = { ...questions[index], ...updates };
    const updatedQuestions = [...questions];
    updatedQuestions[index] = updatedQuestion;
    
    saveToStorage(STORAGE_KEYS.QUESTIONS, updatedQuestions);
    return updatedQuestion;
  },

  delete: (id: string): boolean => {
    const questions = getFromStorage<Question>(STORAGE_KEYS.QUESTIONS);
    const filteredQuestions = questions.filter(q => q.id !== id);
    
    if (filteredQuestions.length === questions.length) return false;
    
    saveToStorage(STORAGE_KEYS.QUESTIONS, filteredQuestions);
    return true;
  },
};
