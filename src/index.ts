import './styles.css';

interface Quicklink {
    name: string;
    title: string;
    description: string;
    URL: string;
    domain: string;
    hexColor: string;
    hexColorBg: string;
}

const quicklinks: Quicklink[] = [
    {
        name: "csnades",
        title: "Nade Lineups",
        description: "Easy nade lineup guides",
        URL: "https://csnades.gg/",
        domain: "csnades.gg",
        "hexColor": "ffffff",
        "hexColorBg": "ac544d"
    },
    {
        name: "cs2flow",
        title: "Map Callouts",
        description: "Easy nade lineup guides",
        URL: "https://cs2flow.com/maps#map-dust_2", // ID to scroll to relevant section
        domain: "cs2flow.com",
        "hexColor": "000000",
        "hexColorBg": "f5f5f5"
    },
]

const playerStatsInputEl = document.getElementById('player-score-url') as HTMLInputElement | null;
const playerStatsButtonsEl = document.querySelectorAll<HTMLButtonElement>('button.player-link-button');
let SteamID: string = "";

main();

function main() {
    renderQuicklinks();
    setupTranslateInput();
    setupPlayerStats();
}

function setupPlayerStats() {
    playerStatsInputEl?.addEventListener("input", () => updatePlayerStatsButtons(playerStatsInputEl.value));
    
    playerStatsButtonsEl.forEach(btn => {
        btn.addEventListener("click", () => {
            if (SteamID != null && SteamID.length == 17) {
                const target = btn.dataset.url?.replace('[ID]', SteamID);
                window.open(target, '_blank', 'noopener,noreferrer');
            }
        });
    });
}

function updatePlayerStatsButtons(inputValue: string) {
    const steamId = extractSteamID64(inputValue); // Example: https://steamcommunity.com/profiles/76561198407092151/
    playerStatsButtonsEl.forEach(btn => {
        btn.disabled = steamId == null ? true : false;
    });

    if (steamId != null)
        SteamID = steamId;
}

function extractSteamID64(inputValue: string): string | null {
	const match = inputValue.match(/\d{17}/);
	return match ? match[0] : null;
}

function setupTranslateInput() {
    const inputEl = document.getElementById('translate-input') as HTMLTextAreaElement | null;
    const buttonEl = document.getElementById('translate-button') as HTMLButtonElement | null;

    if (!inputEl || !buttonEl) {
        return;
    }

    buttonEl.addEventListener('click', () => {
        const text = inputEl.value.trim();

        if (!text) {
            return;
        }

        const translateUrl = `https://translate.google.com/?sl=auto&tl=en&text=${encodeURIComponent(text)}&op=translate`;
        window.open(translateUrl, '_blank');
    });
}

function renderQuicklinks() {

    const quicklinksContainer = document.getElementById('quicklinks-container');
    
    for (let i = 0; i < quicklinks.length; i++) {
        const quicklinkEl = renderQuicklink(quicklinks[i]);
        quicklinksContainer?.appendChild(quicklinkEl);
    }
}

function renderQuicklink(quicklink: Quicklink): HTMLElement {
	const template = document.createElement('template');
	template.innerHTML = `
<a 
    class="quicklinks-item"
    href="${quicklink.URL}" target="_blank"
    style="background-color: #${quicklink.hexColorBg}; color: #${quicklink.hexColor};">

    <div class="quicklinks-item-title">
        <img src="src/quicklinks-favicons/${quicklink.name}.png">
        <h3>${quicklink.title}</h3> &nbsp; <h3 class="quicklinks-item-domain">${quicklink.domain}</h3>
    </div>
    <p class="quicklinks-item-description">${quicklink.description}</p>
</a>`.trim();


	return template.content.firstElementChild as HTMLElement;
}