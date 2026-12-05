import React from 'react';

import { View } from 'react-native';

import { createNativeStackNavigator } from '@react-navigation/native-stack';

import OfflineBanner from '../components/OfflineBanner';
import { WelcomeProvider } from '../contexts/WelcomeContext';
import FolderDetailScreen from '../screens/FolderDetailScreen';
import MemberManageScreen from '../screens/MemberManageScreen';

import TabNavigator from './TabNavigator';
import { MainStackParamList } from './types';

const Stack = createNativeStackNavigator<MainStackParamList>();

/**
 * 블루 글래스 리디자인: 모든 화면이 공기 배경(GlassBackground) 위에
 * 유리 백 버튼을 포함한 커스텀 헤더를 직접 그린다 → 네이티브 헤더 전부 끔.
 * (폴더 이모지는 route.params.folderEmoji 로 전달되어 각 화면 커스텀 헤더에서 표시)
 */
export default function MainStack() {
  return (
    <View style={{ flex: 1 }}>
      {/* 웰컴 캐러셀은 오버레이 — Home 시트(Modal)는 캐러셀 판정·표시 중 미뤄졌다가 닫으면 뜬다 */}
      <WelcomeProvider>
        <OfflineBanner />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={TabNavigator} />
          <Stack.Screen name="FolderDetail" component={FolderDetailScreen} />
          <Stack.Screen name="MemberManage" component={MemberManageScreen} />
        </Stack.Navigator>
      </WelcomeProvider>
    </View>
  );
}
