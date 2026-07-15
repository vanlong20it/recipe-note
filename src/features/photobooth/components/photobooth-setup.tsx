import { Box } from '@/components/ui/box';
import { Button, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView } from '@/components/ui/scroll-view';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { OptionChips } from '@/src/components/option-chips';
import { PHOTOBOOTH_LAYOUTS } from '@/src/features/photobooth/layouts/photobooth-layouts';
import type {
  PhotoboothFilter,
  PhotoboothLayout,
} from '@/src/features/photobooth/types/photobooth';

type PhotoboothSetupProps = {
  layout: PhotoboothLayout;
  filter: PhotoboothFilter;
  filters: PhotoboothFilter[];
  countdown: number;
  interval: number;
  onLayoutChange: (layout: PhotoboothLayout) => void;
  onFilterChange: (filter: PhotoboothFilter) => void;
  onCountdownChange: (value: number) => void;
  onIntervalChange: (value: number) => void;
  onStart: () => void;
};

const countdownOptions = [3, 5, 10].map((value) => ({
  value: String(value),
  label: `${value}s`,
}));
const intervalOptions = [1, 2, 3].map((value) => ({
  value: String(value),
  label: `${value}s`,
}));

export function PhotoboothSetup(props: PhotoboothSetupProps) {
  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="px-5 pb-10"
      showsVerticalScrollIndicator={false}
    >
      <VStack space="2xl">
        <VStack space="sm">
          <Heading size="xl">Layout</Heading>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space="sm">
              {PHOTOBOOTH_LAYOUTS.map((layout) => (
                <Pressable
                  key={layout.id}
                  className={`w-28 rounded-2xl border p-3 ${
                    props.layout.id === layout.id
                      ? 'border-primary bg-accent'
                      : 'border-border bg-card'
                  }`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: props.layout.id === layout.id }}
                  onPress={() => props.onLayoutChange(layout)}
                >
                  <Box className="mb-3 h-20 items-center justify-center rounded-xl bg-muted">
                    <Text className="font-semibold">{layout.slots.length}</Text>
                  </Box>
                  <Text size="sm" className="text-center font-medium">
                    {layout.name}
                  </Text>
                </Pressable>
              ))}
            </HStack>
          </ScrollView>
        </VStack>

        <VStack space="sm">
          <Heading size="xl">Post-capture filter</Heading>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space="sm">
              {props.filters.map((filter) => (
                <Button
                  key={filter.id}
                  size="sm"
                  variant={props.filter.id === filter.id ? 'default' : 'outline'}
                  onPress={() => props.onFilterChange(filter)}
                >
                  <ButtonText>{filter.name}</ButtonText>
                </Button>
              ))}
            </HStack>
          </ScrollView>
          <Text size="sm" className="text-muted-foreground">
            The selected filter is applied to the final strip, not the live camera.
          </Text>
        </VStack>

        <VStack space="sm">
          <Heading size="xl">Countdown</Heading>
          <OptionChips
            accessibilityLabel="Capture countdown"
            options={countdownOptions}
            value={String(props.countdown)}
            onChange={(value) => props.onCountdownChange(Number(value))}
          />
        </VStack>

        <VStack space="sm">
          <Heading size="xl">Between photos</Heading>
          <OptionChips
            accessibilityLabel="Interval between photos"
            options={intervalOptions}
            value={String(props.interval)}
            onChange={(value) => props.onIntervalChange(Number(value))}
          />
        </VStack>

        <Button size="lg" onPress={props.onStart}>
          <ButtonText>Open camera</ButtonText>
        </Button>
      </VStack>
    </ScrollView>
  );
}
