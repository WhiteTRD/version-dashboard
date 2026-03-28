import { z } from 'zod';

export const ARTIFACT_SAVE_ERROR_MESSAGE = 'Unable to save trade artifact. Please review block content.';
export const ARTIFACT_UPLOAD_ERROR_MESSAGE =
  'Unable to process selected images. Use files up to 3MB each and 8MB total per upload.';

const checklistItemSchema = z.object({
  id: z.string().trim().min(1),
  text: z.string(),
  checked: z.boolean(),
});

const galleryImageSchema = z.object({
  id: z.string().trim().min(1),
  src: z.string(),
  alt: z.string().trim().optional(),
  caption: z.string().trim().optional(),
});

export const artifactBlockSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('timeframe'),
    payload: z.object({
      label: z.string(),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('text'),
    payload: z.object({
      content: z.string(),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('checklist'),
    payload: z.object({
      items: z.array(checklistItemSchema),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('callout'),
    payload: z.object({
      tone: z.enum(['info', 'success', 'warning', 'danger']),
      content: z.string(),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('divider'),
    payload: z.object({
      label: z.string().trim().optional(),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('image'),
    payload: z.object({
      src: z.string(),
      alt: z.string().trim().optional(),
      caption: z.string().trim().optional(),
    }),
  }),
  z.object({
    id: z.string().trim().min(1),
    type: z.literal('gallery'),
    payload: z.object({
      columns: z.union([z.literal(2), z.literal(3)]).optional(),
      images: z.array(galleryImageSchema),
    }),
  }),
]);

export const saveArtifactSchema = z.object({
  tradeId: z.number().int().positive(),
  blocks: z.array(artifactBlockSchema).max(300),
});

export type ArtifactBlock = z.infer<typeof artifactBlockSchema>;
export type SaveArtifactInput = z.infer<typeof saveArtifactSchema>;

type StoredArtifactBlock = {
  id: string | number;
  type: string;
  payload: unknown;
};

const normalizeTextHtml = (content: string) => (content.trim().length === 0 ? '<p></p>' : content);

export function normalizeArtifactBlocks(blocks: ArtifactBlock[]) {
  return blocks
    .map<ArtifactBlock | null>((block) => {
      if (block.type === 'timeframe') {
        const label = block.payload.label.trim();
        return {
          ...block,
          payload: { label: label.length > 0 ? label : 'Timeframe' },
        };
      }

      if (block.type === 'text') {
        return {
          ...block,
          payload: { content: normalizeTextHtml(block.payload.content) },
        };
      }

      if (block.type === 'checklist') {
        const items = block.payload.items
          .map((item) => ({
            ...item,
            text: item.text.trim(),
          }))
          .filter((item) => item.text.length > 0);

        return {
          ...block,
          payload: {
            items,
          },
        };
      }

      if (block.type === 'callout') {
        return {
          ...block,
          payload: {
            ...block.payload,
            content: normalizeTextHtml(block.payload.content),
          },
        };
      }

      if (block.type === 'divider') {
        return {
          ...block,
          payload: {
            label: block.payload.label?.trim() || undefined,
          },
        };
      }

      if (block.type === 'image') {
        const src = block.payload.src.trim();

        if (src.length === 0) {
          return null;
        }

        return {
          ...block,
          payload: {
            ...block.payload,
            src,
          },
        };
      }

      const images = block.payload.images
        .map((image) => ({
          ...image,
          src: image.src.trim(),
        }))
        .filter((image) => image.src.length > 0);

      return {
        ...block,
        payload: {
          ...block.payload,
          images,
        },
      };
    })
    .filter((block): block is ArtifactBlock => block !== null);
}

export function toUserSafeArtifactError() {
  return new Error(ARTIFACT_SAVE_ERROR_MESSAGE);
}

export function parseStoredArtifactBlocks(blocks: StoredArtifactBlock[]) {
  const parsedBlocks = blocks.flatMap((block) => {
    const parsed = artifactBlockSchema.safeParse({
      id: String(block.id),
      type: block.type,
      payload: block.payload,
    });

    if (!parsed.success) {
      return [];
    }

    return [parsed.data];
  });

  return normalizeArtifactBlocks(parsedBlocks);
}
