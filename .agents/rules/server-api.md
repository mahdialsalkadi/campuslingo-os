# Server & API Rules (`src/app/api/**`, `src/server/**`)

- Validate all incoming request payloads with strict runtime type/schema checks; return `400` with concise JSON error on invalid input.
- Never log or return raw API keys, tokens, or personal student identifiers.
- All ILMU LLM calls must request structured JSON and validate required fields before returning; provide a deterministic fallback message on upstream timeout.
- Assignment Coach endpoints must strictly refuse to generate finished assignment answers or essays; return breakdowns, slide page citations, and rubric gap feedback only.
