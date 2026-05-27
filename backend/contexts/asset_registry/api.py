"""
Thin HTTP router for Asset Registry context.
Delegates all business logic to spaces.py (and future modules).
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query, Response
from fastapi.security import HTTPAuthorizationCredentials
from pydantic import BaseModel

from auth import security, get_current_user
from db import get_db_connection
from contexts.asset_registry import spaces as spaces_mod
from contexts.asset_registry import asset_types as asset_types_mod

router = APIRouter(prefix="/projects/{project_id}")


# ---------------------------------------------------------------------------
# Request models
# ---------------------------------------------------------------------------


class CreateSpaceRequest(BaseModel):
    kind: str
    name: str
    parent_space_id: str | None = None
    ordinal: int | None = None


class UpdateSpaceRequest(BaseModel):
    name: str | None = None
    parent_space_id: str | None = None
    ordinal: int | None = None


class CreateAssetTypeRequest(BaseModel):
    name: str
    description: str | None = None
    expected_attributes: dict[str, Any] | None = None


class UpdateAssetTypeRequest(BaseModel):
    name: str | None = None
    description: str | None = None
    expected_attributes: dict[str, Any] | None = None


# ---------------------------------------------------------------------------
# Space routes
# ---------------------------------------------------------------------------


@router.post("/spaces", status_code=201)
async def create_space(
    project_id: str,
    body: CreateSpaceRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict[str, Any]:
    await get_current_user(credentials)
    conn = await get_db_connection()
    try:
        result = await spaces_mod.create_space(
            conn,
            project_id=project_id,
            kind=body.kind,
            name=body.name,
            parent_space_id=body.parent_space_id,
            ordinal=body.ordinal,
        )
        return {k: str(v) if hasattr(v, "hex") else v for k, v in result.items()}
    finally:
        await conn.close()


@router.get("/spaces/{space_id}")
async def get_space(
    project_id: str,
    space_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict[str, Any]:
    await get_current_user(credentials)
    conn = await get_db_connection()
    try:
        result = await spaces_mod.get_space(conn, space_id=space_id, project_id=project_id)
        return {k: str(v) if hasattr(v, "hex") else v for k, v in result.items()}
    finally:
        await conn.close()


@router.get("/spaces")
async def list_spaces(
    project_id: str,
    parent_space_id: str | None = Query(default=None),
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> list[dict[str, Any]]:
    await get_current_user(credentials)
    conn = await get_db_connection()
    try:
        rows = await spaces_mod.list_spaces(
            conn,
            project_id=project_id,
            parent_space_id=parent_space_id,
        )
        return [{k: str(v) if hasattr(v, "hex") else v for k, v in r.items()} for r in rows]
    finally:
        await conn.close()


@router.patch("/spaces/{space_id}")
async def update_space(
    project_id: str,
    space_id: str,
    body: UpdateSpaceRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict[str, Any]:
    await get_current_user(credentials)
    conn = await get_db_connection()
    try:
        kwargs: dict[str, Any] = {"space_id": space_id, "project_id": project_id}
        if body.name is not None:
            kwargs["name"] = body.name
        if body.parent_space_id is not None:
            kwargs["parent_space_id"] = body.parent_space_id
        if body.ordinal is not None:
            kwargs["ordinal"] = body.ordinal
        result = await spaces_mod.update_space(conn, **kwargs)
        return {k: str(v) if hasattr(v, "hex") else v for k, v in result.items()}
    finally:
        await conn.close()


@router.delete("/spaces/{space_id}", status_code=204)
async def delete_space(
    project_id: str,
    space_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    response: Response = None,
) -> None:
    await get_current_user(credentials)
    conn = await get_db_connection()
    try:
        await spaces_mod.delete_space(conn, space_id=space_id, project_id=project_id)
    finally:
        await conn.close()


# ---------------------------------------------------------------------------
# AssetType routes
# ---------------------------------------------------------------------------


@router.post("/asset-types", status_code=201)
async def create_asset_type(
    project_id: str,
    body: CreateAssetTypeRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict[str, Any]:
    await get_current_user(credentials)
    conn = await get_db_connection()
    try:
        result = await asset_types_mod.create_asset_type(
            conn,
            project_id=project_id,
            name=body.name,
            description=body.description,
            expected_attributes=body.expected_attributes,
        )
        return {k: str(v) if hasattr(v, "hex") else v for k, v in result.items()}
    finally:
        await conn.close()


@router.get("/asset-types/{asset_type_id}")
async def get_asset_type(
    project_id: str,
    asset_type_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict[str, Any]:
    await get_current_user(credentials)
    conn = await get_db_connection()
    try:
        result = await asset_types_mod.get_asset_type(
            conn, asset_type_id=asset_type_id, project_id=project_id
        )
        return {k: str(v) if hasattr(v, "hex") else v for k, v in result.items()}
    finally:
        await conn.close()


@router.get("/asset-types")
async def list_asset_types(
    project_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> list[dict[str, Any]]:
    await get_current_user(credentials)
    conn = await get_db_connection()
    try:
        rows = await asset_types_mod.list_asset_types(conn, project_id=project_id)
        return [{k: str(v) if hasattr(v, "hex") else v for k, v in r.items()} for r in rows]
    finally:
        await conn.close()


@router.patch("/asset-types/{asset_type_id}")
async def update_asset_type(
    project_id: str,
    asset_type_id: str,
    body: UpdateAssetTypeRequest,
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict[str, Any]:
    await get_current_user(credentials)
    conn = await get_db_connection()
    try:
        kwargs: dict[str, Any] = {"asset_type_id": asset_type_id, "project_id": project_id}
        if body.name is not None:
            kwargs["name"] = body.name
        if body.description is not None:
            kwargs["description"] = body.description
        if body.expected_attributes is not None:
            kwargs["expected_attributes"] = body.expected_attributes
        result = await asset_types_mod.update_asset_type(conn, **kwargs)
        return {k: str(v) if hasattr(v, "hex") else v for k, v in result.items()}
    finally:
        await conn.close()


@router.delete("/asset-types/{asset_type_id}", status_code=204)
async def delete_asset_type(
    project_id: str,
    asset_type_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security),
    response: Response = None,
) -> None:
    await get_current_user(credentials)
    conn = await get_db_connection()
    try:
        await asset_types_mod.delete_asset_type(
            conn, asset_type_id=asset_type_id, project_id=project_id
        )
    finally:
        await conn.close()
