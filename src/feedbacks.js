import { combineRgb } from '@companion-module/base'
import { bank, page, power, target, transition } from './options.js'
import { PAGES } from './x3.js'

const style = (r, g, b) => ({ color: combineRgb(255, 255, 255), bgcolor: combineRgb(r, g, b) })
export const RED = style(255, 0, 0)
export const GREEN = style(0, 128, 0)
const BLACK = style(0, 0, 0)

export function getFeedbacks(instance) {
	const feedback = (name, description, defaultStyle, options, isActive) => ({
		type: 'boolean',
		name,
		description,
		defaultStyle,
		options,
		callback: ({ options: values }) => !!instance.device && isActive(instance.device.state, values),
	})
	const isLastSwitch = (state, values) =>
		state.lastTarget === values.target && state.lastTransition === values.transition

	return {
		feedback_power_on_off: feedback(
			'Power status',
			'Power status (ON or OFF)',
			RED,
			[power],
			(state, { onOrOff }) => state.power === onOrOff,
		),
		feedback_current_page: feedback(
			'Current page',
			'Active for the current page',
			RED,
			[page],
			(state, { pageNumber }) => state.currentPage === pageNumber,
		),
		feedback_page_empty: feedback(
			'Page is empty',
			'Active if the page is empty',
			BLACK,
			[page],
			(state, { pageNumber }) => state.emptyPages[pageNumber] === true,
		),
		feedback_page_not_empty: feedback(
			'Page is NOT empty',
			'Active if the page is not empty',
			GREEN,
			[page],
			(state, { pageNumber }) => state.emptyPages[pageNumber] === false,
		),
		feedback_all_pages_empty: feedback(
			'All pages are empty',
			'Useful with the action "Clear all pages"',
			GREEN,
			[],
			(state) => Array.from({ length: PAGES }, (_, i) => state.emptyPages[i]).every((empty) => empty === true),
		),
		feedback_current_bank: feedback(
			'Current bank',
			'Active for the current bank',
			RED,
			[bank],
			(state, { bankNumber }) => state.currentBank === bankNumber,
		),
		feedback_last_switch_transition_target: feedback(
			'Last switch transition and target',
			'Active if the last switch used this transition and target, from any bank',
			RED,
			[transition, target],
			isLastSwitch,
		),
		feedback_last_switch_transition_target_bank: feedback(
			'Last switch transition and target from selected bank',
			'Active if the last switch used this transition and target, from this bank',
			RED,
			[bank, transition, target],
			(state, values) => isLastSwitch(state, values) && state.currentBank === values.bankNumber,
		),
	}
}
