import { afterEach, describe, expect, it, vi } from "vitest";
import { createPreference } from "@/components/ui/preference";
import { parseBackground } from "./background-preference";

/** O mínimo do navegador que a preferência usa. */
function browser(stored: Record<string, string>, blocked = false) {
  const events = new EventTarget();
  const access = <T>(run: () => T): T => {
    if (blocked) {
      throw new Error("blocked");
    }
    return run();
  };
  return Object.assign(events, {
    localStorage: {
      getItem: (key: string) => access(() => stored[key] ?? null),
      setItem: (key: string, value: string) => access(() => void (stored[key] = value)),
    },
  });
}

const create = () => createPreference("background", "waves", parseBackground);

describe("background preference", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows the waves unless the person turned them off", () => {
    expect(parseBackground(null)).toBe("waves");
    expect(parseBackground("plain")).toBe("plain");
    expect(parseBackground("sepia")).toBe("waves");
  });

  it("is kept in this browser and announced to whoever is listening", () => {
    const stored: Record<string, string> = {};
    vi.stubGlobal("window", browser(stored));
    const preference = create();
    const listener = vi.fn();
    const unsubscribe = preference.subscribe(listener);
    preference.write("plain");
    expect(stored).toEqual({ background: "plain" });
    expect(preference.read()).toBe("plain");
    expect(create().read()).toBe("plain");
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    preference.write("waves");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("follows a change made in another tab", () => {
    const stored: Record<string, string> = {};
    const window = browser(stored);
    vi.stubGlobal("window", window);
    const preference = create();
    const listener = vi.fn();
    const unsubscribe = preference.subscribe(listener);
    stored.background = "plain";
    window.dispatchEvent(new Event("storage"));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(preference.read()).toBe("plain");
    unsubscribe();
    window.dispatchEvent(new Event("storage"));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("works without storage, until the page reloads", () => {
    vi.stubGlobal("window", browser({}, true));
    const preference = create();
    expect(preference.read()).toBe("waves");
    preference.write("plain");
    expect(preference.read()).toBe("plain");
    expect(create().read()).toBe("waves");
  });
});
