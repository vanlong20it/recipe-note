import {
  Button,
  ButtonIcon,
  ButtonText,
} from '@/components/ui/button';
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from '@/components/ui/form-control';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ChevronDownIcon } from '@/components/ui/icon';
import { Input, InputField } from '@/components/ui/input';
import { Menu, MenuItem, MenuItemLabel } from '@/components/ui/menu';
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
import { SignedStepper } from '@/src/features/recipes/components/signed-stepper';
import { NikonExpeed7SettingsFields } from '@/src/features/recipes/components/nikon-expeed7-settings-fields';
import type { CreateRecipeValues } from '@/src/features/recipes/recipe-schema';
import {
  exposureCompensationOptions,
  pictureControlOptions,
  presetSlotOptions,
  whiteBalanceOptions,
  supportsExpeed7RecipeSettings,
} from '@/src/features/recipes/settings/nikon-profile';
import {
  Controller,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormSetValue,
} from 'react-hook-form';

type NikonSettingsFieldsProps = {
  readonly control: Control<CreateRecipeValues>;
  readonly errors: FieldErrors<CreateRecipeValues>;
  readonly setValue: UseFormSetValue<CreateRecipeValues>;
};

export function NikonSettingsFields({
  control,
  errors,
  setValue,
}: NikonSettingsFieldsProps) {
  const pictureControl = useWatch({
    control,
    name: 'settings.pictureControl',
  });
  const cameraModelId = useWatch({
    control,
    name: 'cameraModelId',
  });
  const whiteBalance = useWatch({
    control,
    name: 'settings.whiteBalance',
  });
  const isMonochrome = [
    'monochrome',
    'flat-monochrome',
    'deep-tone-monochrome',
  ].includes(pictureControl);

  return (
    <VStack space="xl">
      <VStack space="xs">
        <Heading size="xl" className="text-foreground">
          Color recipe
        </Heading>
        <Text size="sm" className="text-muted-foreground">
          Values match the Nikon shooting menu.
        </Text>
      </VStack>

      <FormControl isRequired>
        <FormControlLabel>
          <FormControlLabelText>Picture Control</FormControlLabelText>
        </FormControlLabel>
        <Controller
          control={control}
          name="settings.pictureControl"
          render={({ field: { onChange, value } }) => (
            <Select
              selectedValue={value}
              initialLabel={
                pictureControlOptions.find((option) => option.value === value)
                  ?.label
              }
              onValueChange={onChange}
            >
              <SelectTrigger
                size="lg"
                className="pl-3"
                accessibilityLabel="Picture Control"
              >
                <SelectInput
                  className="flex-1 px-0 text-sm"
                  placeholder="Choose Picture Control"
                />
                <SelectIcon className="mr-3" as={ChevronDownIcon} />
              </SelectTrigger>
              <SelectPortal>
                <SelectBackdrop />
                <SelectContent>
                  <SelectDragIndicatorWrapper>
                    <SelectDragIndicator />
                  </SelectDragIndicatorWrapper>
                  {pictureControlOptions.map((option) => (
                    <SelectItem
                      key={option.value}
                      label={option.label}
                      value={option.value}
                    />
                  ))}
                </SelectContent>
              </SelectPortal>
            </Select>
          )}
        />
      </FormControl>

      {pictureControl !== 'custom' ? (
        <VStack space="lg">
          <VStack space="xs">
            <Heading size="md" className="text-foreground">
              Picture Control adjustments
            </Heading>
            <Text size="sm" className="text-muted-foreground">
              Fine adjustments use the camera dial's 0.25 steps.
            </Text>
          </VStack>
          <AdjustmentField
            control={control}
            name="settings.quickSharp"
            label="Quick sharp"
            minimum={-2}
            maximum={2}
          />
          <AdjustmentField
            control={control}
            name="settings.sharpening"
            label="Sharpening"
            minimum={-3}
            maximum={9}
          />
          <AdjustmentField
            control={control}
            name="settings.midRangeSharpening"
            label="Mid-range sharpening"
            minimum={-5}
            maximum={5}
          />
          <AdjustmentField
            control={control}
            name="settings.clarity"
            label="Clarity"
            minimum={-5}
            maximum={5}
          />
          <AdjustmentField
            control={control}
            name="settings.contrast"
            label="Contrast"
            minimum={-3}
            maximum={3}
          />
          {pictureControl !== 'auto' ? (
            <AdjustmentField
              control={control}
              name="settings.brightness"
              label="Brightness"
              minimum={-1}
              maximum={1}
            />
          ) : null}
          {!isMonochrome ? (
            <AdjustmentField
              control={control}
              name="settings.saturation"
              label="Saturation"
              minimum={-3}
              maximum={3}
            />
          ) : null}
          {!isMonochrome && pictureControl !== 'auto' ? (
            <AdjustmentField
              control={control}
              name="settings.hue"
              label="Hue"
              minimum={-3}
              maximum={3}
            />
          ) : null}
        </VStack>
      ) : null}

      <FormControl isRequired>
        <FormControlLabel>
          <FormControlLabelText>White balance</FormControlLabelText>
        </FormControlLabel>
        <Controller
          control={control}
          name="settings.whiteBalance"
          render={({ field: { onChange, value } }) => (
            <OptionChips
              accessibilityLabel="White balance"
              options={whiteBalanceOptions}
              value={value}
              onChange={(nextValue) => {
                onChange(nextValue);
                if (nextValue !== 'choose-temperature') {
                  setValue('settings.colorTemperature', null);
                }
                if (nextValue !== 'preset-manual') {
                  setValue('settings.presetSlot', null);
                }
              }}
            />
          )}
        />
      </FormControl>

      {whiteBalance === 'choose-temperature' ? (
        <FormControl
          isRequired
          isInvalid={Boolean(errors.settings?.colorTemperature)}
        >
          <FormControlLabel>
            <FormControlLabelText>Color temperature (K)</FormControlLabelText>
          </FormControlLabel>
          <Controller
            control={control}
            name="settings.colorTemperature"
            render={({ field: { onBlur, onChange, value } }) => (
              <Input
                className="h-11"
                isInvalid={Boolean(errors.settings?.colorTemperature)}
              >
                <InputField
                  accessibilityLabel="Color temperature in Kelvin"
                  keyboardType="number-pad"
                  maxLength={5}
                  onBlur={onBlur}
                  onChangeText={(text) =>
                    onChange(text ? Number(text) : null)
                  }
                  placeholder="2500–10000"
                  value={value?.toString() ?? ''}
                />
              </Input>
            )}
          />
          {errors.settings?.colorTemperature ? (
            <FormControlError>
              <FormControlErrorText>
                {errors.settings.colorTemperature.message}
              </FormControlErrorText>
            </FormControlError>
          ) : null}
        </FormControl>
      ) : null}

      {whiteBalance === 'preset-manual' ? (
        <FormControl
          isRequired
          isInvalid={Boolean(errors.settings?.presetSlot)}
        >
          <FormControlLabel>
            <FormControlLabelText>Preset slot</FormControlLabelText>
          </FormControlLabel>
          <Controller
            control={control}
            name="settings.presetSlot"
            render={({ field: { onChange, value } }) => (
              <OptionChips
                accessibilityLabel="White balance preset slot"
                options={presetSlotOptions}
                value={value?.toString() ?? ''}
                onChange={(nextValue) => onChange(Number(nextValue))}
              />
            )}
          />
          {errors.settings?.presetSlot ? (
            <FormControlError>
              <FormControlErrorText>
                {errors.settings.presetSlot.message}
              </FormControlErrorText>
            </FormControlError>
          ) : null}
        </FormControl>
      ) : null}

      <VStack space="lg">
        <VStack space="xs">
          <Heading size="md" className="text-foreground">
            WB fine-tune
          </Heading>
          <Text size="sm" className="text-muted-foreground">
            Enter a value or adjust in 0.25 steps, up to six from center.
          </Text>
        </VStack>
        <Controller
          control={control}
          name="settings.wbAmberBlue"
          render={({ field: { onChange, value } }) => (
            <SignedStepper
              label="Amber / Blue"
              value={value}
              minimum={-6}
              maximum={6}
              step={0.25}
              isEditable
              positivePrefix="A"
              negativePrefix="B"
              onChange={onChange}
            />
          )}
        />
        <Controller
          control={control}
          name="settings.wbGreenMagenta"
          render={({ field: { onChange, value } }) => (
            <SignedStepper
              label="Green / Magenta"
              value={value}
              minimum={-6}
              maximum={6}
              step={0.25}
              isEditable
              positivePrefix="G"
              negativePrefix="M"
              onChange={onChange}
            />
          )}
        />
      </VStack>

      <VStack space="lg">
        <VStack space="xs">
          <Heading size="md" className="text-foreground">
            Exposure compensation
          </Heading>
          <Text size="sm" className="text-muted-foreground">
            Recommended range from −3 to +3 EV in Nikon 1/3 steps.
          </Text>
        </VStack>
        <HStack space="md">
          <ExposureCompensationField
            control={control}
            errors={errors}
            name="settings.exposureCompensationFrom"
            label="From (EV)"
          />
          <ExposureCompensationField
            control={control}
            errors={errors}
            name="settings.exposureCompensationTo"
            label="To (EV)"
          />
        </HStack>
      </VStack>

      {supportsExpeed7RecipeSettings(cameraModelId) ? (
        <NikonExpeed7SettingsFields control={control} errors={errors} />
      ) : null}
    </VStack>
  );
}

type ExposureCompensationName =
  | 'settings.exposureCompensationFrom'
  | 'settings.exposureCompensationTo';

type ExposureCompensationFieldProps = {
  readonly control: Control<CreateRecipeValues>;
  readonly errors: FieldErrors<CreateRecipeValues>;
  readonly name: ExposureCompensationName;
  readonly label: string;
};

function ExposureCompensationField({
  control,
  errors,
  name,
  label,
}: ExposureCompensationFieldProps) {
  const fieldName = name === 'settings.exposureCompensationFrom'
    ? 'exposureCompensationFrom'
    : 'exposureCompensationTo';
  const error = errors.settings?.[fieldName];

  return (
    <FormControl className="flex-1" isRequired isInvalid={Boolean(error)}>
      <FormControlLabel>
        <FormControlLabelText>{label}</FormControlLabelText>
      </FormControlLabel>
      <Controller
        control={control}
        name={name}
        render={({ field: { onChange, value } }) => (
          <Menu
            placement="bottom"
            offset={6}
            className="max-h-60 min-w-40"
            trigger={(triggerProps) => (
              <Button
                {...triggerProps}
                size="lg"
                variant="outline"
                className="h-11 w-full justify-between px-3"
                accessibilityLabel={label}
              >
                <ButtonText>
                  {exposureCompensationOptions.find(
                    (option) => option.value === String(value)
                  )?.label ?? `${value} EV`}
                </ButtonText>
                <ButtonIcon as={ChevronDownIcon} />
              </Button>
            )}
          >
            {exposureCompensationOptions.map((option) => {
              const isSelected = option.value === String(value);

              return (
                <MenuItem
                  key={option.value}
                  textValue={option.label}
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onChange(Number(option.value))}
                >
                  <MenuItemLabel
                    bold={isSelected}
                    className={isSelected ? 'text-primary' : undefined}
                  >
                    {option.label}
                  </MenuItemLabel>
                </MenuItem>
              );
            })}
          </Menu>
        )}
      />
      {error ? (
        <FormControlError>
          <FormControlErrorText>{error.message}</FormControlErrorText>
        </FormControlError>
      ) : null}
    </FormControl>
  );
}

type AdjustmentName =
  | 'settings.quickSharp'
  | 'settings.sharpening'
  | 'settings.midRangeSharpening'
  | 'settings.clarity'
  | 'settings.contrast'
  | 'settings.brightness'
  | 'settings.saturation'
  | 'settings.hue';

type AdjustmentFieldProps = {
  readonly control: Control<CreateRecipeValues>;
  readonly name: AdjustmentName;
  readonly label: string;
  readonly minimum: number;
  readonly maximum: number;
};

function AdjustmentField({
  control,
  name,
  label,
  minimum,
  maximum,
}: AdjustmentFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <SignedStepper
          label={label}
          value={value}
          minimum={minimum}
          maximum={maximum}
          step={0.25}
          positivePrefix="+"
          negativePrefix="−"
          onChange={onChange}
        />
      )}
    />
  );
}
