import { BANKS, PAGES } from './x3.js'

const numbered = (label, count) => Array.from({ length: count }, (_, id) => ({ id, label: `${label} ${id + 1}` }))
const dropdown = (id, label, value, choices) => ({ type: 'dropdown', id, label, default: value, choices })

export const page = dropdown('pageNumber', 'Page', 0, numbered('Page', PAGES))
export const bank = dropdown('bankNumber', 'Bank', 0, numbered('Bank', BANKS))
export const power = dropdown('onOrOff', 'On or off', 1, [
	{ id: 0, label: 'Power OFF' },
	{ id: 1, label: 'Power ON' },
])
export const target = dropdown('target', 'Target', 0, [
	{ id: 1, label: 'Preview' },
	{ id: 0, label: 'Program' },
])
export const transition = dropdown('transition', 'Transition', 0, [
	{ id: 0, label: 'Dissolve (take)' },
	{ id: 1, label: 'Cut' },
])
