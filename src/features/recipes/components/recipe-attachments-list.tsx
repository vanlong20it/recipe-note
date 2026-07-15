import { Box } from '@/components/ui/box';
import { Button, ButtonIcon } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { DownloadIcon, Icon, PaperclipIcon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { formatFileSize } from '@/src/features/recipes/attachments/format-file-size';
import { shareRecipeAttachment } from '@/src/features/recipes/attachments/recipe-attachment-files';
import type { RecipeAttachment } from '@/src/features/recipes/recipe-types';
import { useCallback, useState } from 'react';

type RecipeAttachmentsListProps = {
  readonly attachments: readonly RecipeAttachment[];
};

export function RecipeAttachmentsList({
  attachments,
}: RecipeAttachmentsListProps) {
  const [sharingId, setSharingId] = useState<string>();
  const [error, setError] = useState<string>();

  const shareAttachment = useCallback(async (attachment: RecipeAttachment) => {
    setError(undefined);
    setSharingId(attachment.id);

    try {
      await shareRecipeAttachment(attachment);
    } catch (shareError) {
      setError(
        shareError instanceof Error
          ? shareError.message
          : 'Could not share this file.'
      );
    } finally {
      setSharingId(undefined);
    }
  }, []);

  return (
    <VStack space="md">
      <Heading size="xl" className="text-foreground">
        Recipe files
      </Heading>
      <VStack className="overflow-hidden rounded-3xl border border-border bg-card">
        {attachments.map((attachment, index) => (
          <HStack
            key={attachment.id}
            className={`min-h-16 items-center px-4 py-3 ${
              index < attachments.length - 1 ? 'border-b border-border' : ''
            }`}
            space="md"
          >
            <Box className="size-11 items-center justify-center rounded-xl bg-muted">
              <Icon as={PaperclipIcon} size="md" className="text-foreground" />
            </Box>
            <VStack className="flex-1" space="xs">
              <Text bold isTruncated className="text-foreground">
                {attachment.name}
              </Text>
              <Text size="xs" className="text-muted-foreground">
                {formatFileSize(attachment.size)}
              </Text>
            </VStack>
            <Button
              size="icon"
              variant="ghost"
              className="size-11 rounded-full"
              accessibilityLabel={`Save or share ${attachment.name}`}
              isDisabled={Boolean(sharingId)}
              onPress={() => shareAttachment(attachment)}
            >
              <ButtonIcon as={DownloadIcon} />
            </Button>
          </HStack>
        ))}
      </VStack>
      {error ? (
        <Text size="sm" className="text-destructive">
          {error}
        </Text>
      ) : null}
    </VStack>
  );
}
