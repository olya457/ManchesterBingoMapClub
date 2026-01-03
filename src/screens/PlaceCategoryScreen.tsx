import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { PLACE_CATEGORIES, getPlacesByCategory, type PlaceCategoryId } from '../data/places';

const { width: W, height: H } = Dimensions.get('window');
const IS_SMALL = H < 750 || W < 360;
const IS_TINY = H < 690;
const IS_VERY_TINY = H < 640;

const BG = require('../assets/background.png');
const LOGO = require('../assets/logo.png');
const INFO_ICON = require('../assets/info.png');

type Step = 'categories' | 'list';

function getTodayText() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = String(d.getFullYear());
  return `${dd}.${mm}.${yyyy}`;
}

export default function PlaceCategoryScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    nav.setOptions({
      headerShown: false,
      contentStyle: { backgroundColor: '#000000' },
    });
  }, [nav]);

  const todayText = useMemo(() => getTodayText(), []);

  const defaultCat: PlaceCategoryId =
    (PLACE_CATEGORIES?.[0]?.id as PlaceCategoryId) ?? ('city_culture' as PlaceCategoryId);

  const [cat, setCat] = useState<PlaceCategoryId>(defaultCat);
  const [step, setStep] = useState<Step>('categories');

  const places = useMemo(() => getPlacesByCategory(cat), [cat]);

  const padH = IS_VERY_TINY ? 14 : 16;
  const topPad = (insets.top || 0) + (IS_VERY_TINY ? 10 : 14);
  const bottomPad =
    (insets.bottom || 0) +
    (IS_VERY_TINY ? 18 : IS_TINY ? 22 : 26) +
    80;

  const appear = useRef(new Animated.Value(0)).current;
  const appearY = useRef(new Animated.Value(14)).current;

  const catOpacity = useRef(new Animated.Value(1)).current;
  const catY = useRef(new Animated.Value(0)).current;

  const listOpacity = useRef(new Animated.Value(0)).current;
  const listY = useRef(new Animated.Value(14)).current;

  const runAppear = useCallback(() => {
    appear.setValue(0);
    appearY.setValue(14);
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

  const toList = useCallback(() => {
    listOpacity.setValue(0);
    listY.setValue(14);

    Animated.parallel([
      Animated.timing(catOpacity, {
        toValue: 0,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(catY, {
        toValue: -10,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStep('list');
      Animated.parallel([
        Animated.timing(listOpacity, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(listY, {
          toValue: 0,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [catOpacity, catY, listOpacity, listY]);

  const toCategories = useCallback(() => {
    catOpacity.setValue(0);
    catY.setValue(10);

    Animated.parallel([
      Animated.timing(listOpacity, {
        toValue: 0,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(listY, {
        toValue: 10,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setStep('categories');
      Animated.parallel([
        Animated.timing(catOpacity, {
          toValue: 1,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(catY, {
          toValue: 0,
          duration: 360,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  }, [catOpacity, catY, listOpacity, listY]);

  const resetToFirstPage = useCallback(() => {
    setStep('categories');
    setCat(defaultCat);

    catOpacity.setValue(1);
    catY.setValue(0);

    listOpacity.setValue(0);
    listY.setValue(14);

    runAppear();
  }, [defaultCat, catOpacity, catY, listOpacity, listY, runAppear]);

  useEffect(() => {
    runAppear();
  }, [runAppear]);

  useFocusEffect(
    useCallback(() => {
      resetToFirstPage();
      return () => {};
    }, [resetToFirstPage])
  );

  const onChoose = useCallback(() => {
    if (step === 'categories') toList();
  }, [step, toList]);

  const cardH = IS_VERY_TINY ? 210 : IS_TINY ? 232 : IS_SMALL ? 246 : 260;

  const categoryTitle = useMemo(() => {
    return PLACE_CATEGORIES.find((c) => c.id === cat)?.title ?? 'Places';
  }, [cat]);

  const listShiftUp = -18;

  return (
    <View style={styles.rootBlack}>
      <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
        <View style={styles.dim} />

        <Animated.View style={{ flex: 1, opacity: appear, transform: [{ translateY: appearY }] }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: topPad,
              paddingBottom: bottomPad,
              paddingHorizontal: padH,
            }}
          >
            {step === 'categories' ? (
              <Animated.View style={{ opacity: catOpacity, transform: [{ translateY: catY }] }}>
                <View style={styles.topCard}>
                  <View style={styles.topCardInner}>
                    <View style={styles.logoBox}>
                      <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
                    </View>

                    <View style={styles.topTextCol}>
                      <Text style={styles.congrats}>Congratulations!</Text>
                      <Text style={styles.date}>{todayText}</Text>
                    </View>

                    <Pressable onPress={() => nav.navigate('About')} style={styles.infoBtn} hitSlop={10}>
                      <Image source={INFO_ICON} style={styles.infoIcon} resizeMode="contain" />
                    </Pressable>
                  </View>
                </View>

                <Text style={styles.head}>Choose a category</Text>

                <View style={styles.catCol}>
                  {PLACE_CATEGORIES.map((c) => {
                    const active = c.id === cat;
                    return (
                      <Pressable
                        key={c.id}
                        onPress={() => setCat(c.id as PlaceCategoryId)}
                        style={[styles.catBtn, active ? styles.catBtnActive : null]}
                      >
                        <Text style={styles.catTxt} numberOfLines={1}>
                          {c.title}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Pressable onPress={onChoose} style={styles.chooseBtn}>
                  <Text style={styles.chooseTxt}>Choose</Text>
                </Pressable>
              </Animated.View>
            ) : (
              <Animated.View style={{ opacity: listOpacity, transform: [{ translateY: listShiftUp }] }}>
                <View style={styles.listTopRow}>
                  <Pressable onPress={toCategories} style={styles.backBtn} hitSlop={10}>
                    <Text style={styles.backTxt}>‹</Text>
                  </Pressable>

                  <Text style={styles.listTitle} numberOfLines={1}>
                    {categoryTitle}
                  </Text>

                  <View style={{ width: 44 }} />
                </View>

                <View style={{ height: IS_VERY_TINY ? 10 : 14 }} />

                <View style={styles.list}>
                  {places.map((p) => (
                    <Pressable
                      key={p.id}
                      style={[styles.card, { height: cardH }]}
                      onPress={() => nav.navigate('PlaceDetail', { placeId: p.id })}
                    >
                      <Image source={p.image} style={styles.img} resizeMode="cover" />
                      <View style={styles.overlay}>
                        <Text style={styles.title} numberOfLines={1}>
                          {p.title}
                        </Text>
                        <Text style={styles.coords} numberOfLines={1}>
                          {p.lat.toFixed(4)}, {p.lng.toFixed(4)}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </Animated.View>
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

  bg: { flex: 1, backgroundColor: '#4a1b8f' },
  dim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.30)' },

  topCard: {
    backgroundColor: CARD_BG,
    borderRadius: 18,
    padding: 8,
    borderWidth: 3,
    borderColor: 'rgba(85, 200, 255, 0.25)',
    marginBottom: IS_VERY_TINY ? 12 : 16,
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

  head: {
    textAlign: 'center',
    fontSize: IS_VERY_TINY ? 26 : IS_SMALL ? 28 : 30,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: IS_VERY_TINY ? 6 : 10,
    marginBottom: IS_VERY_TINY ? 14 : 18,
  },

  catCol: { gap: 14 },

  catBtn: {
    height: IS_VERY_TINY ? 62 : 70,
    borderRadius: 22,
    backgroundColor: 'rgba(57, 94, 124, 0.62)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 0, 0, 0.53)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  catBtnActive: {
    borderWidth: 2,
    borderColor: 'rgba(112, 203, 226, 0.85)',
    backgroundColor: 'rgba(19, 70, 165, 0.48)',
  },
  catTxt: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: IS_VERY_TINY ? 18 : IS_SMALL ? 19 : 20,
  },

  chooseBtn: {
    alignSelf: 'center',
    marginTop: IS_VERY_TINY ? 16 : 22,
    width: Math.min(340, W * 0.78),
    height: IS_VERY_TINY ? 54 : 58,
    borderRadius: 18,
    backgroundColor: '#B89A5B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chooseTxt: { fontSize: 16, fontWeight: '900', color: '#1b1b1b' },

  listTopRow: { flexDirection: 'row', alignItems: 'center', marginTop: IS_VERY_TINY ? 6 : 10 },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: 26, marginTop: -2 },
  listTitle: { flex: 1, textAlign: 'center', color: '#FFFFFF', fontWeight: '900', fontSize: IS_VERY_TINY ? 18 : 20 },

  list: { gap: 16 },

  card: { borderRadius: 22, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)' },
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
  title: { fontSize: IS_VERY_TINY ? 16 : 18, fontWeight: '900', color: '#FFFFFF', marginBottom: 6 },
  coords: { fontSize: IS_VERY_TINY ? 13 : 14, fontWeight: '800', color: 'rgba(255,255,255,0.9)' },
});
