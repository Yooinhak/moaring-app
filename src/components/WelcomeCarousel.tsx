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
import EmptyState from './EmptyState';
import GlassBackground from './GlassBackground';

/**
 * 첫 사용자 웰컴 캐러셀 — 3장 가로 페이징 (spec 2026-11-21-welcome-carousel §3).
 * 일러스트·타이포는 EmptyState 를 그대로 재사용해 앱 안의 빈 상태와 같은 언어로 말한다.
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
    ({ item }: { item: WelcomeSlide }) => (
      <View style={[styles.page, { width }]}>
        <EmptyState
          type={item.illust}
          title={item.title}
          subtitle={item.body}
          mood={item.warm ? WARM_MOOD : undefined}
          illustSize={168}
        />
      </View>
    ),
    [width],
  );

  const accent = current.warm ? moods[WARM_MOOD].accent : colors.primary;

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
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
  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 22,
  },
  skip: { fontSize: 14, fontFamily: 'LINESeedKR', color: colors.textMuted, paddingVertical: 6 },
  list: { flex: 1 },
  page: { flex: 1, justifyContent: 'center', paddingBottom: 40 },
  bottom: { paddingHorizontal: 22, gap: 22, alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 7 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.textFaint, opacity: 0.35 },
  dotActive: { width: 20, opacity: 1 },
  cta: { alignSelf: 'stretch' },
});
