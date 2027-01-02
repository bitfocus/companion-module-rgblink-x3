import { combineRgb } from '@companion-module/base'
import { GREEN, RED } from './feedbacks.js'
import { BANKS, PAGES } from './x3.js'

// Buttons show numbers from 1, but pages and banks count from 0
const local = (name) => ({ isExpression: true, value: `$(local:${name}) - 1` })

export function getPresets() {
	const presets = {}
	const preset = (id, name, text, actionId, options, feedbacks, variable) => {
		presets[id] = {
			type: 'simple',
			name,
			style: { text, size: 'auto', color: combineRgb(255, 255, 255), bgcolor: combineRgb(0, 0, 0) },
			steps: [{ down: [{ actionId, options }], up: [] }],
			feedbacks: feedbacks.map(([feedbackId, style, feedbackOptions = options]) => ({
				feedbackId,
				options: feedbackOptions,
				style,
			})),
			localVariables: variable ? [{ variableType: 'simple', variableName: variable, startupValue: 1 }] : [],
		}
		return id
	}
	const numbered = (variable, label, count, id, name, ...rest) => ({
		id,
		name,
		type: 'template',
		presetId: preset(id, name, ...rest, variable),
		templateVariableName: variable,
		templateValues: Array.from({ length: count }, (_, i) => ({ name: `${label} ${i + 1}`, value: i + 1 })),
	})

	const pageNumber = local('page')
	const bankNumber = local('bank')
	const pages = (verb, actionId) =>
		numbered('page', 'Page', PAGES, actionId, `${verb} page`, `${verb} page\n$(local:page)`, actionId, { pageNumber }, [
			['feedback_page_not_empty', GREEN],
			['feedback_current_page', RED],
		])
	const powerPreset = (label, onOrOff, style) =>
		preset(`power_${onOrOff}`, label, label, 'power_on_or_off', { onOrOff }, [['feedback_power_on_off', style]])

	const SWITCHES = [
		['Take', 'program', 0, 0],
		['Cut', 'program', 1, 0],
		['Take', 'preview', 0, 1],
		['Cut', 'preview', 1, 1],
	]

	const structure = [
		{
			id: 'power',
			name: 'Power',
			definitions: [powerPreset('Power ON', 1, RED), powerPreset('Power OFF', 0, GREEN)],
		},
		{
			id: 'pages',
			name: 'Pages',
			definitions: [
				pages('Save', 'page_save'),
				pages('Load', 'page_load'),
				pages('Clear', 'page_clear'),
				{
					id: 'clear_all',
					name: 'Clear all pages',
					type: 'simple',
					presets: [
						preset('page_clear_all', 'Clear all pages', 'Clear all pages', 'page_clear_all', {}, [
							['feedback_all_pages_empty', GREEN],
						]),
					],
				},
			],
		},
		{
			id: 'banks',
			name: 'Banks',
			definitions: [
				numbered(
					'bank',
					'Bank',
					BANKS,
					'bank_load',
					'Load bank',
					'Load bank\n$(local:bank)',
					'bank_load',
					{ bankNumber },
					[['feedback_current_bank', RED]],
				),
				{
					id: 'switch_current',
					name: 'Switch current bank',
					type: 'simple',
					presets: SWITCHES.map(([verb, place, transition, target]) =>
						preset(
							`current_${verb}_${place}`,
							`${verb} to ${place}`,
							`${verb} to ${place}`,
							'bank_switch_current',
							{ transition, target },
							[['feedback_last_switch_transition_target', RED]],
						),
					),
				},
				...SWITCHES.map(([verb, place, transition, target]) =>
					numbered(
						'bank',
						'Bank',
						BANKS,
						`selected_${verb}_${place}`,
						`${verb} selected bank to ${place}`,
						`${verb}\nbank $(local:bank) to\n${place}`,
						'bank_switch_selected',
						{ transition, target, bankNumber },
						[['feedback_last_switch_transition_target_bank', RED]],
					),
				),
			],
		},
	]
	return { structure, presets }
}
