/**
 * Proposals Hooks Module
 * Re-exports all hooks
 */

// New hooks (Supabase-powered)
export { useProposalsList } from "./useProposalsList";
export { useProposalDetailQuery } from "./useProposalDetailQuery";
export { useProposalParticipantsQuery } from "./useProposalParticipantsQuery";
export { useProposalMutations } from "./useProposalMutations";
export { useCreateProposalMutation } from "./useCreateProposalMutation";
export { useLocation } from "./useLocation";

// Legacy hooks (mock-powered) - kept for reference, will be removed
export { useProposals } from "./useProposals";
export { useProposalDetail } from "./useProposalDetail";
export { useProposalParticipants } from "./useProposalParticipants";
export {
  useCreateProposal,
  type CreateProposalForm,
} from "./useCreateProposal";
