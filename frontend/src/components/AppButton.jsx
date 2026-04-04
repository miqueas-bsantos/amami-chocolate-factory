import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import { alpha } from "@mui/material/styles";
import { Link as RouterLink } from "react-router-dom";


const solidStyles = {
  background: "linear-gradient(135deg, #6f4354, #c06d8c)",
  color: "#ffffff",
  boxShadow: "0 14px 32px rgba(146, 76, 105, 0.24)",
  border: "1px solid transparent",
  "&:hover": {
    background: "linear-gradient(135deg, #6a3f50, #b96685)",
    boxShadow: "0 18px 34px rgba(146, 76, 105, 0.28)",
  },
};

const ghostStyles = {
  backgroundColor: "rgba(255, 255, 255, 0.7)",
  color: "#3d2b35",
  border: "1px solid rgba(111, 82, 93, 0.12)",
  boxShadow: "none",
  "&:hover": {
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    borderColor: "rgba(111, 82, 93, 0.2)",
    boxShadow: "0 10px 24px rgba(93, 55, 72, 0.08)",
  },
};

const inlineStyles = {
  backgroundColor: "rgba(255, 255, 255, 0.7)",
  color: "#3d2b35",
  border: "1px solid rgba(111, 82, 93, 0.12)",
  minWidth: 0,
  boxShadow: "none",
  "&:hover": {
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    borderColor: "rgba(111, 82, 93, 0.2)",
  },
};


function getToneStyles(tone) {
  if (tone === "ghost") {
    return ghostStyles;
  }

  if (tone === "inline") {
    return inlineStyles;
  }

  return solidStyles;
}


export function AppButton({
  children,
  className,
  href,
  small = false,
  sx,
  to,
  tone = "solid",
  ...props
}) {
  const buttonProps = to
    ? { component: RouterLink, to }
    : href
      ? { component: "a", href }
      : {};

  return (
    <Button
      className={className}
      disableElevation
      sx={[
        {
          minHeight: small ? 40 : 44,
          borderRadius: "999px",
          px: small ? 1.75 : 2.25,
          fontSize: "0.96rem",
          lineHeight: 1,
          alignSelf: "center",
          transition: "transform 180ms ease, box-shadow 220ms ease, background-color 220ms ease, border-color 220ms ease",
          "&:hover": {
            transform: "translateY(-1px)",
          },
          "&:active": {
            transform: "translateY(0) scale(0.985)",
          },
          "&.Mui-focusVisible": {
            boxShadow: `0 0 0 4px rgba(255,255,255,0.72), 0 0 0 8px ${alpha("#c06d8c", 0.28)}`,
          },
          ...getToneStyles(tone),
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      {...buttonProps}
      {...props}
    >
      {children}
    </Button>
  );
}


export function AppSurfaceButton({ children, className, sx, ...props }) {
  return (
    <ButtonBase
      className={className}
      focusRipple
      sx={[
        {
          display: "block",
          width: "100%",
          borderRadius: "inherit",
          overflow: "hidden",
          transition: "transform 180ms ease, box-shadow 220ms ease",
          "&:hover": {
            transform: "translateY(-1px)",
          },
          "&:active": {
            transform: "translateY(0) scale(0.995)",
          },
          "& .MuiTouchRipple-rippleVisible": {
            opacity: 0.24,
          },
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      {...props}
    >
      {children}
    </ButtonBase>
  );
}