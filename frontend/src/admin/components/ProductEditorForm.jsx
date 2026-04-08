import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";


export const emptyProductForm = {
  slug: "",
  name: "",
  category: "",
  collection: "",
  tagline: "",
  description: "",
  price_cents: 0,
  inventory_count: 0,
  accent_from: "#F8C7D8",
  accent_to: "#F7E7D5",
  promo_badge_text: "",
  promo_description: "",
  promo_sale_price_cents: "",
  promo_is_active: false,
};


export default function ProductEditorForm({ form, isHero = false, isSaving, mode, onChange, onReset, onSubmit }) {
  return (
    <Stack component="form" onSubmit={onSubmit} spacing={2.5}>
      <Stack direction="row" spacing={1.2} sx={{ alignItems: "center" }}>
        <Typography variant="h5">{mode === "edit" ? "Edit product" : "Register a product"}</Typography>
        {isHero ? <Typography color="warning.main" variant="body2">Current hero product</Typography> : null}
      </Stack>
      <Grid container spacing={2}>
        <Grid item md={6} xs={12}>
          <TextField fullWidth label="Name" name="name" onChange={onChange} required value={form.name} />
        </Grid>
        <Grid item md={6} xs={12}>
          <TextField fullWidth label="Slug" name="slug" onChange={onChange} required value={form.slug} />
        </Grid>
        <Grid item md={6} xs={12}>
          <TextField fullWidth label="Category" name="category" onChange={onChange} required value={form.category} />
        </Grid>
        <Grid item md={6} xs={12}>
          <TextField fullWidth label="Collection" name="collection" onChange={onChange} required value={form.collection} />
        </Grid>
        <Grid item xs={12}>
          <TextField fullWidth label="Tagline" name="tagline" onChange={onChange} required value={form.tagline} />
        </Grid>
        <Grid item xs={12}>
          <TextField fullWidth label="Description" minRows={3} multiline name="description" onChange={onChange} required value={form.description} />
        </Grid>
        <Grid item md={4} xs={12}>
          <TextField fullWidth label="Price (cents)" name="price_cents" onChange={onChange} required type="number" value={form.price_cents} />
        </Grid>
        <Grid item md={4} xs={12}>
          <TextField fullWidth label="Inventory" name="inventory_count" onChange={onChange} required type="number" value={form.inventory_count} />
        </Grid>
        <Grid item md={2} xs={6}>
          <TextField fullWidth label="Accent from" name="accent_from" onChange={onChange} required value={form.accent_from} />
        </Grid>
        <Grid item md={2} xs={6}>
          <TextField fullWidth label="Accent to" name="accent_to" onChange={onChange} required value={form.accent_to} />
        </Grid>
      </Grid>

      <Typography variant="h6">Promo</Typography>
      <Grid container spacing={2}>
        <Grid item md={4} xs={12}>
          <TextField fullWidth label="Promo badge" name="promo_badge_text" onChange={onChange} value={form.promo_badge_text} />
        </Grid>
        <Grid item md={4} xs={12}>
          <TextField fullWidth label="Promo price (cents)" name="promo_sale_price_cents" onChange={onChange} type="number" value={form.promo_sale_price_cents} />
        </Grid>
        <Grid item md={4} xs={12}>
          <FormControlLabel control={<Switch checked={form.promo_is_active} name="promo_is_active" onChange={onChange} />} label="Promo active" />
        </Grid>
        <Grid item xs={12}>
          <TextField fullWidth label="Promo description" name="promo_description" onChange={onChange} value={form.promo_description} />
        </Grid>
      </Grid>

      <Stack direction="row" spacing={1.5}>
        <Button disabled={isSaving} type="submit" variant="contained">
          {isSaving ? "Saving..." : mode === "edit" ? "Save changes" : "Create product"}
        </Button>
        <Button onClick={onReset} type="button" variant="outlined">
          Reset
        </Button>
      </Stack>
    </Stack>
  );
}