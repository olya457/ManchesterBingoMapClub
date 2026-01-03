import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  ImageBackground,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { TabsParamList, RootStackParamList } from '../navigation/types';
import { HeaderAboutButton } from '../navigation/HeaderAboutButton';
import { PLACE_CATEGORIES, getPlacesByCategory, type PlaceCategoryId } from '../data/places';

const { width: W, height: H } = Dimensions.get('window');
const IS_SMALL = H < 750 || W < 360;
const IS_TINY = H < 690;
const IS_VERY_TINY = H < 640;

const BG = require('../assets/background.png');
const LOGO = require('../assets/logo.png');
const INFO_ICON = require('../assets/info.png');

type PlaceLike = {
  id: string;
  title: string;
  lat: number;
  lng: number;
  image: any;
};

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function getTodayText() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = String(d.getFullYear());
  return `${dd}.${mm}.${yyyy}`;
}

export default function MapScreen() {
  const tabNav = useNavigation<BottomTabNavigationProp<TabsParamList>>();
  const stackNav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  useLayoutEffect(() => {
    tabNav.setOptions({
      headerRight: () => <HeaderAboutButton />,
      title: '',
      headerTransparent: true,
      headerShadowVisible: false,
      headerStyle: { backgroundColor: 'transparent' },
      headerTintColor: '#FFFFFF',
    });
  }, [tabNav]);

  const openAbout = () => {
    const parent = tabNav.getParent();
    if (parent) {
      parent.navigate('About' as never);
    } else {
      stackNav.navigate('About');
    }
  };

  const padH = IS_VERY_TINY ? 14 : 16;
  const TAB_BAR_H = IS_VERY_TINY ? 62 : 68;
  const EXTRA_GAP_UNDER_MAP = 30;

  const safeBottom = (insets.bottom || 0) + TAB_BAR_H + 10 + EXTRA_GAP_UNDER_MAP;
  const topPad = (insets.top || 0) + 10;

  const HEADER_BLOCK_H = IS_VERY_TINY ? 168 : IS_TINY ? 176 : 186;
  const availableForMap = H - topPad - safeBottom - HEADER_BLOCK_H;

  const mapH = clamp(
    availableForMap,
    IS_VERY_TINY ? 310 : IS_TINY ? 340 : 380,
    IS_VERY_TINY ? 430 : IS_TINY ? 480 : 560
  );

  const [cat, setCat] = useState<PlaceCategoryId>(
    (PLACE_CATEGORIES[0]?.id as PlaceCategoryId) ?? ('city_culture' as PlaceCategoryId)
  );

  const places: PlaceLike[] = useMemo(() => {
    const list = getPlacesByCategory(cat) as any[];
    return (list || [])
      .filter(Boolean)
      .map((p) => ({
        id: String(p.id),
        title: String(p.title),
        lat: Number(p.lat),
        lng: Number(p.lng),
        image: p.image,
      }));
  }, [cat]);

  const categoryTitle = useMemo(() => {
    return PLACE_CATEGORIES.find((c) => c.id === cat)?.title ?? 'Category';
  }, [cat]);

  const mapRef = useRef<MapView | null>(null);

  const [region, setRegion] = useState<Region>(() => ({
    latitude: places[0]?.lat ?? 53.4808,
    longitude: places[0]?.lng ?? -2.2426,
    latitudeDelta: 0.06,
    longitudeDelta: 0.06,
  }));

  const screenOpacity = useRef(new Animated.Value(0)).current;
  const screenY = useRef(new Animated.Value(14)).current;

  const popupOpacity = useRef(new Animated.Value(0)).current;
  const popupScale = useRef(new Animated.Value(0.96)).current;
  const popupY = useRef(new Animated.Value(10)).current;

  const [selected, setSelected] = useState<PlaceLike | null>(null);

  const runEnter = () => {
    screenOpacity.setValue(0);
    screenY.setValue(14);
    Animated.parallel([
      Animated.timing(screenOpacity, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(screenY, {
        toValue: 0,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const openPopup = () => {
    popupOpacity.setValue(0);
    popupScale.setValue(0.96);
    popupY.setValue(10);
    Animated.parallel([
      Animated.timing(popupOpacity, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(popupScale, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(popupY, {
        toValue: 0,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closePopup = () => {
    Animated.parallel([
      Animated.timing(popupOpacity, {
        toValue: 0,
        duration: 160,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(popupScale, {
        toValue: 0.98,
        duration: 160,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(popupY, {
        toValue: 6,
        duration: 160,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setSelected(null);
    });
  };

  useEffect(() => {
    runEnter();
  }, []);

  useFocusEffect(
    useMemo(() => {
      return () => {
        runEnter();
      };
    }, [])
  );

  const nextCategory = () => {
    const idx = PLACE_CATEGORIES.findIndex((c) => c.id === cat);
    const next = PLACE_CATEGORIES[(idx + 1 + PLACE_CATEGORIES.length) % PLACE_CATEGORIES.length];
    if (!next) return;
    setSelected(null);
    setCat(next.id as PlaceCategoryId);
  };

  useEffect(() => {
    const coords = places
      .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng))
      .map((p) => ({ latitude: p.lat, longitude: p.lng }));

    if (coords.length === 0) return;

    requestAnimationFrame(() => {
      if (mapRef.current && coords.length >= 2) {
        mapRef.current.fitToCoordinates(coords, {
          edgePadding: { top: 80, right: 60, bottom: 150, left: 60 },
          animated: true,
        });
        return;
      }

      const first = coords[0];
      const nextR: Region = {
        latitude: first.latitude,
        longitude: first.longitude,
        latitudeDelta: 0.06,
        longitudeDelta: 0.06,
      };
      setRegion(nextR);
      mapRef.current?.animateToRegion(nextR, 300);
    });
  }, [cat, places]);

  const zoom = (dir: 1 | -1) => {
    const factor = dir === 1 ? 0.78 : 1.28;
    const nextR: Region = {
      ...region,
      latitudeDelta: clamp(region.latitudeDelta * factor, 0.005, 1.2),
      longitudeDelta: clamp(region.longitudeDelta * factor, 0.005, 1.2),
    };
    setRegion(nextR);
    mapRef.current?.animateToRegion(nextR, 250);
  };

  const fitAll = () => {
    const coords = places
      .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng))
      .map((p) => ({ latitude: p.lat, longitude: p.lng }));

    if (!mapRef.current || coords.length === 0) return;

    if (coords.length === 1) {
      const nextR: Region = {
        latitude: coords[0].latitude,
        longitude: coords[0].longitude,
        latitudeDelta: 0.06,
        longitudeDelta: 0.06,
      };
      setRegion(nextR);
      mapRef.current.animateToRegion(nextR, 280);
      return;
    }

    mapRef.current.fitToCoordinates(coords, {
      edgePadding: { top: 80, right: 60, bottom: 150, left: 60 },
      animated: true,
    });
  };

  const onMarkerPress = (p: PlaceLike) => {
    setSelected(p);
    const nextR: Region = {
      latitude: p.lat,
      longitude: p.lng,
      latitudeDelta: Math.max(0.02, region.latitudeDelta * 0.75),
      longitudeDelta: Math.max(0.02, region.longitudeDelta * 0.75),
    };
    setRegion(nextR);
    mapRef.current?.animateToRegion(nextR, 260);
    openPopup();
  };

  const goToDetail = () => {
    if (!selected) return;
    closePopup();
    requestAnimationFrame(() => {
      stackNav.navigate('PlaceDetail', { placeId: selected.id });
    });
  };

  const dateText = useMemo(() => getTodayText(), []);

  return (
    <View style={styles.rootBlack}>
      <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
        <View style={styles.dim} />

        <Animated.View style={{ flex: 1, opacity: screenOpacity, transform: [{ translateY: screenY }] }}>
          <View style={{ paddingTop: topPad, paddingHorizontal: padH, paddingBottom: safeBottom }}>
            <View style={styles.topCard}>
              <View style={styles.topCardInner}>
                <View style={styles.logoBox}>
                  <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
                </View>

                <View style={styles.topTextCol}>
                  <Text style={styles.congrats}>Congratulations!</Text>
                  <Text style={styles.date}>{dateText}</Text>
                </View>

                <Pressable onPress={openAbout} style={styles.infoBtn} hitSlop={10}>
                  <Image source={INFO_ICON} style={styles.infoIcon} resizeMode="contain" />
                </Pressable>
              </View>
            </View>

            <View style={styles.categoryRow}>
              <Pressable style={styles.categoryPill} onPress={fitAll}>
                <Text style={styles.categoryTxt} numberOfLines={1}>
                  🏙️ {categoryTitle}
                </Text>
              </Pressable>

              <Pressable onPress={nextCategory} style={styles.arrowBtn} hitSlop={10}>
                <Text style={styles.arrowTxt}>›</Text>
              </Pressable>
            </View>

            <View style={[styles.mapWrap, { height: mapH }]}>
              <MapView
                ref={(r) => {
                  mapRef.current = r;
                }}
                style={StyleSheet.absoluteFillObject}
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                region={region}
                onRegionChangeComplete={(r) => setRegion(r)}
                rotateEnabled={false}
                pitchEnabled={false}
                toolbarEnabled={false}
              >
                {places.map((p) => (
                  <Marker
                    key={p.id}
                    coordinate={{ latitude: p.lat, longitude: p.lng }}
                    onPress={() => onMarkerPress(p)}
                  />
                ))}
              </MapView>

              <View style={styles.controls}>
                <Pressable onPress={() => zoom(1)} style={styles.ctrlBtn} hitSlop={10}>
                  <Text style={styles.ctrlTxt}>＋</Text>
                </Pressable>

                <Pressable onPress={() => zoom(-1)} style={styles.ctrlBtn} hitSlop={10}>
                  <Text style={styles.ctrlTxt}>－</Text>
                </Pressable>

                <Pressable onPress={fitAll} style={styles.ctrlBtn} hitSlop={10}>
                  <Text style={styles.ctrlTxt}>◎</Text>
                </Pressable>
              </View>

              {selected ? (
                <Animated.View
                  style={[
                    styles.popup,
                    {
                      opacity: popupOpacity,
                      transform: [{ translateY: popupY }, { scale: popupScale }],
                    },
                  ]}
                >
                  <Pressable onPress={closePopup} style={styles.popupClose} hitSlop={10}>
                    <Text style={styles.popupCloseTxt}>×</Text>
                  </Pressable>

                  <Pressable
                    onPress={goToDetail}
                    style={styles.popupImgBtn}
                    android_ripple={{ color: 'rgba(0,0,0,0.12)' }}
                  >
                    <Image source={selected.image} style={styles.popupImg} resizeMode="cover" />
                    <View style={styles.popupHint}>
                      <Text style={styles.popupHintTxt}>Tap to open</Text>
                    </View>
                  </Pressable>

                  <View style={styles.popupOverlay}>
                    <Text style={styles.popupTitle} numberOfLines={1}>
                      {selected.title}
                    </Text>

                    <View style={styles.popupCoordsRow}>
                      <View style={styles.pinDot} />
                      <Text style={styles.popupCoordsTxt} numberOfLines={1}>
                        {selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}
                      </Text>
                    </View>
                  </View>
                </Animated.View>
              ) : null}
            </View>
            <View style={{ height: 20 }} />
          </View>
        </Animated.View>
      </ImageBackground>
    </View>
  );
}

const CARD_BG = 'rgba(230, 228, 245, 0.92)';

const styles = StyleSheet.create({
  rootBlack: { flex: 1, backgroundColor: '#000000' },
  bg: { flex: 1, backgroundColor: '#000000' },
  dim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.30)' },

  topCard: {
    backgroundColor: CARD_BG,
    borderRadius: 18,
    padding: 8,
    borderWidth: 3,
    borderColor: 'rgba(85, 200, 255, 0.25)',
    marginBottom: IS_VERY_TINY ? 10 : 12,
  },
  topCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingVertical: IS_VERY_TINY ? 8 : 10,
    paddingHorizontal: IS_VERY_TINY ? 8 : 10,
  },
  logoBox: {
    width: IS_VERY_TINY ? 72 : IS_SMALL ? 78 : 86,
    height: IS_VERY_TINY ? 48 : IS_SMALL ? 52 : 56,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: IS_VERY_TINY ? 10 : 12,
  },
  logoImg: { width: '90%', height: '90%' },
  topTextCol: { flex: 1 },
  congrats: { fontSize: IS_VERY_TINY ? 17 : IS_SMALL ? 18 : 20, fontWeight: '900', color: '#141414' },
  date: { marginTop: 3, fontSize: IS_VERY_TINY ? 12 : 13, fontWeight: '700', color: '#202020', opacity: 0.85 },

  infoBtn: {
    width: IS_VERY_TINY ? 40 : 44,
    height: IS_VERY_TINY ? 40 : 44,
    borderRadius: 10,
    backgroundColor: '#5A2AA8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoIcon: { width: IS_VERY_TINY ? 20 : 22, height: IS_VERY_TINY ? 20 : 22 },

  categoryRow: { flexDirection: 'row', alignItems: 'center', marginBottom: IS_VERY_TINY ? 10 : 12 },
  categoryPill: {
    flex: 1,
    height: IS_VERY_TINY ? 46 : 50,
    borderRadius: 16,
    backgroundColor: 'rgba(57, 94, 124, 0.62)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  categoryTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: IS_VERY_TINY ? 14.5 : 15.5 },
  arrowBtn: {
    marginLeft: 12,
    width: IS_VERY_TINY ? 48 : 52,
    height: IS_VERY_TINY ? 46 : 50,
    borderRadius: 16,
    backgroundColor: 'rgba(57, 94, 124, 0.62)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: 26, marginTop: -2 },

  mapWrap: {
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: 'rgba(10,10,10,0.35)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.55)',
  },

  controls: { position: 'absolute', right: 10, top: 10, gap: 10 },
  ctrlBtn: {
    width: IS_VERY_TINY ? 40 : 42,
    height: IS_VERY_TINY ? 40 : 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctrlTxt: { fontSize: 18, fontWeight: '900', color: '#1b1b1b', marginTop: -1 },

  popup: {
    position: 'absolute',
    left: 18,
    right: 18,
    top: IS_VERY_TINY ? '20%' : '22%',
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.96)',
  },
  popupClose: {
    position: 'absolute',
    right: 10,
    top: 10,
    zIndex: 6,
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  popupCloseTxt: { fontSize: 22, fontWeight: '900', color: '#1b1b1b', marginTop: -2 },

  popupImgBtn: { width: '100%' },
  popupImg: { width: '100%', height: IS_VERY_TINY ? 160 : 190 },

  popupHint: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  popupHintTxt: { color: '#fff', fontWeight: '800', fontSize: 12 },

  popupOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(18,18,18,0.55)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  popupTitle: { fontSize: IS_VERY_TINY ? 12.5 : 13.5, fontWeight: '900', color: '#FFFFFF', marginBottom: 6 },
  popupCoordsRow: { flexDirection: 'row', alignItems: 'center' },
  pinDot: { width: 6, height: 6, borderRadius: 99, backgroundColor: '#FFFFFF', marginRight: 8, opacity: 0.9 },
  popupCoordsTxt: { flex: 1, fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.9)' },
});
