import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from './types';

export function HeaderAboutButton() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <Pressable onPress={() => nav.navigate('About')} style={styles.btn} hitSlop={10}>
      <Text style={styles.txt}>About</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 0, 0, 1)',
    marginRight: 10,
  },
  txt: {
    fontSize: 14,
    fontWeight: '700',
  },
});
