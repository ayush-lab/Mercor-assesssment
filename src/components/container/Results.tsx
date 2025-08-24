import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Award,
  Users,
  TrendingUp,
  Mail,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Candidate, StepConfig } from "@/types/candidate";
import { useToast } from "@/hooks/use-toast";

interface ResultsProps {
  candidates: Candidate[];
  config: StepConfig;
}

const Results = ({ candidates, config }: ResultsProps) => {
  const [selectedView, setSelectedView] = useState<
    "selected" | "rejected" | "all"
  >("selected");
  const { toast } = useToast();

  // Calculate final results
  const results = useMemo(() => {
    const selected = candidates.filter((c) => c.finalStatus === "selected");
    const rejected = candidates.filter((c) => c.finalStatus === "rejected");
    const interviewed = candidates.filter(
      (c) => c.interviewStatus === "completed"
    );

    return {
      selected: selected.slice(0, config.maxCandidates), // Limit to max candidates
      rejected,
      interviewed,
      totalProcessed: candidates.length,
    };
  }, [candidates, config.maxCandidates]);

  const calculateFinalScore = (candidate: Candidate) => {
    const initialScore = candidate.score || 0;
    const assessmentScore = candidate.assessmentScore || 0;
    const interviewScore = candidate.interviewScore || 0;

    return Math.round(
      initialScore * 0.3 + assessmentScore * 0.4 + interviewScore * 0.3
    );
  };

  const getScoreBreakdown = (candidate: Candidate) => {
    return {
      initial: {
        score: candidate.score || 0,
        weight: 30,
        weightedScore: Math.round((candidate.score || 0) * 0.3),
      },
      assessment: {
        score: candidate.assessmentScore || 0,
        weight: 40,
        weightedScore: Math.round((candidate.assessmentScore || 0) * 0.4),
      },
      interview: {
        score: candidate.interviewScore || 0,
        weight: 30,
        weightedScore: Math.round((candidate.interviewScore || 0) * 0.3),
      },
    };
  };

  const handleSendNotifications = (type: "selected" | "rejected") => {
    const recipients =
      type === "selected" ? results.selected : results.rejected;

    // Simulate sending emails
    toast({
      title: `${type === "selected" ? "Selection" : "Rejection"} Emails Sent`,
      description: `Notifications sent to ${recipients.length} candidates.`,
    });
  };

  const exportResults = () => {
    const exportData = {
      jobPosition: config.jobPosition,
      totalCandidates: results.totalProcessed,
      selectedCandidates: results.selected.map((c) => ({
        name: c.name,
        email: c.email,
        finalScore: calculateFinalScore(c),
        breakdown: getScoreBreakdown(c),
        reasonsForSelection: generateSelectionReason(c),
      })),
      rejectedCandidates: results.rejected.map((c) => ({
        name: c.name,
        email: c.email,
        finalScore: calculateFinalScore(c),
        reasonsForRejection: generateRejectionReason(c),
      })),
      criteria: config.parameters.filter((p) => p.enabled),
      thresholds: {
        initialScreening: config.thresholdStep1,
        assessment: config.thresholdStep2,
      },
      timestamp: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `recruitment-results-${config.jobPosition
      .replace(/\s+/g, "-")
      .toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Results Exported",
      description: "Detailed recruitment results have been downloaded.",
    });
  };

  const generateSelectionReason = (candidate: Candidate) => {
    const reasons = [];
    const breakdown = getScoreBreakdown(candidate);

    if (breakdown.initial.score >= 80)
      reasons.push("Strong initial profile match");
    if (breakdown.assessment.score >= 80)
      reasons.push("Excellent assessment performance");
    if (breakdown.interview.score >= 80)
      reasons.push("Outstanding interview performance");
    if (candidate.skills.length >= 5) reasons.push("Comprehensive skill set");
    if (candidate.work_experiences.length >= 3)
      reasons.push("Relevant work experience");

    return reasons.length > 0 ? reasons : ["Met all minimum requirements"];
  };

  const generateRejectionReason = (candidate: Candidate) => {
    const reasons = [];
    const breakdown = getScoreBreakdown(candidate);

    if (breakdown.initial.score < config.thresholdStep1)
      reasons.push("Did not meet initial screening criteria");
    if (breakdown.assessment.score < config.thresholdStep2)
      reasons.push("Assessment score below threshold");
    if (breakdown.interview.score < 60)
      reasons.push("Interview performance below expectations");

    return reasons.length > 0
      ? reasons
      : ["Overall score below selection threshold"];
  };

  const filteredCandidates = useMemo(() => {
    switch (selectedView) {
      case "selected":
        return results.selected;
      case "rejected":
        return results.rejected;
      default:
        return [...results.selected, ...results.rejected];
    }
  }, [selectedView, results]);

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-2xl font-bold">
                  {results.totalProcessed}
                </div>
                <p className="text-xs text-muted-foreground">Total Processed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-success" />
              <div>
                <div className="text-2xl font-bold text-success">
                  {results.selected.length}
                </div>
                <p className="text-xs text-muted-foreground">Selected</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-destructive" />
              <div>
                <div className="text-2xl font-bold text-destructive">
                  {results.rejected.length}
                </div>
                <p className="text-xs text-muted-foreground">Rejected</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <div>
                <div className="text-2xl font-bold">
                  {results.totalProcessed > 0
                    ? Math.round(
                        (results.selected.length / results.totalProcessed) * 100
                      )
                    : 0}
                  %
                </div>
                <p className="text-xs text-muted-foreground">Selection Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Recruitment Summary - {config.jobPosition}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">Selection Process</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Initial Candidates:</span>
                  <span className="font-medium">{results.totalProcessed}</span>
                </div>
                <div className="flex justify-between">
                  <span>After Screening (≥{config.thresholdStep1}):</span>
                  <span className="font-medium">
                    {
                      candidates.filter(
                        (c) => (c.score || 0) >= config.thresholdStep1
                      ).length
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>After Assessment (≥{config.thresholdStep2}):</span>
                  <span className="font-medium">
                    {
                      candidates.filter(
                        (c) => (c.assessmentScore || 0) >= config.thresholdStep2
                      ).length
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Interviewed:</span>
                  <span className="font-medium">
                    {results.interviewed.length}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between font-medium">
                  <span>Final Selection:</span>
                  <span className="text-success">
                    {results.selected.length}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium mb-3">Score Weightings</h4>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Initial Screening</span>
                    <span>30%</span>
                  </div>
                  <Progress value={30} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Assessment</span>
                    <span>40%</span>
                  </div>
                  <Progress value={40} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Interview</span>
                    <span>30%</span>
                  </div>
                  <Progress value={30} className="h-2" />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* View Selector */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Candidate Results</CardTitle>
            <div className="flex gap-2">
              <Button
                variant={selectedView === "selected" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedView("selected")}
              >
                Selected ({results.selected.length})
              </Button>
              <Button
                variant={selectedView === "rejected" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedView("rejected")}
              >
                Rejected ({results.rejected.length})
              </Button>
              <Button
                variant={selectedView === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedView("all")}
              >
                All
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredCandidates.map((candidate) => {
              const finalScore = calculateFinalScore(candidate);
              const breakdown = getScoreBreakdown(candidate);
              const isSelected = candidate.finalStatus === "selected";

              return (
                <div
                  key={candidate.email}
                  className={`border rounded-lg p-4 ${
                    isSelected
                      ? "border-success/50 bg-success/5"
                      : "border-destructive/50 bg-destructive/5"
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {isSelected ? (
                        <CheckCircle className="h-5 w-5 text-success" />
                      ) : (
                        <XCircle className="h-5 w-5 text-destructive" />
                      )}
                      <div>
                        <h4 className="font-medium">{candidate.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {candidate.email}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={isSelected ? "default" : "destructive"}>
                        Final Score: {finalScore}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {isSelected ? "SELECTED" : "REJECTED"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="text-sm">
                      <span className="text-muted-foreground">Initial:</span>
                      <span className="ml-2 font-medium">
                        {breakdown.initial.score} × 30% ={" "}
                        {breakdown.initial.weightedScore}
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted-foreground">Assessment:</span>
                      <span className="ml-2 font-medium">
                        {breakdown.assessment.score} × 40% ={" "}
                        {breakdown.assessment.weightedScore}
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-muted-foreground">Interview:</span>
                      <span className="ml-2 font-medium">
                        {breakdown.interview.score} × 30% ={" "}
                        {breakdown.interview.weightedScore}
                      </span>
                    </div>
                  </div>

                  <div className="text-sm">
                    <span className="font-medium">
                      {isSelected
                        ? "Reasons for Selection:"
                        : "Reasons for Rejection:"}
                    </span>
                    <ul className="mt-1 space-y-1">
                      {(isSelected
                        ? generateSelectionReason(candidate)
                        : generateRejectionReason(candidate)
                      ).map((reason, index) => (
                        <li key={index} className="text-muted-foreground">
                          • {reason}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Final Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={() => handleSendNotifications("selected")}
              className="flex items-center gap-2"
              disabled={results.selected.length === 0}
            >
              <Mail className="h-4 w-4" />
              Send Selection Emails ({results.selected.length})
            </Button>

            <Button
              variant="outline"
              onClick={() => handleSendNotifications("rejected")}
              className="flex items-center gap-2"
              disabled={results.rejected.length === 0}
            >
              <Mail className="h-4 w-4" />
              Send Rejection Emails ({results.rejected.length})
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Results;
