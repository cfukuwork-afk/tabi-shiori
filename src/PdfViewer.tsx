// PDF のチケットをアプリの中で開く（拡大・スクロールできる）。右上から共有・印刷もできる
import React, { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { fixLocal } from './localpath';

type F = { name: string; uri: string; mime?: string };
let show: ((f: F) => void) | null = null;
/** どこからでも PDF を開く */
export const openPdf = (f: F) => show?.(f);

export function PdfHost() {
  const [f, setF] = useState<F | null>(null);
  useEffect(() => {
    show = setF;
    return () => {
      show = null;
    };
  }, []);
  if (!f) return null;
  const uri = fixLocal(f.uri);
  const dir = uri.slice(0, uri.lastIndexOf('/') + 1);
  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setF(null)}>
      <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top', 'bottom']}>
        <View style={st.bar}>
          <Pressable onPress={() => setF(null)} hitSlop={10} style={st.btn} accessibilityRole="button" accessibilityLabel="close">
            <Ionicons name="close" size={24} color="#1F2328" />
          </Pressable>
          <Text style={st.title} numberOfLines={1}>{f.name}</Text>
          <Pressable
            onPress={() => Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: f.name }).catch(() => {})}
            hitSlop={10}
            style={st.btn}
            accessibilityRole="button"
            accessibilityLabel="share"
          >
            <Ionicons name="share-outline" size={22} color="#1F2328" />
          </Pressable>
        </View>
        <WebView
          source={{ uri }}
          originWhitelist={['*']}
          allowingReadAccessToURL={Platform.OS === 'ios' ? dir : undefined}
          allowFileAccess
          style={{ flex: 1 }}
        />
      </SafeAreaView>
    </Modal>
  );
}

const st = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#ddd', gap: 8 },
  btn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 15, fontWeight: '700', color: '#1F2328', textAlign: 'center' },
});
