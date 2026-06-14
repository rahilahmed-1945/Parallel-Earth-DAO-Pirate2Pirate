'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useSimulationStore } from '@/lib/browser/simulation-store';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import { generateGovernanceExplanation, generateAIDebate, predictGovernanceOutcome } from '@/lib/ai/gemini';
import { Bot, Zap, PlayCircle, PauseCircle, Activity } from 'lucide-react';
import { AnchorProposalButton } from '@/components/web3/AnchorProposalButton';

export function GeminiIntelligencePanel() {
  const snapshot = useSimulationStore(s => s.snapshot);
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<'explain' | 'debate' | 'predict' | null>(null);
  const [autoMode, setAutoMode] = useState(false);
  
  const lastAutoRunTime = useRef<number>(0);
  const prevProposalId = useRef<string | null>(null);

  const latestProposal = useMemo(() => {
    if (!snapshot || !snapshot.proposals || snapshot.proposals.length === 0) return null;
    return snapshot.proposals[snapshot.proposals.length - 1];
  }, [snapshot]);

  const proposalContext = latestProposal 
    ? `Proposal Type: ${latestProposal.type}\nStatus: ${latestProposal.status}\nDetails: This proposal is currently in a state of ${latestProposal.status} with ${latestProposal.totalVoters} voters. Current voting lean is ${latestProposal.votesFor} For, and ${latestProposal.votesAgainst} Against.`
    : 'There are currently no active proposals to analyze. Assume stable normal DAO operations.';

  const handleAction = async (action: 'explain' | 'debate' | 'predict', isAuto = false) => {
    setActiveAction(action);
    if (!snapshot) return;
    
    setLoading(true);
    if (!isAuto) setResult(null); // Keep old result visible while fetching in auto mode
    
    try {
      let res;
      if (action === 'explain') {
        const stateChanges = `Treasury: $${Math.round(snapshot.treasuryFunds)}, Participation Rate: ${(snapshot.avgParticipationRate * 100).toFixed(1)}%, Gini Index: ${snapshot.gini.toFixed(3)}, Active Proposals: ${snapshot.openProposalCount}`;
        res = await generateGovernanceExplanation(stateChanges);
      } else if (action === 'debate') {
        res = await generateAIDebate(proposalContext);
      } else if (action === 'predict') {
        res = await predictGovernanceOutcome(proposalContext);
      }
      
      if (res?.error) {
        if (res.error.includes('quota')) {
          setResult(`**Notice:** ${res.error}`);
        } else {
          setResult(`**API Error:**\n${res.error}`);
        }
      } else {
        setResult(res?.content || 'No response generated.');
      }
    } catch (e: any) {
      setResult(`**Error:** ${e.message}`);
    }
    setLoading(false);
    lastAutoRunTime.current = Date.now();
  };

  // Autonomous Mode Logic
  useEffect(() => {
    if (!autoMode || !snapshot || loading) return;
    
    const now = Date.now();
    const timeSinceLastRun = now - lastAutoRunTime.current;
    const cooldown = 45000; // 45 seconds
    
    // Check for triggers: New proposal
    let triggered = false;
    if (latestProposal && latestProposal.id !== prevProposalId.current) {
      prevProposalId.current = latestProposal.id;
      triggered = true;
    }
    
    // Check for triggers: Black Swan
    if (snapshot.blackSwan?.active && timeSinceLastRun > cooldown) {
      triggered = true;
    }

    if (triggered && timeSinceLastRun > cooldown) {
      handleAction('debate', true);
    }
  }, [snapshot, autoMode, loading, latestProposal]);

  if (!snapshot) {
    return <div className="p-4 text-xs text-[var(--sim-text-muted)] italic">Awaiting simulation data stream...</div>;
  }

  return (
    <div className="flex flex-col gap-3 p-3">
      {/* Header Info */}
      <div className="rounded border border-cyan-500/30 bg-cyan-900/10 p-3 flex flex-col gap-2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-transparent pointer-events-none" />
        
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-cyan-400" />
            <span className="text-xs uppercase tracking-widest font-semibold text-cyan-300 cyber-text-glow">
              AI Council Active
            </span>
          </div>
          
          {/* Auto Mode Toggle */}
          <button 
            onClick={() => setAutoMode(!autoMode)}
            className={`flex items-center gap-1 text-[10px] px-2 py-1 rounded border transition-colors ${autoMode ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_8px_rgba(0,255,255,0.4)]' : 'bg-transparent border-white/20 text-white/50 hover:text-white'}`}
          >
            {autoMode ? <PauseCircle className="w-3 h-3 animate-pulse" /> : <PlayCircle className="w-3 h-3" />}
            {autoMode ? 'AUTO-DEBATE ON' : 'AUTO OFF'}
          </button>
        </div>
        
        <p className="text-[10px] text-cyan-200/50 uppercase tracking-wide">
          Model: <span className="text-cyan-200 font-mono">gemini-2.5-flash</span>
        </p>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => handleAction('explain')}
          disabled={loading || autoMode}
          className={`relative overflow-hidden flex flex-col items-center justify-center p-2 rounded border transition-colors ${activeAction === 'explain' ? 'bg-blue-900/40 border-blue-400/50 text-blue-200' : 'bg-black/20 border-white/10 hover:border-blue-500/30 text-white/60'} disabled:opacity-30`}
        >
          <Activity className="w-4 h-4 mb-1" />
          <span className="text-[10px] font-semibold uppercase tracking-wider">Explain</span>
        </button>
        <button
          onClick={() => handleAction('debate')}
          disabled={loading || !latestProposal || autoMode}
          className={`relative overflow-hidden flex flex-col items-center justify-center p-2 rounded border transition-colors ${activeAction === 'debate' ? 'bg-amber-900/40 border-amber-400/50 text-amber-200' : 'bg-black/20 border-white/10 hover:border-amber-500/30 text-white/60'} disabled:opacity-30`}
        >
          <Zap className="w-4 h-4 mb-1" />
          <span className="text-[10px] font-semibold uppercase tracking-wider">Debate</span>
        </button>
        <button
          onClick={() => handleAction('predict')}
          disabled={loading || !latestProposal || autoMode}
          className={`relative overflow-hidden flex flex-col items-center justify-center p-2 rounded border transition-colors ${activeAction === 'predict' ? 'bg-emerald-900/40 border-emerald-400/50 text-emerald-200' : 'bg-black/20 border-white/10 hover:border-emerald-500/30 text-white/60'} disabled:opacity-30`}
        >
          <Bot className="w-4 h-4 mb-1" />
          <span className="text-[10px] font-semibold uppercase tracking-wider">Predict</span>
        </button>
      </div>

      {/* Output Area with Framer Motion */}
      <div className="relative min-h-[200px] max-h-[400px] overflow-y-auto mt-1 rounded border border-cyan-500/20 bg-black/60 p-3 cyber-scrollbar">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center h-full min-h-[150px] gap-3"
            >
              <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-[10px] uppercase tracking-widest text-cyan-400 animate-pulse font-mono">
                Consulting the Council...
              </span>
            </motion.div>
          ) : result ? (
            <motion.div 
              key="result"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="prose prose-invert prose-sm max-w-none text-[11px] leading-relaxed 
                prose-headings:text-[12px] prose-headings:font-mono prose-headings:text-cyan-300 prose-headings:mb-1 prose-headings:mt-4 prose-headings:uppercase prose-headings:tracking-widest
                prose-p:mb-2 prose-ul:my-1 prose-li:my-0 text-cyan-50/80"
            >
              <ReactMarkdown>{result}</ReactMarkdown>
            </motion.div>
          ) : (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center h-full min-h-[150px] opacity-40 text-[11px] text-center font-mono"
            >
              <Activity className="w-8 h-8 mb-2 opacity-20" />
              SYSTEM STANDBY<br/>Awaiting operator command.
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Anchor Proposal on Blockchain */}
      {latestProposal && (
        <div className="mt-2">
          <AnchorProposalButton 
            proposalId={latestProposal.id || 'unknown-id'} 
            proposalTitle={latestProposal.type || 'Untitled Proposal'} 
            proposalDescription={`Status: ${latestProposal.status}` || 'No description available'} 
          />
        </div>
      )}
    </div>
  );
}
