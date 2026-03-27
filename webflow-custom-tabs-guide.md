# Webflow Custom Attribute Tabs — Build Guide

A step-by-step guide to building a reusable, animated tab component in Webflow using custom attributes and a lightweight script. No native Webflow tabs — fully custom, fully scoped, and transition-ready.

---

## 1. Attribute Schema

Every element in this component is wired together through `data-` attributes. The attribute values must match across trigger, image, and content for each tab.

| Element | Attribute | Example Value |
|---|---|---|
| Outermost wrapper | `data-tabs` | `component` |
| Tab trigger (clickable label) | `data-tab-trigger` | `powdercoating` |
| Tab image | `data-tab-image` | `powdercoating` |
| Tab content panel | `data-tab-content` | `powdercoating` |

Repeat the trigger, image, and content for each tab (e.g. `anodising`, `sublimated`), keeping values consistent.

---

## 2. Webflow Designer Structure

Build the following hierarchy in the Webflow Designer. The outermost wrapper must contain both the image column and the content column so the script can scope queries correctly.

```
div.tabs-component [data-tabs="component"]          ← Grid (2 columns)
├── div.image-wrap (Column 1)
│   ├── img [data-tab-image="powdercoating"]
│   ├── img [data-tab-image="anodising"]
│   └── img [data-tab-image="sublimated"]
└── div.content-column (Column 2)
    ├── div.tab-triggers-row
    │   ├── div.finish-tab-title [data-tab-trigger="powdercoating"]
    │   │   ├── h4 — "Powdercoating"
    │   │   └── div.underline
    │   ├── div.finish-tab-title [data-tab-trigger="anodising"]
    │   │   ├── h4 — "Anodising"
    │   │   └── div.underline
    │   └── div.finish-tab-title [data-tab-trigger="sublimated"]
    │       ├── h4 — "Sublimated"
    │       └── div.underline
    ├── div.content-wrap (position: relative)
    │   ├── div [data-tab-content="powdercoating"]   ← position: absolute
    │   ├── div [data-tab-content="anodising"]       ← position: absolute
    │   └── div [data-tab-content="sublimated"]      ← position: absolute
```

### Critical positioning rules

These prevent layout shifts and scroll jumping when switching tabs.

**Image wrap (Column 1):**
- Position: `relative`
- Each `img` inside: `position: absolute`, `width: 100%`, `height: 100%`, `object-fit: cover`
- This stacks all images on top of each other

**Content wrap:**
- Position: `relative`
- Each `data-tab-content` div: `position: absolute`, `top: 0`, `left: 0`, `width: 100%`

**Why not `display: none`?** Toggling `display: none` removes elements from document flow, causing the parent to recalculate height. On a `100vh` section this causes visible jumps and scroll position loss. Using `visibility: hidden` + `opacity: 0` keeps layout stable.

---

## 3. Base Script — Tab Switching

Place this in a page-level `<script>` embed before `</body>`. This handles tab switching using `visibility` and `opacity` instead of `display` to avoid layout shifts.

```js
document.addEventListener("DOMContentLoaded", function () {
  var component = document.querySelector('[data-tabs="component"]');
  var triggers = component.querySelectorAll("[data-tab-trigger]");
  var images = component.querySelectorAll("[data-tab-image]");
  var contents = component.querySelectorAll("[data-tab-content]");

  function activate(tabId) {
    // Triggers — toggle active class
    triggers.forEach(function (trigger) {
      trigger.classList.toggle(
        "is-active",
        trigger.getAttribute("data-tab-trigger") === tabId
      );
    });

    // Images — crossfade
    images.forEach(function (img) {
      if (img.getAttribute("data-tab-image") === tabId) {
        img.style.opacity = "1";
        img.style.visibility = "visible";
      } else {
        img.style.opacity = "0";
        img.style.visibility = "hidden";
      }
    });

    // Content panels — show/hide
    contents.forEach(function (content) {
      if (content.getAttribute("data-tab-content") === tabId) {
        content.style.visibility = "visible";
        content.style.opacity = "1";
      } else {
        content.style.visibility = "hidden";
        content.style.opacity = "0";
      }
    });
  }

  // Click handlers
  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      activate(trigger.getAttribute("data-tab-trigger"));
    });
  });

  // Activate first tab on load
  if (triggers[0]) {
    activate(triggers[0].getAttribute("data-tab-trigger"));
  }
});
```

### Reusability

This component is fully reusable. Wrap multiple instances in their own `data-tabs="component"` wrapper and swap to `querySelectorAll` + `forEach` on the component query if you need multiple on one page.

---

## 4. Adding Transitions

Replace the base script with this version. It adds a 600ms image crossfade and a staggered content reveal (700ms per child with 120ms offset between them).

```js
document.addEventListener("DOMContentLoaded", function () {
  var component = document.querySelector('[data-tabs="component"]');
  var triggers = component.querySelectorAll("[data-tab-trigger]");
  var images = component.querySelectorAll("[data-tab-image]");
  var contents = component.querySelectorAll("[data-tab-content]");

  function activate(tabId) {
    // Triggers
    triggers.forEach(function (trigger) {
      trigger.classList.toggle(
        "is-active",
        trigger.getAttribute("data-tab-trigger") === tabId
      );
    });

    // Images — crossfade (600ms)
    images.forEach(function (img) {
      img.style.transition = "opacity 600ms ease";
      if (img.getAttribute("data-tab-image") === tabId) {
        img.style.opacity = "1";
        img.style.visibility = "visible";
      } else {
        img.style.opacity = "0";
        img.style.visibility = "hidden";
      }
    });

    // Content — stagger children in
    contents.forEach(function (content) {
      if (content.getAttribute("data-tab-content") === tabId) {
        content.style.visibility = "visible";
        content.style.opacity = "1";

        var children = content.children;
        for (var i = 0; i < children.length; i++) {
          (function (el, index) {
            el.style.transition = "none";
            el.style.opacity = "0";
            el.style.transform = "translateY(1rem)";

            requestAnimationFrame(function () {
              requestAnimationFrame(function () {
                el.style.transition =
                  "opacity 700ms ease, transform 700ms ease";
                el.style.transitionDelay = index * 120 + "ms";
                el.style.opacity = "1";
                el.style.transform = "translateY(0)";
              });
            });
          })(children[i], i);
        }
      } else {
        // Reset children immediately
        var children = content.children;
        for (var i = 0; i < children.length; i++) {
          children[i].style.transition = "none";
          children[i].style.opacity = "0";
          children[i].style.transform = "translateY(1rem)";
          children[i].style.transitionDelay = "0ms";
        }
        content.style.visibility = "hidden";
        content.style.opacity = "0";
      }
    });
  }

  // Click handlers
  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      activate(trigger.getAttribute("data-tab-trigger"));
    });
  });

  // Activate first tab on load
  if (triggers[0]) {
    activate(triggers[0].getAttribute("data-tab-trigger"));
  }
});
```

### How the transitions work

- **Image**: fades in/out at 600ms using opacity. `visibility: hidden` prevents interaction with inactive images.
- **Content children**: each direct child of the active panel (heading, body copy, button) staggers in with `translateY(1rem)` → `translateY(0)` and `opacity 0` → `1`, offset by 120ms per child.
- **Double `requestAnimationFrame`**: guarantees the browser paints the reset state before applying the transition. This is more reliable than `void offsetHeight` in Webflow's environment.
- **Exit**: inactive content children reset instantly (no exit animation) to keep switching snappy.

### Tuning

- Adjust `120` (ms) to tighten or widen the stagger gap between children.
- The image fades in immediately while content children start staggering, so the image leads slightly.

---

## 5. Tab Trigger Styling — Underline & Title Hover

This handles the underline indicator and title opacity entirely with CSS. No GSAP or Webflow interactions needed.

### Behaviour

- **Inactive tab**: H4 at 30% opacity, underline hidden
- **Hover inactive tab**: H4 fades to 100%, underline animates in from left
- **Hover out**: both reverse-animate back smoothly
- **Active tab**: H4 at 100%, underline fully visible, hover has no effect

### Webflow Designer setup

Set `.underline` to `width: 100%` as its base size in the Designer. The `scaleX` transform handles the visual scaling. Using `scaleX` instead of `width` ensures smooth GPU-accelerated reverse animations on hover-out.

### CSS Embed

Add this to a page or site-level `<style>` embed:

```css
.finish-tab-title .underline {
  transform: scaleX(0);
  transform-origin: left;
  opacity: 0;
  transition: transform 600ms cubic-bezier(0.39, 0.575, 0.565, 1),
    opacity 600ms cubic-bezier(0.39, 0.575, 0.565, 1);
}

.finish-tab-title h4 {
  opacity: 0.3;
  transition: opacity 600ms ease;
}

.finish-tab-title:hover .underline {
  transform: scaleX(1);
  opacity: 1;
  transition: transform 700ms cubic-bezier(0.39, 0.575, 0.565, 1),
    opacity 700ms cubic-bezier(0.39, 0.575, 0.565, 1);
}

.finish-tab-title:hover h4 {
  opacity: 1;
  transition: opacity 700ms ease;
}

.finish-tab-title.is-active .underline {
  transform: scaleX(1);
  opacity: 1;
  transition: transform 700ms cubic-bezier(0.39, 0.575, 0.565, 1),
    opacity 700ms cubic-bezier(0.39, 0.575, 0.565, 1);
}

.finish-tab-title.is-active h4 {
  opacity: 1;
  transition: opacity 700ms ease;
}
```

### Timing logic

- **Base state** carries the **600ms out** duration (hover-out, deactivation)
- **Hover and active states** carry the **700ms in** duration
- CSS automatically applies whichever transition is defined on the state it's moving **to**
- Easing on the underline uses `cubic-bezier(0.39, 0.575, 0.565, 1)` which is the ease-out-sine curve

---

## 6. Debugging Reference

Common issues encountered during development and how to resolve them.

### Images not changing with tabs

**Cause**: `data-tabs="component"` was not on the outermost wrapper containing both columns. The script scopes all queries within the component wrapper — if images are outside that scope, they won't be found.

**Fix**: Ensure `data-tabs="component"` is on the grid container that holds both the image column and the content column.

**Debug command** (browser console):

```js
document.querySelectorAll("[data-tab-image]").forEach(function (el) {
  console.log(el.tagName, el.getAttribute("data-tab-image"));
});
```

### Duplicate component wrappers

**Cause**: `data-tabs="component"` was accidentally placed on two elements, causing the script to run `activate()` twice — the second run overriding the first.

**Debug command**:

```js
document.querySelectorAll('[data-tabs="component"]').forEach(function (c) {
  console.log("Images:", c.querySelectorAll("[data-tab-image]").length);
  console.log("Contents:", c.querySelectorAll("[data-tab-content]").length);
});
```

If you see a component with 0 images, it's the duplicate. Remove the attribute from the wrong element.

### Content jumping / scroll position lost

**Cause**: Using `display: none` to hide inactive panels removes them from document flow, causing layout recalculation on a `100vh` parent.

**Fix**: Use `visibility: hidden` + `opacity: 0` instead. Stack panels with `position: absolute` inside a `position: relative` parent.

### Transitions snapping instead of animating

**Cause**: `void offsetHeight` reflow hack not reliably forcing a paint before applying transitions.

**Fix**: Use double `requestAnimationFrame` instead:

```js
requestAnimationFrame(function () {
  requestAnimationFrame(function () {
    // Apply transition values here
  });
});
```
