"""
APKShield AI — Gemini 2.5 Pro Client
Structured JSON output from Google Generative AI
"""
import json
import logging
from typing import Optional

import google.generativeai as genai

from app.config import settings

logger = logging.getLogger(__name__)


class GeminiClient:
    def __init__(self):
        if settings.is_ai_enabled:
            genai.configure(api_key=settings.google_api_key)
            self.model = genai.GenerativeModel(
                model_name=settings.gemini_model,
                generation_config=genai.GenerationConfig(
                    response_mime_type="application/json",
                    temperature=0.1,  # Low temperature for deterministic analysis
                    top_p=0.9,
                    max_output_tokens=8192,
                ),
            )
        else:
            self.model = None

    async def generate_json(
        self,
        system_prompt: str,
        user_prompt: str,
        fallback: Optional[dict] = None,
    ) -> dict:
        """Generate structured JSON from Gemini."""
        if not self.model:
            logger.warning("[Gemini] AI disabled — no API key")
            return fallback or {}

        try:
            logger.info("[Gemini] Generating response...")
            response = self.model.generate_content(
                f"{system_prompt}\n\n{user_prompt}"
            )
            text = response.text.strip()

            # Clean JSON markers if present
            if text.startswith("```json"):
                text = text[7:]
            if text.startswith("```"):
                text = text[3:]
            if text.endswith("```"):
                text = text[:-3]

            result = json.loads(text.strip())
            logger.info("[Gemini] Response parsed successfully")
            return result

        except json.JSONDecodeError as e:
            logger.error(f"[Gemini] JSON parse error: {e}")
            return fallback or {}
        except Exception as e:
            logger.error(f"[Gemini] API error: {e}")
            return fallback or {}
