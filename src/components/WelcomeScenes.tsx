import React, { useEffect, useRef } from 'react';

import { Animated, Easing, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { colors, moods } from '../constants/theme';
import type { WelcomeScene } from '../utils/onboarding/welcome';

import { Avatar } from './AvatarStack';
import { CheckCircle2Icon, CopyIcon, HomeIcon, LinkIcon, MoreHorizontalIcon, PlusIcon, UserIcon } from './icons';

/**
 * 웰컴 캐러셀 장면 — 아이콘 대신 "그 기능을 쓰는 순간"을 앱 UI 축소판으로 보여준다.
 * 모두 기존 토큰(인디고 / sunset 무드)과 앱 카드 모양을 따른 RN View 조합 (이미지·패키지 없음).
 * active 가 되면 요소들이 순서대로 떠오른다 (동작 줄이기면 바로 최종 상태).
 */

const SUNSET = moods.sunset;
const SCENE_W = 300;
const SCENE_H = 260;

/** 0→1 진입 값. active 가 처음 true 가 될 때 한 번 재생 */
function useEnter(active: boolean, reduceMotion: boolean) {
  const v = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const played = useRef(reduceMotion);
  useEffect(() => {
    if (!active || played.current) return;
    played.current = true;
    Animated.timing(v, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [active, v]);
  return v;
}

/** 진입 구간 [from, to] (0~1) 동안 아래에서 떠오르며 나타난다 */
function rise(v: Animated.Value, from: number, to: number, dy = 14): Animated.WithAnimatedObject<ViewStyle> {
  return {
    opacity: v.interpolate({ inputRange: [from, to], outputRange: [0, 1], extrapolate: 'clamp' }),
    transform: [{ translateY: v.interpolate({ inputRange: [from, to], outputRange: [dy, 0], extrapolate: 'clamp' }) }],
  };
}

// ── 공통 조각 ────────────────────────────────────────────────

function Favicon({ bg, label, fg = colors.white }: { bg: string; label: string; fg?: string }) {
  return (
    <View style={[styles.favicon, { backgroundColor: bg }]}>
      <Text style={[styles.faviconText, { color: fg }]}>{label}</Text>
    </View>
  );
}

function MiniLink({ fav, title, domain }: { fav: React.ReactNode; title: string; domain: string }) {
  return (
    <View style={[styles.card, styles.miniLink]}>
      {fav}
      <View style={styles.flex}>
        <Text style={styles.linkTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.linkDomain} numberOfLines={1}>
          {domain}
        </Text>
      </View>
    </View>
  );
}

const YT = <Favicon bg="#FF3B30" label="▶" />;
const IG = <Favicon bg="#E1306C" label="◎" />;
const BLOG = <Favicon bg="#03C75A" label="b" />;

// ── 1장: 흩어진 링크가 폴더 하나로 ────────────────────────────

function CollectScene({ v }: { v: Animated.Value }) {
  return (
    <View style={styles.scene}>
      <Animated.View style={[styles.abs, { top: 6, left: 4, transform: [{ rotate: '-7deg' }] }, rise(v, 0, 0.35)]}>
        <MiniLink fav={IG} title="연남동 파스타 맛집" domain="instagram.com" />
      </Animated.View>
      <Animated.View style={[styles.abs, { top: 30, right: 0, transform: [{ rotate: '6deg' }] }, rise(v, 0.12, 0.47)]}>
        <MiniLink fav={YT} title="성수 카페 브이로그" domain="youtube.com" />
      </Animated.View>
      <Animated.View style={[styles.abs, { top: 74, left: 34, transform: [{ rotate: '-2deg' }] }, rise(v, 0.24, 0.59)]}>
        <MiniLink fav={BLOG} title="을지로 노포 정리" domain="blog.naver.com" />
      </Animated.View>

      {/* 모이는 방향 */}
      <Animated.View style={[styles.abs, styles.arrowDot, { top: 128 }, rise(v, 0.5, 0.75, 6)]}>
        <Text style={styles.arrowText}>↓</Text>
      </Animated.View>

      {/* 폴더 카드 — 홈의 폴더 카드 축소판 */}
      <Animated.View style={[styles.abs, styles.card, styles.folderCard, { top: 168 }, rise(v, 0.6, 1)]}>
        <View style={[styles.emojiTile, { backgroundColor: colors.primaryTint }]}>
          <Text style={styles.emoji}>🍝</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.folderTitle}>주말 맛집</Text>
          <Text style={[styles.folderMeta, { color: colors.primaryDeep }]}>링크 3개</Text>
        </View>
        <View style={styles.thumbs}>
          <View style={[styles.thumb, { backgroundColor: '#FBD0DF' }]} />
          <View style={[styles.thumb, { backgroundColor: '#FFD2CF' }]} />
          <View style={[styles.thumb, { backgroundColor: '#C9F0D9' }]} />
        </View>
      </Animated.View>
    </View>
  );
}

// ── 2장 (Android / iOS 확장 후): 공유 시트에서 모아링 ──────────

function ShareSheetScene({ v }: { v: Animated.Value }) {
  const apps: { key: string; label: string; node: React.ReactNode; hero?: boolean }[] = [
    { key: 'msg', label: '메시지', node: <Favicon bg="#34C759" label="✉" /> },
    { key: 'kakao', label: '카카오톡', node: <Favicon bg={colors.kakao} label="톡" fg={colors.kakaoText} /> },
    {
      key: 'moaring',
      label: '모아링',
      hero: true,
      node: (
        <View style={[styles.favicon, { backgroundColor: colors.primary }]}>
          <LinkIcon size={14} color={colors.white} strokeWidth={2.4} />
        </View>
      ),
    },
    {
      key: 'more',
      label: '더보기',
      node: (
        <View style={[styles.favicon, { backgroundColor: colors.gray[100] }]}>
          <MoreHorizontalIcon size={14} color={colors.textMuted} />
        </View>
      ),
    },
  ];

  return (
    <View style={styles.scene}>
      {/* 보고 있던 영상 */}
      <Animated.View style={[styles.abs, styles.video, { top: 0 }, rise(v, 0, 0.3)]}>
        <View style={styles.play}>
          <Text style={styles.playText}>▶</Text>
        </View>
        <Text style={styles.videoCaption}>성수 카페 브이로그</Text>
      </Animated.View>

      {/* 공유 시트 */}
      <Animated.View style={[styles.abs, styles.card, styles.sheet, { top: 96 }, rise(v, 0.2, 0.55, 30)]}>
        <View style={styles.grabber} />
        <Text style={styles.sheetTitle}>공유</Text>
        <View style={styles.appRow}>
          {apps.map((a) => (
            <View key={a.key} style={styles.appCell}>
              <View style={[styles.appIconWrap, a.hero && styles.heroRing]}>
                {a.node}
              </View>
              <Text style={[styles.appLabel, a.hero && styles.appLabelHero]}>{a.label}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      {/* 저장 완료 토스트 */}
      <Animated.View style={[styles.abs, styles.toast, { top: 214 }, rise(v, 0.65, 1, 10)]}>
        <CheckCircle2Icon size={15} color={colors.success} />
        <Text style={styles.toastText}>모아링에 저장됐어요</Text>
      </Animated.View>
    </View>
  );
}

// ── 2장 (iOS 확장 전): 복사 → ＋ 자동 채우기 ────────────────────

function ClipboardScene({ v }: { v: Animated.Value }) {
  return (
    <View style={styles.scene}>
      {/* 링크 복사 */}
      <Animated.View style={[styles.abs, styles.card, styles.copyBar, { top: 0 }, rise(v, 0, 0.3)]}>
        <LinkIcon size={14} color={colors.textMuted} />
        <Text style={[styles.linkDomain, styles.flex]} numberOfLines={1}>
          youtu.be/cafe-vlog
        </Text>
        <View style={styles.copiedChip}>
          <CopyIcon size={11} color={colors.primaryDeep} />
          <Text style={styles.copiedText}>복사됨</Text>
        </View>
      </Animated.View>

      {/* 모아링 탭바의 ＋ */}
      <Animated.View style={[styles.abs, styles.card, styles.tabBar, { top: 66 }, rise(v, 0.25, 0.55)]}>
        <HomeIcon size={16} color={colors.textFaint} />
        <View style={[styles.plus, styles.heroRing]}>
          <PlusIcon size={16} color={colors.white} strokeWidth={2.6} />
        </View>
        <UserIcon size={16} color={colors.textFaint} />
      </Animated.View>

      {/* 자동으로 채워진 저장 시트 */}
      <Animated.View style={[styles.abs, styles.card, styles.fillSheet, { top: 136 }, rise(v, 0.55, 1, 24)]}>
        <Text style={styles.fieldLabel}>링크</Text>
        <View style={styles.field}>
          <Text style={styles.fieldValue} numberOfLines={1}>
            youtu.be/cafe-vlog
          </Text>
        </View>
        <View style={styles.autoRow}>
          <CheckCircle2Icon size={12} color={colors.primaryDeep} />
          <Text style={styles.autoText}>복사한 링크를 채워뒀어요</Text>
        </View>
      </Animated.View>
    </View>
  );
}

// ── 3장: 친구와 함께 쓰는 공유 폴더 (sunset 무드) ──────────────

const FRIENDS = [
  { userId: 'w-a', displayName: '민지', avatarUrl: null },
  { userId: 'w-b', displayName: '준호', avatarUrl: null },
  { userId: 'w-c', displayName: '서연', avatarUrl: null },
];

function TogetherScene({ v }: { v: Animated.Value }) {
  return (
    <View style={styles.scene}>
      {/* 그룹 폴더 카드 + 멤버 */}
      <Animated.View style={[styles.abs, styles.card, styles.groupCard, { top: 6 }, rise(v, 0, 0.35)]}>
        <View style={[styles.emojiTile, { backgroundColor: SUNSET.tile }]}>
          <Text style={styles.emoji}>☕️</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.folderTitle}>성수 카페 투어</Text>
          <Text style={[styles.folderMeta, { color: SUNSET.metaText }]}>친구 3명 · 링크 8개</Text>
        </View>
        <View style={styles.avatarRow}>
          {FRIENDS.map((m, i) => (
            <View key={m.userId} style={[styles.avatarRing, i > 0 && { marginLeft: -7 }]}>
              <Avatar member={m} size={22} />
            </View>
          ))}
        </View>
      </Animated.View>

      {/* 서로 담은 링크 */}
      <Animated.View style={[styles.abs, { top: 92, left: 14, right: 14 }, rise(v, 0.3, 0.65)]}>
        <AddedBy friend={FRIENDS[0]} fav={IG} title="통창 루프탑 카페" />
      </Animated.View>
      <Animated.View style={[styles.abs, { top: 152, left: 14, right: 14 }, rise(v, 0.5, 0.85)]}>
        <AddedBy friend={FRIENDS[1]} fav={YT} title="디저트 맛집 브이로그" />
      </Animated.View>

      {/* 하트 */}
      <Animated.View style={[styles.abs, styles.heart, { top: 214 }, rise(v, 0.75, 1, 8)]}>
        <Text style={styles.heartText}>♥</Text>
        <Text style={[styles.heartLabel, { color: SUNSET.metaText }]}>서연님이 좋아해요</Text>
      </Animated.View>
    </View>
  );
}

function AddedBy({ friend, fav, title }: { friend: (typeof FRIENDS)[number]; fav: React.ReactNode; title: string }) {
  return (
    <View style={[styles.card, styles.addedRow]}>
      {fav}
      <View style={styles.flex}>
        <Text style={styles.linkTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.byRow}>
          <Avatar member={friend} size={12} />
          <Text style={[styles.linkDomain, { color: SUNSET.metaText }]}>{friend.displayName}님이 담았어요</Text>
        </View>
      </View>
    </View>
  );
}

// ── 진입점 ──────────────────────────────────────────────────

interface WelcomeSceneViewProps {
  scene: WelcomeScene;
  active: boolean;
  reduceMotion: boolean;
}

export default function WelcomeSceneView({ scene, active, reduceMotion }: WelcomeSceneViewProps) {
  const v = useEnter(active, reduceMotion);
  switch (scene) {
    case 'collect':
      return <CollectScene v={v} />;
    case 'shareSheet':
      return <ShareSheetScene v={v} />;
    case 'clipboard':
      return <ClipboardScene v={v} />;
    case 'together':
      return <TogetherScene v={v} />;
  }
}

const CARD_SHADOW = {
  shadowColor: colors.primaryDeep,
  shadowOpacity: 0.12,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
} as const;

const styles = StyleSheet.create({
  scene: { width: SCENE_W, height: SCENE_H, alignSelf: 'center' },
  abs: { position: 'absolute' },
  flex: { flex: 1 },
  card: { backgroundColor: colors.surface, borderRadius: 14, ...CARD_SHADOW },

  favicon: { width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  faviconText: { fontSize: 12, fontFamily: 'LINESeedKR-Bold' },

  miniLink: { width: 178, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9, paddingHorizontal: 10 },
  linkTitle: { fontSize: 12, fontFamily: 'LINESeedKR-Bold', color: colors.ink, letterSpacing: -0.3 },
  linkDomain: { fontSize: 10, fontFamily: 'LINESeedKR', color: colors.textFaint, marginTop: 1 },

  arrowDot: {
    left: SCENE_W / 2 - 14,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: { fontSize: 14, fontFamily: 'LINESeedKR-Bold', color: colors.primaryDeep },

  folderCard: {
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 18,
  },
  emojiTile: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 20 },
  folderTitle: { fontSize: 14, fontFamily: 'LINESeedKR-Bold', color: colors.ink, letterSpacing: -0.4 },
  folderMeta: { fontSize: 11, fontFamily: 'LINESeedKR', marginTop: 2 },
  thumbs: { flexDirection: 'row', gap: 3 },
  thumb: { width: 16, height: 22, borderRadius: 4 },

  video: {
    left: 30,
    right: 30,
    height: 118,
    borderRadius: 16,
    backgroundColor: '#3A3550',
    alignItems: 'center',
    justifyContent: 'center',
  },
  play: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playText: { fontSize: 13, color: '#3A3550', marginLeft: 2 },
  videoCaption: {
    position: 'absolute',
    left: 12,
    bottom: 10,
    fontSize: 11,
    fontFamily: 'LINESeedKR-Bold',
    color: colors.white,
  },
  sheet: { left: 0, right: 0, paddingTop: 8, paddingBottom: 16, paddingHorizontal: 14, borderRadius: 20 },
  grabber: { alignSelf: 'center', width: 32, height: 4, borderRadius: 2, backgroundColor: colors.gray[200] },
  sheetTitle: { fontSize: 12, fontFamily: 'LINESeedKR-Bold', color: colors.textSub, marginTop: 10, marginBottom: 12 },
  appRow: { flexDirection: 'row', justifyContent: 'space-between' },
  appCell: { alignItems: 'center', width: 60, gap: 6 },
  appIconWrap: { padding: 4, borderRadius: 14 },
  heroRing: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primaryTint },
  appLabel: { fontSize: 10, fontFamily: 'LINESeedKR', color: colors.textMuted },
  appLabelHero: { fontFamily: 'LINESeedKR-Bold', color: colors.primaryDeep },
  toast: {
    alignSelf: 'center',
    left: 60,
    right: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.ink,
  },
  toastText: { fontSize: 12, fontFamily: 'LINESeedKR-Bold', color: colors.white },

  copyBar: {
    left: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  copiedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
    backgroundColor: colors.primaryTint,
  },
  copiedText: { fontSize: 10, fontFamily: 'LINESeedKR-Bold', color: colors.primaryDeep },
  tabBar: {
    left: 70,
    right: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
    borderRadius: 999,
  },
  plus: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  fillSheet: { left: 0, right: 0, padding: 16, borderRadius: 20 },
  fieldLabel: { fontSize: 11, fontFamily: 'LINESeedKR-Bold', color: colors.textSub, marginBottom: 6 },
  field: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.fieldBg,
  },
  fieldValue: { fontSize: 12, fontFamily: 'LINESeedKR', color: colors.ink },
  autoRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  autoText: { fontSize: 10, fontFamily: 'LINESeedKR-Bold', color: colors.primaryDeep },

  groupCard: {
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: SUNSET.chipWash[0],
    shadowColor: SUNSET.accent,
  },
  avatarRow: { flexDirection: 'row' },
  avatarRing: { borderWidth: 2, borderColor: colors.white, borderRadius: 13 },
  addedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 10,
    paddingHorizontal: 12,
    shadowColor: SUNSET.accent,
  },
  byRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  heart: { alignSelf: 'center', left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  heartText: { fontSize: 16, color: SUNSET.accent },
  heartLabel: { fontSize: 11, fontFamily: 'LINESeedKR-Bold' },
});
