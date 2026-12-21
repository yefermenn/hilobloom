export type ToastKind = 'success' | 'error' | 'info';

const queueKey = 'hilobloom_pending_toast';

export function setButtonLoading(button: HTMLButtonElement, label: string | null): void {
	if (label === null) {
		const previousLabel = button.dataset.idleLabel;
		if (previousLabel) button.textContent = previousLabel;
		delete button.dataset.idleLabel;
		button.disabled = false;
		button.removeAttribute('aria-busy');
		return;
	}

	if (!button.dataset.idleLabel) button.dataset.idleLabel = button.textContent?.trim() || '';
	button.disabled = true;
	button.setAttribute('aria-busy', 'true');
	const spinner = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	spinner.setAttribute('class', 'button-spinner');
	spinner.setAttribute('viewBox', '0 0 24 24');
	spinner.setAttribute('fill', 'none');
	spinner.setAttribute('aria-hidden', 'true');
	spinner.innerHTML = '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".3" stroke-width="3"></circle><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"></path>';
	const text = document.createElement('span');
	text.textContent = label;
	button.replaceChildren(spinner, text);
}

function getContainer(): HTMLElement {
	let container = document.querySelector<HTMLElement>('#toast-container');
	if (container) return container;

	container = document.createElement('div');
	container.id = 'toast-container';
	container.className = 'toast-container';
	container.setAttribute('aria-live', 'polite');
	container.setAttribute('aria-relevant', 'additions');
	container.setAttribute('aria-atomic', 'false');
	document.body.append(container);
	return container;
}

export function showToast(message: string, kind: ToastKind = 'info'): void {
	const container = getContainer();
	const toast = document.createElement('div');
	toast.className = `toast toast-${kind}`;
	toast.setAttribute('role', 'status');

	const text = document.createElement('span');
	text.textContent = message;
	const close = document.createElement('button');
	close.type = 'button';
	close.className = 'toast-close';
	close.setAttribute('aria-label', 'Cerrar notificación');
	close.textContent = '×';
	toast.append(text, close);
	container.append(toast);

	let timeout = window.setTimeout(dismiss, 3800);
	close.addEventListener('click', dismiss);

	function dismiss() {
		window.clearTimeout(timeout);
		toast.classList.add('toast-leaving');
		toast.addEventListener('animationend', () => toast.remove(), { once: true });
		window.setTimeout(() => toast.remove(), 300);
	}
}

export function queueToast(message: string, kind: ToastKind): void {
	window.sessionStorage.setItem(queueKey, JSON.stringify({ message, kind }));
}

export function showQueuedToast(): void {
	const pending = window.sessionStorage.getItem(queueKey);
	if (!pending) return;
	window.sessionStorage.removeItem(queueKey);
	const parsed: unknown = JSON.parse(pending);
	if (!parsed || typeof parsed !== 'object') return;
	const notice = parsed as { message?: unknown; kind?: unknown };
	const kind = notice.kind;
	if (typeof notice.message === 'string' && (kind === 'success' || kind === 'error' || kind === 'info')) showToast(notice.message, kind);
}
