import * as Haptics from 'expo-haptics';

export function triggerEditorTransformHaptic() {
  void Haptics.selectionAsync().catch(() => undefined);
}
