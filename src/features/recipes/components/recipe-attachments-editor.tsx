import { Box } from '@/components/ui/box';
import { Button, ButtonIcon, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Icon, PaperclipIcon, TrashIcon } from '@/components/ui/icon';
import { Pressable } from '@/components/ui/pressable';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { formatFileSize } from '@/src/features/recipes/attachments/format-file-size';
import type { RecipeAttachment } from '@/src/features/recipes/recipe-types';
import { memo } from 'react';

type RecipeAttachmentsEditorProps = {
  readonly attachments: readonly RecipeAttachment[];
  readonly isPicking: boolean;
  readonly error?: string;
  readonly onAdd: () => void;
  readonly onRemove: (attachmentId: string) => void;
};

export function RecipeAttachmentsEditor({
  attachments,
  isPicking,
  error,
  onAdd,
  onRemove,
}: RecipeAttachmentsEditorProps) {
  return (
    <VStack space="md">
      <HStack className="items-center justify-between" space="md">
        <VStack className="flex-1" space="xs">
          <Heading size="xl" className="text-foreground">
            Recipe files
          </Heading>
          <Text size="sm" className="text-muted-foreground">
            {attachments.length > 0
              ? `${attachments.length} ${attachments.length === 1 ? 'file' : 'files'} attached`
              : 'Attach camera files or documents of any type.'}
          </Text>
        </VStack>
        {attachments.length > 0 ? (
          <Button
            size="sm"
            variant="outline"
            isDisabled={isPicking}
            onPress={onAdd}
          >
            <ButtonIcon as={PaperclipIcon} />
            <ButtonText>{isPicking ? 'Adding…' : 'Add files'}</ButtonText>
          </Button>
        ) : null}
      </HStack>

      {attachments.length > 0 ? (
        <VStack space="sm">
          {attachments.map((attachment) => (
            <AttachmentRow
              key={attachment.id}
              attachment={attachment}
              onRemove={onRemove}
            />
          ))}
        </VStack>
      ) : (
        <Pressable
          className="rounded-3xl border border-border bg-card p-5 data-[active=true]:bg-muted"
          accessibilityLabel="Add recipe files"
          accessibilityRole="button"
          disabled={isPicking}
          onPress={onAdd}
        >
          <HStack className="items-center" space="md">
            <Box className="size-14 items-center justify-center rounded-2xl bg-primary/10">
              <Icon as={PaperclipIcon} size="xl" className="text-primary" />
            </Box>
            <VStack className="flex-1" space="xs">
              <Text bold className="text-foreground">
                {isPicking ? 'Opening file picker…' : 'Choose files'}
              </Text>
              <Text size="sm" className="text-muted-foreground">
                Select one or several files. All extensions are supported.
              </Text>
            </VStack>
          </HStack>
        </Pressable>
      )}

      {error ? (
        <Text size="sm" className="text-destructive">
          {error}
        </Text>
      ) : null}
    </VStack>
  );
}

type AttachmentRowProps = {
  readonly attachment: RecipeAttachment;
  readonly onRemove: (attachmentId: string) => void;
};

const AttachmentRow = memo(function AttachmentRow({
  attachment,
  onRemove,
}: AttachmentRowProps) {
  return (
    <HStack
      className="min-h-16 items-center rounded-2xl border border-border bg-card px-4 py-3"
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
        accessibilityLabel={`Remove ${attachment.name}`}
        onPress={() => onRemove(attachment.id)}
      >
        <ButtonIcon as={TrashIcon} className="text-destructive" />
      </Button>
    </HStack>
  );
});
