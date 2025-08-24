import { Candidate, ScoringParameter, StepConfig } from "@/types/candidate";

export const calculateCandidateScore = (
  candidate: Candidate,
  parameters: ScoringParameter[],
  config: StepConfig
): number => {
  let totalScore = 0;
  let totalWeight = 0;

  parameters.forEach((param) => {
    if (!param.enabled) return;

    let paramScore = 0;
    const weight = param.weight;

    switch (param.type) {
      case "location":
        // Enhanced location scoring with job preferences
        if (config.preferredLocation) {
          const candidateLocation = candidate.location.toLowerCase();
          const preferredLocation = config.preferredLocation.toLowerCase();

          if (
            candidateLocation.includes(preferredLocation) ||
            preferredLocation.includes(candidateLocation) ||
            (preferredLocation === "remote" &&
              candidateLocation.includes("remote"))
          ) {
            paramScore = 100;
          } else {
            paramScore = 60; // Different location but still acceptable
          }
        } else {
          paramScore = candidate.location ? 80 : 0;
        }
        break;

      case "salary":
        // Enhanced salary scoring with job requirements
        const salary = candidate.annual_salary_expectation["full-time"];
        if (salary) {
          const salaryNum = parseInt(salary.replace(/[$,]/g, ""));
          const { min, max } = config.salaryRange;

          if (salaryNum >= min && salaryNum <= max) {
            paramScore = 100; // Perfect match
          } else if (salaryNum < min) {
            // Below minimum - might be acceptable but not ideal
            paramScore = 70;
          } else if (salaryNum > max) {
            // Above maximum - calculate penalty based on how much over
            const overAmount = (salaryNum - max) / max;
            if (overAmount < 0.2) {
              // Within 20% over
              paramScore = 60;
            } else if (overAmount < 0.5) {
              // Within 50% over
              paramScore = 40;
            } else {
              paramScore = 20; // Too expensive
            }
          }
        } else {
          paramScore = 50; // No salary info
        }
        break;
      case "experience":
        // Enhanced experience scoring with minimum requirements
        const expCount = candidate.work_experiences.length;
        if (expCount >= config.minExperience) {
          // Bonus points for exceeding minimum
          paramScore = Math.min(
            80 + (expCount - config.minExperience) * 5,
            100
          );
        } else {
          // Penalty for not meeting minimum
          paramScore = Math.max((expCount / config.minExperience) * 60, 10);
        }
        break;

      case "education":
        // Enhanced education scoring with top college requirements
        const highestLevel = candidate.education.highest_level;
        let eduScore = 0;

        if (highestLevel.includes("Master's")) eduScore = 90;
        else if (highestLevel.includes("Bachelor's")) eduScore = 80;
        else if (highestLevel.includes("Associate")) eduScore = 70;
        else eduScore = 60;

        // Top 50 college bonus/requirement
        const hasTop50 = candidate.education.degrees.some((d) => d.isTop50);
        if (config.requiresTop50College) {
          if (hasTop50) {
            eduScore += 10; // Bonus for meeting requirement
          } else {
            eduScore = Math.max(eduScore - 30, 20); // Significant penalty for not meeting requirement
          }
        } else if (hasTop50) {
          eduScore += 10; // Just a bonus if not required
        }

        paramScore = Math.min(eduScore, 100);
        break;

      case "skills":
        // Enhanced skills scoring with required skills matching
        const candidateSkills = candidate.skills.map((s) => s.toLowerCase());
        const requiredSkills = config.requiredSkills.map((s) =>
          s.toLowerCase()
        );

        if (requiredSkills.length > 0) {
          const matchedSkills = requiredSkills.filter((skill) =>
            candidateSkills.some(
              (candidateSkill) =>
                candidateSkill.includes(skill) || skill.includes(candidateSkill)
            )
          );

          const matchPercentage = matchedSkills.length / requiredSkills.length;

          // Base score on required skills match
          paramScore = matchPercentage * 80;

          // Bonus for having additional relevant skills
          const bonusSkills = candidateSkills.length - matchedSkills.length;
          paramScore += Math.min(bonusSkills * 2, 20);
        } else {
          // If no required skills specified, score based on total skills
          paramScore = Math.min(candidateSkills.length * 10, 100);
        }
        break;

      case "gpa":
        // Score based on GPA
        const degrees = candidate.education.degrees;
        if (degrees.length > 0) {
          const gpaStr = degrees[0].gpa;
          if (gpaStr.includes("3.5-4.0")) paramScore = 100;
          else if (gpaStr.includes("3.0-3.4")) paramScore = 80;
          else if (gpaStr.includes("2.5-2.9")) paramScore = 60;
          else paramScore = 40;
        }
        break;

      case "availability":
        // Score based on work availability
        const availability = candidate.work_availability;
        if (availability.includes("full-time")) paramScore = 100;
        else if (availability.includes("part-time")) paramScore = 70;
        else paramScore = 50;
        break;

      default:
        paramScore = 75; // Default score for custom parameters
    }

    totalScore += (paramScore * weight) / 100;
    totalWeight += weight;
  });

  return totalWeight > 0 ? Math.round(totalScore) : 0;
};

export const scoreAllCandidates = (
  candidates: Candidate[],
  parameters: ScoringParameter[],
  config: StepConfig
): Candidate[] => {
  return candidates.map((candidate) => ({
    ...candidate,
    score: calculateCandidateScore(candidate, parameters, config),
  }));
};

// New function to filter candidates based on hard requirements
export const filterCandidatesByRequirements = (
  candidates: Candidate[],
  config: StepConfig
): Candidate[] => {
  return candidates.filter((candidate) => {
    // Filter by minimum experience if specified
    if (config.minExperience > 0) {
      if (candidate.work_experiences.length < config.minExperience) {
        return false;
      }
    }

    // Filter by top 50 college requirement
    if (config.requiresTop50College) {
      const hasTop50 = candidate.education.degrees.some((d) => d.isTop50);
      if (!hasTop50) {
        return false;
      }
    }

    // Filter by required skills (must have at least 30% of required skills)
    if (config.requiredSkills.length > 0) {
      const candidateSkills = candidate.skills.map((s) => s.toLowerCase());
      const requiredSkills = config.requiredSkills.map((s) => s.toLowerCase());

      const matchedSkills = requiredSkills.filter((skill) =>
        candidateSkills.some(
          (candidateSkill) =>
            candidateSkill.includes(skill) || skill.includes(candidateSkill)
        )
      );

      const matchPercentage = matchedSkills.length / requiredSkills.length;
      if (matchPercentage < 0.3) {
        // Must have at least 30% of required skills
        return false;
      }
    }

    // Filter by salary range (if candidate's expectation is way above maximum)
    const salary = candidate.annual_salary_expectation["full-time"];
    if (salary && config.salaryRange.max > 0) {
      const salaryNum = parseInt(salary.replace(/[$,]/g, ""));
      // Filter out if salary expectation is more than 50% above maximum
      if (salaryNum > config.salaryRange.max * 1.5) {
        return false;
      }
    }

    return true;
  });
};
