/**
 * Proposals/Retos Hooks Module
 * Re-exports all hooks
 */

// New hooks (Retos naming - Supabase-powered)
export { useChallengesFeed } from "./useChallengesFeed";
export { useChallengeDetail } from "./useChallengeDetail";
export { useApplicationMutations } from "./useApplicationMutations";
export { useLocation } from "./useLocation";

// Legacy hooks (Supabase-powered) - kept for compatibility during migration
export { useProposalsList } from "./useProposalsList";
export { useProposalDetailQuery } from "./useProposalDetailQuery";
export { useProposalParticipantsQuery } from "./useProposalParticipantsQuery";
export { useProposalMutations } from "./useProposalMutations";
export { useCreateProposalMutation } from "./useCreateProposalMutation";

// Legacy hooks (mock-powered) - kept for reference, will be removed
export { useProposals } from "./useProposals";
export { useProposalDetail } from "./useProposalDetail";
export { useProposalParticipants } from "./useProposalParticipants";
export {
  useCreateProposal,
  type CreateProposalForm,
} from "./useCreateProposal";
