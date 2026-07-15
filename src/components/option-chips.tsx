import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';

type Option = {
  readonly value: string;
  readonly label: string;
};

type OptionChipsProps = {
  readonly accessibilityLabel: string;
  readonly options: readonly Option[];
  readonly value: string;
  readonly onChange: (value: string) => void;
};

export function OptionChips({
  accessibilityLabel,
  options,
  value,
  onChange,
}: OptionChipsProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2"
      accessibilityLabel={accessibilityLabel}
    >
      <HStack space="sm">
        {options.map((option) => {
          const isSelected = option.value === value;

          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              onPress={() => onChange(option.value)}
              className={
                isSelected
                  ? 'min-h-11 justify-center rounded-full bg-primary px-4'
                  : 'min-h-11 justify-center rounded-full border border-border bg-background px-4'
              }
            >
              <Text
                size="sm"
                bold
                className={
                  isSelected ? 'text-primary-foreground' : 'text-foreground'
                }
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </HStack>
    </ScrollView>
  );
}
