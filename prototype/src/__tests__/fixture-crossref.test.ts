import { describe, it, expect } from "vitest";
import { AssetArraySchema } from "../fixtures/schema/asset";
import { SpaceArraySchema } from "../fixtures/schema/space";
import { SystemArraySchema } from "../fixtures/schema/system";
import { ChecklistArraySchema } from "../fixtures/schema/checklist";
import { DeviationArraySchema } from "../fixtures/schema/deviation";
import { DocumentArraySchema } from "../fixtures/schema/document";
import assetsRaw from "../fixtures/data/assets.json";
import spacesRaw from "../fixtures/data/spaces.json";
import systemsRaw from "../fixtures/data/systems.json";
import checklistsRaw from "../fixtures/data/checklists.json";
import deviationsRaw from "../fixtures/data/deviations.json";
import documentsRaw from "../fixtures/data/documents.json";

const assets = AssetArraySchema.parse(assetsRaw);
const spaces = SpaceArraySchema.parse(spacesRaw);
const systems = SystemArraySchema.parse(systemsRaw);
const checklists = ChecklistArraySchema.parse(checklistsRaw);
const deviations = DeviationArraySchema.parse(deviationsRaw);
const documents = DocumentArraySchema.parse(documentsRaw);

const assetIds = new Set(assets.map((a) => a.id));
const spaceIds = new Set(spaces.map((s) => s.id));
const systemIds = new Set(systems.map((s) => s.id));
const checklistIds = new Set(checklists.map((cl) => cl.id));
const docIds = new Set(documents.map((d) => d.id));

describe("fixture cross-reference validation", () => {
  describe("Asset parent_asset_id references", () => {
    it("every parent_asset_id resolves to a real Asset", () => {
      for (const asset of assets) {
        if (asset.parent_asset_id != null) {
          expect(
            assetIds.has(asset.parent_asset_id),
            `parent_asset_id "${asset.parent_asset_id}" on asset "${asset.tag}" not found`
          ).toBe(true);
        }
      }
    });
  });

  describe("Asset parent_space_id references", () => {
    it("every parent_space_id resolves to a real Space", () => {
      for (const asset of assets) {
        if (asset.parent_space_id != null) {
          expect(
            spaceIds.has(asset.parent_space_id),
            `parent_space_id "${asset.parent_space_id}" on asset "${asset.tag}" not found`
          ).toBe(true);
        }
      }
    });
  });

  describe("Asset system_ids references", () => {
    it("every system_id resolves to a real System", () => {
      for (const asset of assets) {
        for (const sysId of asset.system_ids) {
          expect(
            systemIds.has(sysId),
            `system_id "${sysId}" on asset "${asset.tag}" not found`
          ).toBe(true);
        }
      }
    });
  });

  describe("Space parent_space_id references", () => {
    it("every parent_space_id resolves to a real Space", () => {
      for (const space of spaces) {
        if (space.parent_space_id != null) {
          expect(
            spaceIds.has(space.parent_space_id),
            `parent_space_id "${space.parent_space_id}" on space "${space.id}" not found`
          ).toBe(true);
        }
      }
    });
  });

  describe("System parent_system_id references", () => {
    it("every parent_system_id resolves to a real System", () => {
      for (const system of systems) {
        if (system.parent_system_id != null) {
          expect(
            systemIds.has(system.parent_system_id),
            `parent_system_id "${system.parent_system_id}" on system "${system.id}" not found`
          ).toBe(true);
        }
      }
    });
  });

  describe("Checklist asset_id references", () => {
    it("every Checklist asset_id resolves to a real Asset", () => {
      for (const cl of checklists) {
        expect(
          assetIds.has(cl.asset_id),
          `asset_id "${cl.asset_id}" on checklist "${cl.id}" not found`
        ).toBe(true);
      }
    });
  });

  describe("Deviation checklist_instance_id references", () => {
    it("every Deviation checklist_instance_id resolves to a real Checklist", () => {
      for (const dev of deviations) {
        expect(
          checklistIds.has(dev.checklist_instance_id),
          `checklist_instance_id "${dev.checklist_instance_id}" on deviation "${dev.id}" not found`
        ).toBe(true);
      }
    });
  });

  describe("Citation docId references", () => {
    it("every Citation docId in Checklists resolves to a real Document", () => {
      for (const cl of checklists) {
        for (const citation of cl.citations) {
          expect(
            docIds.has(citation.docId),
            `docId "${citation.docId}" in checklist "${cl.id}" citations not found`
          ).toBe(true);
        }
        for (const step of cl.steps) {
          for (const citation of step.citations) {
            expect(
              docIds.has(citation.docId),
              `docId "${citation.docId}" in step "${step.id}" of checklist "${cl.id}" not found`
            ).toBe(true);
          }
        }
      }
    });

    it("every Citation docId in Deviations resolves to a real Document", () => {
      for (const dev of deviations) {
        for (const citation of dev.citations) {
          expect(
            docIds.has(citation.docId),
            `docId "${citation.docId}" in deviation "${dev.id}" not found`
          ).toBe(true);
        }
      }
    });
  });
});
