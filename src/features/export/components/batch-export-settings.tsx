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
import { socialExportPresets } from '@/src/features/export/presets/social-export-presets';
import type { ExportQueueErrorPolicy } from '@/src/features/export/types/export-queue';
import type { ImageExportDestination } from '@/src/features/export/types/image-export';
import type { BatchNamingMode } from '@/src/features/export/utils/export-queue-utils';
import type { ReactNode } from 'react';

export type BatchCropMode =
  | 'crop-to-fill'
  | 'fit-with-border'
  | 'keep-original';

type BatchExportSettingsProps = {
  presetId: string;
  cropMode: BatchCropMode;
  destination: ImageExportDestination;
  errorPolicy: ExportQueueErrorPolicy;
  namingMode: BatchNamingMode;
  customName: string;
  isDisabled: boolean;
  onPresetChange: (value: string) => void;
  onCropModeChange: (value: BatchCropMode) => void;
  onDestinationChange: (value: ImageExportDestination) => void;
  onErrorPolicyChange: (value: ExportQueueErrorPolicy) => void;
  onNamingModeChange: (value: BatchNamingMode) => void;
  onCustomNameChange: (value: string) => void;
};

const cropOptions = [
  { value: 'crop-to-fill', label: 'Crop to fill' },
  { value: 'fit-with-border', label: 'Fit with border' },
  { value: 'keep-original', label: 'Keep original' },
] as const;
const destinationOptions = [
  { value: 'gallery', label: 'Gallery' },
  { value: 'app-storage', label: 'In app' },
] as const;
const errorPolicyOptions = [
  { value: 'skip', label: 'Skip failed' },
  { value: 'stop', label: 'Stop queue' },
] as const;
const namingLabels: Record<BatchNamingMode, string> = {
  original: 'Original filename',
  suffix: 'Filename + suffix',
  'prefix-sequence': 'Prefix + sequence',
  'date-sequence': 'Date + sequence',
};

export function BatchExportSettings({
  presetId,
  cropMode,
  destination,
  errorPolicy,
  namingMode,
  customName,
  isDisabled,
  onPresetChange,
  onCropModeChange,
  onDestinationChange,
  onErrorPolicyChange,
  onNamingModeChange,
  onCustomNameChange,
}: BatchExportSettingsProps) {
  const selectedPreset = socialExportPresets.find((item) => item.id === presetId);

  return (
    <VStack
      space="lg"
      className={isDisabled ? 'opacity-50' : undefined}
      pointerEvents={isDisabled ? 'none' : 'auto'}
    >
      <Setting label="Preset">
        <Select
          selectedValue={presetId}
          initialLabel={
            selectedPreset
              ? `${selectedPreset.platform === 'instagram' ? 'Instagram' : 'Facebook'} · ${selectedPreset.label}`
              : undefined
          }
          isDisabled={isDisabled}
          onValueChange={onPresetChange}
        >
          <SelectTrigger size="lg" className="pl-3">
            <SelectInput className="flex-1 px-0 text-sm" />
            <SelectIcon className="mr-3" as={ChevronDownIcon} />
          </SelectTrigger>
          <SelectPortal>
            <SelectBackdrop />
            <SelectContent>
              <SelectDragIndicatorWrapper>
                <SelectDragIndicator />
              </SelectDragIndicatorWrapper>
              {socialExportPresets.map((preset) => (
                <SelectItem
                  key={preset.id}
                  label={`${preset.platform === 'instagram' ? 'Instagram' : 'Facebook'} · ${preset.label}`}
                  value={preset.id}
                />
              ))}
            </SelectContent>
          </SelectPortal>
        </Select>
      </Setting>

      <Setting label="Crop mode">
        <OptionChips
          accessibilityLabel="Batch crop mode"
          options={cropOptions}
          value={cropMode}
          onChange={(value) => onCropModeChange(value as BatchCropMode)}
        />
      </Setting>
      <Setting label="Destination">
        <OptionChips
          accessibilityLabel="Batch export destination"
          options={destinationOptions}
          value={destination}
          onChange={(value) =>
            onDestinationChange(value as ImageExportDestination)
          }
        />
      </Setting>
      <Setting label="On error">
        <OptionChips
          accessibilityLabel="Batch failure behavior"
          options={errorPolicyOptions}
          value={errorPolicy}
          onChange={(value) =>
            onErrorPolicyChange(value as ExportQueueErrorPolicy)
          }
        />
      </Setting>
      <Setting label="Filename">
        <Select
          selectedValue={namingMode}
          initialLabel={namingLabels[namingMode]}
          isDisabled={isDisabled}
          onValueChange={(value) => onNamingModeChange(value as BatchNamingMode)}
        >
          <SelectTrigger size="lg" className="pl-3">
            <SelectInput className="flex-1 px-0 text-sm" />
            <SelectIcon className="mr-3" as={ChevronDownIcon} />
          </SelectTrigger>
          <SelectPortal>
            <SelectBackdrop />
            <SelectContent>
              <SelectDragIndicatorWrapper>
                <SelectDragIndicator />
              </SelectDragIndicatorWrapper>
              {Object.entries(namingLabels).map(([value, label]) => (
                <SelectItem key={value} label={label} value={value} />
              ))}
            </SelectContent>
          </SelectPortal>
        </Select>
        {namingMode === 'suffix' || namingMode === 'prefix-sequence' ? (
          <Input className="h-11">
            <InputField
              accessibilityLabel={
                namingMode === 'suffix' ? 'Filename suffix' : 'Filename prefix'
              }
              autoCapitalize="none"
              placeholder={namingMode === 'suffix' ? '_instagram' : 'photo'}
              value={customName}
              onChangeText={onCustomNameChange}
            />
          </Input>
        ) : null}
      </Setting>
    </VStack>
  );
}

function Setting({ label, children }: { label: string; children: ReactNode }) {
  return (
    <VStack space="sm">
      <Text bold className="text-foreground">
        {label}
      </Text>
      {children}
    </VStack>
  );
}
