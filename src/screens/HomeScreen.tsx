import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { PLACES } from '../data/places';

const { width: W, height: H } = Dimensions.get('window');
const IS_SMALL = H < 750 || W < 360;
const IS_TINY = H < 690;
const IS_VERY_TINY = H < 640;

const BG = require('../assets/background.png');
const LOGO = require('../assets/logo.png');
const GUIDE = require('../assets/guide.png');
const INFO_ICON = require('../assets/info.png');

const TIPS: string[] = [
  'Always bring a jacket – the weather is changeable.',
  'Use the Metrolink trams – it’s quick and easy.',
  'Buy your transport tickets via mobile apps.',
  'Visit the Northern Quarter for a taste of the city.',
  'Plan your museums – most are free.',
  'Stroll along the Castlefield canals.',
  'Try local street food at the markets.',
  'Book football tours in advance.',
  'The best shopping is in the city centre.',
  'Take your time – Manchester is best explored on foot.',
  'In the evening, choose lively, well-lit areas.',
  'Coffee is a cult here – try local coffee shops.',
  'In pubs, order drinks at the bar.',
  'Always have cash for small expenses.',
  'Weekends are ideal for events and concerts.',
  'Save your favourite places in the guide.',
  'Use the offline map without internet.',
  "Don't ignore the small galleries and studios.",
  'Keep to the left.',
  'Talk to the locals - they are open and friendly.',
];

function pickStableTipForDay(): string {
  const d = new Date();
  const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const idx = seed % TIPS.length;
  return TIPS[idx];
}

export default function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();

  const todayText = useMemo(() => {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = String(d.getFullYear());
    return `${dd}.${mm}.${yyyy}`;
  }, []);

  const [tip, setTip] = useState<string>(() => pickStableTipForDay());

  useFocusEffect(
    useMemo(() => {
      return () => {
        setTip(pickStableTipForDay());
      };
    }, [])
  );

  const onShareTip = async () => {
    try {
      const message = `Manchester Bingo Map Club — Tip for tourists:\n${tip}`;
      await Share.share(Platform.select({ ios: { message }, default: { message } }) as any);
    } catch {}
  };

  const onInfoPress = () => {
    navigation.navigate('About');
  };

  const topPad = (insets.top || 0) + (IS_VERY_TINY ? 10 : 14);
  const TAB_BAR_H = IS_VERY_TINY ? 86 : IS_TINY ? 90 : 94;
  const bottomPad = (insets.bottom || 0) + TAB_BAR_H + (IS_VERY_TINY ? 10 : 14);

  const appear = useRef(new Animated.Value(0)).current;
  const appearY = useRef(new Animated.Value(14)).current;

  const runAppear = () => {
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
    runAppear();
  }, []);

  useFocusEffect(
    useMemo(() => {
      return () => {
        runAppear();
      };
    }, [])
  );

  const contentPadH = IS_VERY_TINY ? 12 : 16;
  const TOP_CARD_PAD = IS_VERY_TINY ? 6 : IS_TINY ? 7 : 8;
  const TOP_INNER_V = IS_VERY_TINY ? 6 : IS_TINY ? 8 : 10;
  const TOP_INNER_H = IS_VERY_TINY ? 6 : IS_TINY ? 8 : 10;

  const LOGO_W = IS_VERY_TINY ? 62 : IS_TINY ? 68 : IS_SMALL ? 78 : 86;
  const LOGO_H = IS_VERY_TINY ? 40 : IS_TINY ? 44 : IS_SMALL ? 52 : 56;

  const CONGRATS_FS = IS_VERY_TINY ? 15 : IS_TINY ? 16 : IS_SMALL ? 18 : 20;
  const DATE_FS = IS_VERY_TINY ? 11 : 12;

  const INFO_BTN = IS_VERY_TINY ? 38 : 44;
  const INFO_ICON_SZ = IS_VERY_TINY ? 18 : 22;

  const TIPS_PAD_H = IS_VERY_TINY ? 10 : 14;
  const TIPS_PAD_B = IS_VERY_TINY ? 10 : 14;

  const TIPS_MIN_H = IS_VERY_TINY ? 104 : IS_TINY ? 116 : 140;

  const GUIDE_W = IS_VERY_TINY ? 92 : IS_TINY ? 100 : IS_SMALL ? 110 : 132;
  const GUIDE_H = IS_VERY_TINY ? 124 : IS_TINY ? 134 : IS_SMALL ? 150 : 170;

  const TIP_FS = IS_VERY_TINY ? 13.5 : IS_SMALL ? 16 : 17;
  const TIP_LH = IS_VERY_TINY ? 19 : IS_SMALL ? 22 : 24;

  const SHARE_W = IS_VERY_TINY ? 108 : IS_SMALL ? 124 : 144;
  const SHARE_H = IS_VERY_TINY ? 38 : 46;

  const TIP_LINES = IS_VERY_TINY ? 2 : IS_TINY ? 3 : 3;

  return (
    <View style={styles.root}>
      <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
        <View style={styles.dim} />

        <Animated.ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: topPad,
            paddingBottom: bottomPad,
            paddingHorizontal: contentPadH,
          }}
          style={{
            opacity: appear,
            transform: [{ translateY: appearY }],
          }}
        >
          <View style={[styles.topCard, { padding: TOP_CARD_PAD, borderRadius: IS_VERY_TINY ? 16 : 18 }]}>
            <View
              style={[
                styles.topCardInner,
                {
                  paddingVertical: TOP_INNER_V,
                  paddingHorizontal: TOP_INNER_H,
                  borderRadius: IS_VERY_TINY ? 12 : 14,
                },
              ]}
            >
              <View
                style={[
                  styles.logoBox,
                  {
                    width: LOGO_W,
                    height: LOGO_H,
                    marginRight: IS_VERY_TINY ? 8 : 12,
                    borderRadius: IS_VERY_TINY ? 9 : 10,
                  },
                ]}
              >
                <Image source={LOGO} style={styles.logoImg} resizeMode="contain" />
              </View>

              <View style={styles.topTextCol}>
                <Text style={[styles.congrats, { fontSize: CONGRATS_FS }]} numberOfLines={1}>
                  Congratulations!
                </Text>
                <Text style={[styles.date, { fontSize: DATE_FS }]} numberOfLines={1}>
                  {todayText}
                </Text>
              </View>

              <Pressable
                onPress={onInfoPress}
                style={[styles.infoBtn, { width: INFO_BTN, height: INFO_BTN, borderRadius: IS_VERY_TINY ? 9 : 10 }]}
                hitSlop={10}
              >
                <Image source={INFO_ICON} style={{ width: INFO_ICON_SZ, height: INFO_ICON_SZ }} resizeMode="contain" />
              </Pressable>
            </View>
          </View>
          <View
            style={[
              styles.tipsCard,
              {
                paddingHorizontal: TIPS_PAD_H,
                paddingBottom: TIPS_PAD_B,
                borderRadius: IS_VERY_TINY ? 14 : 16,
              },
            ]}
          >
            <Text style={[styles.tipsTitle, { marginBottom: IS_VERY_TINY ? 6 : 8 }]}>Tips for tourists</Text>

            <View style={[styles.tipsInner, { minHeight: TIPS_MIN_H, paddingBottom: IS_VERY_TINY ? 46 : 58 }]}>
              <Image
                source={GUIDE}
                style={[
                  styles.guide,
                  {
                    width: GUIDE_W,
                    height: GUIDE_H,
                    left: IS_VERY_TINY ? -8 : -14,
                    bottom: IS_VERY_TINY ? -8 : -10,
                  },
                ]}
                resizeMode="contain"
              />

              <View
                style={[
                  styles.tipTextWrap,
                  {
                    marginLeft: IS_VERY_TINY ? 78 : IS_SMALL ? 96 : 112,
                    marginRight: IS_VERY_TINY ? 8 : 12,
                  },
                ]}
              >
                <View
                  style={[
                    styles.yellowLine,
                    {
                      height: IS_VERY_TINY ? 38 : IS_SMALL ? 54 : 60,
                      marginRight: IS_VERY_TINY ? 10 : 12,
                    },
                  ]}
                />
                <Text
                  style={[styles.tipText, { fontSize: TIP_FS, lineHeight: TIP_LH }]}
                  numberOfLines={TIP_LINES}
                >
                  {tip}
                </Text>
              </View>

              <Pressable
                onPress={onShareTip}
                style={[
                  styles.shareBtn,
                  {
                    width: SHARE_W,
                    height: SHARE_H,
                    borderRadius: IS_VERY_TINY ? 16 : 18,
                    right: IS_VERY_TINY ? 10 : 14,
                    bottom: IS_VERY_TINY ? 8 : 10,
                  },
                ]}
                hitSlop={10}
              >
                <Text style={[styles.shareTxt, { fontSize: IS_VERY_TINY ? 14 : 16 }]}>Share</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Recommends viewing</Text>
            <View style={styles.sectionLine} />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hList}>
            {PLACES.map((p) => {
              return (
                <Pressable
                  key={p.id}
                  style={styles.placeCard}
                  onPress={() => navigation.navigate('PlaceDetail', { placeId: p.id })}
                >
                  <Image source={p.image} style={styles.placeImg} resizeMode="cover" />

                  <View style={styles.placeOverlay}>
                    <Text style={styles.placeTitle} numberOfLines={1}>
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
              );
            })}
          </ScrollView>

          <View style={{ height: 6 }} />
        </Animated.ScrollView>
      </ImageBackground>
    </View>
  );
}

const CARD_BG = 'rgba(230, 228, 245, 0.92)';
const PURPLE_CARD = 'rgba(104, 49, 162, 0.86)';

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000' },
  bg: { flex: 1, backgroundColor: '#000000' },
  dim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.30)' },

  topCard: {
    backgroundColor: CARD_BG,
    borderRadius: 18,
    padding: 8,
    borderWidth: 3,
    borderColor: 'rgba(85, 200, 255, 0.25)',
    marginBottom: IS_VERY_TINY ? 10 : 16,
  },
  topCardInner: { flexDirection: 'row', alignItems: 'center' },

  logoBox: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImg: { width: '90%', height: '90%' },
  topTextCol: { flex: 1 },

  congrats: { fontWeight: '900', color: '#141414' },
  date: { marginTop: 3, fontWeight: '700', color: '#202020', opacity: 0.85 },

  infoBtn: {
    backgroundColor: '#5A2AA8',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tipsCard: {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.65)',
    backgroundColor: PURPLE_CARD,
    paddingTop: 10,
    paddingHorizontal: 14,
    paddingBottom: 14,
    marginBottom: IS_VERY_TINY ? 10 : 14,
  },
  tipsTitle: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
    opacity: 0.9,
  },
  tipsInner: {
    borderRadius: 18,
    position: 'relative',
    justifyContent: 'center',
  },
  guide: { position: 'absolute' },

  tipTextWrap: { flexDirection: 'row', alignItems: 'center' },
  yellowLine: {
    width: 3,
    borderRadius: 99,
    backgroundColor: '#D5B24B',
    opacity: 0.95,
  },
  tipText: { flex: 1, fontWeight: '900', color: '#FFFFFF', paddingRight: 6 },

  shareBtn: {
    position: 'absolute',
    backgroundColor: '#B89A5B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareTxt: { fontWeight: '900', color: '#1b1b1b' },

  sectionRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, marginBottom: 10 },
  sectionTitle: { fontSize: 14, fontWeight: '900', color: '#EDEBFF', marginRight: 12 },
  sectionLine: { flex: 1, height: 2, borderRadius: 99, backgroundColor: '#D5B24B', opacity: 0.95 },

  hList: { paddingRight: 8, paddingBottom: 10 },

  placeCard: {
    width: IS_VERY_TINY ? 166 : IS_SMALL ? 178 : 192,
    height: IS_VERY_TINY ? 206 : IS_SMALL ? 220 : 236,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginRight: 14,
  },
  placeImg: { width: '100%', height: '100%' },

  placeOverlay: {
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
  placeTitle: { fontSize: 12.5, fontWeight: '900', color: '#FFFFFF', marginBottom: 6 },

  coordsRow: { flexDirection: 'row', alignItems: 'center' },
  pinDot: { width: 6, height: 6, borderRadius: 99, backgroundColor: '#FFFFFF', marginRight: 8, opacity: 0.9 },
  coordsTxt: { flex: 1, fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.9)' },
});
