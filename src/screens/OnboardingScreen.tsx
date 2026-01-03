import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Animated,
  Dimensions,
  ImageBackground,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  Easing,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const { width: W, height: H } = Dimensions.get('window');
const IS_SMALL = H < 750 || W < 360;
const IS_TINY = H < 690;
const IS_VERY_TINY = H < 640;

const BG = require('../assets/background.png');

const ONB_1 = require('../assets/onboard1.png');
const ONB_2 = require('../assets/onboard2.png');
const ONB_3 = require('../assets/onboard3.png');

type Page = {
  key: string;
  image: any;
  title: string;
  desc: string;
  button: string;
};

export default function OnboardingScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();

  const pages: Page[] = useMemo(
    () => [
      {
        key: '1',
        image: ONB_1,
        title: "Hello! I'm your guide to Manchester.",
        desc: "I'll help you discover the city as a local knows it - the sights, the atmosphere and the real rhythm of Manchester.",
        button: 'Next',
      },
      {
        key: '2',
        image: ONB_2,
        title: 'Browse recommended places.',
        desc: 'Save your favourite locations and use the interactive map to easily plan every walk through the city.',
        button: 'Okay',
      },
      {
        key: '3',
        image: ONB_3,
        title: 'This is your space for discovery.',
        desc: "Choose, save and explore Manchester at your own pace. I'm there to guide you when you need it.",
        button: 'Start',
      },
    ],
    []
  );

  const [index, setIndex] = useState(0);

  const appear = useRef(new Animated.Value(0)).current;
  const heroAppear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    appear.setValue(0);
    heroAppear.setValue(0);

    Animated.parallel([
      Animated.timing(appear, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(heroAppear, {
        toValue: 1,
        duration: 620,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, appear, heroAppear]);

  const goNext = () => {
    if (index < pages.length - 1) {
      setIndex((v) => v + 1);
    } else {
      navigation.replace('Tabs');
    }
  };

  const topPad = (insets.top || 0) + (IS_TINY ? 6 : 10);
  const bottomPad = (insets.bottom || 0) + (IS_TINY ? 14 : 18);

  const heroH = IS_VERY_TINY ? H * 0.50 : IS_TINY ? H * 0.54 : IS_SMALL ? H * 0.58 : H * 0.62;

  const current = pages[index];

  const pageOpacity = appear;

  const pageTranslateBase = appear.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0],
  });

  const heroOpacity = heroAppear;
  const heroTranslate = heroAppear.interpolate({
    inputRange: [0, 1],
    outputRange: [14, 0],
  });
  const heroScale = heroAppear.interpolate({
    inputRange: [0, 1],
    outputRange: [0.98, 1],
  });

  const extraFirstImageOffset = index === 0 ? 20 : 0;

  return (
    <ImageBackground source={BG} style={styles.bg} resizeMode="cover">
      <Animated.View
        style={[
          styles.page,
          {
            paddingTop: topPad,
            paddingBottom: bottomPad,
            opacity: pageOpacity,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.heroWrap,
            { height: heroH, marginTop: extraFirstImageOffset },
            {
              opacity: heroOpacity,
              transform: [{ translateY: heroTranslate }, { scale: heroScale }],
            },
          ]}
        >
          <Image source={current.image} style={styles.heroImg} resizeMode="contain" />
        </Animated.View>

        <Animated.View
          style={[
            styles.card,
            {
              opacity: pageOpacity,
              transform: [
                { translateY: pageTranslateBase }, 
                { translateY: Platform.OS === 'android' ? -30 : 0 }
              ],
            },
          ]}
        >
          <Text style={styles.title} numberOfLines={2}>
            {current.title}
          </Text>

          <Text style={styles.desc} numberOfLines={IS_VERY_TINY ? 3 : IS_TINY ? 4 : 5}>
            {current.desc}
          </Text>

          <Pressable onPress={goNext} style={styles.btn}>
            <Text style={styles.btnTxt}>{current.button}</Text>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </ImageBackground>
  );
}

const CARD_BG = 'rgba(40, 12, 52, 0.78)';

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: '#2b0b3f',
  },

  page: {
    flex: 1,
    paddingHorizontal: IS_SMALL ? 14 : 16,
    justifyContent: 'flex-end',
  },

  heroWrap: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  heroImg: {
    width: IS_VERY_TINY ? '94%' : '92%',
    height: '100%',
  },

  card: {
    width: '100%',
    borderRadius: 18,
    backgroundColor: CARD_BG,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.55)',
    paddingHorizontal: IS_VERY_TINY ? 14 : 16,
    paddingTop: IS_VERY_TINY ? 14 : 16,
    paddingBottom: IS_VERY_TINY ? 14 : 16,
    zIndex: 10,
  },

  title: {
    fontSize: IS_VERY_TINY ? 18 : IS_SMALL ? 19 : 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 10,
    textAlign: 'left',
  },

  desc: {
    fontSize: IS_VERY_TINY ? 12.5 : 13,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.8)',
    lineHeight: IS_VERY_TINY ? 17 : 18,
    marginBottom: IS_VERY_TINY ? 12 : 14,
  },

  btn: {
    alignSelf: 'center',
    width: Math.min(330, W * (IS_VERY_TINY ? 0.86 : 0.82)),
    height: IS_VERY_TINY ? 50 : 54,
    borderRadius: 18,
    backgroundColor: '#B89A5B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnTxt: {
    fontSize: IS_VERY_TINY ? 15 : 16,
    fontWeight: '900',
    color: '#1b1b1b',
  },
});