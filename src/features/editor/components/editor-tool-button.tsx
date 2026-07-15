import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import type { ComponentProps, ElementType } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

type EditorToolButtonProps = {
  icon: ElementType;
  label: string;
  isDisabled?: boolean;
  onPress: () => void;
  variant?: ComponentProps<typeof Button>['variant'];
};

export function EditorToolButton({
  icon,
  label,
  isDisabled = false,
  onPress,
  variant = 'outline',
}: EditorToolButtonProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Button
        className="h-14 w-full flex-col rounded-2xl px-2"
        isDisabled={isDisabled}
        variant={variant}
        onPress={onPress}
        onPressIn={() => {
          scale.value = withTiming(0.96, { duration: 120 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 120 });
        }}
      >
        <ButtonIcon as={icon} />
        <ButtonText>{label}</ButtonText>
      </Button>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
