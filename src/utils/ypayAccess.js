// Pure RBAC, navigation, and formatting helpers for Operator YPAY & YpayDashboardView.
// Shared across router guards, DashboardLayout, MobileChrome, YpayDashboardView, and unit tests.

export const YPAY_DASHBOARD_PATH = "/dashboard/ypay";
export const PROKER_2027_PATH = "/proker-2027";
export const DASHBOARD_PROKER_2027_PATH = "/dashboard/proker-2027";
export const DASHBOARD_PANDUAN_PATH = "/dashboard/panduan";
export const YPAY_SPP_MONTHLY_RATE = 20000;

export const YPAY_MENU_ICON =
  '<path d="M12 21s-7-4.5-9-9a5.4 5.4 0 0 1 9-5.8A5.4 5.4 0 0 1 21 12c-2 4.5-9 9-9 9z" />';

export const PROKER_MENU_ICON =
  '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />';

export const PANDUAN_MENU_ICON =
  '<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" /><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />';

export const OPERATOR_YPAY_MENU_GROUPS = Object.freeze([
  {
    key: "ypay",
    title: "Sinergi YPAY",
    items: [
      {
        to: YPAY_DASHBOARD_PATH,
        label: "Sinergi YPAY",
        icon: YPAY_MENU_ICON,
      },
      {
        to: DASHBOARD_PROKER_2027_PATH,
        label: "Proker 2027",
        icon: PROKER_MENU_ICON,
      },
      {
        to: DASHBOARD_PANDUAN_PATH,
        label: "Panduan",
        icon: PANDUAN_MENU_ICON,
      },
    ],
  },
]);

export function homeRouteForRole(role) {
  if (role === "wali") return "/wali";
  if (role === "operator_ypay") return YPAY_DASHBOARD_PATH;
  return "/dashboard";
}

export function isYpayRoutePath(path) {
  const p = String(path || "");
  return p === YPAY_DASHBOARD_PATH || p.startsWith(`${YPAY_DASHBOARD_PATH}/`);
}

export function isProker2027Path(path) {
  const p = String(path || "");
  return (
    p === PROKER_2027_PATH ||
    p.startsWith(`${PROKER_2027_PATH}/`) ||
    p === DASHBOARD_PROKER_2027_PATH ||
    p.startsWith(`${DASHBOARD_PROKER_2027_PATH}/`)
  );
}

export function isPanduanPath(path) {
  const p = String(path || "");
  return p === DASHBOARD_PANDUAN_PATH || p.startsWith(`${DASHBOARD_PANDUAN_PATH}/`) || p === "/panduan";
}

/**
 * Evaluates whether an authenticated user may navigate to a protected route.
 * Returns { allowed: true } or { allowed: false, redirect: string }.
 */
export function evaluateDashboardAccess(user, to = {}) {
  const role = user?.role || "";
  const path = String(to.path || "");
  const meta = to.meta || {};
  const isWali = role === "wali";
  const inWaliPortal = Boolean(meta.wali) || path === "/wali" || path.startsWith("/wali/");

  if (isWali !== inWaliPortal) {
    return { allowed: false, redirect: homeRouteForRole(role) };
  }

  // Strict isolation for operator_ypay: ONLY /dashboard/ypay, Proker 2027, and Panduan are accessible.
  if (role === "operator_ypay") {
    if (!isYpayRoutePath(path) && !isProker2027Path(path) && !isPanduanPath(path)) {
      return { allowed: false, redirect: YPAY_DASHBOARD_PATH };
    }
    return { allowed: true };
  }

  if (meta.role) {
    const requiredRoles = Array.isArray(meta.role) ? meta.role : [meta.role];
    const userPermissions = user?.permissions?.features || [];
    if (requiredRoles.includes(role)) {
      return { allowed: true };
    }
    if (role === "guru" && meta.feature && userPermissions.includes(meta.feature)) {
      return { allowed: true };
    }
    return { allowed: false, redirect: homeRouteForRole(role) };
  }

  return { allowed: true };
}

export function formatRupiah(amount) {
  const n = Math.round(Number(amount) || 0);
  return `Rp${n.toLocaleString("id-ID")}`;
}

export function binaanLabel(status) {
  return (
    {
      yatim_ypay: "Yatim YPAY",
      dhuafa_ypay: "Dhuafa' YPAY",
      reguler: "Reguler",
    }[status] || "Reguler"
  );
}

export function rosterStatusLabel(status) {
  return (
    {
      unlinked: "Belum Terhubung",
      pending_tpq: "Menunggu ACC Admin",
      not_enrolled: "Belum Mengaji",
      alumni: "Alumni",
      exited_ypay: "Keluar YPAY",
      linked: "Sudah Terhubung",
    }[status] || "Belum Terhubung"
  );
}

export function missingFieldLabel(field) {
  return (
    {
      phone: "No. WA Wali",
      ttl: "TTL",
      parentName: "Nama Ortu",
    }[field] || field
  );
}

export function currentMonthYyyyMm(now = new Date()) {
  const wib = new Date(now.getTime() + 7 * 3600 * 1000);
  return wib.toISOString().slice(0, 7);
}
