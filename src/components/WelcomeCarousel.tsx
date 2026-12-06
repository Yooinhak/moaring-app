import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  BackHandler,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, moods } from '../constants/theme';
import { useReduceMotion } from '../hooks/useReduceMotion';
import { lightTap } from '../utils/haptics';
import { welcomeSlides, type WelcomeSlide } from '../utils/onboarding/welcome';

import Button from './Button';
import GlassBackground from './GlassBackground';
import WelcomeSceneView from './WelcomeScenes';

/**
 * 첫 사용자 웰컴 캐러셀 — 3장 가로 페이징 (spec 2026-11-21-welcome-carousel §3).
 * 가운데는 아이콘 대신 그 기능을 쓰는 순간의 앱 UI 축소판 장면(WelcomeScenes)을 보여준다.
 * 3장에서 배경을 sunset 무드로 바꿔(GlassBackground 280ms 크로스페이드) "공간마다 공기가 다르다"를 보여준다.
 */

interface WelcomeCarouselProps {
  /** 건너뛰기·시작하기·Android 뒤로가기 모두 이걸 부른다 (완료 기록은 호출부 책임) */
  onClose: () => void;
}

const WARM_MOOD = 'sunset' as const;

export default function WelcomeCarousel({ onClose }: WelcomeCarouselProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const reduceMotion = useReduceMotion();
  const slides = useMemo(() => welcomeSlides(Platform.OS), []);
  const [index, setIndex] = useState(0);
  const listRef = useRef<FlatList<WelcomeSlide>>(null);

  const isLast = index === slides.length - 1;
  const current = slides[index];

  // Android 뒤로가기 = 닫기 (아래 화면으로 뒤로가기가 새지 않게 true 반환)
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose]);

  const onMomentumEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const next = Math.round(e.nativeEvent.contentOffset.x / width);
      if (next !== index) setIndex(next);
    },
    [width, index],
  );

  const handleNext = () => {
    lightTap();
    if (isLast) {
      onClose();
      return;
    }
    const next = index + 1;
    listRef.current?.scrollToIndex({ index: next, animated: !reduceMotion });
    setIndex(next);
  };

  const renderItem = useCallback(
    ({ item, index: i }: { item: WelcomeSlide; index: number }) => (
      <View style={[styles.page, { width }]}>
        <WelcomeSceneView scene={item.scene} active={i === index} reduceMotion={reduceMotion} />
        <Text style={styles.title}>{item.title}</Text>
        <Text style={[styles.body, { color: item.warm ? moods[WARM_MOOD].metaText : colors.textMuted }]}>
          {item.body}
        </Text>
      </View>
    ),
    [width, index, reduceMotion],
  );

  const accent = current.warm ? moods[WARM_MOOD].accent : colors.primary;

  return (
    <View style={[StyleSheet.absoluteFill, styles.root]} accessibilityViewIsModal>
      <GlassBackground variant="personal" mood={current.warm ? WARM_MOOD : undefined} />

      <View style={[styles.topRow, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          onPress={onClose}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="소개 건너뛰기"
        >
          <Text style={styles.skip}>건너뛰기</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(s) => s.key}
        renderItem={renderItem}
        extraData={index}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onMomentumEnd}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        style={styles.list}
      />

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 24 }]}>
        <View
          style={styles.dots}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`${slides.length}장 중 ${index + 1}번째`}
        >
          {slides.map((s, i) => (
            <View
              key={s.key}
              style={[styles.dot, i === index && [styles.dotActive, { backgroundColor: accent }]]}
            />
          ))}
        </View>
        <Button onPress={handleNext} style={styles.cta} accessibilityLabel={isLast ? '시작하기' : '다음'}>
          {isLast ? '시작하기' : '다음'}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // 불투명 바닥 — GlassBackground 무드 크로스페이드 첫 1~2프레임(새 레이어 opacity 0 + 이전 레이어 Svg 재마운트)
  // 동안 배경이 비어 아래 화면이 비치던 문제 방지. 일반 화면은 스크린 배경이 이 역할을 한다.
  root: { backgroundColor: colors.bg },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 22,
  },
  skip: { fontSize: 14, fontFamily: 'LINESeedKR', color: colors.textMuted, paddingVertical: 6 },
  list: { flex: 1 },
  page: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, paddingBottom: 24 },
  title: {
    fontSize: 21,
    fontFamily: 'LINESeedKR-Bold',
    color: colors.ink,
    letterSpacing: -0.6,
    marginTop: 36,
    textAlign: 'center',
  },
  body: { fontSize: 14, fontFamily: 'LINESeedKR', textAlign: 'center', lineHeight: 23, marginTop: 10 },
  bottom: { paddingHorizontal: 22, gap: 22, alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 7 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.textFaint, opacity: 0.35 },
  dotActive: { width: 20, opacity: 1 },
  cta: { alignSelf: 'stretch' },
});
