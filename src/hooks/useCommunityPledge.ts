import { useState, useMemo } from 'react';
import { Pledge, CommunityImpact } from '../lib/types';
import { DEFAULT_PLEDGES, computeImpact } from '../lib/communityCalc';

export function useCommunityPledge() {
  const [pledges, setPledges] = useState<Pledge[]>(DEFAULT_PLEDGES);
  const [participantCount, setParticipantCount] = useState<number>(1250);

  const impact = useMemo<CommunityImpact>(() => {
    return computeImpact(pledges, participantCount);
  }, [pledges, participantCount]);

  const togglePledge = (id: string) => {
    setPledges((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
    );
  };

  const setParticipants = (count: number) => {
    setParticipantCount(Math.max(1, count));
  };

  return {
    pledges,
    participantCount,
    setParticipants,
    togglePledge,
    impact,
  };
}
