import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  ImageBackground,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { getPlaceById } from '../data/places';

const { width: W, height: H } = Dimensions.get('window');
const IS_SMALL = H < 750 || W < 360;
const IS_TINY = H < 690;
const IS_VERY_TINY = H < 640;

const BG = require('../assets/background.png');
const LOGO = require('../assets/logo.png');
const INFO_ICON = require('../assets/info.png');

const ICON_BACK = require('../assets/back.png');
const ICON_SAVE = require('../assets/bookmark.png');
const ICON_SAVE_ON = require('../assets/bookmark_on.png');
const ICON_SHARE = require('../assets/share.png');
const ICON_MAP = require('../assets/map.png');

const STORAGE_SAVED = 'saved_places_ids_v1';

type Props = NativeStackScreenProps<RootStackParamList, 'PlaceDetail'>;
type Mode = 'details' | 'map';

async function readSavedIds(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_SAVED);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is string => typeof x === 'string');
  } catch {
    return [];
  }
}

async function writeSavedIds(ids: string[]) {
  try {
    await AsyncStorage.setItem(STORAGE_SAVED, JSON.stringify(ids));
  } catch {}
}

export default function PlaceDetailScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();

  const placeId = route.params.placeId;
  const place = useMemo(() => getPlaceById(placeId), [placeId]);
  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const [mode, setMode] = useState<Mode>('details');
  const [saved, setSaved] = useState<boolean>(false);
  const [ready, setReady] = useState<boolean>(false);
  const [fact, setFact] = useState<string>('');

  const padH = IS_VERY_TINY ? 14 : 16;
  const topPad = (insets.top || 0) + (IS_VERY_TINY ? 10 : 14);
  const bottomPad = (insets.bottom || 0) + (IS_TINY ? 18 : 22);

  const heroH = IS_VERY_TINY ? 235 : IS_TINY ? 255 : IS_SMALL ? 275 : 300;
  const mapH = IS_VERY_TINY ? 185 : IS_TINY ? 205 : 230;
  const screenOpacity = useRef(new Animated.Value(0)).current;
  const screenY = useRef(new Animated.Value(16)).current;
  const detailsOpacity = useRef(new Animated.Value(1)).current;
  const mapOpacity = useRef(new Animated.Value(0)).current;
  const detailsY = useRef(new Animated.Value(0)).current;
  const mapY = useRef(new Animated.Value(10)).current;

  const runScreenAppear = () => {
    screenOpacity.setValue(0);
    screenY.setValue(16);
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

  const showDetails = () => {
    Animated.parallel([
      Animated.timing(mapOpacity, {
        toValue: 0,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(mapY, {
        toValue: 10,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setMode('details');
      detailsOpacity.setValue(0);
      detailsY.setValue(10);
      Animated.parallel([
        Animated.timing(detailsOpacity, {
          toValue: 1,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(detailsY, {
          toValue: 0,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const showMap = () => {
    Animated.parallel([
      Animated.timing(detailsOpacity, {
        toValue: 0,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(detailsY, {
        toValue: 10,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setMode('map');
      mapOpacity.setValue(0);
      mapY.setValue(10);
      Animated.parallel([
        Animated.timing(mapOpacity, {
          toValue: 1,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(mapY, {
          toValue: 0,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const toggleMode = () => {
    if (mode === 'details') showMap();
    else showDetails();
  };

  useEffect(() => {
    runScreenAppear();
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const ids = await readSavedIds();
      if (!alive) return;
      setSaved(ids.includes(placeId));
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, [placeId]);

  const toggleSaved = async () => {
    const ids = await readSavedIds();
    const has = ids.includes(placeId);
    const next = has ? ids.filter((x) => x !== placeId) : [placeId, ...ids];
    await writeSavedIds(next);
    setSaved(!has);
  };

  const onShare = async () => {
    if (!place) return;

    const message =
      `${place.title}\n\n` +
      `${place.description}\n\n` +
      `Coordinates: ${place.lat.toFixed(4)}, ${place.lng.toFixed(4)}\n\n` +
      (place.facts?.length ? `Facts:\n- ${place.facts.join('\n- ')}` : '');

    try {
      await Share.share(Platform.select({ ios: { message }, default: { message } }) as any);
    } catch {}
  };

  const getRandomFact = () => {
    if (!place?.facts?.length) return;
    const i = Math.floor(Math.random() * place.facts.length);
    setFact(place.facts[i]);
  };

  const openAbout = () => {
    navigation.navigate('About');
  };

  const todayText = useMemo(() => {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = String(d.getFullYear());
    return `${dd}.${mm}.${yyyy}`;
  }, []);

  if (!place) {
    return (
      <View style={styles.rootBlack}>
        <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
        <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
          <View style={styles.dim} />
          <View
            style={[
              styles.content,
              { paddingTop: topPad, paddingBottom: bottomPad, paddingHorizontal: padH },
            ]}
          >
            <Text style={styles.notFound}>Place not found</Text>
          </View>
        </ImageBackground>
      </View>
    );
  }

  const region = {
    latitude: place.lat,
    longitude: place.lng,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  };

  return (
    <View style={styles.rootBlack}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
        <View style={styles.dim} />

        <Animated.View style={{ flex: 1, opacity: screenOpacity, transform: [{ translateY: screenY }] }}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.content,
              { paddingTop: topPad, paddingBottom: bottomPad, paddingHorizontal: padH },
            ]}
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

            <View style={[styles.hero, { height: heroH }]}>
              <Image source={place.image} style={styles.heroImg} resizeMode="cover" />

              <Pressable onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={10}>
                <Image source={ICON_BACK} style={styles.backIcon} resizeMode="contain" />
              </Pressable>

              <View style={styles.actionsRow}>
                <Pressable
                  onPress={toggleSaved}
                  style={[styles.actionBtn, !ready ? styles.actionBtnDisabled : null]}
                  hitSlop={10}
                  disabled={!ready}
                >
                  <Image source={saved ? ICON_SAVE_ON : ICON_SAVE} style={styles.actionIcon} resizeMode="contain" />
                </Pressable>

                <Pressable onPress={onShare} style={styles.actionBtn} hitSlop={10}>
                  <Image source={ICON_SHARE} style={styles.actionIcon} resizeMode="contain" />
                </Pressable>

                <Pressable onPress={toggleMode} style={styles.actionBtn} hitSlop={10}>
                  <Image source={ICON_MAP} style={styles.actionIcon} resizeMode="contain" />
                </Pressable>
              </View>
            </View>

            <Text style={styles.placeTitle}>{place.title}</Text>

            <View style={styles.coordsRow}>
              <View style={styles.pinDot} />
              <Text style={styles.coordsTxt}>
                {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
              </Text>
            </View>

            {mode === 'map' ? (
              <Animated.View style={{ opacity: mapOpacity, transform: [{ translateY: mapY }] }}>
                <View style={[styles.mapWrap, { height: mapH }]}>
                  <MapView
                    style={StyleSheet.absoluteFillObject}
                    provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                    initialRegion={region}
                  >
                    <Marker coordinate={{ latitude: place.lat, longitude: place.lng }} />
                  </MapView>
                </View>
              </Animated.View>
            ) : (
              <Animated.View style={{ opacity: detailsOpacity, transform: [{ translateY: detailsY }] }}>
                <Text style={styles.desc}>{place.description}</Text>

                <Pressable onPress={getRandomFact} style={styles.factBtn}>
                  <Text style={styles.factBtnTxt}>Get an interesting fact</Text>
                </Pressable>

                {fact.length > 0 ? (
                  <View style={styles.factCard}>
                    <Text style={styles.factTitle}>Interesting fact</Text>
                    <Text style={styles.factText}>{fact}</Text>
                  </View>
                ) : null}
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
  rootBlack: {
    flex: 1,
    backgroundColor: '#000000',
  },

  bg: {
    flex: 1,
    backgroundColor: '#000000',
  },

  dim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },

  content: {},

  notFound: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 18,
  },

  topCard: {
    backgroundColor: CARD_BG,
    borderRadius: 18,
    padding: 8,
    borderWidth: 3,
    borderColor: 'rgba(85, 200, 255, 0.25)',
    marginBottom: 12,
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

  logoImg: {
    width: '90%',
    height: '90%',
  },

  topTextCol: {
    flex: 1,
  },

  congrats: {
    fontSize: IS_VERY_TINY ? 17 : IS_SMALL ? 18 : 20,
    fontWeight: '900',
    color: '#141414',
  },

  date: {
    marginTop: 3,
    fontSize: IS_VERY_TINY ? 12 : 13,
    fontWeight: '700',
    color: '#202020',
    opacity: 0.85,
  },

  infoBtn: {
    width: IS_VERY_TINY ? 40 : 44,
    height: IS_VERY_TINY ? 40 : 44,
    borderRadius: 10,
    backgroundColor: '#5A2AA8',
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoIcon: {
    width: IS_VERY_TINY ? 20 : 22,
    height: IS_VERY_TINY ? 20 : 22,
  },

  hero: {
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginBottom: 10,
  },

  heroImg: {
    width: '100%',
    height: '100%',
  },

  backBtn: {
    position: 'absolute',
    left: 12,
    top: 12,
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  backIcon: {
    width: 18,
    height: 18,
  },

  actionsRow: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },

  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionBtnDisabled: {
    opacity: 0.6,
  },

  actionIcon: {
    width: 20,
    height: 20,
  },

  placeTitle: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: IS_VERY_TINY ? 18 : 20,
    marginTop: 6,
  },

  coordsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 10,
  },

  pinDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: '#FFFFFF',
    marginRight: 10,
    opacity: 0.9,
  },

  coordsTxt: {
    color: 'rgba(255,255,255,0.92)',
    fontWeight: '800',
    fontSize: 13,
  },

  desc: {
    color: 'rgba(255,255,255,0.86)',
    fontWeight: '700',
    fontSize: IS_VERY_TINY ? 12.5 : 13,
    lineHeight: IS_VERY_TINY ? 18 : 20,
    marginTop: 2,
  },

  factBtn: {
    alignSelf: 'center',
    marginTop: 14,
    width: Math.min(340, W * 0.78),
    height: IS_VERY_TINY ? 50 : 54,
    borderRadius: 16,
    backgroundColor: '#B89A5B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  factBtnTxt: {
    fontWeight: '900',
    fontSize: IS_VERY_TINY ? 14.5 : 15,
    color: '#1b1b1b',
  },

  factCard: {
    marginTop: 12,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.22)',
    padding: 14,
  },

  factTitle: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 13,
    marginBottom: 8,
    opacity: 0.9,
  },

  factText: {
    color: 'rgba(255,255,255,0.88)',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 19,
  },

  mapWrap: {
    marginTop: 12,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.55)',
    backgroundColor: 'rgba(10,10,10,0.35)',
  },
});
