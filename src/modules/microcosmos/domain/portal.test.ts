import { describe, expect, it } from "vitest";
import { PORTAL_GRACE_S, portalReach } from "./portal";

describe("the microcosm's portal", () => {
  it("offers the way back when she is close, well before its heart (the bug: nothing was offered)", () => {
    expect(portalReach(8, 4.8, 30, false)).toBe("cerca");
    expect(portalReach(4, 4.8, 30, false)).toBe("cerca");
  });
  it("walking into its heart takes her back", () => {
    expect(portalReach(2, 4.8, 30, false)).toBe("dentro");
  });
  it("not in her first seconds (she arrives beside it): it only offers", () => {
    expect(portalReach(1, 4.8, PORTAL_GRACE_S - 1, false)).toBe("cerca");
  });
  it("nothing during a challenge, nothing far away", () => {
    expect(portalReach(1, 4.8, 30, true)).toBeUndefined();
    expect(portalReach(40, 4.8, 30, false)).toBeUndefined();
  });
});
