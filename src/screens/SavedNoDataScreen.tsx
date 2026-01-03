import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { TabsParamList } from '../navigation/types';
import { getPlaceById, PLACE_CATEGORIES, type PlaceCategoryId } from '../data/places';

const { width: W, height: H } = Dimensions.get('window');
const IS_SMALL = H < 750 || W < 360;
const IS_TINY = H < 690;
const IS_VERY_TINY = H < 640;

const BG = require('../assets/background.png');
const LOGO = require('../assets/logo.png');
const INFO_ICON = require('../assets/info.png');

const STORAGE_SAVED = 'saved_places_ids_v1';

async function readSavedIds(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_SAVED);
    if (!raw) return [];
    const arr: unknown = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter((x): x is string => typeof x === 'string');
  } catch {
    return [];
  }
}

type PlaceLike = NonNullable<ReturnType<typeof getPlaceById>>;

export default function SavedNoDataScreen() {
  const nav = useNavigation<BottomTabNavigationProp<TabsParamList>>();
  const insets = useSafeAreaInsets();

  const categories = useMemo(() => {
    return PLACE_CATEGORIES.map((c) => ({ id: c.id as PlaceCategoryId, title: c.title }));
  }, []);

  const [catIndex, setCatIndex] = useState(0);
  const currentCat = categories[Math.max(0, Math.min(catIndex, categories.length - 1))];

  const [ids, setIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const appear = useRef(new Animated.Value(0)).current;
  const appearY = useRef(new Animated.Value(16)).current;

  const catOpacity = useRef(new Animated.Value(1)).current;
  const catY = useRef(new Animated.Value(0)).current;

  const runAppear = useCallback(() => {
    appear.setValue(0);
    appearY.setValue(16);
    Animated.parallel([
      Animated.timing(appear, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(appearY, {
        toValue: 0,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [appear, appearY]);

  const loadSaved = useCallback(async () => {
    setLoading(true);
    const savedIds = await readSavedIds();
    setIds(savedIds);
    setLoading(false);
    runAppear();
  }, [runAppear]);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  useFocusEffect(
    useCallback(() => {
      loadSaved();
      return () => {};
    }, [loadSaved])
  );

  const allSavedPlaces = useMemo(() => {
    return ids
      .map((id) => getPlaceById(id))
      .filter((p): p is PlaceLike => !!p);
  }, [ids]);

  const savedPlacesForCategory = useMemo(() => {
    if (!currentCat) return [];
    return allSavedPlaces.filter((p: any) => p.categoryId === currentCat.id);
  }, [allSavedPlaces, currentCat]);

  const nextCategory = useCallback(() => {
    if (categories.length <= 1) return;

    Animated.parallel([
      Animated.timing(catOpacity, {
        toValue: 0,
        duration: 170,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(catY, {
        toValue: -8,
        duration: 170,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCatIndex((prev) => (prev + 1) % categories.length);

      catOpacity.setValue(0);
      catY.setValue(8);

      Animated.parallel([
        Animated.timing(catOpacity, {
          toValue: 1,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(catY, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [categories.length, catOpacity, catY]);

  const openPlace = useCallback(
    (placeId: string) => {
      const parent = nav.getParent();
      if (parent) {
        (parent as any).navigate('PlaceDetail', { placeId });
      }
    },
    [nav]
  );

  const openAbout = useCallback(() => {
    const parent = nav.getParent();
    if (parent) {
      (parent as any).navigate('About');
    }
  }, [nav]);

  const todayText = useMemo(() => {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = String(d.getFullYear());
    return `${dd}.${mm}.${yyyy}`;
  }, []);

  const topPad = (insets.top || 0) + (IS_VERY_TINY ? 10 : 14);
  const bottomPad = (insets.bottom || 0) + (IS_TINY ? 18 : 22);
  const bottomScrollPad = bottomPad + 80;

  const padH = IS_VERY_TINY ? 14 : 16;

  const cardH = IS_VERY_TINY ? 210 : IS_TINY ? 232 : IS_SMALL ? 246 : 260;

  return (
    <View style={styles.rootBlack}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
        <View style={styles.dim} />

        <Animated.View style={{ flex: 1, opacity: appear, transform: [{ translateY: appearY }] }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: topPad,
              paddingBottom: bottomScrollPad, 
              paddingHorizontal: padH,
            }}
          >
            <View style={styles.topCard}>
              <View style={styles.topCardInner}>
                <View style={styles.logoBox}>
                  <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
                </View>

                <View style={styles.topTextCol}>
                  <Text style={styles.congrats}>Congratulations!</Text>
                  <Text style={styles.date}>{todayText}</Text>
                </View>

                <Pressable onPress={openAbout} style={styles.infoBtn} hitSlop={10}>
                  <Image source={INFO_ICON} style={styles.infoIcon} resizeMode="contain" />
                </Pressable>
              </View>
            </View>

            <Animated.View style={{ opacity: catOpacity, transform: [{ translateY: catY }] }}>
              <View style={styles.pillRow}>
                <View style={styles.pill}>
                  <Text style={styles.pillIcon}>🏙️</Text>
                  <Text style={styles.pillTxt} numberOfLines={1}>
                    {currentCat?.title ?? 'Saved'}
                  </Text>
                </View>

                <Pressable onPress={nextCategory} style={styles.pillArrowBtn} hitSlop={10}>
                  <Text style={styles.pillArrowTxt}>›</Text>
                </Pressable>
              </View>
            </Animated.View>

            <View style={{ height: IS_VERY_TINY ? 10 : 12 }} />

            {loading ? (
              <View style={{ height: 16 }} />
            ) : savedPlacesForCategory.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Text style={styles.emptyTxt}>You have no saves in this category yet.</Text>
              </View>
            ) : (
              <View style={styles.list}>
                {savedPlacesForCategory.map((p) => (
                  <Pressable
                    key={p.id}
                    style={[styles.card, { height: cardH }]}
                    onPress={() => openPlace(p.id)}
                  >
                    <Image source={p.image} style={styles.img} resizeMode="cover" />

                    <View style={styles.overlay}>
                      <Text style={styles.title} numberOfLines={1}>
                        {p.title}
                      </Text>

                      <View style={styles.coordsRow}>
                        <View style={styles.pinDot} />
                        <Text style={styles.coordsTxt} numberOfLines={1}>
                          {p.lat.toFixed(4)}, {p.lng.toFixed(4)}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}

            <View style={{ height: 10 }} />
          </ScrollView>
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
    paddingVertical: IS_VERY_TINY ? 9 : 10,
    paddingHorizontal: IS_VERY_TINY ? 9 : 10,
  },
  logoBox: {
    width: IS_VERY_TINY ? 74 : IS_SMALL ? 78 : 86,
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

  pillRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: Math.min(260, W * 0.72),
    paddingHorizontal: 14,
    height: IS_VERY_TINY ? 40 : 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.55)',
  },
  pillIcon: { marginRight: 8, fontSize: 14 },
  pillTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: IS_VERY_TINY ? 13 : 14 },

  pillArrowBtn: {
    width: IS_VERY_TINY ? 40 : 44,
    height: IS_VERY_TINY ? 40 : 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillArrowTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: 22, marginTop: -2 },

  emptyWrap: { marginTop: 14, alignItems: 'center' },
  emptyTxt: {
    color: 'rgba(255,255,255,0.86)',
    fontWeight: '800',
    fontSize: 13,
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 19,
  },

  list: { gap: 16 },

  card: {
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  img: { width: '100%', height: '100%' },

  overlay: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    backgroundColor: 'rgba(18,18,18,0.55)',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  title: {
    fontSize: IS_VERY_TINY ? 16 : 18,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  coordsRow: { flexDirection: 'row', alignItems: 'center' },
  pinDot: { width: 8, height: 8, borderRadius: 99, backgroundColor: '#FFFFFF', marginRight: 10, opacity: 0.9 },
  coordsTxt: { flex: 1, fontSize: 13, fontWeight: '800', color: 'rgba(255,255,255,0.92)' },
});
