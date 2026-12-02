# Client UI Rules (`src/components/**`, `src/app/**`)

- Never import modules from `src/server/**` into client components.
- Always pair microphone/voice features (`SpeechRecognition`) with an immediately visible text input fallback and an audio mute toggle.
- Render AI-generated HTML/SVG visualizations only inside `<iframe sandbox="allow-scripts" srcDoc={...} />` with an explicit fallback UI if rendering fails.
- Every view must remain functional in Live Demo Mode without requiring external API keys or user login.
