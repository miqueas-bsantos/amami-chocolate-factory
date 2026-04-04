import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import FormControlLabel from "@mui/material/FormControlLabel";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useState } from "react";

import { selectProductImageVariant } from "../../image/selectProductImageVariant";


export default function ProductImageUploadField({ disabled, images, onDelete, onMakePrimary, onMove, onReorder, onUpload, selectedProductName }) {
  const [file, setFile] = useState(null);
  const [isPrimary, setIsPrimary] = useState(true);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeImageId, setActiveImageId] = useState(null);
  const [dragImageId, setDragImageId] = useState(null);
  const [dragOverImageId, setDragOverImageId] = useState(null);

  async function handleUpload() {
    if (!file) {
      setMessage("Choose an image before uploading.");
      return;
    }
    setIsSubmitting(true);
    setMessage("");
    try {
      await onUpload(file, isPrimary);
      setMessage("Image uploaded.");
      setFile(null);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleImageAction(imageId, action) {
    setActiveImageId(imageId);
    setMessage("");
    try {
      await action();
      setMessage("Image settings updated.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setActiveImageId(null);
    }
  }

  async function handleDrop(targetImageId) {
    if (!dragImageId || dragImageId === targetImageId || !onReorder) {
      setDragImageId(null);
      setDragOverImageId(null);
      return;
    }

    const reorderedImages = [...images];
    const sourceIndex = reorderedImages.findIndex((image) => image.id === dragImageId);
    const targetIndex = reorderedImages.findIndex((image) => image.id === targetImageId);
    if (sourceIndex < 0 || targetIndex < 0) {
      setDragImageId(null);
      setDragOverImageId(null);
      return;
    }

    const [draggedImage] = reorderedImages.splice(sourceIndex, 1);
    reorderedImages.splice(targetIndex, 0, draggedImage);

    await handleImageAction(dragImageId, () => onReorder(reorderedImages.map((image) => image.id)));
    setDragImageId(null);
    setDragOverImageId(null);
  }

  return (
    <Stack spacing={1.5}>
      <Typography variant="h6">Upload images</Typography>
      {!selectedProductName ? <Alert severity="info">Create or select a product before uploading images.</Alert> : null}
      <input accept="image/*" disabled={disabled} onChange={(event) => setFile(event.target.files?.[0] ?? null)} type="file" />
      <FormControlLabel control={<Checkbox checked={isPrimary} disabled={disabled} onChange={(event) => setIsPrimary(event.target.checked)} />} label="Set as primary image" />
      <Button disabled={disabled || isSubmitting} onClick={handleUpload} variant="outlined">
        {isSubmitting ? "Uploading..." : `Upload for ${selectedProductName ?? "selected product"}`}
      </Button>
      {images.length ? (
        <Stack spacing={1.5}>
          <Typography variant="subtitle2">Current images</Typography>
          <Typography color="text.secondary" variant="body2">
            Drag and drop images to reorder them, or use the Up and Down buttons.
          </Typography>
          {images.map((image, index) => (
            <Stack
              data-testid={`product-image-${image.id}`}
              direction={{ sm: "row", xs: "column" }}
              draggable={!disabled && activeImageId === null}
              key={image.id}
              onDragEnd={() => {
                setDragImageId(null);
                setDragOverImageId(null);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                if (dragImageId && dragImageId !== image.id) {
                  setDragOverImageId(image.id);
                }
              }}
              onDragStart={() => setDragImageId(image.id)}
              onDrop={(event) => {
                event.preventDefault();
                void handleDrop(image.id);
              }}
              spacing={1.5}
              sx={{
                alignItems: { sm: "center", xs: "stretch" },
                border: dragOverImageId === image.id ? "2px solid #2f1f24" : "1px solid rgba(61, 43, 53, 0.12)",
                cursor: disabled ? "default" : "grab",
                opacity: dragImageId === image.id ? 0.72 : 1,
                p: 1.5,
              }}
            >
              <Box
                alt={image.file_name}
                component="img"
                src={selectProductImageVariant(image.variants, "manager-table", image.public_url)}
                sx={{
                  height: 72,
                  objectFit: "cover",
                  width: 72,
                }}
              />
              <Stack spacing={0.5} sx={{ flex: 1 }}>
                <Typography fontWeight={600}>{image.file_name}</Typography>
                <Typography color="text.secondary" variant="body2">
                  {image.is_primary ? "Primary image" : `Order ${index + 1}`}
                </Typography>
                {image.width && image.height ? (
                  <Typography color="text.secondary" variant="caption">
                    Source size: {image.width} x {image.height}
                  </Typography>
                ) : null}
                {image.variants?.length ? (
                  <Stack direction="row" spacing={0.75} sx={{ flexWrap: "wrap" }}>
                    {image.variants.map((variant) => (
                      <Chip key={`${image.id}-${variant.variant_key}`} label={`${variant.surface_key}: ${variant.width}x${variant.height}`} size="small" variant="outlined" />
                    ))}
                  </Stack>
                ) : null}
              </Stack>
              <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                <Button disabled={activeImageId === image.id || image.is_primary} onClick={() => handleImageAction(image.id, () => onMakePrimary(image.id))} size="small" variant="outlined">
                  Make primary
                </Button>
                <Button disabled={activeImageId === image.id || index === 0} onClick={() => handleImageAction(image.id, () => onMove(image.id, -1))} size="small" variant="outlined">
                  Up
                </Button>
                <Button disabled={activeImageId === image.id || index === images.length - 1} onClick={() => handleImageAction(image.id, () => onMove(image.id, 1))} size="small" variant="outlined">
                  Down
                </Button>
                <Button color="error" disabled={activeImageId === image.id} onClick={() => handleImageAction(image.id, () => onDelete(image.id))} size="small" variant="outlined">
                  Delete
                </Button>
              </Stack>
            </Stack>
          ))}
        </Stack>
      ) : null}
      {message ? <Alert severity={message === "Image uploaded." || message === "Image settings updated." ? "success" : "warning"}>{message}</Alert> : null}
    </Stack>
  );
}