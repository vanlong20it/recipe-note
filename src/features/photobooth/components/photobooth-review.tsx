import { Box } from '@/components/ui/box';
import { Button, ButtonText } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { Input, InputField } from '@/components/ui/input';
import { Pressable } from '@/components/ui/pressable';
import { ScrollView } from '@/components/ui/scroll-view';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { PhotoboothFilteredImage } from '@/src/features/photobooth/components/photobooth-filtered-image';
import { PhotoboothExportSheet } from '@/src/features/photobooth/components/photobooth-export-sheet';
import { PhotoboothSlotEditor } from '@/src/features/photobooth/components/photobooth-slot-editor';
import type {
  PhotoboothFilter,
  PhotoboothExportRequest,
  PhotoboothSession,
  PhotoboothSticker,
} from '@/src/features/photobooth/types/photobooth';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

type PhotoboothReviewProps = {
  session: PhotoboothSession;
  filters: PhotoboothFilter[];
  isExporting: boolean;
  message?: string;
  onChange: (session: PhotoboothSession) => void;
  onRetake: (index: number) => void;
  onReplace: (index: number) => void;
  onMove: (index: number, direction: -1 | 1) => void;
  onExport: (
    options: Omit<PhotoboothExportRequest, 'session' | 'onProgress'>,
  ) => void;
  onNewSession: () => void;
};

const frameColors: ReadonlyArray<{
  value: string;
  label: string;
  preview?: string;
}> = [
  { value: '#FFFFFF', label: 'White' },
  { value: '#111111', label: 'Black' },
  { value: '#F2E7D5', label: 'Cream' },
  { value: '#DCE8E3', label: 'Sage' },
  { value: '#E8DDE8', label: 'Lilac' },
  { value: '#00000000', label: 'Transparent', preview: '#CBD5E1' },
];
const stickers: Array<{ value: PhotoboothSticker; label: string }> = [
  { value: 'none', label: 'None' },
  { value: 'heart', label: 'Heart' },
  { value: 'star', label: 'Star' },
];

export function PhotoboothReview(props: PhotoboothReviewProps) {
  const [selectedIndex, setSelectedIndex] = useState<number>();
  const [isExportOpen, setIsExportOpen] = useState(false);

  if (selectedIndex !== undefined) {
    const slot = props.session.layout.slots[selectedIndex];
    const photo = props.session.photos[selectedIndex];
    const edit = props.session.slotEdits[selectedIndex];
    if (slot && photo && edit) {
      const slotAspectRatio =
        (props.session.layout.aspectRatio * slot.frame.width) / slot.frame.height;
      return (
        <PhotoboothSlotEditor
          key={photo.id}
          index={selectedIndex}
          slotAspectRatio={slotAspectRatio}
          photo={photo}
          edit={edit}
          globalFilter={props.session.filter}
          filters={props.filters}
          canMoveLeft={selectedIndex > 0}
          canMoveRight={selectedIndex < props.session.photos.length - 1}
          onChange={(nextEdit) => {
            const slotEdits = [...props.session.slotEdits];
            slotEdits[selectedIndex] = nextEdit;
            props.onChange({ ...props.session, slotEdits });
          }}
          onMove={(direction) => {
            props.onMove(selectedIndex, direction);
            setSelectedIndex(selectedIndex + direction);
          }}
          onReplace={() => props.onReplace(selectedIndex)}
          onRetake={() => props.onRetake(selectedIndex)}
          onDone={() => setSelectedIndex(undefined)}
        />
      );
    }
  }

  const previewWidth = 300;
  const width = Math.min(previewWidth, 500 * props.session.layout.aspectRatio);
  const height = width / props.session.layout.aspectRatio;

  return (
    <>
      <ScrollView
        className="flex-1"
        contentContainerClassName="items-center px-5 pb-10"
        showsVerticalScrollIndicator={false}
      >
      <VStack className="w-full items-center" space="lg">
        <VStack className="items-center" space="xs">
          <Heading size="2xl">Edit your strip</Heading>
          <Text size="sm" className="text-center text-muted-foreground">
            Tap a photo to crop, rotate, flip, replace, or apply its own filter.
          </Text>
        </VStack>

        <View style={[styles.strip, { width, height, backgroundColor: props.session.backgroundColor }]}>
          {props.session.layout.slots.map((slot, index) => {
            const photo = props.session.photos[index];
            const edit = props.session.slotEdits[index];
            const filter = edit?.filter ?? props.session.filter;
            return (
              <Pressable
                key={slot.id}
                style={{
                  position: 'absolute',
                  left: `${slot.frame.x * 100}%`,
                  top: `${slot.frame.y * 100}%`,
                  width: `${slot.frame.width * 100}%`,
                  height: `${slot.frame.height * 100}%`,
                  borderRadius: slot.borderRadius * width,
                  overflow: 'hidden',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.7)',
                }}
                accessibilityRole="button"
                accessibilityLabel={`Edit photo ${index + 1}`}
                onPress={() => setSelectedIndex(index)}
              >
                {photo && edit ? (
                  <PhotoboothFilteredImage
                    uri={photo.thumbnailUri}
                    width={photo.width}
                    height={photo.height}
                    adjustments={filter.adjustments}
                    edit={edit}
                  />
                ) : (
                  <Box className="flex-1 items-center justify-center bg-muted">
                    <Text>{index + 1}</Text>
                  </Box>
                )}
              </Pressable>
            );
          })}
          <StripDecorations session={props.session} width={width} height={height} />
        </View>

        <VStack className="w-full" space="sm">
          <Heading size="md">Filter all photos</Heading>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <HStack space="sm">
              {props.filters.map((filter) => (
                <Button
                  key={filter.id}
                  size="sm"
                  variant={props.session.filter.id === filter.id ? 'default' : 'outline'}
                  onPress={() => props.onChange({ ...props.session, filter })}
                >
                  <ButtonText>{filter.name}</ButtonText>
                </Button>
              ))}
            </HStack>
          </ScrollView>
        </VStack>

        <VStack className="w-full" space="sm">
          <Heading size="md">Frame</Heading>
          <HStack space="sm">
            {frameColors.map((color) => (
              <Pressable
                key={color.value}
                style={[styles.color, { backgroundColor: color.preview ?? color.value }]}
                className={props.session.backgroundColor === color.value ? 'border-2 border-primary' : 'border border-border'}
                accessibilityRole="button"
                accessibilityLabel={`Use ${color.label.toLowerCase()} frame`}
                accessibilityState={{ selected: props.session.backgroundColor === color.value }}
                onPress={() => props.onChange({ ...props.session, backgroundColor: color.value })}
              />
            ))}
          </HStack>
        </VStack>

        <VStack className="w-full" space="sm">
          <Heading size="md">Caption</Heading>
          <Input className="min-h-12">
            <InputField
              value={props.session.caption}
              maxLength={40}
              placeholder="Add a short message"
              returnKeyType="done"
              onChangeText={(caption) => props.onChange({ ...props.session, caption })}
            />
          </Input>
          <HStack className="min-h-12 items-center justify-between">
            <Text>Show capture date</Text>
            <Switch
              value={props.session.showDate}
              accessibilityLabel="Show capture date"
              onValueChange={(showDate) => props.onChange({ ...props.session, showDate })}
            />
          </HStack>
        </VStack>

        <VStack className="w-full" space="sm">
          <Heading size="md">Sticker</Heading>
          <HStack space="sm">
            {stickers.map((sticker) => (
              <Button
                key={sticker.value}
                size="sm"
                variant={props.session.sticker === sticker.value ? 'default' : 'outline'}
                onPress={() => props.onChange({ ...props.session, sticker: sticker.value })}
              >
                <ButtonText>{sticker.label}</ButtonText>
              </Button>
            ))}
          </HStack>
        </VStack>

        {props.message ? <Text className="text-center text-muted-foreground">{props.message}</Text> : null}

        <Button className="w-full" size="lg" isDisabled={props.isExporting} onPress={() => setIsExportOpen(true)}>
          <ButtonText>{props.isExporting ? 'Exporting…' : 'Export'}</ButtonText>
        </Button>
        <Button variant="ghost" isDisabled={props.isExporting} onPress={props.onNewSession}>
          <ButtonText>New session</ButtonText>
        </Button>
      </VStack>
      </ScrollView>
      <PhotoboothExportSheet
        isOpen={isExportOpen}
        isExporting={props.isExporting}
        layoutAspectRatio={props.session.layout.aspectRatio}
        onClose={() => setIsExportOpen(false)}
        onExport={(options) => {
          setIsExportOpen(false);
          props.onExport(options);
        }}
      />
    </>
  );
}

function StripDecorations(props: { session: PhotoboothSession; width: number; height: number }) {
  const textColor = props.session.backgroundColor === '#111111' ? '#FFFFFF' : '#111111';
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {props.session.sticker !== 'none' ? (
        <Text style={[styles.sticker, { color: textColor, fontSize: props.width * 0.08 }]}>
          {props.session.sticker === 'heart' ? '♥' : '★'}
        </Text>
      ) : null}
      <View style={[styles.copy, { width: props.width, bottom: props.height * 0.018 }]}>
        {props.session.caption ? (
          <Text numberOfLines={1} style={{ color: textColor, fontSize: props.width * 0.035 }}>
            {props.session.caption}
          </Text>
        ) : null}
        {props.session.showDate ? (
          <Text style={{ color: textColor, fontSize: props.width * 0.025 }}>{props.session.dateText}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { maxHeight: 500, overflow: 'hidden', borderRadius: 20 },
  color: { width: 44, height: 44, borderRadius: 22 },
  sticker: { position: 'absolute', right: '4%', top: '2%' },
  copy: { position: 'absolute', alignItems: 'center' },
});
