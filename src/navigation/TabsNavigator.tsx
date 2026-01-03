import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Dimensions, Image, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TabsParamList } from './types';

import HomeScreen from '../screens/HomeScreen';
import PlaceCategoryScreen from '../screens/PlaceCategoryScreen';
import SavedNoDataScreen from '../screens/SavedNoDataScreen';
import MapScreen from '../screens/MapScreen';

const Tab = createBottomTabNavigator<TabsParamList>();

const { width: W, height: H } = Dimensions.get('window');
const IS_SMALL = H < 750 || W < 360;
const IS_TINY = H < 690;
const IS_VERY_TINY = H < 640;

const ICON_HOME = require('../assets/tab_home.png');
const ICON_PLACES = require('../assets/tab_place.png');
const ICON_SAVED = require('../assets/tab_saved.png');
const ICON_MAP = require('../assets/tab_map.png');

export default function TabsNavigator() {
  const insets = useSafeAreaInsets();
  const SIDE = IS_VERY_TINY ? 12 : IS_TINY ? 16 : IS_SMALL ? 20 : 22;
  const TAB_H = IS_VERY_TINY ? 64 : IS_TINY ? 70 : IS_SMALL ? 80 : 90;
  const BOTTOM = (insets.bottom || 0) + (IS_VERY_TINY ? 6 : IS_TINY ? 10 : 14);
  const ICON_SIZE = IS_VERY_TINY ? 22 : IS_TINY ? 24 : 28;
  const ACTIVE_SIZE = IS_VERY_TINY ? 40 : IS_TINY ? 44 : 48;
  const ICON_DOWN = IS_VERY_TINY ? 6 : IS_TINY ? 8 : 10;
  const PAD_TOP = IS_VERY_TINY ? 6 : IS_TINY ? 8 : 12;
  const PAD_BOTTOM =
    Platform.OS === 'ios'
      ? IS_VERY_TINY
        ? 8
        : IS_TINY
        ? 10
        : 14
      : IS_VERY_TINY
      ? 6
      : IS_TINY
      ? 8
      : 12;

  const RADIUS = IS_VERY_TINY ? 26 : IS_TINY ? 30 : 34;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,

        tabBarStyle: [
          styles.tabBarBase,
          {
            left: SIDE,
            right: SIDE,
            bottom: BOTTOM,
            height: TAB_H,
            borderRadius: RADIUS,
            paddingTop: PAD_TOP,
            paddingBottom: PAD_BOTTOM,
            paddingHorizontal: IS_VERY_TINY ? 8 : IS_TINY ? 10 : 12,
          },
        ],

        tabBarItemStyle: styles.item,

        tabBarIcon: ({ focused }) => {
          const src =
            route.name === 'Home'
              ? ICON_HOME
              : route.name === 'PlaceCategory'
              ? ICON_PLACES
              : route.name === 'SavedNoData'
              ? ICON_SAVED
              : ICON_MAP;

          return (
            <View style={[styles.iconWrap, { transform: [{ translateY: ICON_DOWN }] }]}>
              {focused ? (
                <View
                  style={[
                    styles.activePill,
                    {
                      width: ACTIVE_SIZE,
                      height: ACTIVE_SIZE,
                      borderRadius: ACTIVE_SIZE / 2,
                    },
                  ]}
                >
                  <Image source={src} style={{ width: ICON_SIZE, height: ICON_SIZE }} resizeMode="contain" />
                </View>
              ) : (
                <Image source={src} style={{ width: ICON_SIZE, height: ICON_SIZE, opacity: 0.95 }} resizeMode="contain" />
              )}
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="PlaceCategory" component={PlaceCategoryScreen} />
      <Tab.Screen name="SavedNoData" component={SavedNoDataScreen} />
      <Tab.Screen name="Map" component={MapScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarBase: {
    position: 'absolute',
    backgroundColor: 'rgba(247, 247, 247, 0.75)',
    borderTopWidth: 0,
    elevation: 0,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    overflow: 'hidden',
  },
  item: {
    flex: 1,
  },
  iconWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePill: {
    backgroundColor: 'rgba(107, 43, 179, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
