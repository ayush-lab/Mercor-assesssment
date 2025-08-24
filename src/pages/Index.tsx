import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Target, FileText, Calendar, Award } from "lucide-react";
import Stepper from "@/components/container/Stepper";
import FileUpload from "@/components/container/FileUpload";
import ParameterConfig from "@/components/container/ParameterConfig";
import CandidateScreening from "@/components/container/CandidateScreening";
import AssessmentManagement from "@/components/container/AssessmentManagement";
import InterviewManagement from "@/components/container/InterviewManagement";
import Results from "@/components/container/Results";
import { Candidate, StepConfig } from "@/types/candidate";

const steps = [
  { id: 0, title: "Upload Data", description: "Import candidate information" },
  { id: 1, title: "Configure", description: "Set parameters & thresholds" },
  { id: 2, title: "Initial Screening", description: "Filter candidates" },
  {
    id: 3,
    title: "Assessment",
    description: "Send assessments & review scores",
  },
  { id: 4, title: "Interview", description: "Schedule & conduct interviews" },
  { id: 5, title: "Results", description: "Final selection & communication" },
];

const Index = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [config, setConfig] = useState<StepConfig>({
    currentStep: 0,
    thresholdStep1: 60,
    thresholdStep2: 70,
    maxCandidates: 5,
    jobPosition: "",
    assessmentLink: "",
    parameters: [],
  });

  const handleDataLoaded = (loadedCandidates: Candidate[]) => {
    setCandidates(loadedCandidates);
  };

  const handleConfigChange = (newConfig: StepConfig) => {
    setConfig(newConfig);
  };

  const handleCandidatesUpdate = (updatedCandidates: Candidate[]) => {
    setCandidates(updatedCandidates);
  };

  const nextStep = () => {
    const newStep = currentStep + 1;
    setCurrentStep(newStep);
    setConfig((prev) => ({ ...prev, currentStep: newStep }));
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return <FileUpload onDataLoaded={handleDataLoaded} onNext={nextStep} />;
      case 1:
        return (
          <ParameterConfig
            config={config}
            onConfigChange={handleConfigChange}
            onNext={nextStep}
          />
        );
      case 2:
        return (
          <CandidateScreening
            candidates={candidates}
            config={config}
            onCandidatesUpdate={handleCandidatesUpdate}
            onNext={nextStep}
          />
        );
      case 3:
        return (
          <AssessmentManagement
            candidates={candidates}
            config={config}
            onCandidatesUpdate={handleCandidatesUpdate}
            onNext={nextStep}
          />
        );
      case 4:
        return (
          <InterviewManagement
            candidates={candidates}
            config={config}
            onCandidatesUpdate={handleCandidatesUpdate}
            onNext={nextStep}
          />
        );
      case 5:
        return <Results candidates={candidates} config={config} />;
      default:
        return (
          <Card>
            <CardContent className="py-12 text-center">
              <h3 className="text-lg font-medium mb-2">
                Step {currentStep} - Coming Soon
              </h3>
              <p className="text-muted-foreground">
                This step is under development.
              </p>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Recruitment Platform</h1>
                <p className="text-sm text-muted-foreground">
                  Intelligent candidate assessment & selection
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                <span>{candidates.length} Candidates</span>
              </div>
              {config.jobPosition && (
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  <span>{config.jobPosition}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Progress Stepper */}
        <div className="mb-8">
          <Stepper currentStep={currentStep} steps={steps} />
        </div>

        {/* Step Content */}
        <div className="max-w-4xl mx-auto">{renderStepContent()}</div>
      </main>
    </div>
  );
};

export default Index;
