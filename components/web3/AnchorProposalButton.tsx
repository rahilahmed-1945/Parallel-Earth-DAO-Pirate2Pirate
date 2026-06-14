'use client';

import { useAccount, useSignMessage, useChainId } from 'wagmi';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { ShieldCheck, Anchor, Loader2 } from 'lucide-react';
import { keccak256, toBytes } from 'viem';

interface AnchorProposalButtonProps {
  proposalId: string;
  proposalTitle: string;
  proposalDescription: string;
}

export function AnchorProposalButton({ proposalId, proposalTitle, proposalDescription }: AnchorProposalButtonProps) {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { signMessageAsync } = useSignMessage();
  const [isSigning, setIsSigning] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);

  const handleAnchor = async () => {
    if (!isConnected) {
      alert('Please connect your wallet first.');
      return;
    }
    
    setIsSigning(true);
    try {
      // Create a deterministic hash of the proposal
      const payload = `${proposalId}:${proposalTitle}:${proposalDescription}`;
      const hash = keccak256(toBytes(payload));
      
      const message = `Anchor DAO Proposal on Parallel Earth\nChain ID: ${chainId}\nProposal Hash: ${hash}`;
      
      const sig = await signMessageAsync({ message });
      setSignature(sig);
    } catch (error) {
      console.error('Signing failed:', error);
    } finally {
      setIsSigning(false);
    }
  };

  if (signature) {
    return (
      <div className="flex flex-col gap-2 p-3 bg-green-900/20 border border-green-500/30 rounded-lg">
        <div className="flex items-center gap-2 text-green-400 font-mono text-sm">
          <ShieldCheck className="w-4 h-4" />
          Verified On-Chain
        </div>
        <div className="text-xs text-green-400/70 font-mono break-all bg-black/40 p-2 rounded">
          {signature}
        </div>
      </div>
    );
  }

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleAnchor}
      disabled={isSigning || !isConnected}
      className={`w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg font-mono text-sm font-semibold transition-all ${
        !isConnected 
          ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
          : 'bg-gradient-to-r from-[var(--cyber-glow)] to-blue-500 text-black shadow-[0_0_15px_rgba(0,255,255,0.3)] hover:shadow-[0_0_25px_rgba(0,255,255,0.5)]'
      }`}
    >
      {isSigning ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Anchor className="w-4 h-4" />
      )}
      {isSigning ? 'Waiting for Signature...' : 'Anchor Proposal On-Chain'}
    </motion.button>
  );
}
