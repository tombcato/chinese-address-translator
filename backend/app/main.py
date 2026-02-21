from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import translate, geocode, feedback

app = FastAPI(
    title="Address Translator API",
    description="Translate Chinese addresses to English format",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(translate.router, prefix="/api", tags=["translate"])
app.include_router(geocode.router, prefix="/api", tags=["geocode"])
app.include_router(feedback.router, prefix="/api", tags=["feedback"])


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok"}
