import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  ActionsheetIcon,
  ActionsheetItem,
  ActionsheetItemText,
  ActionsheetScrollView,
} from '@/components/ui/actionsheet';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
} from '@/components/ui/form-control';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { CheckIcon, ChevronDownIcon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import type { CollectionSummary } from '@/src/features/collections/collection-types';
import { useCallback, useMemo, useState } from 'react';

type RecipeCollectionsFieldProps = {
  readonly collections: readonly CollectionSummary[];
  readonly selectedIds: readonly string[];
  readonly isLoading: boolean;
  readonly error?: string;
  readonly onChange: (collectionIds: string[]) => void;
};

export function RecipeCollectionsField({
  collections,
  selectedIds,
  isLoading,
  error,
  onChange,
}: RecipeCollectionsFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectedNames = useMemo(
    () => collections.filter((item) => selectedIdSet.has(item.id)),
    [collections, selectedIdSet]
  );
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(
    (collectionId: string) => {
      onChange(
        selectedIdSet.has(collectionId)
          ? selectedIds.filter((id) => id !== collectionId)
          : [...selectedIds, collectionId]
      );
    },
    [onChange, selectedIdSet, selectedIds]
  );

  const summary = isLoading
    ? 'Loading collections…'
    : selectedNames.length === 0
      ? 'Choose collections'
      : selectedNames.length === 1
        ? selectedNames[0].name
        : `${selectedNames.length} collections selected`;

  return (
    <FormControl>
      <FormControlLabel>
        <FormControlLabelText>Collections</FormControlLabelText>
      </FormControlLabel>
      <Button
        size="lg"
        variant="outline"
        className="h-11 justify-between px-3"
        accessibilityLabel="Choose collections"
        isDisabled={isLoading || Boolean(error) || collections.length === 0}
        onPress={open}
      >
        <ButtonText className="flex-1 text-left" numberOfLines={1}>
          {summary}
        </ButtonText>
        <ButtonIcon as={ChevronDownIcon} />
      </Button>
      {error ? (
        <Text size="sm" className="mt-2 text-destructive">
          {error}
        </Text>
      ) : collections.length === 0 && !isLoading ? (
        <Text size="sm" className="mt-2 text-muted-foreground">
          Create a collection from the Collections tab first.
        </Text>
      ) : null}

      <Actionsheet isOpen={isOpen} onClose={close}>
        <ActionsheetBackdrop />
        <ActionsheetContent>
          <ActionsheetDragIndicatorWrapper>
            <ActionsheetDragIndicator />
          </ActionsheetDragIndicatorWrapper>
          <HStack className="w-full items-center justify-between px-3 pb-3 pt-2">
            <VStack space="xs">
              <Heading size="xl" className="text-foreground">
                Collections
              </Heading>
              <Text size="sm" className="text-muted-foreground">
                Choose one or more.
              </Text>
            </VStack>
            <Button variant="default" onPress={close}>
              <ButtonText>Done</ButtonText>
            </Button>
          </HStack>
          <ActionsheetScrollView>
            {collections.map((collection) => {
              const isSelected = selectedIdSet.has(collection.id);

              return (
                <ActionsheetItem
                  key={collection.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isSelected }}
                  onPress={() => toggle(collection.id)}
                >
                  <ActionsheetItemText className="flex-1 text-base">
                    {collection.name}
                  </ActionsheetItemText>
                  {isSelected ? <ActionsheetIcon as={CheckIcon} /> : null}
                </ActionsheetItem>
              );
            })}
          </ActionsheetScrollView>
        </ActionsheetContent>
      </Actionsheet>
    </FormControl>
  );
}
