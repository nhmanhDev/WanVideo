import json
import uuid
import asyncio
import httpx
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

COMFY_URL = "http://127.0.0.1:8188"
COMFY_WS_URL = "ws://127.0.0.1:8188/ws"
CLIENT_ID = str(uuid.uuid4())

from fastapi.responses import FileResponse
import os

# In-memory storage for jobs
jobs = {}

@app.get("/api/video/{filename}")
async def get_video(filename: str):
    file_path = f"/home/amcare/AI_Video/ComfyUI/output/{filename}"
    if os.path.exists(file_path):
        return FileResponse(file_path, media_type="video/mp4")
    return {"error": "File not found"}

def create_wan_workflow(prompt: str, seed: int = None, width: int = 832, height: int = 480, length: int = 33, steps: int = 30):
    if seed is None:
        seed = random.randint(0, 999999999999999)
        
    return {
        "3": {
            "class_type": "KSampler",
            "inputs": {
                "seed": seed,
                "steps": steps,
                "cfg": 6.0,
                "sampler_name": "uni_pc",
                "scheduler": "simple",
                "denoise": 1.0,
                "model": ["37", 0],
                "positive": ["6", 0],
                "negative": ["7", 0],
                "latent_image": ["40", 0]
            }
        },
        "6": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "text": prompt,
                "clip": ["38", 0]
            }
        },
        "7": {
            "class_type": "CLIPTextEncode",
            "inputs": {
                "text": "Overexposure, static, blurred details, subtitles, paintings, pictures, still, overall gray, worst quality, low quality, JPEG compression residue, ugly, mutilated, redundant fingers, poorly painted hands, poorly painted faces, deformed, disfigured, deformed limbs, fused fingers, cluttered background, three legs, a lot of people in the background, upside down",
                "clip": ["38", 0]
            }
        },
        "8": {
            "class_type": "VAEDecode",
            "inputs": {
                "samples": ["3", 0],
                "vae": ["39", 0]
            }
        },
        "37": {
            "class_type": "UnetLoaderGGUF",
            "inputs": {
                "unet_name": "Wan2.1-T2V-1.3B-Q8_0.gguf"
            }
        },
        "38": {
            "class_type": "CLIPLoader",
            "inputs": {
                "clip_name": "umt5_xxl_fp8_e4m3fn_scaled.safetensors",
                "type": "wan",
                "device": "default"
            }
        },
        "39": {
            "class_type": "VAELoader",
            "inputs": {
                "vae_name": "wan_2.1_vae.safetensors"
            }
        },
        "40": {
            "class_type": "EmptyHunyuanLatentVideo",
            "inputs": {
                "width": width,
                "height": height,
                "length": length,
                "batch_size": 1
            }
        },
        "47": {
            "class_type": "VHS_VideoCombine",
            "inputs": {
                "frame_rate": 24.0,
                "loop_count": 0,
                "filename_prefix": "leonardo_mvp",
                "format": "video/h264-mp4",
                "pix_fmt": "yuv420p",
                "crf": 19,
                "save_metadata": True,
                "pingpong": False,
                "save_output": True,
                "images": ["8", 0]
            }
        }
    }

async def track_comfyui():
    import websockets
    uri = f"ws://127.0.0.1:8188/ws?clientId={CLIENT_ID}"
    
    while True:
        try:
            async with websockets.connect(uri) as websocket:
                print(f"Connected to ComfyUI websocket as {CLIENT_ID}")
                while True:
                    msg = await websocket.recv()
                    if isinstance(msg, str):
                        data = json.loads(msg)
                        msg_type = data.get("type")
                        payload = data.get("data", {})
                        
                        prompt_id = payload.get("prompt_id")
                        
                        if msg_type == "progress":
                            if prompt_id in jobs:
                                value = payload.get("value", 0)
                                max_val = payload.get("max", 1)
                                percentage = int((value / max_val) * 100)
                                jobs[prompt_id]["progress"] = percentage
                                
                        elif msg_type == "executing":
                            node = payload.get("node")
                            if prompt_id in jobs and node is None:
                                # Execution finished
                                jobs[prompt_id]["progress"] = 100
                                jobs[prompt_id]["status"] = "completed"
                                
                                # Fetch history to get filename
                                async with httpx.AsyncClient() as client:
                                    try:
                                        res = await client.get(f"{COMFY_URL}/history/{prompt_id}")
                                        history = res.json()
                                        if prompt_id in history:
                                            outputs = history[prompt_id].get("outputs", {})
                                            for node_id, output in outputs.items():
                                                # Look for 'gifs', 'videos', 'images' array in output
                                                for key in ["gifs", "videos", "images"]:
                                                    if key in output and len(output[key]) > 0:
                                                        filename = output[key][0].get("filename")
                                                        jobs[prompt_id]["video_url"] = f"http://127.0.0.1:8000/api/video/{filename}"
                                                        break
                                    except Exception as e:
                                        print(f"Error fetching history: {e}")
                                
        except Exception as e:
            print(f"Websocket connection failed: {e}. Retrying in 5s...")
            await asyncio.sleep(5)

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(track_comfyui())

@app.post("/api/generate")
async def generate(prompt: str, resolution: str = "720p", ratio: str = "16:9", steps: int = 30, length: int = 33, seed: int = None):
    # Determine dimensions based on ratio
    width, height = 832, 480 # Default (16:9)
    if ratio == "9:16":
        width, height = 480, 832
    elif ratio == "1:1":
        width, height = 640, 640
    elif ratio == "2:3":
        width, height = 512, 768
    elif ratio == "4:5":
        width, height = 576, 720
        
    workflow = create_wan_workflow(prompt, seed=seed, width=width, height=height, length=length, steps=steps)
    
    payload = {
        "prompt": workflow,
        "client_id": CLIENT_ID
    }
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(f"{COMFY_URL}/prompt", json=payload)
            response.raise_for_status()
            data = response.json()
            prompt_id = data["prompt_id"]
            
            jobs[prompt_id] = {
                "status": "processing",
                "progress": 0,
                "video_url": None
            }
            
            return {"job_id": prompt_id, "status": "processing"}
        except Exception as e:
            return {"error": str(e)}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            await asyncio.sleep(1)
            await websocket.send_json({"type": "progress", "data": jobs})
    except WebSocketDisconnect:
        pass
