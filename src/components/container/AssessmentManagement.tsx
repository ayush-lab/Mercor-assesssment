import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Send,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  Users,
} from "lucide-react";
import { Candidate, StepConfig } from "@/types/candidate";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationEllipsis,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useToast } from "@/hooks/use-toast";

interface AssessmentManagementProps {
  candidates: Candidate[];
  config: StepConfig;
  onCandidatesUpdate: (candidates: Candidate[]) => void;
  onNext: () => void;
}

const AssessmentManagement = ({
  candidates,
  config,
  onCandidatesUpdate,
  onNext,
}: AssessmentManagementProps) => {
  const [isSimulating, setIsSimulating] = useState(false);
  const [assessmentFile, setAssessmentFile] = useState<File | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10); // You can make this configurable if needed
  const { toast } = useToast();

  // Filter candidates who qualified for assessment
  const qualifiedCandidates = candidates.filter((c) => c.assessmentStatus);
  const completedAssessments = qualifiedCandidates.filter(
    (c) => c.assessmentStatus === "completed"
  );
  const pendingAssessments = qualifiedCandidates.filter(
    (c) => c.assessmentStatus === "pending"
  );

  // Pagination calculations
  const totalPages = Math.ceil(qualifiedCandidates.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCandidates = qualifiedCandidates.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Smart pagination logic to prevent overflow
  const getVisiblePages = () => {
    const delta = 2; // Number of pages to show around current page
    const range = [];
    const rangeWithDots = [];

    // Always include first page
    range.push(1);

    // Add pages around current page
    for (
      let i = Math.max(2, currentPage - delta);
      i <= Math.min(totalPages - 1, currentPage + delta);
      i++
    ) {
      range.push(i);
    }

    // Always include last page (if more than 1 page)
    if (totalPages > 1) {
      range.push(totalPages);
    }

    // Remove duplicates and sort
    const uniqueRange = [...new Set(range)].sort((a, b) => a - b);

    // Add ellipsis where needed
    let prev = 0;
    for (const page of uniqueRange) {
      if (page - prev > 1) {
        rangeWithDots.push("ellipsis");
      }
      rangeWithDots.push(page);
      prev = page;
    }

    return rangeWithDots;
  };

  const visiblePages = getVisiblePages();

  const renderPaginationItem = (item: number | string, index: number) => {
    if (item === "ellipsis") {
      return (
        <PaginationItem key={`ellipsis-${index}`}>
          <PaginationEllipsis />
        </PaginationItem>
      );
    }

    const page = item as number;
    return (
      <PaginationItem key={page}>
        <PaginationLink
          onClick={() => handlePageChange(page)}
          isActive={currentPage === page}
          className="cursor-pointer"
        >
          {page}
        </PaginationLink>
      </PaginationItem>
    );
  };
  const handleSendAssessments = () => {
    if (!config.assessmentLink.trim()) {
      toast({
        title: "Assessment Link Required",
        description: "Please configure an assessment link first.",
        variant: "destructive",
      });
      return;
    }

    // Simulate sending assessments
    const updatedCandidates = candidates.map((candidate) => {
      if (candidate.assessmentStatus === "pending") {
        return {
          ...candidate,
          assessmentStatus: "pending" as const,
        };
      }
      return candidate;
    });

    onCandidatesUpdate(updatedCandidates);

    toast({
      title: "Assessments Sent!",
      description: `Assessment invitations sent to ${pendingAssessments.length} candidates.`,
    });
  };

  const simulateAssessmentResults = () => {
    setIsSimulating(true);

    // Simulate API delay
    setTimeout(() => {
      const updatedCandidates = candidates.map((candidate) => {
        if (candidate.assessmentStatus === "pending") {
          // Generate random but realistic assessment scores
          const baseScore = candidate.score || 60;
          const variation = Math.random() * 30 - 15; // ±15 points variation
          const assessmentScore = Math.max(
            0,
            Math.min(100, Math.round(baseScore + variation))
          );

          return {
            ...candidate,
            assessmentStatus: "completed" as const,
            assessmentScore,
          };
        }
        return candidate;
      });

      onCandidatesUpdate(updatedCandidates);
      setIsSimulating(false);

      toast({
        title: "Assessment Results Updated",
        description: "All pending assessments have been completed.",
      });
    }, 2000);
  };

  const proceedToInterview = () => {
    const passedCandidates = qualifiedCandidates.filter(
      (c) =>
        c.assessmentStatus === "completed" &&
        (c.assessmentScore || 0) >= config.thresholdStep2
    );

    if (passedCandidates.length === 0) {
      toast({
        title: "No Candidates Qualified",
        description: "No candidates met the assessment threshold.",
        variant: "destructive",
      });
      return;
    }

    // Update candidates for interview phase
    const updatedCandidates = candidates.map((candidate) => {
      if (
        candidate.assessmentStatus === "completed" &&
        (candidate.assessmentScore || 0) >= config.thresholdStep2
      ) {
        return {
          ...candidate,
          interviewStatus: "pending" as const,
        };
      }
      return candidate;
    });

    onCandidatesUpdate(updatedCandidates);
    onNext();
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-success" />;
      case "pending":
        return <Clock className="h-4 w-4 text-warning" />;
      default:
        return <XCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string, score?: number) => {
    if (status === "completed") {
      const passed = (score || 0) >= config.thresholdStep2;
      return (
        <Badge variant={passed ? "default" : "destructive"}>
          {passed ? `Passed (${score})` : `Failed (${score})`}
        </Badge>
      );
    }
    return (
      <Badge variant="secondary">
        {status === "pending" ? "Pending" : "Not Sent"}
      </Badge>
    );
  };

  const completionRate =
    qualifiedCandidates.length > 0
      ? (completedAssessments.length / qualifiedCandidates.length) * 100
      : 0;

  return (
    <div className="space-y-6">
      {/* Assessment Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-2xl font-bold">
                  {qualifiedCandidates.length}
                </div>
                <p className="text-xs text-muted-foreground">Invited</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-warning" />
              <div>
                <div className="text-2xl font-bold">
                  {pendingAssessments.length}
                </div>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-success" />
              <div>
                <div className="text-2xl font-bold">
                  {completedAssessments.length}
                </div>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-primary" />
              <div>
                <div className="text-2xl font-bold">
                  {
                    completedAssessments.filter(
                      (c) => (c.assessmentScore || 0) >= config.thresholdStep2
                    ).length
                  }
                </div>
                <p className="text-xs text-muted-foreground">Qualified</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Completion Rate</span>
                <span>{Math.round(completionRate)}%</span>
              </div>
              <Progress value={completionRate} className="h-2" />
            </div>
            <div className="text-sm text-muted-foreground">
              {completedAssessments.length} of {qualifiedCandidates.length}{" "}
              assessments completed
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Assessment Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={handleSendAssessments}
              className="flex items-center gap-2"
              disabled={pendingAssessments.length === 0}
            >
              <Send className="h-4 w-4" />
              Send Assessments ({pendingAssessments.length})
            </Button>

            <Button
              variant="outline"
              onClick={simulateAssessmentResults}
              disabled={isSimulating || pendingAssessments.length === 0}
              className="flex items-center gap-2"
            >
              {isSimulating ? (
                <Clock className="h-4 w-4 animate-spin" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
              {isSimulating ? "Simulating..." : "Simulate Results"}
            </Button>
          </div>

          {assessmentFile && (
            <div className="text-sm text-success">
              ✓ Assessment results uploaded: {assessmentFile.name}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Candidates List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Assessment Status</CardTitle>
            <div className="text-sm text-muted-foreground">
              Showing {startIndex + 1}-
              {Math.min(endIndex, qualifiedCandidates.length)} of{" "}
              {qualifiedCandidates.length} candidates
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {currentCandidates.map((candidate) => (
              <div
                key={candidate.email}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {getStatusIcon(candidate.assessmentStatus || "not_sent")}
                  <div>
                    <h4 className="font-medium">{candidate.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {candidate.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right text-sm">
                    <div>Initial Score: {candidate.score}</div>
                    {candidate.assessmentScore && (
                      <div className="text-xs text-muted-foreground">
                        Assessment: {candidate.assessmentScore}
                      </div>
                    )}
                  </div>
                  {getStatusBadge(
                    candidate.assessmentStatus || "not_sent",
                    candidate.assessmentScore
                  )}
                </div>
              </div>
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-6 overflow-x-auto">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={() =>
                          handlePageChange(Math.max(1, currentPage - 1))
                        }
                        className={
                          currentPage === 1
                            ? "pointer-events-none opacity-50"
                            : "cursor-pointer"
                        }
                      />
                    </PaginationItem>

                    {visiblePages.map((item, index) =>
                      renderPaginationItem(item, index)
                    )}

                    <PaginationItem>
                      <PaginationNext
                        onClick={() =>
                          handlePageChange(
                            Math.min(totalPages, currentPage + 1)
                          )
                        }
                        className={
                          currentPage === totalPages
                            ? "pointer-events-none opacity-50"
                            : "cursor-pointer"
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Proceed Button */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Ready for Interviews?</h3>
              <p className="text-sm text-muted-foreground">
                {
                  completedAssessments.filter(
                    (c) => (c.assessmentScore || 0) >= config.thresholdStep2
                  ).length
                }{" "}
                candidates qualified for interviews
              </p>
            </div>
            <Button
              onClick={proceedToInterview}
              size="lg"
              disabled={
                completedAssessments.filter(
                  (c) => (c.assessmentScore || 0) >= config.thresholdStep2
                ).length === 0
              }
            >
              Proceed to Interview round
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AssessmentManagement;
