const index = [
	{name:"Welcome",        file:"welcome.md"},
	{name:"Download",       file:"download.md"},
	{name:"Initialization", file:"init.md"}
];

const LOADER = {
	storageKey: "selected-file",
	selectedIndex: 0,
	request: null
};

function Init() {
	InitTheme();

	for (let i=0; i<index.length; i++) {
		const element = CreateEntry(i, index[i]);
		index[i].element = element;
		listbox.appendChild(element);
	}

	const stored = sessionStorage.getItem(LOADER.storageKey);
	index.find(o=> o.file === stored)?.element.click();
}

function CreateEntry(i, data) {
	const container = document.createElement("div");
	container.textContent = data.name;

	container.onclick = ()=> {
		if (LOADER.selectedIndex > -1) {
			index[LOADER.selectedIndex].element.removeAttribute("selected");
		}

		index[i].element.setAttribute("selected", true);
		LOADER.selectedIndex = i;
		sessionStorage.setItem(LOADER.storageKey, data.file);

 		DisplayContent(data.file);
	};

	return container;
}

async function DisplayContent(file) {
	LOADER.request?.abort();
	const request = LOADER.request = new AbortController();

	try {
		const response = await fetch(`markdown/${file}`, {signal: request.signal});
		if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
		content.replaceChildren(...RenderMarkdown(await response.text(), response.url));
	}
	catch (ex) {
		if (request.signal.aborted) return;
		content.textContent = `Failed to load ${file}: ${ex.message}`;
	}

	content.scrollTop = 0;
}

function RenderMarkdown(text, url) {
	const doc = new DOMParser().parseFromString(`<head><base href="${url}"></head><body>${marked.parse(text)}</body>`, "text/html");

	for (const image of doc.images) {
		image.src = image.src;
	}

	for (const link of doc.links) {
		if (link.getAttribute("href").startsWith("#")) continue;
		link.href = link.href;

		const entry = index.find(o=> new URL(`markdown/${o.file}`, document.baseURI).href === link.href.split("#")[0]);
		if (entry) {
			link.onclick = event=> {
				event.preventDefault();
				entry.element.click();
			};
		}
		else {
			link.target = "_blank";
		}
	}

	return doc.body.childNodes;
}

const THEME = {
	storageKey: "color-scheme",
	current: "system"
};

function ApplyTheme() {
	document.documentElement.style.colorScheme = THEME.current === "system" ? "" : THEME.current;

	for (const button of document.querySelectorAll("#themeToggle > button")) {
		button.setAttribute("aria-pressed", button.value === THEME.current);
	}
}

function ToggleTheme(theme) {
	THEME.current = theme === THEME.current ? "system" : theme;
	localStorage.setItem(THEME.storageKey, THEME.current);

	if (!document.startViewTransition) {
		ApplyTheme();
		return;
	}

	const transition = document.startViewTransition(ApplyTheme);
	transition.ready.catch(()=> {});
}

function InitTheme() {
	const stored = localStorage.getItem(THEME.storageKey);
	if (stored === "light" || stored === "dark") {
		THEME.current = stored;
	}

	ApplyTheme();

	document.addEventListener("DOMContentLoaded", ()=> {
		for (const button of document.querySelectorAll("#themeToggle > button")) {
			button.onclick = ()=> ToggleTheme(button.value);
		}
		ApplyTheme();
	});
}

Init();