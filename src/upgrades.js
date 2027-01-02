const NUMBER_OPTIONS = ['bankNumber', 'pageNumber', 'transition', 'target', 'onOrOff']

function convertNumbers({ options }) {
	let changed = false
	for (const id of NUMBER_OPTIONS) {
		const option = options[id]
		if (typeof option?.value !== 'string' || option.isExpression || !/^\d+$/.test(option.value)) continue
		option.value = Number(option.value)
		changed = true
	}
	return changed
}

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: choices left at their default were saved as text
	(_context, { actions, feedbacks }) => ({
		updatedConfig: null,
		updatedActions: actions.filter(convertNumbers),
		updatedFeedbacks: feedbacks.filter(convertNumbers),
	}),
]
