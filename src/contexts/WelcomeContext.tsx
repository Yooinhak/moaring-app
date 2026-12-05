import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useQuery } from '@tanstack/react-query';

import WelcomeCarousel from '../components/WelcomeCarousel';
import { useTotalLinkCountQuery } from '../hooks/queries';
import {
  decideWelcome,
  gateAfterDecision,
  sheetsAllowed,
  WELCOME_DECIDE_TIMEOUT_MS,
  WelcomeGate,
} from '../utils/onboarding/welcome';
import { markWelcomeSeen, readWelcome } from '../utils/onboarding/welcomeStorage';
import { queryKeys } from '../utils/react-query/queryKeys';
import { supabase } from '../utils/supabase/client';

/**
 * 첫 사용자 웰컴 캐러셀 — 표시 판정 + 오버레이 렌더 (spec 2026-11-21-welcome-carousel).
 * 캐러셀은 MainStack 안의 absoluteFill 오버레이이고, Home 의 시트(초대 수락·공유 저장)는
 * RN <Modal>(별도 네이티브 창)이라 같이 떠 있으면 항상 시트가 위에 온다.
 * 그래서 판정이 끝나고 캐러셀이 닫힐 때까지 Home 이 시트 열기를 미루도록 `sheetsAllowed` 를 내준다.
 * 판정 실패·시간 초과일 때도 'done' 으로 넘어가 시트가 영영 안 뜨는 일은 없다.
 */

interface WelcomeContextValue {
  /** 프로필 "앱 소개 다시 보기" */
  openWelcome: () => void;
  /** false 면 Home 은 초대 수락·공유 저장 시트를 미룬다 (판정 중이거나 캐러셀이 떠 있음) */
  sheetsAllowed: boolean;
}

const WelcomeContext = createContext<WelcomeContextValue>({ openWelcome: () => {}, sheetsAllowed: true });

export function useWelcome() {
  return useContext(WelcomeContext);
}

export function WelcomeProvider({ children }: { children: React.ReactNode }) {
  // ProfileScreen 과 같은 키 — getUser 결과를 공유한다
  const { data: userId } = useQuery({
    queryKey: [queryKeys.USER_PROFILE],
    queryFn: async () => await supabase.auth.getUser(),
    select: (d) => d.data.user?.id ?? null,
  });
  const { data: linkCount } = useTotalLinkCountQuery();
  const [gate, setGate] = useState<WelcomeGate>('deciding');

  // 판정이 늦어지거나 재료를 못 얻으면(오프라인·조회 실패·사용자 없음) 시트를 막지 않는다.
  // React Query 기본 재시도(약 7초)보다 짧으므로 조회 실패도 이 타이머가 먼저 풀어준다.
  // 늦게 온 판정은 gateAfterDecision 이 무시한다.
  useEffect(() => {
    const t = setTimeout(() => setGate((g) => (g === 'deciding' ? 'done' : g)), WELCOME_DECIDE_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, []);

  // 사용자당 1회만 판정 — 링크 수가 나중에 바뀌어도(저장 직후 등) 다시 판정하지 않는다
  const decidedFor = useRef<string | null>(null);
  useEffect(() => {
    if (!userId || linkCount === undefined || decidedFor.current === userId) return;
    decidedFor.current = userId;
    readWelcome(userId)
      .then((stored) => {
        const decision = decideWelcome(stored, linkCount);
        setGate((g) => gateAfterDecision(g, decision));
        if (decision === 'markSeen') void markWelcomeSeen(userId);
      })
      .catch(() => {
        // 읽기 실패 → 띄우지 않는다
        setGate((g) => (g === 'deciding' ? 'done' : g));
      });
  }, [userId, linkCount]);

  const close = useCallback(() => {
    setGate('done');
    if (userId) void markWelcomeSeen(userId);
  }, [userId]);

  const openWelcome = useCallback(() => setGate('showing'), []);
  const allowSheets = sheetsAllowed(gate);
  const value = useMemo(() => ({ openWelcome, sheetsAllowed: allowSheets }), [openWelcome, allowSheets]);

  return (
    <WelcomeContext.Provider value={value}>
      {children}
      {gate === 'showing' && <WelcomeCarousel onClose={close} />}
    </WelcomeContext.Provider>
  );
}
