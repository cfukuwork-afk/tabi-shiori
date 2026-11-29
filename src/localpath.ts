// iPhone はアプリを更新するたびに、アプリの保存場所（コンテナ）の住所が変わる。
// 保存した写真・ファイルの住所は「Documents/ より後ろ」だけが変わらないので、読むたびに今の住所に付け直す
import { Platform } from 'react-native';

let docRoot: string | null | undefined;
function root(): string | null {
  if (docRoot !== undefined) return docRoot;
  try {
    const { Paths } = require('expo-file-system');
    const u: string = Paths.document.uri;
    docRoot = u.endsWith('/') ? u : u + '/';
  } catch {
    docRoot = null;
  }
  return docRoot;
}
export function fixLocal(u: string): string;
export function fixLocal(u: string | undefined): string | undefined;
export function fixLocal(u?: string) {
  if (!u || Platform.OS === 'web') return u;
  // 「/private/var/...」のような file:// のない住所も同じ扱いにする
  if (u.startsWith('/')) u = 'file://' + u;
  if (!u.startsWith('file://')) return u;
  const r = root();
  if (!r || u.startsWith(r)) return u;
  const m = u.match(/\/Documents\/(.+)$/);
  return m ? r + m[1] : u;
}

/** その住所にファイルがあるか（今の保存場所に付け直してから確かめる） */
export function localExists(u?: string): boolean {
  if (!u || Platform.OS === 'web') return true;
  try {
    const { File } = require('expo-file-system');
    return new File(fixLocal(u)).exists;
  } catch {
    return false;
  }
}
