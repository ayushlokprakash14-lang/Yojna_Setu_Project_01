import { calculateAgeFromDob, EDUCATION_RANK, formatINR } from '../data/indianStates';
import type {
  CitizenProfile,
  DocumentCheckItem,
  EligibilityResult,
  EligibilityVerdict,
  Scheme,
  StoredDocument,
} from '../types';

/**
 * Deterministic rule-based eligibility evaluator.
 * Produces transparent criteria checks, match score (not an approval guarantee),
 * missing profile data notices, and explicit ineligibility explanations.
 */
export function evaluateEligibility(
  profile: CitizenProfile | null,
  scheme: Scheme,
  vaultDocuments: StoredDocument[] = []
): EligibilityResult {
  const documentChecks: DocumentCheckItem[] = scheme.requiredDocuments.map((req) => {
    const match = vaultDocuments.find((doc) => doc.category === req.vaultCategory);
    return {
      label: req.label,
      vaultCategory: req.vaultCategory,
      mandatory: req.mandatory,
      availableInVault: Boolean(match),
      matchedDocName: match?.name,
    };
  });

  const readyDocumentCount = documentChecks.filter((d) => d.availableInVault).length;
  const totalDocumentCount = documentChecks.length;

  if (!profile) {
    return {
      schemeId: scheme.id,
      verdict: 'Potentially Eligible',
      matchScore: 0,
      matchedConditions: [],
      missingRequirements: ['Complete your citizen profile to evaluate eligibility against this scheme.'],
      ineligibilityReasons: [],
      documentChecks,
      readyDocumentCount,
      totalDocumentCount,
    };
  }

  const matchedConditions: string[] = [];
  const missingRequirements: string[] = [];
  const ineligibilityReasons: string[] = [];

  let totalCriteria = 0;
  let passedCriteria = 0;
  let hardFailures = 0;

  const { rules } = scheme;

  // 1. State / Domicile applicability
  totalCriteria += 1;
  if (rules.states.includes('All India')) {
    passedCriteria += 1;
    matchedConditions.push(`Pan-India scheme applicable to residents of ${profile.state}.`);
  } else if (!profile.state) {
    missingRequirements.push(`State of residence required (scheme applies to ${rules.states.join(', ')}).`);
  } else if (rules.states.includes(profile.state)) {
    passedCriteria += 1;
    matchedConditions.push(`Your state (${profile.state}) matches the scheme domicile requirement.`);
  } else {
    hardFailures += 1;
    ineligibilityReasons.push(
      `Scheme is restricted to ${rules.states.join(', ')} residents; your profile lists ${profile.state}.`
    );
  }

  // 2. Age check
  const age = calculateAgeFromDob(profile.dateOfBirth);
  if (rules.minAge !== undefined || rules.maxAge !== undefined) {
    totalCriteria += 1;
    if (age === null) {
      missingRequirements.push('Date of birth is missing to verify age eligibility.');
    } else {
      const meetsMin = rules.minAge === undefined || age >= rules.minAge;
      const meetsMax = rules.maxAge === undefined || age <= rules.maxAge;
      if (meetsMin && meetsMax) {
        passedCriteria += 1;
        const rangeText =
          rules.minAge !== undefined && rules.maxAge !== undefined
            ? `${rules.minAge}–${rules.maxAge} years`
            : rules.minAge !== undefined
              ? `${rules.minAge}+ years`
              : `up to ${rules.maxAge} years`;
        matchedConditions.push(`Your age (${age} years) is within the required ${rangeText} bracket.`);
      } else {
        hardFailures += 1;
        if (!meetsMin && rules.minAge !== undefined) {
          ineligibilityReasons.push(
            `Minimum age requirement is ${rules.minAge} years; your profile shows ${age} years.`
          );
        } else if (!meetsMax && rules.maxAge !== undefined) {
          ineligibilityReasons.push(
            `Maximum age limit is ${rules.maxAge} years; your profile shows ${age} years.`
          );
        }
      }
    }
  }

  // 3. Special OR-rule for Stand-Up India (Woman OR SC/ST)
  const isWomanOrScStSpecial =
    scheme.id === 'stand-up-india' &&
    Boolean(rules.genders?.includes('Female')) &&
    Boolean(rules.socialCategories?.length);

  if (isWomanOrScStSpecial) {
    totalCriteria += 1;
    const isFemale = profile.gender === 'Female';
    const isScSt = profile.socialCategory === 'SC' || profile.socialCategory === 'ST';
    if (isFemale || isScSt) {
      passedCriteria += 1;
      const reason = isFemale && isScSt ? 'Female & SC/ST' : isFemale ? 'Female entrepreneur' : `${profile.socialCategory} category`;
      matchedConditions.push(`Meets Stand-Up India priority borrower criterion (${reason}).`);
    } else if (!profile.socialCategory) {
      missingRequirements.push(
        'Scheme applies to Women or SC/ST entrepreneurs; specify optional Social Category if applicable.'
      );
    } else {
      hardFailures += 1;
      ineligibilityReasons.push(
        `Stand-Up India is designated for Women or SC/ST entrepreneurs; your profile lists ${profile.gender} and ${profile.socialCategory}.`
      );
    }
  } else {
    // Standard Gender check
    if (rules.genders && rules.genders.length > 0) {
      totalCriteria += 1;
      if (!profile.gender || profile.gender === 'Prefer not to say') {
        missingRequirements.push(`Gender verification required (scheme designated for ${rules.genders.join(', ')}).`);
      } else if (rules.genders.includes(profile.gender)) {
        passedCriteria += 1;
        matchedConditions.push(`Gender (${profile.gender}) matches scheme target group.`);
      } else {
        hardFailures += 1;
        ineligibilityReasons.push(
          `This scheme is designated for ${rules.genders.join(', ')} applicants; your profile lists ${profile.gender}.`
        );
      }
    }

    // Standard Social Category check
    if (rules.socialCategories && rules.socialCategories.length > 0) {
      totalCriteria += 1;
      if (!profile.socialCategory) {
        missingRequirements.push(
          `Social category is not set in your profile; this scheme targets ${rules.socialCategories.join(', ')} categories.`
        );
      } else if (rules.socialCategories.includes(profile.socialCategory)) {
        passedCriteria += 1;
        matchedConditions.push(
          `Social category (${profile.socialCategory}) is included under this scheme's eligible categories.`
        );
      } else if (rules.strictSocialCategory) {
        hardFailures += 1;
        ineligibilityReasons.push(
          `Scheme targets ${rules.socialCategories.join(', ')} categories; your profile lists ${profile.socialCategory}.`
        );
      } else {
        missingRequirements.push(
          `Priority is given to ${rules.socialCategories.join(', ')} categories; verify general quota rules on official portal.`
        );
      }
    }
  }

  // 4. Annual Family Income check
  if (rules.maxAnnualIncome !== undefined) {
    totalCriteria += 1;
    if (!Number.isFinite(profile.annualFamilyIncome)) {
      missingRequirements.push(`Annual family income needed to check against ${formatINR(rules.maxAnnualIncome)} limit.`);
    } else if (profile.annualFamilyIncome <= rules.maxAnnualIncome) {
      passedCriteria += 1;
      matchedConditions.push(
        `Annual family income (${formatINR(profile.annualFamilyIncome)}) is within the ${formatINR(rules.maxAnnualIncome)} limit.`
      );
    } else {
      hardFailures += 1;
      ineligibilityReasons.push(
        `Annual family income (${formatINR(profile.annualFamilyIncome)}) exceeds the indicative limit of ${formatINR(rules.maxAnnualIncome)}.`
      );
    }
  }

  // 5. Residence Type (Rural / Urban)
  if (rules.residenceTypes && rules.residenceTypes.length > 0) {
    totalCriteria += 1;
    if (!profile.residenceType) {
      missingRequirements.push(`Residence type (${rules.residenceTypes.join(' / ')}) required.`);
    } else if (rules.residenceTypes.includes(profile.residenceType)) {
      passedCriteria += 1;
      matchedConditions.push(`Residence type (${profile.residenceType}) matches scheme coverage.`);
    } else {
      hardFailures += 1;
      ineligibilityReasons.push(
        `Scheme covers ${rules.residenceTypes.join(' / ')} residents only; your profile lists ${profile.residenceType}.`
      );
    }
  }

  // 6. Education Level
  if (rules.allowedEducationLevels && rules.allowedEducationLevels.length > 0) {
    totalCriteria += 1;
    if (rules.allowedEducationLevels.includes(profile.educationLevel)) {
      passedCriteria += 1;
      matchedConditions.push(`Education level (${profile.educationLevel}) meets course qualification criteria.`);
    } else {
      hardFailures += 1;
      ineligibilityReasons.push(
        `Requires education level in: ${rules.allowedEducationLevels.join(', ')}; your profile lists ${profile.educationLevel}.`
      );
    }
  } else if (rules.minEducationLevel) {
    totalCriteria += 1;
    const userRank = EDUCATION_RANK[profile.educationLevel] ?? 0;
    const minRank = EDUCATION_RANK[rules.minEducationLevel] ?? 0;
    if (userRank >= minRank) {
      passedCriteria += 1;
      matchedConditions.push(
        `Education level (${profile.educationLevel}) satisfies minimum requirement (${rules.minEducationLevel}).`
      );
    } else {
      hardFailures += 1;
      ineligibilityReasons.push(
        `Minimum education required is ${rules.minEducationLevel}; your profile lists ${profile.educationLevel}.`
      );
    }
  }

  // 7. Citizen Status (Student / Farmer / Business / Job Seeker / etc.)
  if (rules.requiredStatuses && rules.requiredStatuses.length > 0) {
    totalCriteria += 1;
    if (profile.statuses.length === 0) {
      missingRequirements.push(
        `Select your citizen status (${rules.requiredStatuses.join(' / ')}) in your profile to confirm eligibility.`
      );
    } else {
      const overlapping = profile.statuses.filter((st) => rules.requiredStatuses?.includes(st));
      if (overlapping.length > 0) {
        passedCriteria += 1;
        matchedConditions.push(
          `Citizen status (${overlapping.join(', ')}) aligns with scheme beneficiary group.`
        );
      } else {
        hardFailures += 1;
        ineligibilityReasons.push(
          `Scheme is intended for: ${rules.requiredStatuses.join(', ')}; your profile selects ${profile.statuses.join(', ')}.`
        );
      }
    }
  }

  // Compute deterministic percentage
  const matchScore = totalCriteria > 0 ? Math.round((passedCriteria / totalCriteria) * 100) : 100;

  let verdict: EligibilityVerdict;
  if (hardFailures > 0) {
    // If only 1 soft/secondary issue vs hard failures: keep strict deterministic integrity
    verdict = 'Not Eligible';
  } else if (missingRequirements.length > 0) {
    verdict = 'Potentially Eligible';
  } else if (matchScore >= 85) {
    verdict = 'Likely Eligible';
  } else {
    verdict = 'Potentially Eligible';
  }

  return {
    schemeId: scheme.id,
    verdict,
    matchScore,
    matchedConditions,
    missingRequirements,
    ineligibilityReasons,
    documentChecks,
    readyDocumentCount,
    totalDocumentCount,
  };
}
