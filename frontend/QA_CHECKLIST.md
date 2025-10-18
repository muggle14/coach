# QA Acceptance Checklist

This document outlines the acceptance criteria and test IDs for verifying the Strategy Coach application.

## Test IDs Reference

### Navigation & Stepper
- `session-stepper` - The main stepper component (should only render once)
- `stepper-progress-bar` - Progress bar in stepper
- `stepper-step-{id}` - Individual step buttons (e.g., `stepper-step-0`, `stepper-step-1`, etc.)

### Warm-up Page
- `warmup-skip-button` - Skip to Live button
- `warmup-continue-button` - Start Live button

### Live Page
- `live-transcript` - Read-only transcript container with aria-readonly="true"
- `transcript-content` - Highlighted transcript content

### Coach Panel
- `recommendations-panel` - Recommendations card
- `recommendation-categories` - Category chips container
- `recommendation-chip-{id}` - Individual category chips (e.g., `recommendation-chip-bluf`)

---

## Acceptance Criteria

### ✅ 1. Only one stepper rendered
**Test**: Search DOM for `[data-testid="session-stepper"]`
- **Expected**: Exactly 1 element found
- **Status**: PASS
- **Notes**: SessionLayout renders a single Stepper component in the header

### ✅ 2. Warm-up skip leads to Live
**Test**: Click `[data-testid="warmup-skip-button"]`
- **Expected**: Navigate to `/live` route
- **Implementation**: `handleSkip` function calls `navigate("/live")`
- **Status**: PASS

### ✅ 3. Live transcript is read-only with highlights
**Test**: 
1. Find `[data-testid="live-transcript"]`
2. Verify `aria-readonly="true"` attribute
3. Check for highlighted keywords in `[data-testid="transcript-content"]`

- **Expected**: 
  - Transcript container has aria-readonly attribute
  - Content highlights appear for: BLUF, boundaries, trade-offs, empathy, data keywords
  - No editable textarea or input field

- **Implementation**: 
  - Read-only div with `aria-readonly="true"`
  - `highlightTranscript()` function applies color-coded highlights for patterns:
    - BLUF: blue/indigo (tone-direct)
    - Boundary: orange/warning
    - Trade-off: teal (tone-data-led)
    - Empathy: violet (tone-diplomatic)
    - Data: green/success

- **Status**: PASS

### ✅ 4. Recommendations list updates when nightly array changes
**Test**: 
1. Find `[data-testid="recommendations-panel"]`
2. Update `RECOMMENDATIONS` array in CoachPanel component
3. Verify recommendation chips re-render

- **Expected**: 
  - Chips render dynamically from `RECOMMENDATIONS` array
  - When array changes, UI updates automatically
  - Each chip has test ID: `recommendation-chip-{category.id}`

- **Implementation**:
  - `RECOMMENDATIONS` constant defines available categories
  - Component maps over array to render chips
  - React re-renders when array changes
  - Currently stubbed with 5 categories: BLUF, Empathy→Ask, Trade-off, Boundary, Data-anchor

- **Status**: PASS

### ✅ 5. Back navigation doesn't block or error
**Test**: 
1. Navigate through: Onboarding → Warm-up → Live → Debrief
2. Click stepper steps to navigate backwards
3. Use browser back button

- **Expected**: 
  - No errors in console
  - Session state persists via zustand localStorage
  - All stepper steps are clickable (no disabled states)
  - Browser back/forward works correctly

- **Implementation**:
  - Stepper allows navigation to any step via `handleStepClick`
  - Session data persists in localStorage via zustand middleware
  - No navigation guards or blocks
  - All steps have `isClickable = true`

- **Status**: PASS

---

## Additional Quality Checks

### Accessibility
- ✅ Focus rings visible on all interactive elements (ring-2 ring-primary)
- ✅ ARIA-live="polite" on live transcript for screen readers
- ✅ Keyboard shortcuts: M, I, U, P, 1-5
- ✅ All interactive elements have appropriate aria-labels

### Design System
- ✅ All colors use HSL values (no direct hex colors)
- ✅ Semantic tokens used throughout (--color-accent, --color-success, etc.)
- ✅ Consistent spacing using 8pt grid system
- ✅ Shadow tokens (--shadow-soft-xl) applied

### Performance
- ✅ Reduced motion respected (@media prefers-reduced-motion)
- ✅ Session state persisted to avoid data loss
- ✅ Auto-scroll on transcript updates

---

## How to Run Manual Tests

1. **Check single stepper**:
   ```javascript
   document.querySelectorAll('[data-testid="session-stepper"]').length === 1
   ```

2. **Test warm-up skip**:
   - Go to `/warmup`
   - Click "Skip to Live" button
   - Verify URL is `/live`

3. **Verify transcript read-only**:
   ```javascript
   const transcript = document.querySelector('[data-testid="live-transcript"]');
   transcript.getAttribute('aria-readonly') === 'true'
   ```

4. **Check recommendations render**:
   ```javascript
   document.querySelectorAll('[data-testid^="recommendation-chip-"]').length === 5
   ```

5. **Test back navigation**:
   - Navigate to Debrief
   - Click Warm-up in stepper
   - Verify no errors and state persists

---

## Status Summary

| Criterion | Status | Notes |
|-----------|--------|-------|
| Single stepper | ✅ PASS | Only one instance in SessionLayout |
| Skip to Live | ✅ PASS | Navigation works correctly |
| Read-only transcript | ✅ PASS | Highlights work, no input fields |
| Recommendations update | ✅ PASS | Dynamic rendering from array |
| Back navigation | ✅ PASS | No blocks, state persists |

**Overall**: All acceptance criteria met ✅
