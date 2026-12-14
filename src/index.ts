import "./styles.css";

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
		hexColor: "ffffff",
		hexColorBg: "ac544d",
	},
	{
		name: "cs2flow",
		title: "Map Callouts",
		description: "Interactive map callouts guide",
		URL: "https://cs2flow.com/maps#map-dust_2", // ID to scroll to relevant section
		domain: "cs2flow.com",
		hexColor: "000000",
		hexColorBg: "f5f5f5",
	},
	{
		name: "procrosshairs",
		title: "Crosshairs DB",
		description: "Pro players crosshairs database",
		URL: "https://procrosshairs.com/",
		domain: "procrosshairs.com",
		hexColor: "ffffff",
		hexColorBg: "5f9579",
	},
	{
		name: "mapwinrate",
		title: "Map Winrates",
		description: "Winrate and pickrate for each map",
		URL: "https://blitz.gg/cs2/stats/maps",
		domain: "blitz.gg",
		hexColor: "ffffff",
		hexColorBg: "0e1015",
	},
	{
		name: "hltv",
		title: "HLTV",
		description: "Everything esports",
		URL: "https://www.hltv.org/",
		domain: "hltv.org",
		hexColor: "ffffff",
		hexColorBg: "325479",
	},
	{
		name: "csfloat",
		title: "csfloat",
		description: "Skins & stuff",
		URL: "https://csfloat.com/",
		domain: "csfloat.com",
		hexColor: "ffffff",
		hexColorBg: "676a6c",
	},
];

const playerStatsInputEl = document.getElementById(
	"player-score-url",
) as HTMLInputElement | null;
const playerStatsButtonsEl = document.querySelectorAll<HTMLButtonElement>(
	"button.player-link-button",
);
const phraseAudioPathCache = new Map<string, string>();
const publicAssetBaseUrl = import.meta.env.BASE_URL;
let SteamID: string = "";

main();

function main() {
	renderQuicklinks();
	setupTranslateInput();
	setupPlayerStats();
	setupCommonPhraseControls();

	document.querySelectorAll<HTMLImageElement>("img[data-icon]").forEach((img) => {
		img.src = buildPublicAssetPath(img.dataset.icon!);
	});

	const hideTitleButton =document.getElementById('hide-title');
	const titleEl = document.getElementById('title')!;
	const HIDE_TITLE_KEY = "hideTitle";
	try {
		if (localStorage.getItem(HIDE_TITLE_KEY) === "1") {
			titleEl.style.display = 'none';
		}
	} catch {}
	hideTitleButton?.addEventListener("click", () => {
		titleEl.style.display = 'none';
		try {
			localStorage.setItem(HIDE_TITLE_KEY, "1");
		} catch {}
	});
}

function setupCommonPhraseControls() {
	const phraseTableRows = document.querySelectorAll<HTMLTableRowElement>(
		"#common-phrases .custom-table tbody tr",
	);

	if (phraseTableRows.length < 2) {
		return;
	}

	const englishCells = Array.from(phraseTableRows[0].cells);
	const supportedLanguages: Record<string, string> = {
		russian: "ru",
		turkish: "tr",
		german: "de",
	};

	phraseTableRows.forEach((row, rowIndex) => {
		if (rowIndex === 0) {
			return;
		}

		const languageCell = row.cells.item(0);
		const languageName =
			languageCell?.textContent?.trim().toLowerCase() ?? "";
		const languageCode = Object.entries(supportedLanguages).find(([name]) =>
			languageName.includes(name),
		)?.[1];

		Array.from(row.cells).forEach((cell, cellIndex) => {
			if (cellIndex === 0) {
				return;
			}

			const phraseEl = cell.querySelector<HTMLElement>(".phrase");
			const speakButton =
				cell.querySelector<HTMLButtonElement>(".speak-phrase");
			const englishLabel =
				englishCells[cellIndex]?.textContent?.trim() ?? "";
			const clipName = toClipName(englishLabel);

			if (!phraseEl) {
				return;
			}

			const copyButton = ensureCopyButton(
				cell,
				phraseEl.textContent?.trim() ?? "",
			);
			movePhraseControlsToFooter(cell, copyButton, speakButton);

			if (!speakButton) {
				return;
			}

			if (!languageCode || !clipName) {
				speakButton.disabled = true;
				speakButton.setAttribute("aria-label", `Speak unavailable for ${englishLabel}`);
				return;
			}

			speakButton.dataset.language = languageCode;
			speakButton.dataset.clip = clipName;
			speakButton.type = "button";
			speakButton.setAttribute(
				"aria-label",
				`Play ${englishLabel} in ${languageName}`,
			);

			speakButton.addEventListener("click", () => {
				void playPhraseAudio(languageCode, clipName);
			});
		});
	});
}

function ensureCopyButton(cell: HTMLTableCellElement, phraseText: string) {
	const existingButton = cell.querySelector<HTMLButtonElement>(".copy-phrase");
	if (existingButton) {
		return existingButton;
	}

	if (!phraseText) {
		return null;
	}

	const copyButton = document.createElement("button");
	copyButton.className = "copy-phrase";
	copyButton.type = "button";
	copyButton.textContent = "copy";
	copyButton.setAttribute("aria-label", `Copy ${phraseText}`);
	copyButton.addEventListener("click", async () => {
		const copied = await copyTextToClipboard(phraseText);
		copyButton.classList.toggle("is-copied", copied);

		if (copied) {
			window.setTimeout(() => {
				copyButton.classList.remove("is-copied");
			}, 1200);
		}
	});

	return copyButton;
}

function movePhraseControlsToFooter(
	cell: HTMLTableCellElement,
	copyButton: HTMLButtonElement | null,
	speakButton: HTMLButtonElement | null,
) {
	if (!copyButton && !speakButton) {
		return;
	}

	let controlsEl = cell.querySelector<HTMLElement>(".phrase-cell-controls");
	if (!controlsEl) {
		controlsEl = document.createElement("div");
		controlsEl.className = "phrase-cell-controls";
		cell.appendChild(controlsEl);
	}

	if (copyButton && copyButton.parentElement !== controlsEl) {
		controlsEl.appendChild(copyButton);
	}

	if (speakButton) {
		speakButton.textContent = "speak";
		if (speakButton.parentElement !== controlsEl) {
			controlsEl.appendChild(speakButton);
		}
	}
}

async function copyTextToClipboard(text: string) {
	try {
		if (navigator.clipboard?.writeText) {
			await navigator.clipboard.writeText(text);
			return true;
		}

		const textArea = document.createElement("textarea");
		textArea.value = text;
		textArea.setAttribute("readonly", "true");
		textArea.style.position = "absolute";
		textArea.style.left = "-9999px";
		document.body.appendChild(textArea);
		textArea.select();
		const copied = document.execCommand("copy");
		document.body.removeChild(textArea);
		return copied;
	} catch (error) {
		console.error("Unable to copy phrase to clipboard.", error);
		return false;
	}
}

async function playPhraseAudio(languageCode: string, clipName: string) {
	try {
		const audioPath = await resolvePhraseAudioPath(languageCode, clipName);
		const audio = new Audio(audioPath);
		audio.currentTime = 0;
		await audio.play();
	} catch (error) {
		console.error(
			`Unable to play phrase audio for ${languageCode}/${clipName}.`,
			error,
		);
	}
}

async function resolvePhraseAudioPath(languageCode: string, clipName: string) {
	const cacheKey = `${languageCode}/${clipName}`;
	const cachedPath = phraseAudioPathCache.get(cacheKey);

	if (cachedPath) {
		return cachedPath;
	}

	const candidatePaths = buildPhraseAudioCandidates(languageCode, clipName);

	for (const path of candidatePaths) {
		const exists = await canLoadAudio(path);
		if (exists) {
			phraseAudioPathCache.set(cacheKey, path);
			return path;
		}
	}

	throw new Error(`No audio file found for ${cacheKey}.`);
}

function buildPhraseAudioCandidates(languageCode: string, clipName: string) {
	const extensions = ["mp3", "wav", "ogg"];
	const roots = [buildPublicAssetPath("sfx/phrases")];

	return roots.flatMap((root) =>
		extensions.map(
			(extension) => `${root}/${languageCode}/${clipName}.${extension}`,
		),
	);
}

function buildPublicAssetPath(path: string) {
	return `${publicAssetBaseUrl}${path.replace(/^\/+/, "")}`;
}

function canLoadAudio(path: string) {
	return new Promise<boolean>((resolve) => {
		const probe = new Audio();
		const cleanup = () => {
			probe.removeEventListener("canplaythrough", handleSuccess);
			probe.removeEventListener("error", handleFailure);
		};
		const handleSuccess = () => {
			cleanup();
			resolve(true);
		};
		const handleFailure = () => {
			cleanup();
			resolve(false);
		};

		probe.preload = "metadata";
		probe.addEventListener("canplaythrough", handleSuccess, { once: true });
		probe.addEventListener("error", handleFailure, { once: true });
		probe.src = path;
		probe.load();
	});
}

function toClipName(value: string) {
	return value
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

function setupPlayerStats() {
	playerStatsInputEl?.addEventListener("input", () =>
		updatePlayerStatsButtons(playerStatsInputEl.value),
	);

	playerStatsButtonsEl.forEach((btn) => {
		btn.addEventListener("click", () => {
			if (SteamID != null && SteamID.length == 17) {
				const target = btn.dataset.url?.replace("[ID]", SteamID);
				window.open(target, "_blank", "noopener,noreferrer");
			}
		});
	});
}

function updatePlayerStatsButtons(inputValue: string) {
	const steamId = extractSteamID64(inputValue); // Example: https://steamcommunity.com/profiles/76561198407092151/
	playerStatsButtonsEl.forEach((btn) => {
		btn.disabled = steamId == null ? true : false;
	});

	if (steamId != null) SteamID = steamId;
}

function extractSteamID64(inputValue: string): string | null {
	const match = inputValue.match(/\d{17}/);
	return match ? match[0] : null;
}

function setupTranslateInput() {
	const inputEl = document.getElementById(
		"translate-input",
	) as HTMLTextAreaElement | null;
	const buttonEl = document.getElementById(
		"translate-button",
	) as HTMLButtonElement | null;

	if (!inputEl || !buttonEl) {
		return;
	}

	buttonEl.addEventListener("click", () => {
		const text = inputEl.value.trim();

		if (!text) {
			return;
		}

		const translateUrl = `https://translate.google.com/?sl=auto&tl=en&text=${encodeURIComponent(text)}&op=translate`;
		window.open(translateUrl, "_blank");
	});
}

function renderQuicklinks() {
	const quicklinksContainer = document.getElementById("quicklinks-container");

	for (let i = 0; i < quicklinks.length; i++) {
		const quicklinkEl = renderQuicklink(quicklinks[i]);
		quicklinksContainer?.appendChild(quicklinkEl);
	}
}

function renderQuicklink(quicklink: Quicklink): HTMLElement {
	const template = document.createElement("template");
	template.innerHTML = `
<a 
    class="quicklinks-item"
    href="${quicklink.URL}" target="_blank"
    style="background-color: #${quicklink.hexColorBg}; color: #${quicklink.hexColor};">

    <div class="quicklinks-item-title">
	    <img src="${buildPublicAssetPath(`quicklinks-favicons/${quicklink.name}.png`)}">
        <h3>${quicklink.title}</h3> &nbsp; <h3 class="quicklinks-item-domain">${quicklink.domain}</h3>
    </div>
    <p class="quicklinks-item-description">${quicklink.description}</p>
</a>`.trim();

	return template.content.firstElementChild as HTMLElement;
}
