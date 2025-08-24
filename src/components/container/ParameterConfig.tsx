import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus } from "lucide-react";
import { ScoringParameter, StepConfig } from "@/types/candidate";
import { MultiSelect } from "@/components/ui/multi-select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";

interface ParameterConfigProps {
  config: StepConfig;
  onConfigChange: (config: StepConfig) => void;
  onNext: () => void;
}

const defaultParameters: ScoringParameter[] = [
  {
    id: "location",
    name: "Location Preference",
    weight: 20,
    enabled: true,
    type: "location",
  },
  {
    id: "salary",
    name: "Salary Expectation",
    weight: 15,
    enabled: true,
    type: "salary",
  },
  {
    id: "experience",
    name: "Work Experience",
    weight: 25,
    enabled: true,
    type: "experience",
  },
  {
    id: "education",
    name: "Education Level",
    weight: 15,
    enabled: true,
    type: "education",
  },
  {
    id: "skills",
    name: "Required Skills",
    weight: 20,
    enabled: true,
    type: "skills",
  },
  {
    id: "gpa",
    name: "GPA Requirements",
    weight: 5,
    enabled: false,
    type: "gpa",
  },
];

const ParameterConfig = ({
  config,
  onConfigChange,
  onNext,
}: ParameterConfigProps) => {
  const [localConfig, setLocalConfig] = useState<StepConfig>({
    ...config,
    parameters:
      config.parameters.length > 0 ? config.parameters : defaultParameters,
    requiredSkills: config.requiredSkills || [],
    preferredLocation: config.preferredLocation || "",
    minExperience: config.minExperience || 0,
    salaryRange: config.salaryRange || { min: 0, max: 200000 },
    requiresTop50College: config.requiresTop50College || false,
  });
  const { toast } = useToast();

  // Common skills options
  const skillsOptions = [
    "JavaScript",
    "TypeScript",
    "React",
    "Node.js",
    "Python",
    "Java",
    "C++",
    "Go",
    "Docker",
    "Kubernetes",
    "AWS",
    "Azure",
    "GCP",
    "MongoDB",
    "PostgreSQL",
    "MySQL",
    "Redis",
    "GraphQL",
    "REST API",
    "Machine Learning",
    "Data Science",
    "DevOps",
    "UI/UX Design",
    "Product Management",
    "Agile",
    "Scrum",
    "Leadership",
    "Communication",
  ];

  const updateParameter = (id: string, updates: Partial<ScoringParameter>) => {
    const updatedParams = localConfig.parameters.map((param) =>
      param.id === id ? { ...param, ...updates } : param
    );
    setLocalConfig((prev) => ({ ...prev, parameters: updatedParams }));
  };

  const removeParameter = (id: string) => {
    const updatedParams = localConfig.parameters.filter(
      (param) => param.id !== id
    );
    setLocalConfig((prev) => ({ ...prev, parameters: updatedParams }));
  };

  const addCustomParameter = () => {
    const newId = `custom_${Date.now()}`;
    const newParam: ScoringParameter = {
      id: newId,
      name: "Custom Parameter",
      weight: 10,
      enabled: true,
      type: "skills",
    };
    setLocalConfig((prev) => ({
      ...prev,
      parameters: [...prev.parameters, newParam],
    }));
  };

  const handleSave = () => {
    const totalWeight = localConfig.parameters
      .filter((p) => p.enabled)
      .reduce((sum, p) => sum + p.weight, 0);

    if (totalWeight !== 100) {
      toast({
        title: "Weight Error",
        description: "Total weight of enabled parameters must equal 100%",
        variant: "destructive",
      });
      return;
    }

    if (!localConfig.jobPosition.trim()) {
      toast({
        title: "Missing Information",
        description: "Please specify the job position",
        variant: "destructive",
      });
      return;
    }

    onConfigChange(localConfig);
    onNext();
  };

  const totalWeight = localConfig.parameters
    .filter((p) => p.enabled)
    .reduce((sum, p) => sum + p.weight, 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Job Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="jobPosition">Job Position</Label>
              <Input
                id="jobPosition"
                value={localConfig.jobPosition}
                onChange={(e) =>
                  setLocalConfig((prev) => ({
                    ...prev,
                    jobPosition: e.target.value,
                  }))
                }
                placeholder="e.g., Senior Frontend Developer"
              />
            </div>
            <div>
              <Label htmlFor="maxCandidates">Max Candidates to Select</Label>
              <Input
                id="maxCandidates"
                type="number"
                value={localConfig.maxCandidates}
                onChange={(e) =>
                  setLocalConfig((prev) => ({
                    ...prev,
                    maxCandidates: parseInt(e.target.value) || 10,
                  }))
                }
                min="1"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="assessmentLink">Assessment Link</Label>
            <Input
              id="assessmentLink"
              value={localConfig.assessmentLink}
              onChange={(e) =>
                setLocalConfig((prev) => ({
                  ...prev,
                  assessmentLink: e.target.value,
                }))
              }
              placeholder="https://assessment.example.com"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="preferredLocation">
                Preferred Location (Optional)
              </Label>
              <Input
                id="preferredLocation"
                value={localConfig.preferredLocation}
                onChange={(e) =>
                  setLocalConfig((prev) => ({
                    ...prev,
                    preferredLocation: e.target.value,
                  }))
                }
                placeholder="e.g., San Francisco, Remote, etc."
              />
            </div>
            <div>
              <Label htmlFor="minExperience">Minimum Years of Experience</Label>
              <Input
                id="minExperience"
                type="number"
                value={localConfig.minExperience}
                onChange={(e) =>
                  setLocalConfig((prev) => ({
                    ...prev,
                    minExperience: parseInt(e.target.value) || 0,
                  }))
                }
                min="0"
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <Label>Required Skills</Label>
            <MultiSelect
              options={skillsOptions}
              selected={localConfig.requiredSkills}
              onChange={(skills) =>
                setLocalConfig((prev) => ({
                  ...prev,
                  requiredSkills: skills,
                }))
              }
              placeholder="Select required skills..."
              className="mt-1"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="minSalary">Minimum Salary Range</Label>
              <Input
                id="minSalary"
                type="number"
                value={localConfig.salaryRange.min}
                onChange={(e) =>
                  setLocalConfig((prev) => ({
                    ...prev,
                    salaryRange: {
                      ...prev.salaryRange,
                      min: parseInt(e.target.value) || 0,
                    },
                  }))
                }
                placeholder="50000"
              />
            </div>
            <div>
              <Label htmlFor="maxSalary">Maximum Salary Range</Label>
              <Input
                id="maxSalary"
                type="number"
                value={localConfig.salaryRange.max}
                onChange={(e) =>
                  setLocalConfig((prev) => ({
                    ...prev,
                    salaryRange: {
                      ...prev.salaryRange,
                      max: parseInt(e.target.value) || 200000,
                    },
                  }))
                }
                placeholder="150000"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="requiresTop50College"
              checked={localConfig.requiresTop50College}
              onCheckedChange={(checked) =>
                setLocalConfig((prev) => ({
                  ...prev,
                  requiresTop50College: checked === true,
                }))
              }
            />
            <Label
              htmlFor="requiresTop50College"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Require Top 50 College/University
            </Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Scoring Parameters</CardTitle>
            <Button variant="outline" size="sm" onClick={addCustomParameter}>
              <Plus className="h-4 w-4 mr-2" />
              Add Parameter
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Total Weight:</span>
            <Badge variant={totalWeight === 100 ? "default" : "destructive"}>
              {totalWeight}%
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {localConfig.parameters.map((param) => (
            <div key={param.id} className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Input
                    value={param.name}
                    disabled
                    onChange={(e) =>
                      updateParameter(param.id, { name: e.target.value })
                    }
                    className="font-medium"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={param.enabled}
                    onCheckedChange={(enabled) =>
                      updateParameter(param.id, { enabled })
                    }
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeParameter(param.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {param.enabled && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Weight (%)</Label>
                    <div className="flex items-center gap-4">
                      <Slider
                        value={[param.weight]}
                        onValueChange={([value]) =>
                          updateParameter(param.id, { weight: value })
                        }
                        max={50}
                        min={5}
                        step={5}
                        className="flex-1"
                      />
                      <span className="w-12 text-sm font-medium">
                        {param.weight}%
                      </span>
                    </div>
                  </div>
                  <div>
                    <Label>Parameter Type</Label>
                    <Select
                      value={param.type}
                      onValueChange={(type: any) =>
                        updateParameter(param.id, { type })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="location">Location</SelectItem>
                        <SelectItem value="salary">Salary</SelectItem>
                        <SelectItem value="experience">Experience</SelectItem>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="skills">Skills</SelectItem>
                        <SelectItem value="gpa">GPA</SelectItem>
                        <SelectItem value="availability">
                          Availability
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Scoring Thresholds</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="threshold1">
                Assessment Threshold (Minimum Score for initial screening)
              </Label>
              <Input
                id="threshold1"
                type="number"
                value={localConfig.thresholdStep1}
                onChange={(e) =>
                  setLocalConfig((prev) => ({
                    ...prev,
                    thresholdStep1: parseInt(e.target.value) || 60,
                  }))
                }
                min="0"
                max="100"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Candidates scoring below this will be filtered out
              </p>
            </div>
            <div>
              <Label htmlFor="threshold2">
                Interview Threshold (Minimum score score in assessment)
              </Label>
              <Input
                id="threshold2"
                type="number"
                value={localConfig.thresholdStep2}
                onChange={(e) =>
                  setLocalConfig((prev) => ({
                    ...prev,
                    thresholdStep2: parseInt(e.target.value) || 70,
                  }))
                }
                min="0"
                max="100"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Candidates must score this or higher in assessments
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleSave} className="w-full" size="lg">
        Save Configuration & Continue
      </Button>
    </div>
  );
};

export default ParameterConfig;
