import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { useQuery } from '@tanstack/react-query';

import WelcomeCarousel from '../components/WelcomeCarousel';
import { useTotalLinkCountQuery } from '../hooks/queries';
import { decideWelcome } from '../utils/onboarding/welcome';
import { markWelcomeSeen, readWelcome } from '../utils/onboarding/welcomeStorage';
import { queryKeys } from '../utils/react-query/queryKeys';
import { supabase } from '../utils/supabase/client';

/**
 * 첫 사용자 웰컴 캐러셀 — 표시 판정 + 오버레이 렌더 (spec 2026-11-21-welcome-carousel).
 * MainStack 을 감싸므로 홈·시트(초대 수락, 공유 인텐트)는 아래에 그대로 마운트되고,
 * 캐러셀을 닫으면 이미 열려 있던 시트가 바로 보인다.
 */

interface WelcomeContextValue {
  /** 프로필 "앱 소개 다시 보기" */
  openWelcome: () => void;
}

const WelcomeContext = createContext<WelcomeContextValue>({ openWelcome: () => {} });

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
  const [visible, setVisible] = useState(false);

  // 사용자당 1회만 판정 — 링크 수가 나중에 바뀌어도(저장 직후 등) 다시 판정하지 않는다
  const decidedFor = useRef<string | null>(null);
  useEffect(() => {
    if (!userId || linkCount === undefined || decidedFor.current === userId) return;
    decidedFor.current = userId;
    readWelcome(userId)
      .then((stored) => {
        const decision = decideWelcome(stored, linkCount);
        if (decision === 'show') setVisible(true);
        else if (decision === 'markSeen') void markWelcomeSeen(userId);
      })
      .catch(() => {
        // 읽기 실패 → 띄우지 않는다
      });
  }, [userId, linkCount]);

  const close = useCallback(() => {
    setVisible(false);
    if (userId) void markWelcomeSeen(userId);
  }, [userId]);

  const openWelcome = useCallback(() => setVisible(true), []);
  const value = useMemo(() => ({ openWelcome }), [openWelcome]);

  return (
    <WelcomeContext.Provider value={value}>
      {children}
      {visible && <WelcomeCarousel onClose={close} />}
    </WelcomeContext.Provider>
  );
}
