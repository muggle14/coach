import os
import json
from typing import Any, Dict, List
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse


APP_NAME = "frameworks-fs"
APP_VERSION = "0.1.0"

FS_TOKEN = os.environ.get("FS_TOKEN", "")
FS_ROOT = os.environ.get("FS_ROOT", os.path.abspath(os.path.join(os.getcwd(), "frameworks")))

app = FastAPI(title=f"MCP {APP_NAME}")


def _authz(request: Request) -> None:
    auth = request.headers.get("Authorization", "")
    if not FS_TOKEN or auth != f"Bearer {FS_TOKEN}":
        raise HTTPException(status_code=401, detail="Unauthorized")


def _safe_path(rel: str) -> str:
    candidate = os.path.normpath(os.path.join(FS_ROOT, rel))
    if not candidate.startswith(os.path.abspath(FS_ROOT)):
        raise HTTPException(status_code=400, detail="Invalid path")
    return candidate


def _tool_specs() -> List[Dict[str, Any]]:
    return [
        {
            "name": "fs_list",
            "description": "List files under the frameworks root relative path.",
            "inputSchema": {
                "type": "object",
                "properties": {"path": {"type": "string", "default": "."}},
                "required": [],
            },
        },
        {
            "name": "fs_read",
            "description": "Read a text file under the frameworks root.",
            "inputSchema": {
                "type": "object",
                "properties": {"path": {"type": "string"}},
                "required": ["path"],
            },
        },
        {
            "name": "fs_write",
            "description": "Write a text file under the frameworks root (creates directories).",
            "inputSchema": {
                "type": "object",
                "properties": {
                    "path": {"type": "string"},
                    "content": {"type": "string"},
                },
                "required": ["path", "content"],
            },
        },
    ]


def _result_text(text: str) -> Dict[str, Any]:
    return {"content": [{"type": "text", "text": text}]}


@app.post("/mcp")
async def mcp_endpoint(request: Request) -> JSONResponse:
    _authz(request)
    body = await request.json()
    method = body.get("method")
    req_id = body.get("id")
    params = body.get("params", {})

    try:
        if method == "initialize":
            result = {
                "protocolVersion": params.get("protocolVersion", "2025-06-18"),
                "capabilities": {"tools": {}},
                "serverInfo": {"name": APP_NAME, "version": APP_VERSION},
            }
            return JSONResponse({"jsonrpc": "2.0", "id": req_id, "result": result})

        if method == "tools/list":
            return JSONResponse({"jsonrpc": "2.0", "id": req_id, "result": {"tools": _tool_specs()}})

        if method == "tools/call":
            name = params.get("name")
            arguments = params.get("arguments", {})
            if name == "fs_list":
                rel = arguments.get("path", ".")
                base = _safe_path(rel)
                if not os.path.isdir(base):
                    raise HTTPException(status_code=400, detail="Not a directory")
                entries = sorted(os.listdir(base))
                return JSONResponse({"jsonrpc": "2.0", "id": req_id, "result": _result_text("\n".join(entries))})

            if name == "fs_read":
                rel = arguments.get("path")
                if not rel:
                    raise HTTPException(status_code=400, detail="Missing path")
                fp = _safe_path(rel)
                with open(fp, "r", encoding="utf-8") as f:
                    content = f.read()
                return JSONResponse({"jsonrpc": "2.0", "id": req_id, "result": _result_text(content)})

            if name == "fs_write":
                rel = arguments.get("path")
                content = arguments.get("content", "")
                if not rel:
                    raise HTTPException(status_code=400, detail="Missing path")
                fp = _safe_path(rel)
                os.makedirs(os.path.dirname(fp), exist_ok=True)
                with open(fp, "w", encoding="utf-8") as f:
                    f.write(content)
                return JSONResponse({"jsonrpc": "2.0", "id": req_id, "result": _result_text("ok")})

            raise HTTPException(status_code=404, detail=f"Unknown tool: {name}")

        # Unknown method
        return JSONResponse({"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": "Method not found"}}, status_code=404)
    except HTTPException as e:
        return JSONResponse(
            {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32000, "message": e.detail}}, status_code=e.status_code
        )
    except Exception as e:  # noqa: BLE001
        return JSONResponse(
            {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32001, "message": str(e)}}, status_code=500
        )

