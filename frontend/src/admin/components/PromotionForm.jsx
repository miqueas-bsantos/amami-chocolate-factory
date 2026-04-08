import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";


export const emptyPromotionForm = {
  title: "",
  eyebrow: "",
  description: "",
  cta_label: "",
  target_slug: "",
  accent_from: "#f4b8c8",
  accent_to: "#f6d7c8",
  is_active: true,
};


export default function PromotionForm({ form, isSaving, onCancel, onChange, onSubmit }) {
  return (
    <Stack component="form" onSubmit={onSubmit} spacing={2}>
      <Grid container spacing={2}>
        <Grid item md={6} xs={12}>
          <TextField fullWidth label="Title" name="title" onChange={onChange} required value={form.title} />
        </Grid>
        <Grid item md={6} xs={12}>
          <TextField fullWidth label="Eyebrow" name="eyebrow" onChange={onChange} required value={form.eyebrow} />
        </Grid>
        <Grid item xs={12}>
          <TextField fullWidth label="Description" minRows={2} multiline name="description" onChange={onChange} required value={form.description} />
        </Grid>
        <Grid item md={4} xs={12}>
          <TextField fullWidth label="CTA label" name="cta_label" onChange={onChange} required value={form.cta_label} />
        </Grid>
        <Grid item md={4} xs={12}>
          <TextField fullWidth label="Target slug" name="target_slug" onChange={onChange} required value={form.target_slug} />
        </Grid>
        <Grid item md={2} xs={6}>
          <TextField fullWidth label="Accent from" name="accent_from" onChange={onChange} required value={form.accent_from} />
        </Grid>
        <Grid item md={2} xs={6}>
          <TextField fullWidth label="Accent to" name="accent_to" onChange={onChange} required value={form.accent_to} />
        </Grid>
      </Grid>

      <Stack direction="row" spacing={1.5}>
        <Button disabled={isSaving} type="submit" variant="contained">
          {isSaving ? "Saving..." : "Save promotion"}
        </Button>
        <Button onClick={onCancel} type="button" variant="outlined">
          Cancel
        </Button>
      </Stack>
    </Stack>
  );
}
