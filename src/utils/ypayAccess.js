// Pure RBAC, navigation, and formatting helpers for Operator YPAY & YpayDashboardView.
// Shared across router guards, DashboardLayout, MobileChrome, YpayDashboardView, and unit tests.

export const YPAY_DASHBOARD_PATH = "/dashboard/ypay";
export const YPAY_SPP_MONTHLY_RATE = 20000;

export const YPAY_MENU_ICON =
  '<path d="M12 21s-7-4.5-9-9a5.4 5.4 0 0 1 9-5.8A5.4 5.4 0 0 1 21 12c-2 4.5-9 9-9 9z" />';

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

  // Strict isolation for operator_ypay: ONLY /dashboard/ypay is accessible.
  if (role === "operator_ypay") {
    if (!isYpayRoutePath(path)) {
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
      not_enrolled: "Belum Mengaji",
      alumni: "Alumni",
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
