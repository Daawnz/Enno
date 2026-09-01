import { browser } from "../browser";
import {
  ALL_RULESET_IDS,
  GLOBAL_RULESET_ID,
  rulesetIdForLocale,
} from "../core/blocklist";
import { getCurrentLocale } from "./i18n";

export async function setRulesetEnabled(enabled: boolean): Promise<void> {
  const localeRuleset = rulesetIdForLocale(getCurrentLocale());
  const change = enabled
    ? {
        enableRulesetIds: [GLOBAL_RULESET_ID, localeRuleset],
        disableRulesetIds: ALL_RULESET_IDS.filter(
          id => id !== GLOBAL_RULESET_ID && id !== localeRuleset,
        ),
      }
    : {
        enableRulesetIds: [],
        disableRulesetIds: [...ALL_RULESET_IDS],
      };
  await browser.declarativeNetRequest.updateEnabledRulesets(change);
}

// Whether any blocklist ruleset is currently enabled. Used to decide if an
// idle session needs to force the blocklist off; a read is cheaper than an
// unconditional DNR update that polls (blocked page, popup, dashboard) would
// otherwise issue every cycle.
export async function isRulesetEnabled(): Promise<boolean> {
  const enabled = await browser.declarativeNetRequest.getEnabledRulesets();
  return ALL_RULESET_IDS.some(id => enabled.includes(id));
}
