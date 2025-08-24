import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  MapPin,
  DollarSign,
  Briefcase,
} from "lucide-react";
import { Candidate, StepConfig } from "@/types/candidate";
import {
  scoreAllCandidates,
  filterCandidatesByRequirements,
} from "@/utils/scoring";

interface CandidateScreeningProps {
  candidates: Candidate[];
  config: StepConfig;
  onCandidatesUpdate: (candidates: Candidate[]) => void;
  onNext: () => void;
}

const CandidateScreening = ({
  candidates,
  config,
  onCandidatesUpdate,
  onNext,
}: CandidateScreeningProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("score");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [locationFilter, setLocationFilter] = useState("all");
  const itemsPerPage = 10;

  // Score candidates based on configuration and apply hard filters
  const scoredCandidates = useMemo(() => {
    // First filter by hard requirements
    const filteredByRequirements = filterCandidatesByRequirements(
      candidates,
      config
    );
    // Then score the remaining candidates
    return scoreAllCandidates(
      filteredByRequirements,
      config.parameters,
      config
    );
  }, [candidates, config.parameters, config]);

  // Filter and search candidates
  const filteredCandidates = useMemo(() => {
    let filtered = scoredCandidates.filter((candidate) => {
      const matchesSearch =
        candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidate.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        candidate.skills.some((skill) =>
          skill.toLowerCase().includes(searchTerm.toLowerCase())
        );

      const matchesLocation =
        locationFilter === "all" || candidate.location === locationFilter;

      return matchesSearch && matchesLocation;
    });

    // Sort candidates
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;

      switch (sortBy) {
        case "score":
          aValue = a.score || 0;
          bValue = b.score || 0;
          break;
        case "name":
          aValue = a.name;
          bValue = b.name;
          break;
        case "experience":
          aValue = a.work_experiences.length;
          bValue = b.work_experiences.length;
          break;
        case "salary":
          aValue = parseInt(
            a.annual_salary_expectation["full-time"]?.replace(/[$,]/g, "") ||
              "0"
          );
          bValue = parseInt(
            b.annual_salary_expectation["full-time"]?.replace(/[$,]/g, "") ||
              "0"
          );
          break;
        default:
          return 0;
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }, [scoredCandidates, searchTerm, sortBy, sortOrder, locationFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredCandidates.length / itemsPerPage);
  const paginatedCandidates = filteredCandidates.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Unique locations for filter
  const uniqueLocations = Array.from(
    new Set(
      candidates
        .map((c) => c.location)
        .filter((location) => location && location.trim() !== "")
    )
  );

  // Qualified candidates (above threshold)
  const qualifiedCandidates = filteredCandidates.filter(
    (c) => (c.score || 0) >= config.thresholdStep1
  );

  const handleProceedToAssessment = () => {
    // Update candidates with scores and filter qualified ones
    const updatedCandidates = candidates.map((candidate) => {
      const scored = scoredCandidates.find(
        (sc) => sc.email === candidate.email
      );
      return {
        ...candidate,
        score: scored?.score || 0,
        assessmentStatus:
          (scored?.score || 0) >= config.thresholdStep1
            ? ("pending" as const)
            : undefined,
      };
    });

    onCandidatesUpdate(updatedCandidates);
    onNext();
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= config.thresholdStep1) return "text-primary";
    if (score >= 50) return "text-warning";
    return "text-destructive";
  };

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 80) return "default";
    if (score >= config.thresholdStep1) return "secondary";
    return "destructive";
  };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">
              {filteredCandidates.length}
            </div>
            <p className="text-xs text-muted-foreground">Total Candidates</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-success">
              {qualifiedCandidates.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Qualified (≥{config.thresholdStep1})
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-warning">
              {
                filteredCandidates.filter(
                  (c) =>
                    (c.score || 0) < config.thresholdStep1 &&
                    (c.score || 0) >= 50
                ).length
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Marginal (50-{config.thresholdStep1 - 1})
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-destructive">
              {filteredCandidates.filter((c) => (c.score || 0) < 50).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Below Threshold (&lt;50)
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, or skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                {uniqueLocations.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="score">Score</SelectItem>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="experience">Experience</SelectItem>
                <SelectItem value="salary">Salary</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="px-3"
            >
              {sortOrder === "asc" ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Candidates List */}
      <Card>
        <CardHeader>
          <CardTitle>Candidate Results</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {paginatedCandidates.map((candidate) => (
              <div
                key={candidate.email}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">
                        {candidate.name}
                      </h3>
                      <Badge
                        variant={getScoreBadgeVariant(candidate.score || 0)}
                      >
                        Score: {candidate.score || 0}
                      </Badge>
                      {(candidate.score || 0) >= config.thresholdStep1 && (
                        <Badge
                          variant="outline"
                          className="text-success border-success"
                        >
                          Qualified
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {candidate.email}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>{candidate.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {candidate.annual_salary_expectation["full-time"] ||
                            "Not specified"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {candidate.work_experiences.length} experiences
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-3">
                  {candidate.skills.slice(0, 5).map((skill) => (
                    <Badge key={skill} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {candidate.skills.length > 5 && (
                    <Badge variant="outline" className="text-xs">
                      +{candidate.skills.length - 5} more
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-muted-foreground">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                {Math.min(
                  currentPage * itemsPerPage,
                  filteredCandidates.length
                )}{" "}
                of {filteredCandidates.length} candidates
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="flex items-center px-3 text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Button */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Ready to proceed?</h3>
              <p className="text-sm text-muted-foreground">
                {qualifiedCandidates.length} candidates will advance to the
                assessment phase
              </p>
            </div>
            <Button
              onClick={handleProceedToAssessment}
              size="lg"
              disabled={qualifiedCandidates.length === 0}
            >
              Proceed to Assessment round
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CandidateScreening;
