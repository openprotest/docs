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

InitTheme();
