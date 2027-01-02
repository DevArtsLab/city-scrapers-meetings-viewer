"use client";

import { useEffect, useState } from "react";
import Button from "@mui/material/Button";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { usePathname } from "next/navigation";

/**
 * Cloudflare Access-aware navigation. Internal surfaces live under
 * /docs/internal and are gated at the edge by Access; this component asks
 * Access for the caller's identity and decides what to show:
 *
 *   authenticated -> internal nav items render
 *   anonymous     -> a Sign in button pointing at an internal route (Access
 *                    intercepts and runs the login flow)
 *   no Access     -> dev / unproxied environments show internal items so
 *                    local development needs no identity provider
 *
 * Internal routes are never advertised: anonymous visitors see only the
 * Sign in control, not the destinations.
 */

type AccessState = "unknown" | "anonymous" | "authenticated" | "no-access";

const INTERNAL_ITEMS = [
  { label: "Internal", href: "/docs/internal" },
  { label: "Conflicts", href: "/docs/internal/conflicts" },
  { label: "Analytics", href: "/docs/internal/analytics" },
];

export function useAccessState(): AccessState {
  const [state, setState] = useState<AccessState>("unknown");
  useEffect(() => {
    let cancelled = false;
    fetch("/cdn-cgi/access/get-identity", { credentials: "include" })
      .then((res) => {
        if (cancelled) return;
        const isJson =
          res.headers.get("content-type")?.includes("application/json") ??
          false;
        if (res.ok && isJson && !res.redirected) setState("authenticated");
        else if (
          res.redirected ||
          res.ok ||
          res.status === 401 ||
          res.status === 403
        )
          setState("anonymous");
        else setState("no-access");
      })
      .catch(() => {
        if (!cancelled) setState("anonymous");
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return state;
}

const showInternal = (s: AccessState) =>
  s === "authenticated" || s === "no-access";

/** Desktop-toolbar items: internal links or a Sign in button. */
export function AccessNavButtons() {
  const state = useAccessState();
  const pathname = usePathname();
  if (state === "unknown") return null;
  if (!showInternal(state)) {
    return (
      <Button
        href="/docs/internal"
        size="small"
        variant="outlined"
        startIcon={<LockOutlinedIcon fontSize="small" />}
        sx={{ textTransform: "none" }}
      >
        Sign in
      </Button>
    );
  }
  return (
    <>
      {INTERNAL_ITEMS.map((item) => (
        <Button
          key={item.href}
          href={item.href}
          size="small"
          color="inherit"
          variant={pathname.startsWith(item.href) ? "outlined" : "text"}
          sx={{ textTransform: "none", px: 1.25 }}
        >
          {item.label}
        </Button>
      ))}
    </>
  );
}

/** Drawer list items, same rules as AccessNavButtons. */
export function AccessNavListItems() {
  const state = useAccessState();
  const pathname = usePathname();
  if (state === "unknown") return null;
  const items = showInternal(state)
    ? INTERNAL_ITEMS
    : [{ label: "Sign in", href: "/docs/internal" }];
  return (
    <>
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <ListItemButton
            key={item.href}
            component="a"
            href={item.href}
            sx={{
              borderRadius: 1,
              mb: 0.5,
              py: 1.25,
              bgcolor: active ? "action.selected" : "transparent",
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            <ListItemText
              primary={item.label}
              slotProps={{
                primary: {
                  sx: {
                    fontWeight: active ? 600 : 500,
                    fontSize: "0.9375rem",
                  },
                },
              }}
            />
            <ChevronRightIcon sx={{ fontSize: 20, color: "text.disabled" }} />
          </ListItemButton>
        );
      })}
    </>
  );
}
