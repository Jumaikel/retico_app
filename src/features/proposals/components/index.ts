/**
 * Proposals/Retos Components Module
 * Re-exports all components
 */

// New components (Retos naming)
export { ChallengeCard } from "./ChallengeCard";
export { ChallengeFilters } from "./ChallengeFilters";
export { ChallengeEmptyState } from "./ChallengeEmptyState";
export { ChallengeCardSkeleton } from "./ChallengeCardSkeleton";
export { ApplyModal } from "./ApplyModal";
export { PlayerProgressBar } from "./PlayerProgressBar";
export { EditPlayersModal } from "./EditPlayersModal";

// Legacy components (kept for compatibility during migration)
export { ProposalCard } from "./ProposalCard";
export { FilterChips } from "./FilterChips";
export type { ProposalStatusFilter, SportFilter } from "./FilterChips";
export { ProposalDetailHeader } from "./ProposalDetailHeader";
export { ParticipantRow } from "./ParticipantRow";
export { ProposalSection } from "./ProposalSection";
export { OrganizerCard } from "./OrganizerCard";
export { LocationCard } from "./LocationCard";
export { SuccessModal } from "./SuccessModal";
export { FAB } from "./FAB";
