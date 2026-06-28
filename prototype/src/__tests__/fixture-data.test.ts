import { describe, it, expect } from "vitest";
import { SpaceArraySchema } from "../fixtures/schema/space";
import { SystemArraySchema } from "../fixtures/schema/system";
import { AssetArraySchema } from "../fixtures/schema/asset";
import spacesRaw from "../fixtures/data/spaces.json";
import systemsRaw from "../fixtures/data/systems.json";
import assetsRaw from "../fixtures/data/assets.json";

describe("spaces.json parses against SpaceSchema", () => {
  it("parses all spaces successfully", () => {
    const result = SpaceArraySchema.safeParse(spacesRaw);
    expect(result.success, result.success ? "" : JSON.stringify((result as { error: unknown }).error)).toBe(true);
  });

  it("has the expected hierarchy: building → floor → data_hall → rack_rows", () => {
    const spaces = SpaceArraySchema.parse(spacesRaw);
    const building = spaces.find((s) => s.kind === "building");
    expect(building).toBeDefined();
    const floor = spaces.find((s) => s.kind === "floor");
    expect(floor?.parent_space_id).toBe(building!.id);
    const hall = spaces.find((s) => s.kind === "data_hall");
    expect(hall?.parent_space_id).toBe(floor!.id);
    const rackRows = spaces.filter((s) => s.kind === "rack_row");
    expect(rackRows.length).toBeGreaterThanOrEqual(4);
    for (const row of rackRows) {
      expect(row.parent_space_id).toBe(hall!.id);
    }
  });

  it("all parent_space_ids resolve to a real space id", () => {
    const spaces = SpaceArraySchema.parse(spacesRaw);
    const ids = new Set(spaces.map((s) => s.id));
    for (const space of spaces) {
      if (space.parent_space_id != null) {
        expect(ids.has(space.parent_space_id), `parent_space_id "${space.parent_space_id}" on space "${space.id}" not found`).toBe(true);
      }
    }
  });
});

describe("systems.json parses against SystemSchema", () => {
  it("parses all systems successfully", () => {
    const result = SystemArraySchema.safeParse(systemsRaw);
    expect(result.success, result.success ? "" : JSON.stringify((result as { error: unknown }).error)).toBe(true);
  });

  it("has at least 6 systems", () => {
    const systems = SystemArraySchema.parse(systemsRaw);
    expect(systems.length).toBeGreaterThanOrEqual(6);
  });

  it("includes Critical Power Chain and Chilled Water systems", () => {
    const systems = SystemArraySchema.parse(systemsRaw);
    const names = systems.map((s) => s.name);
    expect(names.some((n) => n.toLowerCase().includes("power"))).toBe(true);
    expect(names.some((n) => n.toLowerCase().includes("chilled water"))).toBe(true);
  });

  it("all parent_system_ids resolve to a real system id", () => {
    const systems = SystemArraySchema.parse(systemsRaw);
    const ids = new Set(systems.map((s) => s.id));
    for (const system of systems) {
      if (system.parent_system_id != null) {
        expect(ids.has(system.parent_system_id), `parent_system_id "${system.parent_system_id}" on system "${system.id}" not found`).toBe(true);
      }
    }
  });
});

describe("assets.json parses against AssetSchema", () => {
  it("parses all assets successfully", () => {
    const result = AssetArraySchema.safeParse(assetsRaw);
    expect(result.success, result.success ? "" : JSON.stringify((result as { error: unknown }).error)).toBe(true);
  });

  it("has approximately 35 assets", () => {
    const assets = AssetArraySchema.parse(assetsRaw);
    expect(assets.length).toBeGreaterThanOrEqual(30);
    expect(assets.length).toBeLessThanOrEqual(40);
  });

  it("includes hyperscaler vocabulary assets (UPS, switchgear, ATS, generator, CRAH, chillers, cooling towers, FM-200)", () => {
    const assets = AssetArraySchema.parse(assetsRaw);
    const types = new Set(assets.map((a) => a.asset_type));
    expect([...types].some((t) => t.toLowerCase().includes("ups"))).toBe(true);
    expect([...types].some((t) => t.toLowerCase().includes("switchgear"))).toBe(true);
    expect([...types].some((t) => t.toLowerCase().includes("transfer switch") || t.toLowerCase().includes("ats"))).toBe(true);
    expect([...types].some((t) => t.toLowerCase().includes("generator"))).toBe(true);
    expect([...types].some((t) => t.toLowerCase().includes("air handler") || t.toLowerCase().includes("crah"))).toBe(true);
    expect([...types].some((t) => t.toLowerCase().includes("chiller"))).toBe(true);
    expect([...types].some((t) => t.toLowerCase().includes("cooling tower"))).toBe(true);
    expect([...types].some((t) => t.toLowerCase().includes("suppression") || t.toLowerCase().includes("fm"))).toBe(true);
  });

  it("all parent_asset_ids resolve to a real asset id", () => {
    const assets = AssetArraySchema.parse(assetsRaw);
    const ids = new Set(assets.map((a) => a.id));
    for (const asset of assets) {
      if (asset.parent_asset_id != null) {
        expect(ids.has(asset.parent_asset_id), `parent_asset_id "${asset.parent_asset_id}" on asset "${asset.tag}" not found`).toBe(true);
      }
    }
  });

  it("all parent_space_ids resolve to a real space id", () => {
    const spaces = SpaceArraySchema.parse(spacesRaw);
    const spaceIds = new Set(spaces.map((s) => s.id));
    const assets = AssetArraySchema.parse(assetsRaw);
    for (const asset of assets) {
      if (asset.parent_space_id != null) {
        expect(spaceIds.has(asset.parent_space_id), `parent_space_id "${asset.parent_space_id}" on asset "${asset.tag}" not found`).toBe(true);
      }
    }
  });

  it("all system_ids resolve to real system ids", () => {
    const systems = SystemArraySchema.parse(systemsRaw);
    const systemIds = new Set(systems.map((s) => s.id));
    const assets = AssetArraySchema.parse(assetsRaw);
    for (const asset of assets) {
      for (const sysId of asset.system_ids) {
        expect(systemIds.has(sysId), `system_id "${sysId}" on asset "${asset.tag}" not found`).toBe(true);
      }
    }
  });

  it("includes UPS-01..04 tags", () => {
    const assets = AssetArraySchema.parse(assetsRaw);
    const tags = new Set(assets.map((a) => a.tag));
    expect(tags.has("UPS-01")).toBe(true);
    expect(tags.has("UPS-02")).toBe(true);
    expect(tags.has("UPS-03")).toBe(true);
    expect(tags.has("UPS-04")).toBe(true);
  });

  it("includes SWGR-2A with breaker children", () => {
    const assets = AssetArraySchema.parse(assetsRaw);
    const swgr = assets.find((a) => a.tag === "SWGR-2A");
    expect(swgr).toBeDefined();
    const breakers = assets.filter((a) => a.parent_asset_id === swgr!.id);
    expect(breakers.length).toBeGreaterThanOrEqual(2);
  });

  it("includes ATS-1, ATS-2, GEN-1", () => {
    const assets = AssetArraySchema.parse(assetsRaw);
    const tags = new Set(assets.map((a) => a.tag));
    expect(tags.has("ATS-1")).toBe(true);
    expect(tags.has("ATS-2")).toBe(true);
    expect(tags.has("GEN-1")).toBe(true);
  });

  it("includes CRAH-01..04, CHWP-1, CHWP-2, CT-1, CT-2, FM200-1", () => {
    const assets = AssetArraySchema.parse(assetsRaw);
    const tags = new Set(assets.map((a) => a.tag));
    expect(tags.has("CRAH-01")).toBe(true);
    expect(tags.has("CRAH-02")).toBe(true);
    expect(tags.has("CRAH-03")).toBe(true);
    expect(tags.has("CRAH-04")).toBe(true);
    expect(tags.has("CHWP-1")).toBe(true);
    expect(tags.has("CHWP-2")).toBe(true);
    expect(tags.has("CT-1")).toBe(true);
    expect(tags.has("CT-2")).toBe(true);
    expect(tags.has("FM200-1")).toBe(true);
  });
});
