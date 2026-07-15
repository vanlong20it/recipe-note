import { Box } from "@/components/ui/box";
import { Button, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useEffect, useState } from "react";

type SignedStepperProps = {
  readonly label: string;
  readonly value: number;
  readonly minimum: number;
  readonly maximum: number;
  readonly step?: number;
  readonly isEditable?: boolean;
  readonly positivePrefix: string;
  readonly negativePrefix: string;
  readonly onChange: (value: number) => void;
};

export function SignedStepper({
  label,
  value,
  minimum,
  maximum,
  step = 1,
  isEditable = false,
  positivePrefix,
  negativePrefix,
  onChange,
}: SignedStepperProps) {
  const [inputValue, setInputValue] = useState(String(value));

  useEffect(() => setInputValue(String(value)), [value]);

  const updateValue = (nextValue: number) => {
    const clampedValue = Math.min(maximum, Math.max(minimum, nextValue));
    const roundedValue = round(Math.round(clampedValue / step) * step);
    setInputValue(String(roundedValue));
    onChange(roundedValue);
  };

  const commitInput = () => {
    const parsedValue = Number(inputValue.replace(",", "."));

    if (!Number.isFinite(parsedValue)) {
      setInputValue(String(value));
      return;
    }

    updateValue(parsedValue);
  };

  return (
    <VStack space="sm">
      <Text size="sm" bold className="text-foreground">
        {label}
      </Text>
      <HStack className="items-center" space="md">
        <Button
          size="icon"
          variant="outline"
          accessibilityLabel={`Decrease ${label}`}
          isDisabled={value <= minimum}
          onPress={() => updateValue(value - step)}
          className="size-11"
        >
          <ButtonText>−</ButtonText>
        </Button>
        {isEditable ? (
          <Input className="h-11 flex-1">
            <InputField
              className="font-label font-semibold"
              accessibilityLabel={`${label} value`}
              keyboardType="numbers-and-punctuation"
              maxLength={5}
              returnKeyType="done"
              selectTextOnFocus
              textAlign="center"
              value={inputValue}
              onBlur={commitInput}
              onChangeText={setInputValue}
              onSubmitEditing={commitInput}
            />
          </Input>
        ) : (
          <Box className="h-11 flex-1 items-center justify-center rounded-xl bg-muted px-4">
            <Text size="lg" bold className="text-foreground">
              {formatAxis(value, positivePrefix, negativePrefix)}
            </Text>
          </Box>
        )}
        <Button
          size="icon"
          variant="outline"
          accessibilityLabel={`Increase ${label}`}
          isDisabled={value >= maximum}
          onPress={() => updateValue(value + step)}
          className="size-11"
        >
          <ButtonText>+</ButtonText>
        </Button>
      </HStack>
    </VStack>
  );
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

function formatAxis(
  value: number,
  positivePrefix: string,
  negativePrefix: string,
) {
  if (value === 0) return "0";

  return value > 0
    ? `${positivePrefix}${value}`
    : `${negativePrefix}${Math.abs(value)}`;
}
