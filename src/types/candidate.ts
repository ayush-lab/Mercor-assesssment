export interface WorkExperience {
  company: string;
  roleName: string;
}

export interface Degree {
  degree: string;
  subject: string;
  school: string;
  gpa: string;
  startDate: string;
  endDate: string;
  originalSchool: string;
  isTop50: boolean;
}

export interface Education {
  highest_level: string;
  degrees: Degree[];
}

export interface Candidate {
  name: string;
  email: string;
  phone: string;
  location: string;
  submitted_at: string;
  work_availability: string[];
  annual_salary_expectation: {
    [key: string]: string;
  };
  work_experiences: WorkExperience[];
  education: Education;
  skills: string[];
  // Added for assessment tracking
  score?: number;
  assessmentStatus?: 'pending' | 'completed' | 'not_sent';
  assessmentScore?: number;
  interviewStatus?: 'pending' | 'scheduled' | 'completed';
  interviewScore?: number;
  interviewFeedback?: InterviewFeedback;
  finalStatus?: 'selected' | 'rejected' | 'pending';
}

export interface InterviewFeedback {
  communication: number;
  coding: number;
  creativity: number;
  skillset: number;
  criticalThinking: number;
  comments: string;
}

export interface ScoringParameter {
  id: string;
  name: string;
  weight: number;
  enabled: boolean;
  type: 'location' | 'salary' | 'experience' | 'education' | 'skills' | 'gpa' | 'availability';
  preferences?: {
    preferredLocations?: string[];
    maxSalary?: number;
    minExperience?: number;
    minGPA?: number;
    requiredSkills?: string[];
    preferredAvailability?: string[];
  };
}

export interface StepConfig {
  currentStep: number;
  thresholdStep1: number;
  thresholdStep2: number;
  maxCandidates: number;
  jobPosition: string;
  assessmentLink: string;
  requiredSkills: string[];
  preferredLocation: string;
  minExperience: number;
  salaryRange: { min: number; max: number };
  requiresTop50College: boolean;
  requiredSkills: string[];
  preferredLocation: string;
  minExperience: number;
  salaryRange: { min: number; max: number };
  requiresTop50College: boolean;
  parameters: ScoringParameter[];
}