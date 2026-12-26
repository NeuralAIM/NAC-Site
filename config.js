// Address of the platform (api/, hub). In the internet it must begin with https://, and the address of this site must stand in "sites" of run/hub.json there. tools/publish.ps1 takes the address from here.
window.NAC_API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? "http://localhost:8720" : "https://api.aimbot.pro";
window.NAC_FILES = ["https://gcore.jsdelivr.net/gh/NeuralAIM/NAC-Site@e3e47bad86dd74345596d05814a2eb8dc69ba779/", "https://cdn.jsdelivr.net/gh/NeuralAIM/NAC-Site@e3e47bad86dd74345596d05814a2eb8dc69ba779/"];
