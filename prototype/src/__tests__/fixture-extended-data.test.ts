import { describe, it, expect } from "vitest";
import { DocumentArraySchema } from "../fixtures/schema/document";
import { ChecklistArraySchema } from "../fixtures/schema/checklist";
import { DeviationArraySchema } from "../fixtures/schema/deviation";
import { UserArraySchema } from "../fixtures/schema/user";
import { AssetArraySchema } from "../fixtures/schema/asset";
import documentsRaw from "../fixtures/data/documents.json";
import checklistsRaw from "../fixtures/data/checklists.json";
import deviationsRaw from "../fixtures/data/deviations.json";
import usersRaw from "../fixtures/data/users.json";
import assetsRaw from "../fixtures/data/assets.json";

describe("documents.json parses against DocumentSchema", () => {
  it("parses all documents successfully", () => {
    const result = DocumentArraySchema.safeParse(documentsRaw);
    expect(result.success, result.success ? "" : JSON.stringify((result as { error: unknown }).error)).toBe(true);
  });

  it("has at least 3 documents", () => {
    const docs = DocumentArraySchema.parse(documentsRaw);
    expect(docs.length).toBeGreaterThanOrEqual(3);
  });

  it("includes a cut_sheet, bod, and sequence_of_operations", () => {
    const docs = DocumentArraySchema.parse(documentsRaw);
    const types = new Set(docs.map((d) => d.doc_type));
    expect(types.has("cut_sheet")).toBe(true);
    expect(types.has("bod")).toBe(true);
    expect(types.has("sequence_of_operations")).toBe(true);
  });

  it("all documents have pages metadata", () => {
    const docs = DocumentArraySchema.parse(documentsRaw);
    for (const doc of docs) {
      expect(doc.pages.length).toBeGreaterThan(0);
    }
  });

  it("all document ids are unique", () => {
    const docs = DocumentArraySchema.parse(documentsRaw);
    const ids = docs.map((d) => d.id);
    expect(ids.length).toBe(new Set(ids).size);
  });
});

describe("checklists.json parses against ChecklistSchema", () => {
  it("parses all checklists successfully", () => {
    const result = ChecklistArraySchema.safeParse(checklistsRaw);
    expect(result.success, result.success ? "" : JSON.stringify((result as { error: unknown }).error)).toBe(true);
  });

  it("has exactly 12 checklists", () => {
    const checklists = ChecklistArraySchema.parse(checklistsRaw);
    expect(checklists.length).toBe(12);
  });

  it("all checklists are L2 level", () => {
    const checklists = ChecklistArraySchema.parse(checklistsRaw);
    for (const cl of checklists) {
      expect(cl.level).toBe("L2");
    }
  });

  it("all checklists are ai_drafted", () => {
    const checklists = ChecklistArraySchema.parse(checklistsRaw);
    for (const cl of checklists) {
      expect(cl.ai_drafted).toBe(true);
    }
  });

  it("all checklists have at least one step", () => {
    const checklists = ChecklistArraySchema.parse(checklistsRaw);
    for (const cl of checklists) {
      expect(cl.steps.length).toBeGreaterThan(0);
    }
  });

  it("all checklists have citations", () => {
    const checklists = ChecklistArraySchema.parse(checklistsRaw);
    for (const cl of checklists) {
      expect(cl.citations.length).toBeGreaterThan(0);
    }
  });

  it("all checklist asset_ids resolve to real asset ids", () => {
    const assets = AssetArraySchema.parse(assetsRaw);
    const assetIds = new Set(assets.map((a) => a.id));
    const checklists = ChecklistArraySchema.parse(checklistsRaw);
    for (const cl of checklists) {
      expect(assetIds.has(cl.asset_id), `asset_id "${cl.asset_id}" on checklist "${cl.id}" not found`).toBe(true);
    }
  });

  it("all citation docIds in checklists resolve to real document ids", () => {
    const docs = DocumentArraySchema.parse(documentsRaw);
    const docIds = new Set(docs.map((d) => d.id));
    const checklists = ChecklistArraySchema.parse(checklistsRaw);
    for (const cl of checklists) {
      for (const citation of cl.citations) {
        expect(docIds.has(citation.docId), `docId "${citation.docId}" in checklist "${cl.id}" not found`).toBe(true);
      }
      for (const step of cl.steps) {
        for (const citation of step.citations) {
          expect(docIds.has(citation.docId), `docId "${citation.docId}" in step "${step.id}" not found`).toBe(true);
        }
      }
    }
  });

  it("targets power and cooling assets", () => {
    const checklists = ChecklistArraySchema.parse(checklistsRaw);
    const assetIds = new Set(checklists.map((cl) => cl.asset_id));
    expect(assetIds.has("asset-ups-01")).toBe(true);
    expect(assetIds.has("asset-gen-1")).toBe(true);
    expect(assetIds.has("asset-crah-01")).toBe(true);
  });

  it("all checklist ids are unique", () => {
    const checklists = ChecklistArraySchema.parse(checklistsRaw);
    const ids = checklists.map((cl) => cl.id);
    expect(ids.length).toBe(new Set(ids).size);
  });
});

describe("deviations.json parses against DeviationSchema", () => {
  it("parses all deviations successfully", () => {
    const result = DeviationArraySchema.safeParse(deviationsRaw);
    expect(result.success, result.success ? "" : JSON.stringify((result as { error: unknown }).error)).toBe(true);
  });

  it("has at least 2 deviations", () => {
    const devs = DeviationArraySchema.parse(deviationsRaw);
    expect(devs.length).toBeGreaterThanOrEqual(2);
  });

  it("all deviations are ai_proposed", () => {
    const devs = DeviationArraySchema.parse(deviationsRaw);
    for (const dev of devs) {
      expect(dev.ai_proposed).toBe(true);
    }
  });

  it("all deviations have citations", () => {
    const devs = DeviationArraySchema.parse(deviationsRaw);
    for (const dev of devs) {
      expect(dev.citations.length).toBeGreaterThan(0);
    }
  });

  it("all deviation asset_ids resolve to real asset ids", () => {
    const assets = AssetArraySchema.parse(assetsRaw);
    const assetIds = new Set(assets.map((a) => a.id));
    const devs = DeviationArraySchema.parse(deviationsRaw);
    for (const dev of devs) {
      expect(assetIds.has(dev.asset_id), `asset_id "${dev.asset_id}" on deviation "${dev.id}" not found`).toBe(true);
    }
  });

  it("all deviation checklist_instance_ids resolve to real checklist ids", () => {
    const checklists = ChecklistArraySchema.parse(checklistsRaw);
    const clIds = new Set(checklists.map((cl) => cl.id));
    const devs = DeviationArraySchema.parse(deviationsRaw);
    for (const dev of devs) {
      expect(clIds.has(dev.checklist_instance_id), `checklist_instance_id "${dev.checklist_instance_id}" on deviation "${dev.id}" not found`).toBe(true);
    }
  });

  it("all citation docIds in deviations resolve to real document ids", () => {
    const docs = DocumentArraySchema.parse(documentsRaw);
    const docIds = new Set(docs.map((d) => d.id));
    const devs = DeviationArraySchema.parse(deviationsRaw);
    for (const dev of devs) {
      for (const citation of dev.citations) {
        expect(docIds.has(citation.docId), `docId "${citation.docId}" in deviation "${dev.id}" not found`).toBe(true);
      }
    }
  });

  it("deviations have draft_rfi data", () => {
    const devs = DeviationArraySchema.parse(deviationsRaw);
    for (const dev of devs) {
      expect(dev.draft_rfi_title).toBeTruthy();
    }
  });

  it("all deviation ids are unique", () => {
    const devs = DeviationArraySchema.parse(deviationsRaw);
    const ids = devs.map((d) => d.id);
    expect(ids.length).toBe(new Set(ids).size);
  });
});

describe("users.json parses against UserSchema", () => {
  it("parses all users successfully", () => {
    const result = UserArraySchema.safeParse(usersRaw);
    expect(result.success, result.success ? "" : JSON.stringify((result as { error: unknown }).error)).toBe(true);
  });

  it("has exactly 4 users (one per persona)", () => {
    const users = UserArraySchema.parse(usersRaw);
    expect(users.length).toBe(4);
  });

  it("has one user per persona key", () => {
    const users = UserArraySchema.parse(usersRaw);
    const personas = new Set(users.map((u) => u.persona));
    expect(personas.has("cm")).toBe(true);
    expect(personas.has("oca")).toBe(true);
    expect(personas.has("cx_engineer")).toBe(true);
    expect(personas.has("field_tech")).toBe(true);
  });

  it("all user ids are unique", () => {
    const users = UserArraySchema.parse(usersRaw);
    const ids = users.map((u) => u.id);
    expect(ids.length).toBe(new Set(ids).size);
  });
});
