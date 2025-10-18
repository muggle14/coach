import os
from typing import Any, Dict, List
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse
import httpx
from bs4 import BeautifulSoup
from urllib.parse import urlparse


APP_NAME = "web_curator"
APP_VERSION = "0.1.0"

WEB_TOKEN = os.environ.get("WEB_TOKEN", "")
ALLOW = {h.strip().lower() for h in os.environ.get("ALLOW", "").split(",") if h.strip()}

app = FastAPI(title=f"MCP {APP_NAME}")


def _authz(request: Request) -> None:
    auth = request.headers.get("Authorization", "")
    if not WEB_TOKEN or auth != f"Bearer {WEB_TOKEN}":
        raise HTTPException(status_code=401, detail="Unauthorized")


def _is_allowed_host(host: str) -> bool:
    h = (host or "").lower()
    if not ALLOW:
        return True
    if h in ALLOW:
        return True
    if h.startswith("www."):
        alt = h[4:]
        if alt in ALLOW:
            return True
    else:
        alt = f"www.{h}"
        if alt in ALLOW:
            return True
    return False


def _tool_specs() -> List[Dict[str, Any]]:
    return [
        {
            "name": "fetch_markdown",
            "description": "Fetch an allowlisted URL and return page text/markdown.",
            "inputSchema": {
                "type": "object",
                "properties": {"url": {"type": "string", "format": "uri"}},
                "required": ["url"],
            },
        }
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
            if name == "fetch_markdown":
                url = arguments.get("url")
                if not url:
                    raise HTTPException(status_code=400, detail="Missing url")
                host = urlparse(url).hostname or ""
                if not _is_allowed_host(host):
                    raise HTTPException(status_code=403, detail=f"Host not allowlisted: {host}")
                async with httpx.AsyncClient(follow_redirects=True, timeout=15.0) as client:
                    resp = await client.get(url)
                    resp.raise_for_status()
                    soup = BeautifulSoup(resp.text, "html.parser")
                    text = soup.get_text(" ")
                return JSONResponse({"jsonrpc": "2.0", "id": req_id, "result": _result_text(text)})

            raise HTTPException(status_code=404, detail=f"Unknown tool: {name}")

        return JSONResponse({"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": "Method not found"}}, status_code=404)
    except HTTPException as e:
        return JSONResponse(
            {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32000, "message": e.detail}}, status_code=e.status_code
        )
    except Exception as e:  # noqa: BLE001
        return JSONResponse(
            {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32001, "message": str(e)}}, status_code=500
        )
