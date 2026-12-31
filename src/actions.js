import { bank, page, power, target, transition } from './options.js'

export function getActions(instance) {
	const action = (name, options, run) => ({
		name,
		options,
		callback: ({ options: values }) => instance.device && run(instance.device, values),
	})

	return {
		bank_switch_selected: action('Switch selected bank', [bank, transition, target], (device, values) => {
			device.loadBank(values.bankNumber)
			device.switchBank(values.target, values.transition)
		}),
		power_on_or_off: action('Power ON/OFF device', [power], (device, { onOrOff }) => device.setPower(onOrOff)),
		page_save: action('Save page', [page], (device, { pageNumber }) => device.savePage(pageNumber)),
		page_load: action('Load page', [page], (device, { pageNumber }) => device.loadPage(pageNumber)),
		page_clear: action('Clear page', [page], (device, { pageNumber }) => device.clearPage(pageNumber)),
		page_clear_all: action('Clear all pages', [], (device) => device.clearAllPages()),
		bank_load: action('Load bank', [bank], (device, { bankNumber }) => device.loadBank(bankNumber)),
		bank_switch_current: action('Switch current bank', [transition, target], (device, values) =>
			device.switchBank(values.target, values.transition),
		),
	}
}
