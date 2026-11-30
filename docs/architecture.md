# Architecture notes

## Request flow

1. A guest opens `/p/demo-hotel` from a property-specific QR code.
2. The dynamic route resolves the property through `lib/clients.ts`.
3. The route chooses `PremiumPage` or `StandardPage` from configuration.
4. The template composes shared contact, quick-info, assistant, recommendation, weather, and emergency behavior.
5. `usePropertyAssistant` resolves menu actions, exact recommendation selections, active category context, and free-text topics in a deliberate order.

## Key decisions

- Property data is isolated from reusable rendering code so new properties do not require page duplication.
- Recommendation category IDs are checked before broad keyword matching to avoid accidental matches.
- The weather provider is behind `lib/Modules/Weather/liveWeather.ts`; property-specific advisory rules remain property-owned.
- Analytics input is length-limited and optional. The demo does not ship a persistence layer or a webhook destination.
- Public emergency rendering is shared, while local lines remain property-specific in a real deployment.

## Publication boundary

This portfolio copy includes only the reusable application code and synthetic `DemoProperty` data. Real client folders, contact information, Wi-Fi credentials, brand assets, local recommendations, operational handbook content, environment files, build output, dependency folders, and Git history are excluded.
