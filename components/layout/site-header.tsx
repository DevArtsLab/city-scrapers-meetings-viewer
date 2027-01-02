"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import MenuIcon from "@mui/icons-material/Menu";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { usePathname } from "next/navigation";
import { LogoMark } from "./logo-mark";
import { AccessNavButtons, AccessNavListItems } from "./access-nav";
import { FullSearchTrigger } from "fumadocs-ui/layouts/shared/slots/search-trigger";
import { siteConfig } from "@/lib/site-config";
import { PAGE_PADDING, NAV_DRAWER_WIDTH } from "@/lib/ui-constants";
import { Toolbar } from "@mui/material";

type NavItem = {
  label: string;
  href: string;
  variant?: "contained" | "outlined" | "text" | "tonal";
};

function useNavItems() {
  const isLanding = usePathname() === "/";
  const items: NavItem[] = [];
  if (isLanding) {
    items.push({
      label: "Quick start",
      href: "/docs/viewer/quick-start",
      variant: "tonal",
    });
  }
  items.push({ label: "Docs", href: "/docs", variant: "tonal" });
  items.push({ label: "Scrapers", href: "/scrapers", variant: "contained" });
  return items;
}

export function SiteHeader() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const navItems = useNavItems();

  const drawer = (
    <Box
      sx={{ width: NAV_DRAWER_WIDTH }}
      role="presentation"
      onClick={() => setDrawerOpen(false)}
    >
      <Link
        href="/"
        title="Go to homepage"
        aria-label={`${siteConfig.name} - go to homepage`}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 2.5,
          py: 2,
          borderBottom: 1,
          borderColor: "divider",
          textDecoration: "none",
          color: "inherit",
        }}
      >
        <LogoMark size={28} />
        <Typography sx={{ fontWeight: 600, fontSize: "1rem" }}>
          {siteConfig.name}
        </Typography>
      </Link>

      <Box sx={{ px: 1.5, pt: 1.5 }}>
        <FullSearchTrigger style={{ width: "100%" }} />
      </Box>

      <List sx={{ pt: 1, px: 1.5 }}>
        {navItems.map((item) => {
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
                "&:hover": {
                  bgcolor: "action.hover",
                },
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
        <AccessNavListItems />
      </List>

      <Divider sx={{ my: 1.5 }} />

      <Box sx={{ px: 2.5, py: 1 }}>
        <Typography sx={{ fontSize: "0.75rem", color: "text.secondary" }}>
          {siteConfig.tagline}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box
      component={pathname.startsWith("/docs") ? "div" : "header"}
      {...(pathname.startsWith("/docs") && {
        role: "region",
        "aria-label": "Site header",
      })}
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        borderBottom: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        backdropFilter: "blur(8px)",
      }}
    >
      <Toolbar sx={{ p: PAGE_PADDING }} disableGutters>
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            flexGrow: 1,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Link
            href="/"
            title="Go to homepage"
            aria-label={`${siteConfig.name} - go to homepage`}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <LogoMark size={32} />
            <Typography
              component="span"
              sx={{ fontWeight: 600, fontSize: "1.125rem" }}
            >
              {siteConfig.name}
            </Typography>
          </Link>

          {/* Desktop nav */}
          <Box
            sx={{
              display: { xs: "none", sm: "flex" },
              flexDirection: "row",
              gap: 1.5,
              alignItems: "center",
            }}
          >
            <FullSearchTrigger
              style={{ backgroundColor: "transparent", width: "200px" }}
            />
            {navItems.map((item) => (
              <Button
                key={item.href}
                href={item.href}
                color={
                  !item.variant || item.variant === "text"
                    ? "inherit"
                    : "primary"
                }
                variant={
                  item.variant === "tonal" ? "text" : (item.variant ?? "text")
                }
                sx={{
                  textTransform: "none",
                  px: 1.25,
                  ...(item.variant === "tonal" && {
                    bgcolor:
                      "rgba(var(--mui-palette-primary-mainChannel) / 0.06)",
                    "&:hover": {
                      bgcolor:
                        "rgba(var(--mui-palette-primary-mainChannel) / 0.12)",
                    },
                  }),
                }}
                size="small"
              >
                {item.label}
              </Button>
            ))}
            <AccessNavButtons />
          </Box>

          {/* Mobile hamburger */}
          <IconButton
            aria-label="Open navigation menu"
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { xs: "inline-flex", sm: "none" } }}
          >
            <MenuIcon />
          </IconButton>
        </Box>
      </Toolbar>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        slotProps={{ paper: { sx: { width: NAV_DRAWER_WIDTH } } }}
      >
        {drawer}
      </Drawer>
    </Box>
  );
}
