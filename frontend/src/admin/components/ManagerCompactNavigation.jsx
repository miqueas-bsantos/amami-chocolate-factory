import IconButton from "@mui/material/IconButton";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import MenuIcon from "@mui/icons-material/Menu";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { managerDestinations, useActiveDestination } from "../managerNavigation";


export default function ManagerCompactNavigation() {
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const active = useActiveDestination();
  const open = Boolean(anchorEl);

  function handleOpen(event) {
    setAnchorEl(event.currentTarget);
  }

  function handleClose() {
    setAnchorEl(null);
  }

  function handleSelect(path) {
    navigate(path);
    setAnchorEl(null);
  }

  return (
    <>
      <IconButton
        aria-label="Navigation"
        color="inherit"
        onClick={handleOpen}
        size="large"
      >
        <MenuIcon />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        id="manager-compact-menu"
        onClose={handleClose}
        open={open}
      >
        {managerDestinations.map((dest) => (
          <MenuItem
            key={dest.id}
            onClick={() => handleSelect(dest.path)}
            selected={active?.id === dest.id}
          >
            <ListItemText primary={dest.label} secondary={dest.description} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
