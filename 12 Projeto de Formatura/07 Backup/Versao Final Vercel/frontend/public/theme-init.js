(function () {
  try {
    var COLOR_KEY = "sbe_theme_v2";
    var DASHBOARD_KEY = "sbe_dashboard_theme_v1";
    var LEGACY_COLOR_KEY = "mf_theme_v2";
    var LEGACY_DASHBOARD_KEY = "mf_dashboard_theme_v1";
    var LIGHT = "light";
    var DARK = "dark";
    var path = (window.location && window.location.pathname) || "/";
    var isDashboardPath = path === "/app" || path.indexOf("/app/") === 0;
    var runtimeMode = window.localStorage.getItem(COLOR_KEY);
    if (!runtimeMode) {
      runtimeMode = window.localStorage.getItem(LEGACY_COLOR_KEY);
      if (runtimeMode === LIGHT || runtimeMode === DARK) {
        window.localStorage.setItem(COLOR_KEY, runtimeMode);
      }
    }
    window.localStorage.removeItem(LEGACY_COLOR_KEY);
    var dashboardMode = window.localStorage.getItem(DASHBOARD_KEY);
    if (!dashboardMode) {
      dashboardMode = window.localStorage.getItem(LEGACY_DASHBOARD_KEY);
      if (dashboardMode === LIGHT || dashboardMode === DARK) {
        window.localStorage.setItem(DASHBOARD_KEY, dashboardMode);
        window.localStorage.removeItem(LEGACY_DASHBOARD_KEY);
      }
    }
    var nextMode =
      isDashboardPath && (dashboardMode === LIGHT || dashboardMode === DARK)
        ? dashboardMode
        : LIGHT;

    window.localStorage.setItem(COLOR_KEY, nextMode);
    document.documentElement.setAttribute("data-mui-color-scheme", nextMode);
    document.documentElement.style.colorScheme = nextMode;
  } catch {
    // ignore
  }
})();
