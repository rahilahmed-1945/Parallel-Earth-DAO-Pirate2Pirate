'use client';

import { useSimulationStore } from '@/lib/browser/simulation-store';
import { motion, AnimatePresence } from 'framer-motion';
import { useMemo } from 'react';

export function NewsTicker() {
  const snapshot = useSimulationStore(s => s.snapshot);

  const headlines = useMemo(() => {
    if (!snapshot) return ['SYSTEM INITIALIZING...'];
    
    const lines = [];
    
    if (snapshot.blackSwan?.active) {
      lines.push(`>>> ALERT: ${snapshot.blackSwan.name?.toUpperCase() || 'UNKNOWN'} IN PROGRESS <<<`);
    }

    if (snapshot.proposals && snapshot.proposals.length > 0) {
      const latest = snapshot.proposals[snapshot.proposals.length - 1];
      lines.push(`LATEST PROPOSAL: ${latest.type} [${latest.status.toUpperCase()}]`);
    }

    lines.push(`TREASURY RESERVES: $${Math.floor(snapshot.treasuryFunds).toLocaleString()}`);
    lines.push(`GINI COEFFICIENT: ${snapshot.gini.toFixed(3)}`);
    lines.push(`ACTIVE STEWARDS: ${snapshot.memberCount}`);

    return lines;
  }, [snapshot]);

  if (!snapshot) return null;

  return (
    <div className="absolute bottom-0 left-0 w-full h-8 bg-black/80 border-t border-cyan-500/30 overflow-hidden flex items-center z-50">
      <div className="bg-cyan-600 text-black font-bold font-mono text-[10px] px-3 h-full flex items-center shrink-0 uppercase tracking-widest z-10">
        PARALLEL EARTH NEWS
      </div>
      
      <div className="relative flex-1 overflow-hidden h-full flex items-center">
        <motion.div
          animate={{ x: [0, -1000] }} // Very simple infinite scroll logic
          transition={{
            repeat: Infinity,
            duration: 20,
            ease: "linear"
          }}
          className="whitespace-nowrap flex gap-16 font-mono text-[10px] text-cyan-400 tracking-widest"
        >
          {headlines.map((headline, i) => (
            <span key={i} className={headline.includes('ALERT') ? 'text-red-500 animate-pulse font-bold' : ''}>
              {headline}
            </span>
          ))}
          {/* Duplicate for seamless scrolling */}
          {headlines.map((headline, i) => (
            <span key={`dup-${i}`} className={headline.includes('ALERT') ? 'text-red-500 animate-pulse font-bold' : ''}>
              {headline}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
