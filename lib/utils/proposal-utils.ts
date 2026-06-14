// Proposal utility functions
// Port from utils/proposal_utils.py

import { Proposal } from '../data-structures/proposal';
import { MultiStageProposal, type StageConfig } from '../data-structures/multi-stage-proposal';
import type { DAO } from '../data-structures/dao';
import type { DAOMember } from '../agents/base';
import { randomFloat, randomInt } from './random';

export const CINEMATIC_PROPOSAL_TEMPLATES: Record<string, { title: string; desc: string; impact: string }[]> = {
  'Treasury': [
    { title: 'Emergency Treasury Stabilization Act', desc: 'Rebalance liquidity pools to hedge against macroeconomic volatility and protect DAO runway.', impact: 'Lowers financial risk, slightly boosts treasury yield.' },
    { title: 'DeFi Yield Farming Expansion', desc: 'Allocate 10% of idle treasury to high-yield protocols.', impact: 'Increases treasury growth but elevates smart contract risk.' },
    { title: 'Strategic Token Buyback', desc: 'Execute a TWAP buyback to defend token price floors.', impact: 'Reduces token supply, slightly increases market price.' }
  ],
  'Security': [
    { title: 'Multi-Sig Consensus Upgrade', desc: 'Require 5/7 signers for critical protocol parameter changes.', impact: 'Increases centralization slightly, but massively improves protocol security.' },
    { title: 'Immunefi Bug Bounty Expansion', desc: 'Double the maximum payout for critical smart contract vulnerabilities.', impact: 'Drains treasury slightly, boosts overall optimism and safety.' },
    { title: 'Automated Slashing Penalties', desc: 'Implement automated slashing for malicious validator nodes.', impact: 'Reduces malicious behavior, may lower participation from risk-averse whales.' }
  ],
  'Infrastructure': [
    { title: 'AI Transit Infrastructure Expansion', desc: 'Upgrade the core network routing to use AI predictive loading.', impact: 'Increases baseline participation rate due to better UI/UX.' },
    { title: 'Cross-Chain Bridge Deployment', desc: 'Launch a trustless bridge to Layer 2 scaling solutions.', impact: 'High treasury cost, boosts token utility and growth.' },
    { title: 'Validator Client Optimization', desc: 'Fund the development of a lightweight validator client in Rust.', impact: 'Lowers energy footprint, slightly increases network decentralization.' }
  ],
  'Welfare': [
    { title: 'Universal Basic Income Pilot', desc: 'Distribute a flat token yield to all active DAO citizens.', impact: 'Lowers Gini coefficient significantly, reduces treasury.' },
    { title: 'Public Goods Funding Round', desc: 'Allocate funds to open-source developers and artists in the ecosystem.', impact: 'Boosts community optimism, slightly lowers Gini.' },
    { title: 'Gas Subsidy Program', desc: 'Subsidize transaction fees for wallets with less than 1000 tokens.', impact: 'Increases small-holder participation, lowers inequality.' }
  ],
  'Market': [
    { title: 'Market Liquidity Recovery Package', desc: 'Incentivize LP providers with a 2x reward multiplier for 30 days.', impact: 'Triggers a positive market price shock.' },
    { title: 'Exchange Listing Initiative', desc: 'Fund the listing fee for a major centralized exchange.', impact: 'High treasury cost, potential for massive price appreciation.' },
    { title: 'Token Burn Event', desc: 'Burn 5% of the total token supply to counteract recent inflation.', impact: 'Triggers price shock, increases whale dominance slightly.' }
  ],
  'Climate': [
    { title: 'Carbon Emission Reduction Initiative', desc: 'Purchase carbon offsets equivalent to the network\'s lifetime energy usage.', impact: 'Improves public perception, reduces treasury.' },
    { title: 'Green Node Incentive Program', desc: 'Offer higher yields to validators using renewable energy.', impact: 'Reduces climate emissions, may slightly increase Gini.' },
    { title: 'Energy-Efficient Consensus Migration', desc: 'Begin research into a less energy-intensive block generation algorithm.', impact: 'Slow burn on treasury, high long-term sustainability.' }
  ],
  'Emergency/Crisis': [
    { title: 'Halt Protocol Functionality', desc: 'Emergency pause on all token transfers and bridge withdrawals due to an exploit.', impact: 'Halts Black Swan damage, drastically lowers optimism.' },
    { title: 'Treasury Snapshot Rollback', desc: 'Revert the ledger state to prior to the hack.', impact: 'Fixes treasury, causes massive controversy and participation drop.' },
    { title: 'Emergency Validator Bailout', desc: 'Bail out compromised validators to prevent consensus failure.', impact: 'Treasury drain, prevents total network collapse.' }
  ],
  'Governance Reform': [
    { title: 'Anti-Whale Governance Reform', desc: 'Implement quadratic voting to reduce the voting power of large token holders.', impact: 'Increases small-holder participation, lowers effective Gini.' },
    { title: 'Lower Quorum Requirements', desc: 'Reduce the required participation quorum from 20% to 10%.', impact: 'Makes proposals easier to pass, increases centralization risk.' },
    { title: 'Delegation Incentive Program', desc: 'Reward users who delegate their voting power to active stewards.', impact: 'Increases voting efficiency, may consolidate power.' }
  ]
};

/**
 * Create a random proposal for testing/simulation purposes
 */
export function createRandomProposal(
  dao: DAO,
  creator?: DAOMember,
  titlePrefix: string = 'Proposal',
  topic: string = 'Default Topic',
  project?: any,
  durationOverride?: number,
  fundingRange?: [number, number]
): Proposal {
  const proposalId = dao.proposals.length;
  let title = `${titlePrefix} ${proposalId}`;
  let description = `This is the description for ${title}.`;
  
  // Apply semantic template if available
  const templates = CINEMATIC_PROPOSAL_TEMPLATES[topic];
  if (templates && templates.length > 0) {
    const template = templates[Math.floor(Math.random() * templates.length)];
    title = template.title;
    description = `${template.desc}\n\n**Estimated Impact/Risk:** ${template.impact}`;
  }

  const treasuryFunds = Math.max(dao.treasury?.funds || 0, 1000);
  const [minRatio, maxRatio] = fundingRange || [0.005, 0.05];
  const fundingRatio = randomFloat(minRatio, maxRatio);
  const fundingRequired = Math.round(treasuryFunds * fundingRatio * 100) / 100;

  // Use DAO proposal policy for duration if no override provided
  // Fall back to reasonable defaults if policy not available
  let duration: number;
  if (durationOverride && durationOverride > 0) {
    duration = durationOverride;
  } else {
    const minDuration = dao.proposalPolicy?.durationMinSteps ?? 24;
    const maxDuration = dao.proposalPolicy?.durationMaxSteps ?? 96;
    duration = randomInt(minDuration, maxDuration + 1);
  }

  const tempFraction = dao.proposalPolicy?.tempCheckFraction ?? 0.25;

  // When tempCheckFraction is 0, create a simple single-stage Proposal.
  // This is used by calibration backtests where resolveBasicProposals() handles
  // proposals with calibrated quorum settings.
  if (tempFraction <= 0) {
    const proposal = new Proposal(
      dao,
      creator?.uniqueId || '',
      title,
      description,
      fundingRequired,
      duration,
      topic
    );
    return proposal;
  }

  const tempDuration = Math.max(1, Math.round(duration * tempFraction));
  const onChainDuration = Math.max(1, duration - tempDuration);

  const stageConfigs: StageConfig[] = duration >= 2
    ? [
        { stage: 'temp_check', durationSteps: tempDuration, platform: 'snapshot' },
        { stage: 'on_chain', durationSteps: onChainDuration, platform: 'on_chain' },
      ]
    : [{ stage: 'on_chain', durationSteps: duration, platform: 'on_chain' }];

  return new MultiStageProposal(
    dao,
    creator?.uniqueId || '',
    title,
    description,
    fundingRequired,
    duration,
    topic,
    project || null,
    stageConfigs
  );
}

/**
 * Submit a random proposal on behalf of a creator
 */
export function submitRandomProposal(dao: DAO, creator: DAOMember): Proposal {
  const proposal = createRandomProposal(dao, creator);
  dao.addProposal(proposal);
  return proposal;
}

/**
 * Calculate proposal approval rate
 */
export function getApprovalRate(proposal: Proposal): number {
  const totalVotes = proposal.votesFor + proposal.votesAgainst;
  if (totalVotes === 0) {
    return 0;
  }
  return proposal.votesFor / totalVotes;
}

/**
 * Check if proposal has quorum
 */
export function hasQuorum(
  proposal: Proposal,
  dao: DAO,
  quorumPercentage: number = 0.5
): boolean {
  const totalVotes = proposal.votesFor + proposal.votesAgainst;
  const totalSupply = dao.members.reduce(
    (sum, m) => sum + m.tokens + m.stakedTokens, 0
  );
  const participationRate = totalVotes / Math.max(totalSupply, 1);
  return participationRate >= quorumPercentage;
}

/**
 * Get proposals by status
 */
export function getProposalsByStatus(
  dao: DAO,
  status: string
): Proposal[] {
  return dao.proposals.filter((p) => p.status === status);
}

/**
 * Get active proposals (pending status)
 */
export function getActiveProposals(dao: DAO): Proposal[] {
  return getProposalsByStatus(dao, 'open');
}

/**
 * Get approved proposals
 */
export function getApprovedProposals(dao: DAO): Proposal[] {
  return getProposalsByStatus(dao, 'approved');
}

/**
 * Get rejected proposals
 */
export function getRejectedProposals(dao: DAO): Proposal[] {
  return getProposalsByStatus(dao, 'rejected');
}

/**
 * Calculate average proposal duration
 */
export function getAverageProposalDuration(dao: DAO): number {
  if (dao.proposals.length === 0) {
    return 0;
  }
  const totalDuration = dao.proposals.reduce((sum, p) => sum + p.duration, 0);
  return totalDuration / dao.proposals.length;
}

/**
 * Calculate average funding requested
 */
export function getAverageFundingRequested(dao: DAO): number {
  if (dao.proposals.length === 0) {
    return 0;
  }
  const totalFunding = dao.proposals.reduce(
    (sum, p) => sum + (p.fundingGoal || 0),
    0
  );
  return totalFunding / dao.proposals.length;
}

/**
 * Get proposals by topic
 */
export function getProposalsByTopic(dao: DAO, topic: string): Proposal[] {
  return dao.proposals.filter((p) => p.topic === topic);
}

/**
 * Get proposals by creator
 */
export function getProposalsByCreator(
  dao: DAO,
  creatorId: string
): Proposal[] {
  return dao.proposals.filter((p) => p.creator === creatorId);
}

/**
 * Calculate proposal success rate for a creator
 */
export function getCreatorSuccessRate(dao: DAO, creatorId: string): number {
  const creatorProposals = getProposalsByCreator(dao, creatorId);
  if (creatorProposals.length === 0) {
    return 0;
  }
  const approvedCount = creatorProposals.filter(
    (p) => p.status === 'approved'
  ).length;
  return approvedCount / creatorProposals.length;
}

/**
 * Get top proposal creators by number of proposals
 */
export function getTopCreators(dao: DAO, limit: number = 10): Array<{
  creatorId: string;
  count: number;
  successRate: number;
}> {
  const creatorMap = new Map<string, number>();

  for (const proposal of dao.proposals) {
    if (proposal.creator) {
      creatorMap.set(
        proposal.creator,
        (creatorMap.get(proposal.creator) || 0) + 1
      );
    }
  }

  const creators = Array.from(creatorMap.entries())
    .map(([creatorId, count]) => ({
      creatorId,
      count,
      successRate: getCreatorSuccessRate(dao, creatorId),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);

  return creators;
}

/**
 * Calculate total funding requested across all proposals
 */
export function getTotalFundingRequested(dao: DAO): number {
  return dao.proposals.reduce((sum, p) => sum + (p.fundingGoal || 0), 0);
}

/**
 * Calculate total funding approved
 */
export function getTotalFundingApproved(dao: DAO): number {
  return dao.proposals
    .filter((p) => p.status === 'approved')
    .reduce((sum, p) => sum + (p.fundingGoal || 0), 0);
}

/**
 * Get proposal statistics
 */
export function getProposalStatistics(dao: DAO): {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  approvalRate: number;
  averageDuration: number;
  averageFunding: number;
  totalFundingRequested: number;
  totalFundingApproved: number;
} {
  const total = dao.proposals.length;
  const pending = getActiveProposals(dao).length;
  const approved = getApprovedProposals(dao).length;
  const rejected = getRejectedProposals(dao).length;
  const approvalRate = total > 0 ? approved / total : 0;

  return {
    total,
    pending,
    approved,
    rejected,
    approvalRate,
    averageDuration: getAverageProposalDuration(dao),
    averageFunding: getAverageFundingRequested(dao),
    totalFundingRequested: getTotalFundingRequested(dao),
    totalFundingApproved: getTotalFundingApproved(dao),
  };
}
