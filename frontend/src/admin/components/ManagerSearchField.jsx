import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";


export default function ManagerSearchField({ label, onChange, onClear, placeholder, value }) {
  return (
    <Stack direction={{ sm: "row", xs: "column" }} spacing={1.5}>
      <TextField
        fullWidth
        label={label}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        size="small"
        value={value}
      />
      <Button disabled={!value.trim()} onClick={onClear} sx={{ flexShrink: 0 }} variant="outlined">
        Clear
      </Button>
    </Stack>
  );
}