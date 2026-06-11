import { describe, it, expect } from "vitest";
import {
  DocumentSchema,
  DocumentArraySchema,
  ChecklistSchema,
  ChecklistArraySchema,
  CitationSchema,
  DeviationSchema,
  DeviationArraySchema,
  UserSchema,
  UserArraySchema,
  PersonaKeySchema,
} from "../fixtures/schema";

describe("DocumentSchema", () => {
  it("parses a valid document", () => {
    const result = DocumentSchema.parse({
      id: "doc-1",
      title: "UPS Cut Sheet",
      doc_type: "cut_sheet",
      version: "Rev A",
      last_updated: "2026-01-01",
    });
    expect(result.id).toBe("doc-1");
    expect(result.pages).toEqual([]);
  });

  it("parses a document with pages", () => {
    const result = DocumentSchema.parse({
      id: "doc-2",
      title: "BOD",
      doc_type: "bod",
      version: "v1",
      last_updated: "2026-01-01",
      pages: [
        { page: 1, summary: "Overview" },
        { page: 2, summary: "Power" },
      ],
    });
    expect(result.pages).toHaveLength(2);
    expect(result.pages[0].page).toBe(1);
  });

  it("rejects invalid doc_type", () => {
    expect(() =>
      DocumentSchema.parse({
        id: "x",
        title: "x",
        doc_type: "invalid_type",
        version: "v1",
        last_updated: "2026-01-01",
      })
    ).toThrow();
  });

  it("parses all valid doc_type values", () => {
    const types = [
      "drawing", "spec", "submittal_pdf", "opr", "bod",
      "sequence_of_operations", "cut_sheet", "o_and_m_manual",
      "photo", "datalog", "schedule_xlsx", "report",
    ] as const;
    for (const doc_type of types) {
      expect(() =>
        DocumentSchema.parse({ id: "x", title: "x", doc_type, version: "v1", last_updated: "2026-01-01" })
      ).not.toThrow();
    }
  });

  it("parses an array of documents", () => {
    const result = DocumentArraySchema.parse([
      { id: "d1", title: "A", doc_type: "spec", version: "v1", last_updated: "2026-01-01" },
      { id: "d2", title: "B", doc_type: "bod", version: "v2", last_updated: "2026-02-01" },
    ]);
    expect(result).toHaveLength(2);
  });
});

describe("CitationSchema", () => {
  it("parses a valid citation", () => {
    const result = CitationSchema.parse({ docId: "doc-1", page: 3 });
    expect(result.docId).toBe("doc-1");
    expect(result.page).toBe(3);
  });

  it("parses a citation with excerpt", () => {
    const result = CitationSchema.parse({ docId: "doc-1", page: 5, excerpt: "test excerpt" });
    expect(result.excerpt).toBe("test excerpt");
  });

  it("rejects a non-positive page number", () => {
    expect(() => CitationSchema.parse({ docId: "doc-1", page: 0 })).toThrow();
  });
});

describe("ChecklistSchema", () => {
  it("parses a valid checklist", () => {
    const result = ChecklistSchema.parse({
      id: "cl-1",
      title: "UPS-01 L2",
      level: "L2",
      status: "draft",
      asset_id: "asset-ups-01",
    });
    expect(result.steps).toEqual([]);
    expect(result.citations).toEqual([]);
    expect(result.ai_drafted).toBe(false);
  });

  it("parses a checklist with steps and citations", () => {
    const result = ChecklistSchema.parse({
      id: "cl-2",
      title: "GEN-1 L2",
      level: "L2",
      status: "active",
      asset_id: "asset-gen-1",
      ai_drafted: true,
      confidence: "high",
      citations: [{ docId: "doc-bod", page: 4, excerpt: "generator spec" }],
      steps: [
        {
          id: "cl-2-s1",
          order: 1,
          description: "Check fuel level",
          expected_result: "≥ 90%",
          citations: [{ docId: "doc-bod", page: 4 }],
        },
      ],
    });
    expect(result.steps).toHaveLength(1);
    expect(result.citations).toHaveLength(1);
    expect(result.ai_drafted).toBe(true);
    expect(result.confidence).toBe("high");
  });

  it("rejects invalid level", () => {
    expect(() =>
      ChecklistSchema.parse({
        id: "x",
        title: "x",
        level: "L6",
        status: "draft",
        asset_id: "a",
      })
    ).toThrow();
  });

  it("rejects invalid status", () => {
    expect(() =>
      ChecklistSchema.parse({
        id: "x",
        title: "x",
        level: "L2",
        status: "unknown_status",
        asset_id: "a",
      })
    ).toThrow();
  });

  it("rejects invalid confidence value", () => {
    expect(() =>
      ChecklistSchema.parse({
        id: "x",
        title: "x",
        level: "L2",
        status: "draft",
        asset_id: "a",
        confidence: "very_high",
      })
    ).toThrow();
  });

  it("parses all valid level values", () => {
    const levels = ["L1", "L2", "L3", "L4", "L5"] as const;
    for (const level of levels) {
      expect(() =>
        ChecklistSchema.parse({ id: "x", title: "x", level, status: "draft", asset_id: "a" })
      ).not.toThrow();
    }
  });
});

describe("DeviationSchema", () => {
  it("parses a valid deviation", () => {
    const result = DeviationSchema.parse({
      id: "dev-1",
      tag: "DEV-001",
      title: "Transfer time exceeds spec",
      description: "Measured 7.2ms vs 4ms spec",
      status: "proposed",
      asset_id: "asset-ups-01",
      checklist_instance_id: "cl-ups-01-l2",
    });
    expect(result.id).toBe("dev-1");
    expect(result.ai_proposed).toBe(false);
    expect(result.citations).toEqual([]);
  });

  it("parses a deviation with ai fields", () => {
    const result = DeviationSchema.parse({
      id: "dev-2",
      tag: "DEV-002",
      title: "Airflow deficit",
      description: "12% below minimum",
      status: "accepted_as_built",
      asset_id: "asset-crah-01",
      checklist_instance_id: "cl-crah-01-l2",
      ai_proposed: true,
      ai_reasoning: "Pattern match to prior deviations",
      confidence: "high",
      citations: [{ docId: "doc-bod", page: 7 }],
      draft_rfi_title: "RFI-001: Airflow gap",
    });
    expect(result.ai_proposed).toBe(true);
    expect(result.confidence).toBe("high");
    expect(result.citations).toHaveLength(1);
  });

  it("rejects invalid status", () => {
    expect(() =>
      DeviationSchema.parse({
        id: "x",
        tag: "DEV-X",
        title: "x",
        description: "x",
        status: "invalid_status",
        asset_id: "a",
        checklist_instance_id: "cl-1",
      })
    ).toThrow();
  });

  it("parses all valid deviation statuses", () => {
    const statuses = ["proposed", "confirmed", "in_review", "accepted_as_built", "rework_required", "closed"] as const;
    for (const status of statuses) {
      expect(() =>
        DeviationSchema.parse({
          id: "x", tag: "DEV-X", title: "x", description: "x",
          status, asset_id: "a", checklist_instance_id: "cl-1",
        })
      ).not.toThrow();
    }
  });
});

describe("PersonaKeySchema", () => {
  it("parses all valid persona keys", () => {
    const keys = ["cm", "oca", "cx_engineer", "field_tech"] as const;
    for (const key of keys) {
      expect(() => PersonaKeySchema.parse(key)).not.toThrow();
    }
  });

  it("rejects invalid persona key", () => {
    expect(() => PersonaKeySchema.parse("admin")).toThrow();
  });
});

describe("UserSchema", () => {
  it("parses a valid user", () => {
    const result = UserSchema.parse({
      id: "user-1",
      name: "Alice Smith",
      email: "alice@example.com",
      persona: "oca",
      avatar_initials: "AS",
      avatar_color: "#7C3AED",
    });
    expect(result.persona).toBe("oca");
    expect(result.avatar_initials).toBe("AS");
  });

  it("rejects invalid email", () => {
    expect(() =>
      UserSchema.parse({
        id: "u1", name: "Bob", email: "not-an-email",
        persona: "cm", avatar_initials: "B", avatar_color: "#000",
      })
    ).toThrow();
  });

  it("rejects invalid persona", () => {
    expect(() =>
      UserSchema.parse({
        id: "u1", name: "Bob", email: "bob@example.com",
        persona: "superadmin", avatar_initials: "B", avatar_color: "#000",
      })
    ).toThrow();
  });

  it("parses an array of users", () => {
    const result = UserArraySchema.parse([
      { id: "u1", name: "Alice", email: "a@example.com", persona: "cm", avatar_initials: "A", avatar_color: "#000" },
      { id: "u2", name: "Bob", email: "b@example.com", persona: "field_tech", avatar_initials: "B", avatar_color: "#111" },
    ]);
    expect(result).toHaveLength(2);
  });
});
