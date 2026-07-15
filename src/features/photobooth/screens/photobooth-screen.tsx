import { Button, ButtonIcon } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { HStack } from '@/components/ui/hstack';
import { ArrowLeftIcon } from '@/components/ui/icon';
import { SafeAreaView } from '@/components/ui/safe-area-view';
import { VStack } from '@/components/ui/vstack';
import { createDefaultImageAdjustments } from '@/src/features/editor/types/editor-document';
import { useFilterPresets } from '@/src/features/editor/hooks/use-filter-presets';
import { PhotoboothCamera } from '@/src/features/photobooth/camera/photobooth-camera';
import { PhotoboothReview } from '@/src/features/photobooth/components/photobooth-review';
import { PhotoboothSetup } from '@/src/features/photobooth/components/photobooth-setup';
import { PHOTOBOOTH_LAYOUTS } from '@/src/features/photobooth/layouts/photobooth-layouts';
import {
  createDefaultPhotoboothSlotEdit,
  createPhotoboothSlotEdits,
  reorderAt,
} from '@/src/features/photobooth/engine/photobooth-slot-transform';
import { exportPhotobooth } from '@/src/features/photobooth/services/photobooth-export';
import {
  createPhotoboothSessionId,
  deletePhotoboothPhoto,
  pickPhotoboothPhoto,
} from '@/src/features/photobooth/services/photobooth-files';
import type {
  PhotoboothFilter,
  PhotoboothExportRequest,
  PhotoboothLayout,
  PhotoboothPhoto,
  PhotoboothSession,
  PhotoboothSlotEdit,
  PhotoboothSticker,
} from '@/src/features/photobooth/types/photobooth';
import type { BeautyPreset } from '@/src/features/face-effects/types/beauty-filter';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

type ScreenPhase = 'setup' | 'camera' | 'review';

const naturalFilter: PhotoboothFilter = {
  id: 'natural',
  name: 'Natural',
  adjustments: createDefaultImageAdjustments(),
};

const builtInFilters: PhotoboothFilter[] = [
  naturalFilter,
  {
    id: 'soft-warm',
    name: 'Soft Warm',
    adjustments: {
      ...createDefaultImageAdjustments(),
      temperature: 20,
      saturation: -5,
      fade: 8,
    },
  },
  {
    id: 'mono',
    name: 'Mono',
    adjustments: {
      ...createDefaultImageAdjustments(),
      contrast: 15,
      saturation: -100,
    },
  },
  {
    id: 'retro-flash',
    name: 'Retro Flash',
    adjustments: {
      ...createDefaultImageAdjustments(),
      exposure: 0.2,
      contrast: 12,
      saturation: 10,
      grain: 8,
    },
  },
];

export function PhotoboothScreen() {
  const router = useRouter();
  const { presets } = useFilterPresets();
  const filters = useMemo(
    () => [
      ...builtInFilters,
      ...presets.map((preset) => ({
        id: preset.id,
        name: preset.name,
        adjustments: preset.adjustments,
      })),
    ],
    [presets],
  );
  const [phase, setPhase] = useState<ScreenPhase>('setup');
  const [sessionId, setSessionId] = useState(createPhotoboothSessionId);
  const [layout, setLayout] = useState<PhotoboothLayout>(PHOTOBOOTH_LAYOUTS[1]);
  const [filter, setFilter] = useState<PhotoboothFilter>(naturalFilter);
  const [countdown, setCountdown] = useState(3);
  const [interval, setInterval] = useState(2);
  const [photos, setPhotos] = useState<PhotoboothPhoto[]>([]);
  const [slotEdits, setSlotEdits] = useState<PhotoboothSlotEdit[]>([]);
  const [backgroundColor, setBackgroundColor] = useState('#FFFFFF');
  const [caption, setCaption] = useState('');
  const [showDate, setShowDate] = useState(false);
  const [dateText, setDateText] = useState(() => new Date().toLocaleDateString());
  const [sticker, setSticker] = useState<PhotoboothSticker>('none');
  const [beauty, setBeauty] = useState<BeautyPreset>();
  const [retakeIndex, setRetakeIndex] = useState<number>();
  const [isExporting, setIsExporting] = useState(false);
  const [message, setMessage] = useState<string>();

  const closeCamera = useCallback(() => {
    setRetakeIndex(undefined);
    setPhase(photos.length === layout.slots.length ? 'review' : 'setup');
  }, [layout.slots.length, photos.length]);

  const completeCapture = useCallback(
    (captured: PhotoboothPhoto[], selectedBeauty?: BeautyPreset) => {
      if (retakeIndex === undefined) {
        setPhotos(captured);
        setSlotEdits(createPhotoboothSlotEdits(captured.length));
      } else {
        setPhotos((current) => {
          const next = [...current];
          const previous = next[retakeIndex];
          next[retakeIndex] = captured[0];
          if (previous) deletePhotoboothPhoto(previous);
          return next;
        });
        setSlotEdits((current) => {
          const next = [...current];
          next[retakeIndex] = createDefaultPhotoboothSlotEdit();
          return next;
        });
      }
      setBeauty(selectedBeauty);
      setRetakeIndex(undefined);
      setPhase('review');
    },
    [retakeIndex],
  );

  const session = useMemo<PhotoboothSession>(
    () => ({
      id: sessionId,
      layout,
      photos,
      slotEdits,
      filter,
      backgroundColor,
      caption,
      showDate,
      dateText,
      sticker,
      beauty,
    }),
    [backgroundColor, beauty, caption, dateText, filter, layout, photos, sessionId, showDate, slotEdits, sticker],
  );

  const changeSession = useCallback((next: PhotoboothSession) => {
    setPhotos(next.photos);
    setSlotEdits(next.slotEdits);
    setFilter(next.filter);
    setBackgroundColor(next.backgroundColor);
    setCaption(next.caption);
    setShowDate(next.showDate);
    setDateText(next.dateText);
    setSticker(next.sticker);
    setBeauty(next.beauty);
  }, []);

  const exportStrip = useCallback(
    async (
      options: Omit<PhotoboothExportRequest, 'session' | 'onProgress'>,
    ) => {
      setIsExporting(true);
      setMessage('Preparing export…');
      try {
        const files = await exportPhotobooth({
          ...options,
          session,
          onProgress: (completed, total) => {
            setMessage(`Exporting ${completed} of ${total}…`);
          },
        });
        setMessage(
          options.destination === 'gallery'
            ? `Saved ${files.length} ${files.length === 1 ? 'file' : 'files'} to your gallery.`
            : 'Share sheet opened.',
        );
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Could not export the strip.');
      } finally {
        setIsExporting(false);
      }
    },
    [session],
  );

  const replacePhoto = useCallback(async (index: number) => {
    setMessage(undefined);
    try {
      const replacement = await pickPhotoboothPhoto(sessionId);
      if (!replacement) return;
      setPhotos((current) => {
        const next = [...current];
        const previous = next[index];
        next[index] = replacement;
        if (previous) deletePhotoboothPhoto(previous);
        return next;
      });
      setSlotEdits((current) => {
        const next = [...current];
        next[index] = createDefaultPhotoboothSlotEdit();
        return next;
      });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not add this photo.');
    }
  }, [sessionId]);

  const movePhoto = useCallback((index: number, direction: -1 | 1) => {
    const destination = index + direction;
    setPhotos((current) => reorderAt(current, index, destination));
    setSlotEdits((current) => reorderAt(current, index, destination));
  }, []);

  const newSession = useCallback(() => {
    setSessionId(createPhotoboothSessionId());
    setPhotos([]);
    setSlotEdits([]);
    setBackgroundColor('#FFFFFF');
    setCaption('');
    setShowDate(false);
    setDateText(new Date().toLocaleDateString());
    setSticker('none');
    setBeauty(undefined);
    setMessage(undefined);
    setPhase('setup');
  }, []);

  if (phase === 'camera') {
    return (
      <SafeAreaView className="flex-1 bg-black">
        <PhotoboothCamera
          sessionId={sessionId}
          layout={layout}
          countdown={countdown}
          interval={interval}
          retakeIndex={retakeIndex}
          initialBeauty={beauty}
          onBack={closeCamera}
          onComplete={completeCapture}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <VStack className="flex-1">
        <HStack className="items-center px-4 py-3" space="sm">
          <Button
            size="icon"
            variant="ghost"
            className="min-h-11 min-w-11 rounded-full"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
          >
            <ButtonIcon as={ArrowLeftIcon} />
          </Button>
          <Heading size="lg">Photobooth</Heading>
        </HStack>

        {phase === 'setup' ? (
          <PhotoboothSetup
            layout={layout}
            filter={filter}
            filters={filters}
            countdown={countdown}
            interval={interval}
            onLayoutChange={(next) => {
              setLayout(next);
              setPhotos([]);
              setSlotEdits([]);
            }}
            onFilterChange={setFilter}
            onCountdownChange={setCountdown}
            onIntervalChange={setInterval}
            onStart={() => setPhase('camera')}
          />
        ) : (
          <PhotoboothReview
            session={session}
            filters={filters}
            isExporting={isExporting}
            message={message}
            onChange={changeSession}
            onRetake={(index) => {
              setRetakeIndex(index);
              setPhase('camera');
            }}
            onReplace={replacePhoto}
            onMove={movePhoto}
            onExport={exportStrip}
            onNewSession={newSession}
          />
        )}
      </VStack>
    </SafeAreaView>
  );
}
