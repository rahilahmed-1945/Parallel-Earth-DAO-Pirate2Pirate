'use client';

import { useAccount, useConnect, useDisconnect, useChainId } from 'wagmi';
import { injected } from 'wagmi/connectors';
import { Wallet, LogOut, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

export function WalletConnectBar() {
  const { address, isConnected } = useAccount();
  const { connect } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();

  const handleConnect = () => {
    connect({ connector: injected() });
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const getChainName = () => {
    if (chainId === 84532) return 'Base Sepolia';
    if (chainId === 80002) return 'Polygon Amoy';
    return 'Unsupported Chain';
  };

  return (
    <div className="flex items-center gap-4 bg-black/40 backdrop-blur-md border border-[var(--cyber-border)] px-4 py-2 rounded-full shadow-[0_0_15px_rgba(0,255,255,0.1)] pointer-events-auto">
      {isConnected ? (
        <>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[var(--cyber-glow)]" />
            <span className="text-sm font-mono text-[var(--cyber-text)]">
              {formatAddress(address!)}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--cyber-glow)]/10 text-[var(--cyber-glow)] border border-[var(--cyber-glow)]/30 font-mono">
              {getChainName()}
            </span>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => disconnect()}
            className="p-1.5 hover:bg-red-500/10 rounded-full text-red-400 transition-colors ml-2"
            title="Disconnect"
          >
            <LogOut className="w-4 h-4" />
          </motion.button>
        </>
      ) : (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleConnect}
          className="flex items-center gap-2 px-4 py-1.5 bg-[var(--cyber-glow)]/10 hover:bg-[var(--cyber-glow)]/20 border border-[var(--cyber-glow)] text-[var(--cyber-glow)] font-mono text-sm rounded-full transition-all"
        >
          <Wallet className="w-4 h-4" />
          Connect Wallet
        </motion.button>
      )}
    </div>
  );
}
