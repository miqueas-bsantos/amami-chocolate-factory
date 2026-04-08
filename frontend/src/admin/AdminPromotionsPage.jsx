import Alert from "@mui/material/Alert";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useCallback, useEffect, useState } from "react";

import {
  createManagerPromotion,
  deleteManagerPromotion,
  fetchManagerPromotions,
  updateManagerPromotion,
} from "../api";
import { useAdminAuth } from "../auth/AuthProvider";
import PromotionForm, { emptyPromotionForm } from "./components/PromotionForm";
import PromotionListTable from "./components/PromotionListTable";


function toPromotionPayload(form) {
  return {
    title: form.title.trim(),
    eyebrow: form.eyebrow.trim(),
    description: form.description.trim(),
    cta_label: form.cta_label.trim(),
    target_slug: form.target_slug.trim(),
    accent_from: form.accent_from.trim(),
    accent_to: form.accent_to.trim(),
    is_active: Boolean(form.is_active),
  };
}


function toPromotionForm(promotion) {
  return {
    title: promotion?.title ?? "",
    eyebrow: promotion?.eyebrow ?? "",
    description: promotion?.description ?? "",
    cta_label: promotion?.cta_label ?? "",
    target_slug: promotion?.target_slug ?? "",
    accent_from: promotion?.accent_from ?? "#f4b8c8",
    accent_to: promotion?.accent_to ?? "#f6d7c8",
    is_active: Boolean(promotion?.is_active ?? true),
  };
}


export default function AdminPromotionsPage() {
  const { accessToken, handleUnauthorized } = useAdminAuth();
  const [items, setItems] = useState([]);
  const [selectedPromotion, setSelectedPromotion] = useState(null);
  const [form, setForm] = useState(emptyPromotionForm);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const loadPromotions = useCallback(async () => {
    try {
      setError("");
      const payload = await fetchManagerPromotions({ accessToken, onUnauthorized: handleUnauthorized });
      setItems(payload);
    } catch (loadError) {
      setError(loadError.message);
    }
  }, [accessToken, handleUnauthorized]);

  useEffect(() => {
    loadPromotions();
  }, [loadPromotions]);

  function handleChange(event) {
    const { checked, name, type, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleEdit(item) {
    setSelectedPromotion(item);
    setForm(toPromotionForm(item));
  }

  function handleCancel() {
    setSelectedPromotion(null);
    setForm(emptyPromotionForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      setIsSaving(true);
      const payload = toPromotionPayload(form);
      if (selectedPromotion?.id) {
        await updateManagerPromotion({
          accessToken,
          onUnauthorized: handleUnauthorized,
          promotionId: selectedPromotion.id,
          payload,
        });
      } else {
        await createManagerPromotion({ accessToken, onUnauthorized: handleUnauthorized, payload });
      }
      handleCancel();
      await loadPromotions();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(promotion) {
    try {
      setError("");
      await deleteManagerPromotion({
        accessToken,
        onUnauthorized: handleUnauthorized,
        promotionId: promotion.id,
      });
      if (selectedPromotion?.id === promotion.id) {
        handleCancel();
      }
      await loadPromotions();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function handleToggleActive(promotion) {
    try {
      setError("");
      await updateManagerPromotion({
        accessToken,
        onUnauthorized: handleUnauthorized,
        promotionId: promotion.id,
        payload: {
          title: promotion.title,
          eyebrow: promotion.eyebrow,
          description: promotion.description,
          cta_label: promotion.cta_label,
          target_slug: promotion.target_slug,
          accent_from: promotion.accent_from,
          accent_to: promotion.accent_to,
          is_active: !promotion.is_active,
        },
      });
      await loadPromotions();
    } catch (toggleError) {
      setError(toggleError.message);
    }
  }

  return (
    <Stack spacing={4}>
      <div>
        <Typography sx={{ letterSpacing: "0.08em" }} variant="overline">
          Promotions
        </Typography>
        <Typography gutterBottom variant="h4">
          Campaign workspace
        </Typography>
        <Typography color="text.secondary">
          Create and manage storefront promotions with activation controls.
        </Typography>
      </div>

      {error ? <Alert severity="warning">{error}</Alert> : null}

      <Grid container spacing={3}>
        <Grid item lg={5} xs={12}>
          <PromotionForm
            form={form}
            isSaving={isSaving}
            onCancel={handleCancel}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
        </Grid>
        <Grid item lg={7} xs={12}>
          <PromotionListTable
            items={items}
            onDelete={handleDelete}
            onEdit={handleEdit}
            onToggleActive={handleToggleActive}
          />
        </Grid>
      </Grid>
    </Stack>
  );
}
