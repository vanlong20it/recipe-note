import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from '@/components/ui/form-control';
import { Heading } from '@/components/ui/heading';
import { ChevronDownIcon } from '@/components/ui/icon';
import { Input, InputField } from '@/components/ui/input';
import {
  Select,
  SelectBackdrop,
  SelectContent,
  SelectDragIndicator,
  SelectDragIndicatorWrapper,
  SelectIcon,
  SelectInput,
  SelectItem,
  SelectPortal,
  SelectTrigger,
} from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { OptionChips } from '@/src/components/option-chips';
import type { CreateRecipeValues } from '@/src/features/recipes/recipe-schema';
import {
  activeDLightingOptions,
  grainSizeOptions,
  grainStrengthOptions,
  highIsoNoiseReductionOptions,
} from '@/src/features/recipes/settings/nikon-profile';
import { Controller, type Control, type FieldErrors } from 'react-hook-form';

type Props = {
  readonly control: Control<CreateRecipeValues>;
  readonly errors: FieldErrors<CreateRecipeValues>;
};

type SelectFieldName =
  | 'settings.activeDLighting'
  | 'settings.highIsoNoiseReduction';

type SelectOption = { readonly value: string; readonly label: string };

export function NikonExpeed7SettingsFields({ control, errors }: Props) {
  return (
    <VStack space="lg">
      <VStack space="xs">
        <Heading size="md" className="text-foreground">
          EXPEED 7 shooting settings
        </Heading>
        <Text size="sm" className="text-muted-foreground">
          Additional settings used by Nikon Imaging Recipes.
        </Text>
      </VStack>

      <SettingsSelect
        control={control}
        name="settings.activeDLighting"
        label="Active D-Lighting"
        options={activeDLightingOptions}
      />
      <SettingsSelect
        control={control}
        name="settings.highIsoNoiseReduction"
        label="High ISO noise reduction"
        options={highIsoNoiseReductionOptions}
      />

      <FormControl>
        <FormControlLabel>
          <FormControlLabelText>Grain strength</FormControlLabelText>
        </FormControlLabel>
        <Controller
          control={control}
          name="settings.grainStrength"
          render={({ field: { onChange, value } }) => (
            <OptionChips
              accessibilityLabel="Grain strength"
              options={grainStrengthOptions}
              value={value?.toString() ?? ''}
              onChange={(nextValue) => onChange(Number(nextValue))}
            />
          )}
        />
      </FormControl>

      <FormControl>
        <FormControlLabel>
          <FormControlLabelText>Grain size</FormControlLabelText>
        </FormControlLabel>
        <Controller
          control={control}
          name="settings.grainSize"
          render={({ field: { onChange, value } }) => (
            <OptionChips
              accessibilityLabel="Grain size"
              options={grainSizeOptions}
              value={value ?? ''}
              onChange={onChange}
            />
          )}
        />
      </FormControl>

      <FormControl isInvalid={Boolean(errors.settings?.autoIsoMaximum)}>
        <FormControlLabel>
          <FormControlLabelText>Auto ISO maximum</FormControlLabelText>
        </FormControlLabel>
        <Controller
          control={control}
          name="settings.autoIsoMaximum"
          render={({ field: { onBlur, onChange, value } }) => (
            <Input className="h-11" isInvalid={Boolean(errors.settings?.autoIsoMaximum)}>
              <InputField
                accessibilityLabel="Auto ISO maximum"
                keyboardType="number-pad"
                maxLength={6}
                onBlur={onBlur}
                onChangeText={(text) => onChange(text ? Number(text) : null)}
                placeholder="e.g. 6400"
                value={value?.toString() ?? ''}
              />
            </Input>
          )}
        />
        {errors.settings?.autoIsoMaximum ? (
          <FormControlError>
            <FormControlErrorText>
              {errors.settings.autoIsoMaximum.message}
            </FormControlErrorText>
          </FormControlError>
        ) : null}
      </FormControl>
    </VStack>
  );
}

function SettingsSelect({
  control,
  name,
  label,
  options,
}: {
  readonly control: Control<CreateRecipeValues>;
  readonly name: SelectFieldName;
  readonly label: string;
  readonly options: readonly SelectOption[];
}) {
  return (
    <FormControl>
      <FormControlLabel>
        <FormControlLabelText>{label}</FormControlLabelText>
      </FormControlLabel>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value } }) => (
          <Select
            selectedValue={value ?? ''}
            initialLabel={options.find((option) => option.value === value)?.label}
            onValueChange={onChange}
          >
            <SelectTrigger size="lg" className="pl-3" accessibilityLabel={label}>
              <SelectInput className="flex-1 px-0 text-sm" placeholder="Not set" />
              <SelectIcon className="mr-3" as={ChevronDownIcon} />
            </SelectTrigger>
            <SelectPortal>
              <SelectBackdrop />
              <SelectContent>
                <SelectDragIndicatorWrapper>
                  <SelectDragIndicator />
                </SelectDragIndicatorWrapper>
                {options.map((option) => (
                  <SelectItem key={option.value} label={option.label} value={option.value} />
                ))}
              </SelectContent>
            </SelectPortal>
          </Select>
        )}
      />
    </FormControl>
  );
}
