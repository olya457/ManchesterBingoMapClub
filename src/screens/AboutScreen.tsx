import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  ImageBackground,
  Platform,
  Pressable,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

const { width: W, height: H } = Dimensions.get('window');
const IS_SMALL = H < 750 || W < 360;
const IS_TINY = H < 690;
const IS_VERY_TINY = H < 640;

const BG = require('../assets/background.png');
const LOGO = require('../assets/logo.png');
const INFO_ICON = require('../assets/info.png'); 
const ICON_BACK = require('../assets/back.png');

function getTodayText() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = String(d.getFullYear());
  return `${dd}.${mm}.${yyyy}`;
}

type Props = NativeStackScreenProps<RootStackParamList, 'About'>;

export default function AboutScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    navigation.setOptions({
      headerShown: false,
      contentStyle: { backgroundColor: '#000000' },
    });
  }, [navigation]);

  const dateText = useMemo(() => getTodayText(), []);

  const appear = useRef(new Animated.Value(0)).current;
  const appearY = useRef(new Animated.Value(14)).current;

  const runEnter = () => {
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
  };

  useEffect(() => {
    runEnter();
  }, []);

  const onShare = async () => {
    try {
      const message =
        'Manchester Bingo Map Club\n\n' +
        'A handy guide to Manchester that will help you find interesting places, plan your route and save locations for future visits.\n\n' +
        'Explore the city with an interactive map and a selection of recommended places.';
      await Share.share(Platform.select({ ios: { message }, default: { message } }) as any);
    } catch {}
  };

  const padH = IS_VERY_TINY ? 14 : 16;
  const topPad = (insets.top || 0) + (IS_VERY_TINY ? 10 : 14);
  const bottomPad = (insets.bottom || 0) + (IS_TINY ? 18 : 22);

  const logoCardH = IS_VERY_TINY ? 230 : IS_TINY ? 250 : IS_SMALL ? 270 : 290;
  const btnH = IS_VERY_TINY ? 54 : 58;

  return (
    <View style={styles.rootBlack}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
        <View style={styles.dim} />

        <Animated.View style={{ flex: 1, opacity: appear, transform: [{ translateY: appearY }] }}>
          <View style={[styles.content, { paddingTop: topPad, paddingBottom: bottomPad, paddingHorizontal: padH }]}>
            <View style={styles.topCard}>
              <View style={styles.topCardInner}>
                <View style={styles.logoBox}>
                  <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
                </View>

                <View style={styles.topTextCol}>
                  <Text style={styles.congrats}>Congratulations!</Text>
                  <Text style={styles.date}>{dateText}</Text>
                </View>

                <View style={styles.infoStub}>
                  <Image source={INFO_ICON} style={styles.infoIcon} resizeMode="contain" />
                </View>
              </View>
            </View>
            <View style={[styles.bigLogoCard, { height: logoCardH }]}>
              <Image source={LOGO} style={styles.bigLogo} resizeMode="contain" />
            </View>
            <View style={styles.textCard}>
              <Text style={styles.aboutText}>
                Manchester Bingo Map Club is a handy guide to Manchester that will help you find interesting places,
                plan your route and save locations for future visits. Explore the city easily with an interactive map
                and a selection of recommended places.
              </Text>
            </View>

            <View style={styles.bottomRow}>
              <Pressable onPress={() => navigation.goBack()} style={[styles.backBtn, { height: btnH }]} hitSlop={10}>
                <Text style={styles.backTxt}>‹</Text>
              </Pressable>

              <Pressable onPress={onShare} style={[styles.shareBtn, { height: btnH }]} hitSlop={10}>
                <Text style={styles.shareTxt}>Share</Text>
              </Pressable>
            </View>
          </View>
        </Animated.View>
      </ImageBackground>
    </View>
  );
}

const CARD_BG = 'rgba(230, 228, 245, 0.92)';
const PURPLE_CARD = 'rgba(104, 49, 162, 0.86)';

const styles = StyleSheet.create({
  rootBlack: { flex: 1, backgroundColor: '#000000' },
  bg: { flex: 1, backgroundColor: '#000000' },
  dim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.30)' },

  content: { flex: 1 },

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

  infoStub: {
    width: IS_VERY_TINY ? 40 : 44,
    height: IS_VERY_TINY ? 40 : 44,
    borderRadius: 10,
    backgroundColor: '#5A2AA8',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.9,
  },
  infoIcon: { width: IS_VERY_TINY ? 20 : 22, height: IS_VERY_TINY ? 20 : 22 },

  bigLogoCard: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    marginBottom: IS_VERY_TINY ? 12 : 14,
  },
  bigLogo: {
    width: '86%',
    height: '86%',
  },

  textCard: {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.65)',
    backgroundColor: PURPLE_CARD,
    paddingHorizontal: IS_VERY_TINY ? 12 : 14,
    paddingVertical: IS_VERY_TINY ? 12 : 14,
    marginBottom: IS_VERY_TINY ? 14 : 16,
  },
  aboutText: {
    color: 'rgba(255,255,255,0.90)',
    fontWeight: '800',
    fontSize: IS_VERY_TINY ? 12.5 : IS_SMALL ? 13 : 13.5,
    lineHeight: IS_VERY_TINY ? 18 : 20,
  },

  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  backBtn: {
    width: IS_VERY_TINY ? 66 : 72,
    borderRadius: 18,
    backgroundColor: 'rgba(57, 94, 124, 0.62)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: 30, marginTop: -3 },

  shareBtn: {
    flex: 1,
    borderRadius: 18,
    backgroundColor: '#B89A5B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareTxt: { fontSize: 16, fontWeight: '900', color: '#1b1b1b' },
});
