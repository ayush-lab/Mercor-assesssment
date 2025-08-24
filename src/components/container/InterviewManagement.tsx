import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Calendar,
  Clock,
  Video,
  Star,
  MessageSquare,
  CheckCircle,
} from "lucide-react";
import { Candidate, StepConfig, InterviewFeedback } from "@/types/candidate";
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

interface InterviewManagementProps {
  candidates: Candidate[];
  config: StepConfig;
  onCandidatesUpdate: (candidates: Candidate[]) => void;
  onNext: () => void;
}

const InterviewManagement = ({
  candidates,
  config,
  onCandidatesUpdate,
  onNext,
}: InterviewManagementProps) => {
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(
    null
  );
  const [feedbackForm, setFeedbackForm] = useState<InterviewFeedback>({
    communication: 0,
    coding: 0,
    creativity: 0,
    skillset: 0,
    criticalThinking: 0,
    comments: "",
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); // Smaller page size due to larger candidate cards
  const { toast } = useToast();

  // Filter candidates who qualified for interview
  const interviewCandidates = candidates.filter((c) => c.interviewStatus);
  const pendingInterviews = interviewCandidates.filter(
    (c) => c.interviewStatus === "pending"
  );
  const scheduledInterviews = interviewCandidates.filter(
    (c) => c.interviewStatus === "scheduled"
  );
  const completedInterviews = interviewCandidates.filter(
    (c) => c.interviewStatus === "completed"
  );

  // Pagination calculations
  const totalPages = Math.ceil(interviewCandidates.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCandidates = interviewCandidates.slice(startIndex, endIndex);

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

  const handleScheduleInterviews = () => {
    // Simulate scheduling interviews
    const updatedCandidates = candidates.map((candidate) => {
      if (candidate.interviewStatus === "pending") {
        return {
          ...candidate,
          interviewStatus: "scheduled" as const,
        };
      }
      return candidate;
    });

    onCandidatesUpdate(updatedCandidates);

    toast({
      title: "Interviews Scheduled!",
      description: `Interview invitations sent to ${pendingInterviews.length} candidates.`,
    });
  };

  const handleOpenFeedback = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setFeedbackForm(
      candidate.interviewFeedback || {
        communication: 0,
        coding: 0,
        creativity: 0,
        skillset: 0,
        criticalThinking: 0,
        comments: "",
      }
    );
    setIsDialogOpen(true);
  };

  const handleSubmitFeedback = () => {
    if (!selectedCandidate) return;

    // Calculate interview score (average of all ratings)
    const scores = [
      feedbackForm.communication,
      feedbackForm.coding,
      feedbackForm.creativity,
      feedbackForm.skillset,
      feedbackForm.criticalThinking,
    ];
    const interviewScore = Math.round(
      scores.reduce((a, b) => a + b, 0) / scores.length
    );

    const updatedCandidates = candidates.map((candidate) => {
      if (candidate.email === selectedCandidate.email) {
        return {
          ...candidate,
          interviewStatus: "completed" as const,
          interviewScore,
          interviewFeedback: feedbackForm,
        };
      }
      return candidate;
    });

    onCandidatesUpdate(updatedCandidates);
    setIsDialogOpen(false);
    setSelectedCandidate(null);

    toast({
      title: "Feedback Submitted",
      description: `Interview feedback recorded for ${selectedCandidate.name}.`,
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-success" />;
      case "scheduled":
        return <Calendar className="h-4 w-4 text-primary" />;
      case "pending":
        return <Clock className="h-4 w-4 text-warning" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string, score?: number) => {
    if (status === "completed") {
      return <Badge variant="default">Completed ({score}/100)</Badge>;
    } else if (status === "scheduled") {
      return <Badge variant="secondary">Scheduled</Badge>;
    }
    return <Badge variant="outline">Pending</Badge>;
  };

  const renderStarRating = (
    value: number,
    onChange: (value: number) => void
  ) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star * 20)} // Convert to 100-point scale
            className={`text-lg ${
              star * 20 <= value ? "text-warning" : "text-muted-foreground"
            } hover:text-warning transition-colors`}
          >
            <Star className="h-5 w-5 fill-current" />
          </button>
        ))}
        <span className="ml-2 text-sm text-muted-foreground">{value}/100</span>
      </div>
    );
  };

  const proceedToResults = () => {
    if (completedInterviews.length === 0) {
      toast({
        title: "No Interviews Completed",
        description:
          "Please complete at least one interview before proceeding.",
        variant: "destructive",
      });
      return;
    }

    // Calculate final status for each candidate
    const updatedCandidates = candidates.map((candidate) => {
      if (candidate.interviewStatus === "completed") {
        const totalScore =
          (candidate.score || 0) * 0.3 +
          (candidate.assessmentScore || 0) * 0.4 +
          (candidate.interviewScore || 0) * 0.3;

        return {
          ...candidate,
          finalStatus:
            totalScore >= 75 ? ("selected" as const) : ("rejected" as const),
        };
      }
      return candidate;
    });

    onCandidatesUpdate(updatedCandidates);
    onNext();
  };

  return (
    <div className="space-y-6">
      {/* Interview Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-2xl font-bold">
                  {interviewCandidates.length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Total Interviews
                </p>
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
                  {pendingInterviews.length}
                </div>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2">
              <Video className="h-4 w-4 text-primary" />
              <div>
                <div className="text-2xl font-bold">
                  {scheduledInterviews.length}
                </div>
                <p className="text-xs text-muted-foreground">Scheduled</p>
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
                  {completedInterviews.length}
                </div>
                <p className="text-xs text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Interview Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Button
              onClick={handleScheduleInterviews}
              disabled={pendingInterviews.length === 0}
              className="flex items-center gap-2"
            >
              <Calendar className="h-4 w-4" />
              Schedule Interviews ({pendingInterviews.length})
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Candidates List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Interview Status & Feedback</CardTitle>
            <div className="text-sm text-muted-foreground">
              Showing {startIndex + 1}-
              {Math.min(endIndex, interviewCandidates.length)} of{" "}
              {interviewCandidates.length} candidates
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {currentCandidates.map((candidate) => (
              <div key={candidate.email} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(candidate.interviewStatus || "pending")}
                    <div>
                      <h4 className="font-medium">{candidate.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {candidate.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right text-sm">
                      <div>Total Score: {candidate.score}</div>
                      <div className="text-xs text-muted-foreground">
                        Assessment: {candidate.assessmentScore}
                      </div>
                      {candidate.interviewScore && (
                        <div className="text-xs text-muted-foreground">
                          Interview: {candidate.interviewScore}
                        </div>
                      )}
                    </div>
                    {getStatusBadge(
                      candidate.interviewStatus || "pending",
                      candidate.interviewScore
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  {candidate.interviewStatus === "scheduled" && (
                    <Dialog
                      open={
                        isDialogOpen &&
                        selectedCandidate?.email === candidate.email
                      }
                      onOpenChange={setIsDialogOpen}
                    >
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenFeedback(candidate)}
                        >
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Submit Feedback
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>
                            Interview Feedback - {selectedCandidate?.name}
                          </DialogTitle>
                        </DialogHeader>
                        <div className="space-y-6">
                          <div>
                            <Label className="text-base font-medium">
                              Communication Skills
                            </Label>
                            <p className="text-sm text-muted-foreground mb-2">
                              Clarity of expression, listening skills,
                              presentation ability
                            </p>
                            {renderStarRating(
                              feedbackForm.communication,
                              (value) =>
                                setFeedbackForm((prev) => ({
                                  ...prev,
                                  communication: value,
                                }))
                            )}
                          </div>

                          <div>
                            <Label className="text-base font-medium">
                              Coding Skills
                            </Label>
                            <p className="text-sm text-muted-foreground mb-2">
                              Technical proficiency, problem-solving approach,
                              code quality
                            </p>
                            {renderStarRating(feedbackForm.coding, (value) =>
                              setFeedbackForm((prev) => ({
                                ...prev,
                                coding: value,
                              }))
                            )}
                          </div>

                          <div>
                            <Label className="text-base font-medium">
                              Creativity
                            </Label>
                            <p className="text-sm text-muted-foreground mb-2">
                              Innovative thinking, unique solutions,
                              adaptability
                            </p>
                            {renderStarRating(
                              feedbackForm.creativity,
                              (value) =>
                                setFeedbackForm((prev) => ({
                                  ...prev,
                                  creativity: value,
                                }))
                            )}
                          </div>

                          <div>
                            <Label className="text-base font-medium">
                              Skillset Knowledge
                            </Label>
                            <p className="text-sm text-muted-foreground mb-2">
                              Domain expertise, technical depth, relevant
                              experience
                            </p>
                            {renderStarRating(feedbackForm.skillset, (value) =>
                              setFeedbackForm((prev) => ({
                                ...prev,
                                skillset: value,
                              }))
                            )}
                          </div>

                          <div>
                            <Label className="text-base font-medium">
                              Critical Thinking
                            </Label>
                            <p className="text-sm text-muted-foreground mb-2">
                              Analysis, reasoning, decision-making, problem
                              decomposition
                            </p>
                            {renderStarRating(
                              feedbackForm.criticalThinking,
                              (value) =>
                                setFeedbackForm((prev) => ({
                                  ...prev,
                                  criticalThinking: value,
                                }))
                            )}
                          </div>

                          <div>
                            <Label htmlFor="comments">
                              Additional Comments
                            </Label>
                            <Textarea
                              id="comments"
                              value={feedbackForm.comments}
                              onChange={(e) =>
                                setFeedbackForm((prev) => ({
                                  ...prev,
                                  comments: e.target.value,
                                }))
                              }
                              placeholder="Detailed feedback, observations, recommendations..."
                              rows={4}
                            />
                          </div>

                          <div className="flex gap-2 pt-4">
                            <Button
                              onClick={handleSubmitFeedback}
                              className="flex-1"
                            >
                              Submit Feedback
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => setIsDialogOpen(false)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}

                  {candidate.interviewStatus === "completed" &&
                    candidate.interviewFeedback && (
                      <div className="text-xs text-muted-foreground">
                        <div className="grid grid-cols-5 gap-2">
                          <span>
                            Comm: {candidate.interviewFeedback.communication}
                          </span>
                          <span>
                            Code: {candidate.interviewFeedback.coding}
                          </span>
                          <span>
                            Creative: {candidate.interviewFeedback.creativity}
                          </span>
                          <span>
                            Skills: {candidate.interviewFeedback.skillset}
                          </span>
                          <span>
                            Thinking:{" "}
                            {candidate.interviewFeedback.criticalThinking}
                          </span>
                        </div>
                      </div>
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
              <h3 className="font-medium">Ready for Final Results?</h3>
              <p className="text-sm text-muted-foreground">
                {completedInterviews.length} interviews completed
              </p>
            </div>
            <Button
              onClick={proceedToResults}
              size="lg"
              disabled={completedInterviews.length === 0}
            >
              Generate Final Results
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InterviewManagement;
