import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { X3 } from './x3.js'

export { UpgradeScripts }

export default class X3Instance extends InstanceBase {
	/** @type {X3 | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		const { structure, presets } = getPresets()
		this.setPresetDefinitions(structure, presets)
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new X3(
			{ host: config.host, polling: config.polling },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onChange: () => this.checkAllFeedbacks(),
				onLog: (level, message) => this.log(level, message),
			},
		)
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
