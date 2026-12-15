export function guestProjectStorage(install = false) {
	const legacyKey = "classes-python-ide-projects:anonymous";
	const prefix = "classes-ide-guest:";
	function merge(legacy, changes) {
		const records = new Map(legacy.map(project => [project._id, project]));
		for (const change of changes) {
			if (change.key !== prefix + change.id)
				throw new Error("Guest project key mismatch");
			if (change.project) records.set(change.id, change.project);
			else records.delete(change.id);
		}
		return [...records.values()];
	}

	function mirror() {
		const legacy = JSON.parse(localStorage.getItem(legacyKey) ?? "[]");
		const changes = Object.keys(localStorage)
			.filter(key => key.startsWith(prefix))
			.map(key => JSON.parse(localStorage.getItem(key)));
		return merge(legacy, changes);
	}

	async function primary() {
		const database = await new Promise((resolve, reject) => {
			const opening = indexedDB.open("classes-python-ide", 1);
			opening.onupgradeneeded = () => opening.transaction.abort();
			opening.onerror = () => reject(opening.error);
			opening.onsuccess = () => resolve(opening.result);
		});
		try {
			const transaction = database.transaction("projectStores", "readonly");
			const store = transaction.objectStore("projectStores");
			const legacy = store.get(legacyKey);
			const changes = store.getAll(IDBKeyRange.bound(prefix, prefix + "\uFFFF"));
			await new Promise((resolve, reject) => {
				transaction.oncomplete = resolve;
				transaction.onabort = () => reject(transaction.error);
			});
			return merge(legacy.result?.projects ?? [], changes.result);
		} finally {
			database.close();
		}
	}

	if (!install) return primary();
	window.__guestMirror = mirror;
	window.__guestProjects = primary;
}

export function savedProjects(page) {
	return page.evaluate(guestProjectStorage);
}
