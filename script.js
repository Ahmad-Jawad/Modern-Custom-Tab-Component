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
