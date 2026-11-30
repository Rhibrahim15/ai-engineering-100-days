# AECC Authentication and Entry Experience v1.0

**Status:** Agreed product requirement; implementation is not yet started.  
**Applies to:** Founder account and every future invited member.

## 1. Required entry sequence

The intended application entry experience is:

1. **Animated brand splash screen** — display the AECC logo/brand animation briefly while the application initialises and checks the existing authentication session.
2. **Login screen** — unauthenticated visitors are presented with the AECC sign-in experience.
3. **Authenticated workspace** — after successful authentication, route the user into their own authorised workspace.

The splash is an entry/loading experience, not a substitute for authentication. It must not expose workspace data while session validation is pending.

## 2. Session-aware routing

- On application startup, initialise the auth client and resolve the current session.
- While session state is unknown, show the splash/loading state.
- If a valid session exists, route directly to that account's workspace after the startup transition; do not force the user to log in again.
- If no valid session exists, show the login screen.
- If authentication expires or is revoked, protect private routes and return the user to sign-in with a clear message.
- After successful sign-in, resolve the authenticated account's workspace server-side; never trust a client-supplied workspace identifier.
- A member must never be routed into the founder's workspace or another member's workspace.

## 3. Login requirements

- AECC-branded sign-in page consistent with the product's visual identity.
- Email/username identifier and password or the selected provider's secure sign-in method.
- Clear validation, loading, success, and failure states.
- Password visibility control where password entry is used.
- Password reset/account recovery flow.
- Secure session persistence and sign-out.
- Accessible labels, keyboard navigation, visible focus, and responsive layout.
- No credentials or session tokens in local logs, source code, or URLs.
- No public self-registration in the initial rollout.

The exact authentication provider and supported sign-in methods remain Phase 1 architecture decisions. Do not implement a fake client-only login or hard-coded credentials as production authentication.

## 4. Invitation onboarding

Invitation redemption is separate from login:

1. Invitee opens a valid one-time invitation URL.
2. Server validates that the invitation is authentic, unused, unexpired, and not revoked.
3. Invitee completes account registration/verification through the approved account flow.
4. Server atomically consumes the invitation and provisions the member's isolated workspace.
5. Member signs in using their own account.
6. Future visits use the normal splash → session check → workspace or login route.

An invitation URL is an enrolment credential only. It is not a password, login token, or API credential. Existing invitation rules remain: seven-day default expiry, administrator-customisable expiry, unused-link revocation, and permanent consumption after successful redemption.

## 5. Splash animation and accessibility

- Use the approved AECC logo/brand asset; do not invent a replacement logo.
- Keep the animation lightweight and short, with no unnecessary delay after startup is ready.
- Respect the prefers-reduced-motion setting; provide a static logo treatment when reduced motion is requested.
- Ensure the logo has appropriate accessible text where needed.
- Do not make sound or require user interaction to proceed.
- Avoid flashing, rapid movement, or animation that blocks keyboard/screen-reader access.
- Provide a fallback if animation assets fail to load.

## 6. Security requirements

- Authentication and session validation are handled by the selected trusted auth architecture.
- Private workspace routes and APIs require a valid authenticated principal.
- Server-side authorization determines the account's workspace and permissions.
- Sign-out invalidates/revokes the session according to provider capabilities.
- Rate-limit sign-in and recovery attempts and avoid account-enumeration disclosures.
- Do not store raw passwords or invent custom cryptography.
- Protect against open redirects; post-login destinations must be internal and authorised.
- Test session expiry, revocation, refresh, account recovery, and direct URL access to private routes.

## 7. Acceptance criteria

- Fresh unauthenticated visit shows the animated splash, then login.
- Valid existing session passes through startup and reaches only the correct user's workspace.
- Successful login opens the authenticated user's own workspace.
- Failed login provides a safe, understandable error.
- Sign-out returns to the unauthenticated state and blocks private routes.
- Expired/revoked sessions cannot continue accessing private data.
- Invitation registration provisions one isolated workspace and cannot be replayed.
- Founder and two test members cannot access each other's workspaces.
- Reduced-motion preference disables or simplifies the animation.
- Splash never displays private content before session validation.

## 8. Delivery placement

- **Phase 1:** select authentication/session architecture and define route/session contracts.
- **Phase 2:** implement auth integration boundary, session-aware routing, protected routes, and founder sign-in as part of the core application foundation, once the provider decision is approved.
- **Phase 11:** implement invitation-based member registration, redemption, and isolated workspace provisioning.
- **Phase 12:** complete authentication, session, security, accessibility, and cross-tenant acceptance testing.

This entry experience is a required part of AECC, not an optional visual enhancement.