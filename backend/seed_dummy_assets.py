"""Seed dummy spaces, asset types, systems, assets, and points for a project."""
from __future__ import annotations

import asyncio
import json
import os
import sys
import uuid

import asyncpg
from dotenv import load_dotenv

load_dotenv()

PROJECT_ID = sys.argv[1] if len(sys.argv) > 1 else "06dc39a9-ac11-4a52-8a2c-5f09ea02ff2a"


async def main() -> None:
    conn = await asyncpg.connect(os.environ["DATABASE_URL"])
    pid = uuid.UUID(PROJECT_ID)

    async with conn.transaction():
        # Spaces: campus → building → floor → room(s)
        campus = uuid.uuid4()
        await conn.execute(
            "INSERT INTO spaces (id, project_id, parent_space_id, kind, name, ordinal) VALUES ($1,$2,NULL,'campus','North Campus',1)",
            campus, pid,
        )
        bld_a = uuid.uuid4()
        bld_b = uuid.uuid4()
        await conn.execute(
            "INSERT INTO spaces (id, project_id, parent_space_id, kind, name, ordinal) VALUES ($1,$2,$3,'building','Building A',1)",
            bld_a, pid, campus,
        )
        await conn.execute(
            "INSERT INTO spaces (id, project_id, parent_space_id, kind, name, ordinal) VALUES ($1,$2,$3,'building','Building B',2)",
            bld_b, pid, campus,
        )
        floor_1 = uuid.uuid4()
        floor_2 = uuid.uuid4()
        await conn.execute(
            "INSERT INTO spaces (id, project_id, parent_space_id, kind, name, ordinal) VALUES ($1,$2,$3,'floor','Floor 1',1)",
            floor_1, pid, bld_a,
        )
        await conn.execute(
            "INSERT INTO spaces (id, project_id, parent_space_id, kind, name, ordinal) VALUES ($1,$2,$3,'floor','Floor 2',2)",
            floor_2, pid, bld_a,
        )
        mech_room = uuid.uuid4()
        elec_room = uuid.uuid4()
        await conn.execute(
            "INSERT INTO spaces (id, project_id, parent_space_id, kind, name, ordinal) VALUES ($1,$2,$3,'room','Mechanical Room 101',1)",
            mech_room, pid, floor_1,
        )
        await conn.execute(
            "INSERT INTO spaces (id, project_id, parent_space_id, kind, name, ordinal) VALUES ($1,$2,$3,'room','Electrical Room 102',2)",
            elec_room, pid, floor_1,
        )

        # Asset types
        ahu_type = uuid.uuid4()
        chiller_type = uuid.uuid4()
        pump_type = uuid.uuid4()
        vfd_type = uuid.uuid4()
        await conn.execute(
            "INSERT INTO asset_types (id, project_id, name, description, expected_attributes) VALUES ($1,$2,'Air Handling Unit','AHU serving conditioned spaces',$3)",
            ahu_type, pid, json.dumps({"cfm": "number", "filter_type": "string"}),
        )
        await conn.execute(
            "INSERT INTO asset_types (id, project_id, name, description, expected_attributes) VALUES ($1,$2,'Chiller','Water-cooled chiller',$3)",
            chiller_type, pid, json.dumps({"tons": "number", "refrigerant": "string"}),
        )
        await conn.execute(
            "INSERT INTO asset_types (id, project_id, name, description, expected_attributes) VALUES ($1,$2,'Pump','Centrifugal pump',$3)",
            pump_type, pid, json.dumps({"hp": "number", "gpm": "number"}),
        )
        await conn.execute(
            "INSERT INTO asset_types (id, project_id, name, description, expected_attributes) VALUES ($1,$2,'VFD','Variable Frequency Drive',$3)",
            vfd_type, pid, json.dumps({"hp": "number", "voltage": "number"}),
        )

        # Systems
        chw_sys = uuid.uuid4()
        hvac_sys = uuid.uuid4()
        await conn.execute(
            "INSERT INTO systems (id, project_id, parent_system_id, name, description) VALUES ($1,$2,NULL,'Chilled Water','Primary CHW loop')",
            chw_sys, pid,
        )
        await conn.execute(
            "INSERT INTO systems (id, project_id, parent_system_id, name, description) VALUES ($1,$2,NULL,'HVAC','Building HVAC distribution')",
            hvac_sys, pid,
        )

        # Assets
        ahu1 = uuid.uuid4()
        ahu2 = uuid.uuid4()
        ch1 = uuid.uuid4()
        ch2 = uuid.uuid4()
        p1 = uuid.uuid4()
        p2 = uuid.uuid4()
        vfd1 = uuid.uuid4()

        assets = [
            (ahu1, ahu_type, floor_2, None, "AHU-01", "Penthouse AHU 1", "Trane", "M-Series", "TRN-2024-001", {"cfm": 25000, "filter_type": "MERV-13"}),
            (ahu2, ahu_type, floor_2, None, "AHU-02", "Penthouse AHU 2", "Trane", "M-Series", "TRN-2024-002", {"cfm": 25000, "filter_type": "MERV-13"}),
            (ch1, chiller_type, mech_room, None, "CH-01", "Chiller 1", "Carrier", "23XRV", "CAR-19000-A", {"tons": 500, "refrigerant": "R-134a"}),
            (ch2, chiller_type, mech_room, None, "CH-02", "Chiller 2", "Carrier", "23XRV", "CAR-19000-B", {"tons": 500, "refrigerant": "R-134a"}),
            (p1, pump_type, mech_room, None, "P-CHW-01", "CHW Pump 1", "Bell & Gossett", "e-1510", "BG-887766", {"hp": 50, "gpm": 1200}),
            (p2, pump_type, mech_room, None, "P-CHW-02", "CHW Pump 2", "Bell & Gossett", "e-1510", "BG-887767", {"hp": 50, "gpm": 1200}),
            (vfd1, vfd_type, elec_room, p1, "VFD-P-CHW-01", "VFD for CHW Pump 1", "ABB", "ACH580", "ABB-VFD-44321", {"hp": 50, "voltage": 480}),
        ]
        for aid, atype, space, parent, tag, name, mfr, model, serial, plate in assets:
            await conn.execute(
                """
                INSERT INTO assets (id, project_id, parent_asset_id, asset_type_id, space_id, tag, name, status, manufacturer, model, serial, nameplate_data)
                VALUES ($1,$2,$3,$4,$5,$6,$7,'active',$8,$9,$10,$11)
                """,
                aid, pid, parent, atype, space, tag, name, mfr, model, serial, json.dumps(plate),
            )

        # System membership
        for aid in (ahu1, ahu2):
            await conn.execute(
                "INSERT INTO asset_system_memberships (system_id, asset_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
                hvac_sys, aid,
            )
        for aid in (ch1, ch2, p1, p2):
            await conn.execute(
                "INSERT INTO asset_system_memberships (system_id, asset_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
                chw_sys, aid,
            )

        # Points on chiller 1
        points = [
            (ch1, "CHWS-T", "Chilled water supply temp", "AI", 30.0, 60.0, "degF"),
            (ch1, "CHWR-T", "Chilled water return temp", "AI", 30.0, 70.0, "degF"),
            (ch1, "CH-RUN", "Chiller run status", "BI", None, None, None),
            (p1, "PUMP-RUN", "Pump run status", "BI", None, None, None),
            (p1, "PUMP-SPD", "Pump speed feedback", "AI", 0.0, 100.0, "%"),
            (ahu1, "SAT", "Supply air temp", "AI", 40.0, 90.0, "degF"),
            (ahu1, "SAF-RUN", "Supply fan run", "BI", None, None, None),
        ]
        for asset_id, tag, desc, sig, lo, hi, units in points:
            await conn.execute(
                """
                INSERT INTO points (id, asset_id, tag, description, signal_type, range_low, range_high, engineering_units)
                VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7)
                """,
                asset_id, tag, desc, sig, lo, hi, units,
            )

    counts = {}
    for t in ("spaces", "asset_types", "systems", "assets", "points"):
        if t == "points":
            counts[t] = await conn.fetchval(
                "SELECT count(*) FROM points p JOIN assets a ON a.id=p.asset_id WHERE a.project_id=$1", pid
            )
        else:
            counts[t] = await conn.fetchval(
                f"SELECT count(*) FROM {t} WHERE project_id=$1", pid
            )
    print(f"Seeded project {PROJECT_ID}: {counts}")
    await conn.close()


if __name__ == "__main__":
    asyncio.run(main())
