import asyncio
import json
import logging
from typing import Dict, Set, Optional, Any
from fastapi import WebSocket, WebSocketDisconnect

logger = logging.getLogger("smartattend.realtime")

class SessionBroadcastManager:
    """
    Thread-safe Real-Time Session Broadcast Manager for SmartAttend AI.
    Distributes live attendance events, QR rotations, and session state changes
    simultaneously over WebSockets and Server-Sent Events (SSE) to connected faculty,
    students, and administrators.
    """
    def __init__(self):
        # Maps session_id (str) -> Set of active WebSocket connections
        self._active_websockets: Dict[str, Set[WebSocket]] = {}
        # Maps session_id (str) -> Set of active SSE asyncio.Queue instances
        self._active_sse_queues: Dict[str, Set[asyncio.Queue]] = {}
        # Cached reference to running event loop for thread-safe cross-thread dispatch
        self._loop: Optional[asyncio.AbstractEventLoop] = None
        self._lock = asyncio.Lock()

    def set_loop(self, loop: asyncio.AbstractEventLoop):
        self._loop = loop

    def get_loop(self) -> Optional[asyncio.AbstractEventLoop]:
        if self._loop and not self._loop.is_closed():
            return self._loop
        try:
            return asyncio.get_running_loop()
        except RuntimeError:
            return None

    # --------------------------------------------------------------------------
    # WebSocket Connection Management
    # --------------------------------------------------------------------------
    async def connect_websocket(self, session_id: str, websocket: WebSocket):
        await websocket.accept()
        if session_id not in self._active_websockets:
            self._active_websockets[session_id] = set()
        self._active_websockets[session_id].add(websocket)
        logger.info(f"[RealTime WS] Client connected to session {session_id}. Active: {len(self._active_websockets[session_id])}")

    def disconnect_websocket(self, session_id: str, websocket: WebSocket):
        if session_id in self._active_websockets:
            self._active_websockets[session_id].discard(websocket)
            if not self._active_websockets[session_id]:
                del self._active_websockets[session_id]
        logger.info(f"[RealTime WS] Client disconnected from session {session_id}")

    # --------------------------------------------------------------------------
    # Server-Sent Events (SSE) Queue Management
    # --------------------------------------------------------------------------
    def connect_sse(self, session_id: str) -> asyncio.Queue:
        queue: asyncio.Queue = asyncio.Queue()
        if session_id not in self._active_sse_queues:
            self._active_sse_queues[session_id] = set()
        self._active_sse_queues[session_id].add(queue)
        logger.info(f"[RealTime SSE] Client connected to session {session_id}. Active: {len(self._active_sse_queues[session_id])}")
        return queue

    def disconnect_sse(self, session_id: str, queue: asyncio.Queue):
        if session_id in self._active_sse_queues:
            self._active_sse_queues[session_id].discard(queue)
            if not self._active_sse_queues[session_id]:
                del self._active_sse_queues[session_id]
        logger.info(f"[RealTime SSE] Client disconnected from session {session_id}")

    # --------------------------------------------------------------------------
    # Thread-Safe Event Dispatch
    # --------------------------------------------------------------------------
    async def _async_broadcast(self, session_id: str, event_data: Dict[str, Any]):
        message_json = json.dumps(event_data, default=str)

        # 1. Broadcast to WebSockets
        ws_targets = list(self._active_websockets.get(session_id, set()))
        for ws in ws_targets:
            try:
                await ws.send_text(message_json)
            except Exception as e:
                logger.debug(f"[RealTime WS] Send error: {e}, removing dead socket.")
                self.disconnect_websocket(session_id, ws)

        # 2. Broadcast to SSE queues
        sse_targets = list(self._active_sse_queues.get(session_id, set()))
        for q in sse_targets:
            try:
                q.put_nowait(event_data)
            except Exception as e:
                logger.debug(f"[RealTime SSE] Queue put error: {e}")

    def broadcast_to_session(self, session_id: str, event_data: Dict[str, Any]):
        """
        Thread-safe broadcast method. Can be called safely from either async handlers
        or synchronous threadpool endpoints (FastAPI 'def' endpoints).
        """
        if not session_id:
            return

        session_key = str(session_id)
        loop = self.get_loop()

        if loop and loop.is_running():
            try:
                # If we're already on the running event loop
                current_loop = asyncio.get_running_loop()
                if current_loop is loop:
                    asyncio.create_task(self._async_broadcast(session_key, event_data))
                    return
            except RuntimeError:
                pass
            # Called from a background thread in threadpool
            asyncio.run_coroutine_threadsafe(self._async_broadcast(session_key, event_data), loop)
        else:
            logger.warning(f"[RealTime] Event loop not active for broadcast to session {session_key}")

    def get_subscribers_count(self, session_id: str) -> int:
        session_key = str(session_id)
        ws_count = len(self._active_websockets.get(session_key, set()))
        sse_count = len(self._active_sse_queues.get(session_key, set()))
        return ws_count + sse_count


# Global singleton instance
broadcast_manager = SessionBroadcastManager()

