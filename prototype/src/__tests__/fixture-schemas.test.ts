import { describe, it, expect } from "vitest";
import {
  SpaceSchema,
  SpaceArraySchema,
  SystemSchema,
  SystemArraySchema,
  AssetSchema,
  AssetArraySchema,
} from "../fixtures/schema";

describe("SpaceSchema", () => {
  it("parses a valid space with all fields", () => {
    const result = SpaceSchema.parse({
      id: "space-1",
      name: "Building A",
      kind: "building",
      parent_space_id: null,
    });
    expect(result.id).toBe("space-1");
    expect(result.kind).toBe("building");
  });

  it("parses a child space with parent reference", () => {
    const result = SpaceSchema.parse({
      id: "space-2",
      name: "Floor 1",
      kind: "floor",
      parent_space_id: "space-1",
    });
    expect(result.parent_space_id).toBe("space-1");
  });

  it("rejects invalid kind", () => {
    expect(() =>
      SpaceSchema.parse({ id: "x", name: "x", kind: "invalid_kind" })
    ).toThrow();
  });

  it("parses all valid kind values", () => {
    const kinds = ["campus", "building", "floor", "data_hall", "rack_row", "room"] as const;
    for (const kind of kinds) {
      expect(() => SpaceSchema.parse({ id: "x", name: "x", kind })).not.toThrow();
    }
  });

  it("parses an array of spaces", () => {
    const result = SpaceArraySchema.parse([
      { id: "s1", name: "Campus", kind: "campus" },
      { id: "s2", name: "Building", kind: "building", parent_space_id: "s1" },
    ]);
    expect(result).toHaveLength(2);
  });
});

describe("SystemSchema", () => {
  it("parses a valid system", () => {
    const result = SystemSchema.parse({
      id: "sys-1",
      name: "Critical Power Chain",
    });
    expect(result.id).toBe("sys-1");
  });

  it("parses a system with optional parent", () => {
    const result = SystemSchema.parse({
      id: "sys-2",
      name: "Primary Chilled Water Loop",
      parent_system_id: "sys-1",
    });
    expect(result.parent_system_id).toBe("sys-1");
  });

  it("parses an array of systems", () => {
    const result = SystemArraySchema.parse([
      { id: "s1", name: "Power" },
      { id: "s2", name: "Cooling", description: "All cooling assets" },
    ]);
    expect(result).toHaveLength(2);
  });
});

describe("AssetSchema", () => {
  it("parses a valid asset with required fields", () => {
    const result = AssetSchema.parse({
      id: "asset-1",
      tag: "UPS-01",
      asset_type: "UPS",
      lifecycle_state: "installed",
      system_ids: ["sys-1"],
    });
    expect(result.tag).toBe("UPS-01");
    expect(result.system_ids).toEqual(["sys-1"]);
    expect(result.points).toEqual([]);
  });

  it("parses an asset with points", () => {
    const result = AssetSchema.parse({
      id: "asset-2",
      tag: "CRAH-01",
      asset_type: "CRAH",
      lifecycle_state: "commissioned",
      points: [
        { id: "pt-1", label: "Supply Air Temp", isa_tag: "TT", units: "°F" },
      ],
    });
    expect(result.points).toHaveLength(1);
    expect(result.points[0].label).toBe("Supply Air Temp");
  });

  it("parses a child asset with parent_asset_id", () => {
    const result = AssetSchema.parse({
      id: "asset-3",
      tag: "SWGR-2A-BKR-1",
      asset_type: "Breaker",
      lifecycle_state: "installed",
      parent_asset_id: "asset-swgr",
    });
    expect(result.parent_asset_id).toBe("asset-swgr");
  });

  it("rejects invalid lifecycle_state", () => {
    expect(() =>
      AssetSchema.parse({
        id: "x",
        tag: "X",
        asset_type: "X",
        lifecycle_state: "invalid_state",
      })
    ).toThrow();
  });

  it("parses an array of assets", () => {
    const result = AssetArraySchema.parse([
      { id: "a1", tag: "UPS-01", asset_type: "UPS", lifecycle_state: "installed" },
      { id: "a2", tag: "GEN-1", asset_type: "Generator", lifecycle_state: "pre_install" },
    ]);
    expect(result).toHaveLength(2);
  });
});
