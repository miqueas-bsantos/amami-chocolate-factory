import Alert from "@mui/material/Alert";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useCallback, useEffect, useState } from "react";

import {
  createManagerProduct,
  deleteManagerProductImage,
  fetchManagerProductDetail,
  fetchManagerProducts,
  reorderManagerProductImages,
  setManagerProductHero,
  updateManagerProduct,
  updateManagerProductImage,
  uploadManagerProductImage,
} from "../api";
import { useAdminAuth } from "../auth/AuthProvider";
import ManagerPagination, { ManagerEmptyState } from "./components/ManagerPagination";
import ProductEditorForm, { emptyProductForm } from "./components/ProductEditorForm";
import ProductImageUploadField from "./components/ProductImageUploadField";
import ProductListTable from "./components/ProductListTable";
import ManagerSearchField from "./components/ManagerSearchField";


function toProductForm(product) {
  return {
    slug: product?.slug ?? "",
    name: product?.name ?? "",
    category: product?.category ?? "",
    collection: product?.collection ?? "",
    tagline: product?.tagline ?? "",
    description: product?.description ?? "",
    price_cents: product?.price_cents ?? 0,
    inventory_count: product?.inventory_count ?? 0,
    accent_from: product?.accent_from ?? "#F8C7D8",
    accent_to: product?.accent_to ?? "#F7E7D5",
    promo_badge_text: product?.promo?.badge_text ?? "",
    promo_description: product?.promo?.promo_description ?? "",
    promo_sale_price_cents: product?.promo?.sale_price_cents ?? "",
    promo_is_active: product?.promo?.is_active ?? false,
  };
}


function toPayload(form) {
  return {
    slug: form.slug.trim(),
    name: form.name.trim(),
    category: form.category.trim(),
    collection: form.collection.trim(),
    tagline: form.tagline.trim(),
    description: form.description.trim(),
    price_cents: Number(form.price_cents),
    inventory_count: Number(form.inventory_count),
    accent_from: form.accent_from.trim(),
    accent_to: form.accent_to.trim(),
    promo: {
      badge_text: form.promo_badge_text.trim() || null,
      promo_description: form.promo_description.trim() || null,
      sale_price_cents: form.promo_sale_price_cents === "" ? null : Number(form.promo_sale_price_cents),
      is_active: Boolean(form.promo_is_active),
    },
  };
}


export default function AdminProductsPage() {
  const { accessToken, handleUnauthorized } = useAdminAuth();
  const [page, setPage] = useState(1);
  const [productsPage, setProductsPage] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [form, setForm] = useState(emptyProductForm);

  const loadProducts = useCallback(async (nextPage = page) => {
    try {
      setError("");
      const payload = await fetchManagerProducts({
        accessToken,
        onUnauthorized: handleUnauthorized,
        page: nextPage,
        search: searchTerm,
      });
      setProductsPage(payload);
    } catch (loadError) {
      setError(loadError.message);
    }
  }, [accessToken, handleUnauthorized, page, searchTerm]);

  useEffect(() => {
    loadProducts(page);
  }, [loadProducts, page]);

  const refreshSelectedProduct = useCallback(async (productId) => {
    const payload = await fetchManagerProductDetail({ accessToken, onUnauthorized: handleUnauthorized, productId });
    setSelectedProduct(payload);
    return payload;
  }, [accessToken, handleUnauthorized]);

  function handleChange(event) {
    const { checked, name, type, value } = event.target;
    setSubmitError("");
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleReset() {
    setSelectedProduct(null);
    setSubmitError("");
    setForm(emptyProductForm);
  }

  function handleSearchChange(nextValue) {
    setSearchTerm(nextValue);
    setPage(1);
  }

  function handleSearchClear() {
    setSearchTerm("");
    setPage(1);
  }

  async function handleEdit(product) {
    try {
      setError("");
      const detail = await refreshSelectedProduct(product.id);
      setForm(toProductForm(detail));
    } catch (loadError) {
      setError(loadError.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      setIsSaving(true);
      setSubmitError("");
      const payload = toPayload(form);
      const savedProduct = selectedProduct
        ? await updateManagerProduct({ accessToken, onUnauthorized: handleUnauthorized, productId: selectedProduct.id, payload })
        : await createManagerProduct({ accessToken, onUnauthorized: handleUnauthorized, payload });
      setSelectedProduct(savedProduct);
      setForm(toProductForm(savedProduct));
      await loadProducts(page);
      await refreshSelectedProduct(savedProduct.id);
    } catch (saveError) {
      setSubmitError(saveError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleImageUpload(file, isPrimary) {
    if (!selectedProduct?.id) {
      throw new Error("Select or create a product before uploading images.");
    }
    await uploadManagerProductImage({
      accessToken,
      onUnauthorized: handleUnauthorized,
      productId: selectedProduct.id,
      file,
      isPrimary,
    });
    await loadProducts(page);
    await refreshSelectedProduct(selectedProduct.id);
  }

  async function handleImagePrimary(imageId) {
    if (!selectedProduct?.id) {
      return;
    }
    await updateManagerProductImage({
      accessToken,
      onUnauthorized: handleUnauthorized,
      productId: selectedProduct.id,
      imageId,
      isPrimary: true,
    });
    await loadProducts(page);
    await refreshSelectedProduct(selectedProduct.id);
  }

  async function handleImageDelete(imageId) {
    if (!selectedProduct?.id) {
      return;
    }
    await deleteManagerProductImage({
      accessToken,
      onUnauthorized: handleUnauthorized,
      productId: selectedProduct.id,
      imageId,
    });
    await loadProducts(page);
    await refreshSelectedProduct(selectedProduct.id);
  }

  async function handleImageMove(imageId, direction) {
    if (!selectedProduct?.id) {
      return;
    }
    const images = [...(selectedProduct.images ?? [])];
    const currentIndex = images.findIndex((image) => image.id === imageId);
    const nextIndex = currentIndex + direction;
    if (currentIndex < 0 || nextIndex < 0 || nextIndex >= images.length) {
      return;
    }
    [images[currentIndex], images[nextIndex]] = [images[nextIndex], images[currentIndex]];
    await reorderManagerProductImages({
      accessToken,
      onUnauthorized: handleUnauthorized,
      productId: selectedProduct.id,
      imageIds: images.map((image) => image.id),
    });
    await loadProducts(page);
    await refreshSelectedProduct(selectedProduct.id);
  }

  async function handleImageReorder(nextImageIds) {
    if (!selectedProduct?.id) {
      return;
    }
    await reorderManagerProductImages({
      accessToken,
      onUnauthorized: handleUnauthorized,
      productId: selectedProduct.id,
      imageIds: nextImageIds,
    });
    await loadProducts(page);
    await refreshSelectedProduct(selectedProduct.id);
  }

  async function handleSetHero(productId) {
    try {
      setError("");
      await setManagerProductHero({
        accessToken,
        onUnauthorized: handleUnauthorized,
        productId,
      });
      await loadProducts(page);
      if (selectedProduct?.id) {
        await refreshSelectedProduct(selectedProduct.id);
      }
    } catch (heroError) {
      setError(heroError.message);
    }
  }

  const items = productsPage?.items ?? [];

  return (
    <Stack spacing={4}>
      <div>
        <Typography sx={{ letterSpacing: "0.08em" }} variant="overline">
          Manager Products
        </Typography>
        <Typography gutterBottom variant="h4">
          Product catalog workspace
        </Typography>
        <Typography color="text.secondary">
          Register products, update details, manage promos, and attach gallery images for the storefront catalog.
        </Typography>
      </div>

      {error ? <Alert severity="warning">{error}</Alert> : null}
      {submitError ? <Alert severity="error">{submitError}</Alert> : null}

      <Grid container spacing={3}>
        <Grid item lg={5} xs={12}>
          <Stack spacing={3}>
            <ProductEditorForm
              form={form}
              isHero={Boolean(selectedProduct?.is_hero)}
              isSaving={isSaving}
              mode={selectedProduct ? "edit" : "create"}
              onChange={handleChange}
              onReset={handleReset}
              onSubmit={handleSubmit}
            />
            <ProductImageUploadField
              disabled={!selectedProduct?.id}
              images={selectedProduct?.images ?? []}
              onDelete={handleImageDelete}
              onMakePrimary={handleImagePrimary}
              onMove={handleImageMove}
              onReorder={handleImageReorder}
              onUpload={handleImageUpload}
              selectedProductName={selectedProduct?.name}
            />
          <ManagerSearchField
            label="Search products"
            onChange={handleSearchChange}
            onClear={handleSearchClear}
            placeholder="Filter by name, slug, category, or collection"
            value={searchTerm}
          />
          </Stack>
        </Grid>
        <Grid item lg={7} xs={12}>
          {items.length ? (
            <>
              <ProductListTable items={items} onEdit={handleEdit} onSetHero={handleSetHero} />
              <ManagerPagination
                hasNextPage={productsPage.has_next_page}
                hasPreviousPage={productsPage.has_previous_page}
                onPageChange={setPage}
                page={productsPage.page}
                totalPages={productsPage.total_pages}
              />
            </>
          ) : (
            <ManagerEmptyState
              description={searchTerm.trim()
                ? "Try a different product name, slug, collection, or category."
                : "Create the first manager product to populate this catalog table."}
              title={searchTerm.trim() ? "No products match this search" : "No products available"}
            />
          )}
        </Grid>
      </Grid>
    </Stack>
  );
}