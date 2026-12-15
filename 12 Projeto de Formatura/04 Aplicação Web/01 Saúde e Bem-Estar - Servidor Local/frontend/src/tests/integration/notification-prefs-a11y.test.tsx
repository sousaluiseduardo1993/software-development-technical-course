import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NotificationPrefsSection } from "@/features/account/components/sections/NotificationPrefsSection";
import {
  CATEGORY_FIELDS,
  CHANNEL_FIELDS,
  EMPTY_PREFS,
  type AccountSection,
} from "@/features/account/types/account.constants";
import { DASHBOARD_COPY } from "@/shared/constants/dashboardCopy";

const SECTION: AccountSection = {
  id: "account-notification-prefs",
  label: "Notificações",
  shortLabel: "Notificações",
  index: "05",
};

describe("NotificationPrefsSection accessibility", () => {
  it("exposes frequency select with explicit accessible label", () => {
    render(
      <NotificationPrefsSection
        section={SECTION}
        channelFields={CHANNEL_FIELDS}
        categoryFields={CATEGORY_FIELDS}
        prefs={EMPTY_PREFS}
        prefStatus=""
        savingPrefs={false}
        onToggleChannel={vi.fn()}
        onToggleCategory={vi.fn()}
        onFrequencyChange={vi.fn()}
        onSavePrefs={vi.fn()}
      />
    );

    expect(
      screen.getByRole("combobox", { name: DASHBOARD_COPY.settings.frequency.label })
    ).toBeInTheDocument();
  });

  it("allows keyboard focus on save action", async () => {
    const user = userEvent.setup();

    render(
      <NotificationPrefsSection
        section={SECTION}
        channelFields={CHANNEL_FIELDS}
        categoryFields={CATEGORY_FIELDS}
        prefs={EMPTY_PREFS}
        prefStatus=""
        savingPrefs={false}
        onToggleChannel={vi.fn()}
        onToggleCategory={vi.fn()}
        onFrequencyChange={vi.fn()}
        onSavePrefs={vi.fn()}
      />
    );

    const saveButton = screen.getByRole("button", {
      name: DASHBOARD_COPY.settings.savePreferences,
    });

    await user.tab();
    let tabAttempts = 0;
    while (document.activeElement !== saveButton && tabAttempts < 20) {
      await user.tab();
      tabAttempts += 1;
    }

    expect(saveButton).toHaveFocus();
  });
});
